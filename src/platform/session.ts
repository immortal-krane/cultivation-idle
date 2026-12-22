import { forgetSupporter, refreshSupporter, restoreSupporter } from './supporter';
import { keepProfileShared, keepUniverseShared } from './friends';
import { backupAfterSave, forgetBackups, keepBackup } from './backups';
import { keepStandingFresh } from './heavenlyRanking';
import type { User } from '@supabase/supabase-js';
import { Game } from '../engine/game';
import { newSeed } from '../engine/rng';
import { clearStorage, deserialize, LEGACY_STORAGE_KEY, listLocalSlots, loadFromStorage, storageKeyFor } from '../engine/save';
import { createInitialState, type GameState } from '../engine/state';
import {
  deleteCloudSave,
  fetchCloudSave,
  fetchCloudStamp,
  firstFreeSlot,
  listCloudSaves,
  localMeta,
  maxSlots,
  pushCloudSave,
  SIGN_IN_LOST_NOTE,
  SignInLost,
  type CloudSave,
  type SaveMeta,
  type SlotSummary,
} from './cloudSaves';
import type { AuthFailure } from './authErrors';
import { cloudConfigured, openedBySignInLink, renewSignIn, supabase } from './supabase';
import { clearSyncBase, readSyncBase, resolveOpening, sameStamp, writeSyncBase, type SyncBase } from './syncRules';
import { collectWaiting, followCloud, receiptsRidingWrite } from './receipts';
import { RankedPlay, sendToServer, startRanked, unsentOnDevice, type RankedStart, type RankedStatus } from './rankedAscent';
import type { RankedChoice } from '../engine/rankedAscent';
import { setClock } from '../engine/clock';
import { copyDetail, type CopyDetail } from './conflictDetail';

const UPDATE_MS = 100;
export const AUTOSAVE_MS = 15_000;
// Each push is a request and a line of Supabase's logs, and a player online all day made 1,440 of them. It
// still pushes on leaving, on hiding the tab and on signing out, and the device's own save runs every 15 seconds.
export const CLOUD_SYNC_MS = 5 * 60_000;
const SIGN_OUT_FLUSH_TIMEOUT_MS = 5_000;
const LOCAL_ACCOUNT_ID = 'local';

/**
 * How long the loading frame is held when entering the game. Long enough to be read as a
 * transition, short enough that a player who plays daily never resents it.
 */
const ENTER_SPLASH_MS = 850;

export type SessionStatus = 'loading' | 'signedOut' | 'recovery' | 'resolving' | 'roster' | 'claim' | 'conflict' | 'ready' | 'elsewhere';

/** The channel the tabs of this browser speak on, and this tab's name on it. */
const TAB_CHANNEL = 'ascendant-dao-tabs';
/** How long each slice of catching up runs before the loading screen gets a frame. */
const CATCH_UP_SLICE_MS = 30;
const TAB_ID = Math.random().toString(36).slice(2);
/** 'signIn': the account turns this device's sign-in away, so nothing reaches it until the player signs in again. */
export type SyncState = 'local' | 'synced' | 'pending' | 'saving' | 'offline' | 'error' | 'signIn';

export interface SessionSnapshot {
  status: SessionStatus;
  mode: 'cloud' | 'local';
  cloudConfigured: boolean;
  email: string | null;
  game: Game | null;
  sync: { state: SyncState; lastSyncedAt: number | null; error: string | null };
  conflict: { local: SaveMeta; cloud: SaveMeta; localDetail?: CopyDetail; cloudDetail?: CopyDetail } | null;
  claim: SaveMeta | null;
  message: string | null;
  /** Every character on the account. The cloud is the authority; local-only rows are marked. */
  roster: SlotSummary[];
  /** The slot currently being played, or null on the roster screen. */
  slot: number | null;
  rosterError: string | null;
  /** Time away being caught up before the game opens: how long, and how far it has come (0 to 1). */
  catchUp: { seconds: number; fraction: number } | null;
  /**
   * The main menu is showing (roadmap stage 37): the game opens on it every time, and Return to main
   * menu comes back to it without signing out. The session goes on resolving behind it.
   */
  menu: boolean;
  /**
   * A guest cultivator is being played (a player's idea, Discord 2026-11-17): signed in, but playing
   * a throwaway cultivator kept on this device alone. The mode is 'local' meanwhile, so nothing of it
   * reaches the account, the ranking or any online feature; the account stays signed in behind it.
   */
  guest: boolean;
  /**
   * This browser was just signed in by a link, not by typing a password here. The main menu then
   * opens the Account panel once, so the player sees whose account it is and can sign out if it is
   * not theirs (security audit 2026-12-01: a link can carry anyone's sign-in).
   */
  linkSignIn: boolean;
  /**
   * A Ranked Ascent season character is being played (docs/VERIFIED-RANKING-PLAN.md, step 3): which
   * season, and how the server's checking stands. Like a guest, the mode is 'local' meanwhile, so it
   * reaches no cloud save and no open board; its state is the server's and goes back in segments.
   */
  ranked: { season: string; status: RankedStatus } | null;
}

/** Where the device's own cultivator is kept: played without an account, or on itch. */
export const DEVICE_SAVE_KEY = storageKeyFor(LOCAL_ACCOUNT_ID);

/**
 * Where a signed-in player's guest cultivator is kept: its own place on the device, apart from the
 * device's own cultivator, so it can never overwrite that one, and never be offered to an account.
 */
export const GUEST_SAVE_KEY = storageKeyFor('guest');

/** The guest cultivator on this device, if one has been begun. */
export function guestSave(): GameState | null {
  const state = loadFromStorage(GUEST_SAVE_KEY);
  return state?.created ? state : null;
}

/** The save kept on this device without an account (or from before accounts), if there is one. */
export function deviceSave(): GameState | null {
  const state = loadFromStorage(storageKeyFor(LOCAL_ACCOUNT_ID)) ?? loadFromStorage(LEGACY_STORAGE_KEY);
  return state?.created ? state : null;
}

/**
 * The email whose account this device's save was brought into, if it was. Kept per device: the copy
 * left on the device is no longer the one to play, and Continue says where it went instead.
 */
const DEVICE_CLAIMED_KEY = 'ascendant-dao:device-claimed:v1';
export function deviceClaimedBy(): string | null {
  try {
    return localStorage.getItem(DEVICE_CLAIMED_KEY);
  } catch {
    return null;
  }
}
function markDeviceClaimed(email: string): void {
  try {
    localStorage.setItem(DEVICE_CLAIMED_KEY, email);
  } catch {
    // Nothing to do: Continue will simply offer the device copy again.
  }
}

const NOT_CONFIGURED: AuthFailure = { message: 'Cloud accounts are not configured.' };

/** A Supabase auth error as the screen needs it: its text, its code, and why a password was refused. */
/**
 * The account holds this cultivator as saved by a newer version of the game than this page is
 * running (save.ts refuses to read it). Not "the cloud is unreachable": treated as that, the page
 * opened this device's older copy and let it be played, which then had to be chosen against the
 * newer one or lost it (Black Jester, two PCs, 2026-11-24).
 */
const NEWER_SAVE = /newer version/i;
export const NEWER_SAVE_NOTE =
  'This cultivator was last saved by a newer version of the game on another device. Reload the page to update this one, then open it again. Nothing has been changed.';
const isNewerSave = (e: unknown) => e instanceof Error && NEWER_SAVE.test(e.message);

function failure(error: { message: string; code?: string; status?: number; reasons?: string[] } | null): AuthFailure | null {
  if (!error) return null;
  return { message: error.message, code: error.code, status: error.status, reasons: error.reasons };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
}

export class SessionController {
  private snap: SessionSnapshot = {
    status: 'loading',
    mode: cloudConfigured ? 'cloud' : 'local',
    cloudConfigured,
    email: null,
    game: null,
    sync: { state: 'local', lastSyncedAt: null, error: null },
    conflict: null,
    claim: null,
    message: null,
    roster: [],
    slot: null,
    rosterError: null,
    catchUp: null,
    menu: true,
    guest: false,
    linkSignIn: false,
    ranked: null,
  };
  /** The sign-in link of this page load has been shown already (it is shown once). */
  private linkShown = false;
  private listeners = new Set<() => void>();
  private user: User | null = null;

  /** The signed-in account's id, whatever is being played (a guest or season cultivator too); null when signed out. */
  get userId(): string | null {
    return this.user?.id ?? null;
  }

  /** The signed-in account and the character being played, for the Heavenly Ranking; null when playing on the device alone. */
  get account(): { userId: string; slot: number } | null {
    if (!this.user || this.snap.mode !== 'cloud' || this.snap.slot === null) return null;
    // The same object while it is the same account and character: pages wait on it changing, and a new one
    // each time made two of them ask the server again on every answer (11.6 million asks in a day, 2026-12-15).
    if (this.lastAccount?.userId !== this.user.id || this.lastAccount.slot !== this.snap.slot) this.lastAccount = { userId: this.user.id, slot: this.snap.slot };
    return this.lastAccount;
  }
  private lastAccount: { userId: string; slot: number } | null = null;
  private timers: ReturnType<typeof setInterval>[] = [];
  /** The season character being played, if one is: its clock, notes and segments. */
  private rankedPlay: RankedPlay | null = null;
  private dirty = false;
  private pushing = false;
  private pending: { key: string; local: GameState | null; cloud: CloudSave | null; legacy: GameState | null; slot?: number } | null = null;
  private started = false;
  /** The save being played, and the cloud version it came from (platform/syncRules.ts). */
  private key: string | null = null;
  private base: SyncBase = { stamp: null, touched: false };
  /** Counts the player's keys and taps, so a write knows whether any came while it was in flight. */
  private touches = 0;
  /** Cloud erasures under way (deleteCloudSave): no write starts while one is. */
  private deleting = 0;
  private reconciling = false;
  /**
   * The other tabs of this browser. Two tabs on one cultivator each ran the game and each wrote the
   * save, the last over the first (a review, 2026-11-10). A tab that opens a cultivator says so here,
   * and any other tab playing the same one saves, stops, and says where it went.
   */
  private tabs: BroadcastChannel | null = (() => {
    if (typeof BroadcastChannel === 'undefined') return null;
    const channel = new BroadcastChannel(TAB_CHANNEL);
    channel.onmessage = (e: MessageEvent) => this.onTabMessage(e.data);
    return channel;
  })();

  private onTabMessage(m: unknown): void {
    const msg = m as { type?: string; key?: string; tab?: string } | null;
    if (msg?.type !== 'claim' || msg.tab === TAB_ID || this.snap.status !== 'ready' || msg.key !== this.key) return;
    this.flushLocal(this.snap.mode === 'cloud');
    this.stopGame();
    this.set({ status: 'elsewhere', game: null });
  }

  /** Take the cultivator back into this tab: the other one gives way, and this one starts again from the save. */
  playHere(): void {
    location.reload();
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = () => this.snap;

  private set(patch: Partial<SessionSnapshot>): void {
    this.snap = { ...this.snap, ...patch };
    for (const fn of this.listeners) fn();
  }

  private setSync(patch: Partial<SessionSnapshot['sync']>): void {
    this.set({ sync: { ...this.snap.sync, ...patch } });
  }

  // ── Lifecycle ──────────────────────────────────────────
  async init(): Promise<void> {
    if (this.started) return;
    this.started = true;
    window.addEventListener('online', () => void this.pushIfDirty());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flushLocal(true);
      // Back on a device that sat in the background: before anything is played here, see whether
      // another device has moved the character on meanwhile.
      else void this.checkCloud();
    });
    const touch = () => this.touched();
    window.addEventListener('pointerdown', touch, true);
    window.addEventListener('keydown', touch, true);
    window.addEventListener('beforeunload', () => this.flushLocal(false));

    if (!supabase) {
      // No accounts in this build: one save on the device, and the main menu's Continue opens it.
      this.set({ status: 'signedOut' });
      return;
    }
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        // Told to every open tab: one already playing this account goes on, the link's own tab asks.
        if (this.snap.game && this.user?.id === session?.user.id) return;
        // The link signs in first, so the account's cultivators are already on their way by now. Left
        // to arrive, they took the place of the form for the new password (security audit, 2026-12-22).
        this.flushLocal(false);
        this.teardown('recovery');
        this.user = null;
        this.set({ email: session?.user.email ?? null });
      } else if (event === 'SIGNED_OUT') {
        if (this.snap.status !== 'signedOut') this.teardown('signedOut');
      } else if (session?.user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        if (this.user?.id !== session.user.id && this.snap.status !== 'recovery') {
          // Someone else's sign-in took this browser over (a link can do it): what was being played is kept first.
          this.flushLocal(false);
          void this.startForUser(session.user);
          if (openedBySignInLink && !this.linkShown) {
            this.linkShown = true;
            this.set({ linkSignIn: true });
          }
        }
      }
    });
    const { data } = await supabase.auth.getSession();
    if (!data.session && this.snap.status === 'loading') this.set({ status: 'signedOut' });
  }

  // ── Auth actions ───────────────────────────────────────
  // Each returns the whole failure, not just its text: the sign-in screen turns it into plain
  // advice and the next step to offer (platform/authErrors.ts).
  // captchaToken: the human check's token (platform/turnstile.ts), when the forms show one.
  async signIn(email: string, password: string, captchaToken?: string): Promise<AuthFailure | null> {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
    return failure(error);
  }

  async signUp(email: string, password: string, captchaToken?: string): Promise<{ error: AuthFailure | null; needsConfirmation: boolean }> {
    if (!supabase) return { error: NOT_CONFIGURED, needsConfirmation: false };
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, captchaToken } });
    if (error) return { error: failure(error), needsConfirmation: false };
    // With email confirmation on, Supabase answers an email that already has an account with a
    // success and a user holding no identities, and sends nothing, so as not to reveal who has
    // signed up. To the player that read as "account created", and the email never came.
    if (data.user && data.user.identities?.length === 0) {
      return { error: { message: 'User already registered', code: 'user_already_exists' }, needsConfirmation: false };
    }
    return { error: null, needsConfirmation: !data.session };
  }

  /** Send the sign-up confirmation email again, for an account not yet confirmed. */
  async resendConfirmation(email: string, captchaToken?: string): Promise<AuthFailure | null> {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: window.location.origin, captchaToken } });
    return failure(error);
  }

  async requestPasswordReset(email: string, captchaToken?: string): Promise<AuthFailure | null> {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin, captchaToken });
    return failure(error);
  }

  async updatePassword(password: string): Promise<AuthFailure | null> {
    if (!supabase) return NOT_CONFIGURED;
    const { data, error } = await supabase.auth.updateUser({ password });
    if (error) return failure(error);
    if (data.user) await this.startForUser(data.user);
    return null;
  }

  async signOut(): Promise<void> {
    this.set({ menu: true });
    // Without an account there is nothing to sign out of. (A guest cultivator is played signed in,
    // so signing out from it goes on below: its device save is kept, nothing is pushed.)
    if (this.snap.mode === 'local' && !this.user) {
      this.teardown('signedOut');
      return;
    }
    this.flushLocal(false);
    if (this.dirty) this.setSync({ state: 'saving' });
    await this.lastPush();
    this.teardown('signedOut');
    await supabase?.auth.signOut();
  }

  /** Show the main menu over whatever is behind it, out of the game (the roster, or the account forms). */
  showMenu(): void {
    this.set({ menu: true });
  }

  /** The player has seen whose account the sign-in link opened. */
  seenLinkSignIn(): void {
    if (this.snap.linkSignIn) this.set({ linkSignIn: false });
  }

  /** Leave the main menu for whatever is behind it (the game, the roster, or the account forms). */
  closeMenu(): void {
    this.set({ menu: false });
  }

  /**
   * Back to the main menu without signing out (roadmap stage 37): the game is saved and put down,
   * the account stays signed in, and Continue picks it up again.
   */
  async returnToMenu(): Promise<void> {
    this.flushLocal(false);
    await this.lastPush();
    await this.sendRanked();
    this.stopGame();
    this.dirty = false;
    this.key = null;
    // Out of 'ready' in the same step as the game goes: while the roster loads behind the menu, 'ready'
    // with no game drew the game with nothing in it, and it fell over (a player's error on returning
    // to the menu, 2026-11-15).
    this.set({ menu: true, status: 'loading', game: null, slot: null, guest: false, ranked: null, sync: { state: 'local', lastSyncedAt: null, error: null } });
    // From a guest cultivator too: the account was signed in all along, and its cultivators come back.
    if (this.user) {
      this.set({ mode: 'cloud' });
      await this.loadRoster();
    } else this.set({ status: 'signedOut', mode: cloudConfigured ? 'cloud' : 'local' });
  }

  /**
   * Play the guest cultivator, signed in (a player's idea, Discord 2026-11-17): a throwaway cultivator
   * kept on this device alone, to try things out without touching the account's own. The account
   * stays signed in; Main menu goes back to its cultivators.
   */
  playGuest(): void {
    if (!this.user) return;
    const state = loadFromStorage(GUEST_SAVE_KEY) ?? createInitialState(newSeed(), Date.now());
    this.set({ mode: 'local', guest: true, status: 'resolving', slot: null, message: null });
    this.base = { stamp: null, touched: false };
    this.enterAfterSplash(() => this.begin(state, GUEST_SAVE_KEY, false, null));
  }

  /** Let the guest cultivator go, so the next guest begins anew. Its earlier copies go too. */
  forgetGuest(): void {
    if (this.key === GUEST_SAVE_KEY) return;
    clearStorage(GUEST_SAVE_KEY);
    forgetBackups(GUEST_SAVE_KEY);
    this.set({});
  }

  /**
   * Play this account's Ranked Ascent character for a season, beginning it first when a choice is
   * given (docs/VERIFIED-RANKING-PLAN.md, step 3). The state always comes from the server, which also
   * gives its clock: the game runs on it, so a device clock that is wrong changes nothing. Its copy on
   * this device is a cache under its own key, never a slot, never pushed to the cloud saves.
   */
  async playRanked(season: string, choice: RankedChoice | null): Promise<string | null> {
    const user = this.user;
    if (!user) return 'Sign in to play a ranked season.';
    let start: RankedStart;
    try {
      start = await startRanked(season, choice);
    } catch (e) {
      return (e as Error).message;
    }
    if (this.user?.id !== user.id) return null;
    const offset = start.now - Date.now();
    const store = unsentOnDevice(user.id, season);
    setClock(() => Date.now() + offset);
    const key = `ascendant-dao-ranked:${user.id}:${season}`;
    this.key = key;
    this.base = { stamp: null, touched: false };
    this.set({ mode: 'local', guest: false, status: 'resolving', slot: null, message: null, ranked: { season, status: { checkedAt: null, problem: null, corrected: false, refused: [] } } });
    let game: Game;
    try {
      // With unsent play kept on this device, the time since is caught up once that play is back (RankedPlay).
      game = Game.fromState(deserialize(start.state), key, Date.now() + offset, { deferCatchUp: store.read() !== null });
    } catch (e) {
      setClock(null);
      this.set({ ranked: null, status: 'roster', mode: 'cloud' });
      return (e as Error).message;
    }
    const play = new RankedPlay(game, season, start, sendToServer, () => Date.now(), store);
    play.onStatus = () => this.snap.ranked && this.set({ ranked: { season, status: play.status } });
    play.onStatus();
    this.rankedPlay = play;
    this.ready(game, key, false, null);
    return null;
  }

  /** Play without an account: the one cultivator kept on this device. */
  playLocally(): void {
    const key = storageKeyFor(LOCAL_ACCOUNT_ID);
    const state = loadFromStorage(key) ?? loadFromStorage(LEGACY_STORAGE_KEY) ?? createInitialState(newSeed(), Date.now());
    this.set({ mode: 'local', email: null, status: 'resolving', message: null });
    this.base = { stamp: null, touched: false };
    // Reading the save and catching up on time away is real work, but on this path it is fast
    // enough to finish before the screen has drawn, which makes entering the game feel like a jump
    // cut. Hold the loading frame briefly so the transition reads as a door opening.
    this.enterAfterSplash(() => this.begin(state, key, false, 0));
  }

  /**
   * Run the work, then move into the game no sooner than ENTER_SPLASH_MS from now. The work itself
   * is never delayed — only the moment the player is shown the result.
   */
  private enterAfterSplash(work: () => void): void {
    const started = Date.now();
    const finish = () => {
      const waited = Date.now() - started;
      const remaining = Math.max(0, ENTER_SPLASH_MS - waited);
      if (remaining === 0) work();
      else setTimeout(work, remaining);
    };
    finish();
  }

  // ── Save resolution ────────────────────────────────────
  /**
   * After sign-in we show the account's characters, not a save. The roster comes from the cloud,
   * because a character belongs to the email rather than to whichever device made it. Local slots
   * are merged in so a character is still playable when the cloud cannot be reached.
   */
  private async startForUser(user: User): Promise<void> {
    this.teardown('resolving');
    this.user = user;
    this.set({ status: 'resolving', mode: 'cloud', guest: false, email: user.email ?? null, message: null });
    // The Supporter Pack's room, as this device last knew it, then as the server says (platform/supporter.ts).
    restoreSupporter(user.id);
    void refreshSupporter(user.id).then(() => this.set({}));
    await this.loadRoster();
  }

  async loadRoster(): Promise<void> {
    const user = this.user;
    if (!user) return;

    let cloud: SlotSummary[] = [];
    let error: string | null = null;
    try {
      cloud = await listCloudSaves(user.id);
    } catch (e) {
      error = (e as Error).message;
    }
    if (this.user?.id !== user.id) return;

    // Anything on this device that the account has not seen yet still deserves to be listed.
    const seen = new Set(cloud.map((c) => c.slot));
    const localOnly: SlotSummary[] = [];
    for (const slot of listLocalSlots(user.id)) {
      if (seen.has(slot)) continue;
      const state = loadFromStorage(storageKeyFor(user.id, slot));
      if (state?.created) localOnly.push({ ...localMeta(state), slot, localOnly: true });
    }

    const roster = [...cloud, ...localOnly].sort((a, b) => a.slot - b.slot);
    this.set({ status: 'roster', roster, rosterError: error, slot: null, game: null });

    // A cultivator made before accounts existed can still be claimed, but only onto an empty account.
    if (!roster.length) {
      // A cultivator played on this device without an account (or from before accounts), not yet
      // brought into any account: offered to the first one signed into here with no cultivators.
      const legacy = deviceClaimedBy() ? null : deviceSave();
      if (legacy?.created) {
        this.pending = { key: storageKeyFor(user.id, 0), local: null, cloud: null, legacy };
        this.set({ status: 'claim', claim: localMeta(legacy) });
      }
    }
  }

  /** Begin a character from the roster, resolving device against cloud for that slot only. */
  async playSlot(slot: number): Promise<string | null> {
    const user = this.user;
    if (!user) return null;
    this.set({ status: 'resolving', slot, message: null });
    return (await this.resolveSlot(user, slot)) ?? null;
  }

  /** Start a new cultivator in the first free slot. */
  async createCharacter(): Promise<string | null> {
    const user = this.user;
    if (!user) return 'You are not signed in.';
    const slot = firstFreeSlot(this.snap.roster);
    if (slot === null) return `An account holds ${maxSlots()} cultivators. Delete one first.`;
    this.set({ status: 'resolving', slot });
    const key = storageKeyFor(user.id, slot);
    this.setBase(key, { stamp: null, touched: false });
    this.begin(createInitialState(newSeed(), Date.now()), key, false, slot);
    return null;
  }

  /** Delete one character, on the account and on this device. */
  async deleteCharacter(slot: number): Promise<string | null> {
    const user = this.user;
    if (!user) return 'You are not signed in.';
    try {
      await deleteCloudSave(user.id, slot);
    } catch (e) {
      return (e as Error).message;
    }
    clearStorage(storageKeyFor(user.id, slot));
    clearSyncBase(storageKeyFor(user.id, slot));
    await this.loadRoster();
    return null;
  }

  /** Put the current character down and go back to the roster. */
  async leaveCharacter(): Promise<void> {
    this.flushLocal(false);
    await this.lastPush();
    await this.sendRanked();
    if (this.rankedPlay) this.set({ ranked: null, mode: 'cloud' });
    this.stopGame();
    this.dirty = false;
    await this.loadRoster();
  }

  /** Send season play before leaving, but not wait on a slow server: what does not go is kept on the device. */
  private async sendRanked(): Promise<void> {
    if (this.rankedPlay) await withTimeout(this.rankedPlay.flush(), SIGN_OUT_FLUSH_TIMEOUT_MS).catch(() => undefined);
  }

  /** A note for the player when the cultivator could not be opened at all; nothing otherwise. */
  private async resolveSlot(user: User, slot: number): Promise<string | null | void> {
    const key = storageKeyFor(user.id, slot);
    const local = loadFromStorage(key);
    // The account still holds the version this device came from, so this device's copy is that and
    // more (resolveOpening). A timestamp says so for a tiny fraction of a whole save's download.
    const known = readSyncBase(key);
    if (local?.created && known && known.stamp !== 'unknown') {
      const stamp = await this.withSignIn(() => fetchCloudStamp(user.id, slot)).catch(() => null);
      if (this.user?.id !== user.id) return;
      if (stamp && sameStamp(known.stamp, stamp)) {
        this.setBase(key, { stamp, touched: known.touched ?? true });
        return this.beginAndPush(local, key, slot);
      }
    }
    let cloud: CloudSave | null = null;
    let reachable = true;
    let signInLost = false;
    try {
      cloud = await this.withSignIn(() => fetchCloudSave(user.id, slot));
    } catch (e) {
      signInLost = e instanceof SignInLost;
      if (isNewerSave(e)) {
        if (this.user?.id !== user.id) return null;
        this.set({ status: 'roster', slot: null, game: null, message: NEWER_SAVE_NOTE });
        return NEWER_SAVE_NOTE;
      }
      reachable = false;
    }
    if (this.user?.id !== user.id) return null; // signed out or switched while fetching

    if (!reachable) {
      // Whatever this device knew of the account still holds; without it, the next write looks first.
      this.base = (local?.created && readSyncBase(key)) || { stamp: local?.created ? 'unknown' : null, touched: false };
      this.begin(local ?? createInitialState(newSeed(), Date.now()), key, false, slot);
      if (signInLost) this.setSync({ state: 'signIn', error: SIGN_IN_LOST_NOTE });
      else this.setSync({ state: 'offline', error: 'Could not reach the cloud. Playing on this device; will sync when back online.' });
      this.dirty = true;
      return;
    }

    if (!local?.created && !cloud) {
      this.setBase(key, { stamp: null, touched: false });
      this.begin(createInitialState(newSeed(), Date.now()), key, false, slot);
      return;
    }
    if (!cloud) {
      this.setBase(key, { stamp: null, touched: true });
      return this.beginAndPush(local!, key, slot);
    }
    if (!local?.created) return this.beginFromCloud(cloud, key, slot);

    const base = readSyncBase(key);
    const choice = resolveOpening(local, base, { playSec: cloud.state.playSec, updatedAt: cloud.meta.updatedAt, stamp: cloud.stamp });
    if (choice === 'local') {
      this.setBase(key, { stamp: cloud.stamp, touched: base?.touched ?? true });
      return this.beginAndPush(local, key, slot);
    }
    if (choice === 'cloud') return this.beginFromCloud(cloud, key, slot, local);

    this.pending = { key, local, cloud, legacy: null, slot };
    this.set({ status: 'conflict', conflict: { local: localMeta(local), cloud: cloud.meta, localDetail: copyDetail(local), cloudDetail: copyDetail(cloud.state) } });
  }

  resolveConflict(choice: 'local' | 'cloud'): void {
    const p = this.pending;
    if (!p?.local || !p.cloud) return;
    this.pending = null;
    this.set({ conflict: null });
    // The copy not chosen is kept as a backup on this device before it is replaced (idle audit,
    // Phase 3 row 9): Settings, Earlier copies, can bring it back.
    void keepBackup(p.key, choice === 'local' ? p.cloud.state : p.local, true);
    if (choice === 'local') {
      // Kept over the account's copy: written over exactly that version, and no other.
      this.setBase(p.key, { stamp: p.cloud.stamp, touched: true });
      this.beginAndPush(p.local, p.key, p.slot ?? 0);
    } else this.beginFromCloud(p.cloud, p.key, p.slot ?? 0);
  }

  resolveClaim(accept: boolean): void {
    const p = this.pending;
    if (!p) return;
    this.pending = null;
    this.set({ claim: null });
    if (accept && p.legacy) {
      // The copy left on the device is no longer the one to play; the menu says where it went.
      if (this.snap.email) markDeviceClaimed(this.snap.email);
      this.setBase(p.key, { stamp: null, touched: true });
      this.beginAndPush(p.legacy, p.key, p.slot ?? 0);
    } else void this.loadRoster();
  }

  /**
   * Open the account's copy. `replaced`, the copy this device had, is kept under Earlier copies first
   * when it holds play the account's does not: a copy swapped in without asking can still be the wrong
   * one (a device whose writes never landed). Only then, or a device left open beside another, taking
   * the account's copy every few minutes, would push every hourly copy out.
   */
  private beginFromCloud(cloud: CloudSave, key: string, slot: number, replaced?: GameState): void {
    if (replaced?.created && replaced.playSec > cloud.state.playSec) void keepBackup(key, replaced, true);
    this.setBase(key, { stamp: cloud.stamp, touched: false });
    this.begin(cloud.state, key, true, slot);
  }

  private beginAndPush(state: GameState, key: string, slot: number): void {
    this.begin(state, key, false, slot);
    this.dirty = true;
    void this.pushIfDirty();
  }

  /** Bumped by every begin and stop, so a catch-up still running for a game left behind gives up. */
  private beginSeq = 0;

  /**
   * Open a game: the time away caught up a slice at a time first, the loading screen saying how far
   * (a review, 2026-11-10: a day away held it still for seconds), then the game itself.
   */
  private begin(state: GameState, key: string, fromCloud = false, slot: number | null = null): void {
    this.key = key;
    let game: Game;
    let run: ReturnType<Game['startCatchUp']>;
    try {
      game = Game.fromState(state, key, Date.now(), { deferCatchUp: true });
      run = state.created ? game.startCatchUp(Date.now()) : null;
      if (!run) game.settleAfterAway(Date.now());
    } catch (e) {
      // A save too broken to open (pasted in, or damaged) used to leave the loading screen up for good.
      console.error('Opening the cultivator failed', e);
      this.teardown(this.user ? 'roster' : 'signedOut');
      this.set({ message: 'This cultivator could not be opened. Nothing was changed. Try an earlier copy in Settings, or tell the developer.' });
      return;
    }
    if (!run) {
      this.ready(game, key, fromCloud, slot);
      return;
    }
    const token = ++this.beginSeq;
    this.set({ status: 'resolving', catchUp: { seconds: run.simulated, fraction: 0 } });
    const slice = () => {
      if (token !== this.beginSeq || this.key !== key) return;
      try {
        // A hidden tab gets a timer about once a minute (Chrome), so a day away would take hours
        // there: with nobody watching the bar, the rest is caught up at once.
        if (!run.advance(document.hidden ? Infinity : CATCH_UP_SLICE_MS)) {
          this.set({ catchUp: { seconds: run.simulated, fraction: run.fraction() } });
          setTimeout(slice, 0);
          return;
        }
      } catch (e) {
        // A player was left on the loading screen at 0% (vlagh, 2026-11-10): an error here used to
        // end the timer silently. The game opens with what was caught up, and says so.
        console.error('Catching up on time away failed', e);
        game.log('Something went wrong catching up on your time away. The rest of it was skipped; please tell the developer.', 'warning');
      }
      try {
        game.settleAfterAway(Date.now());
      } catch (e) {
        console.error('Settling after time away failed', e);
      }
      this.set({ catchUp: null });
      this.ready(game, key, fromCloud, slot);
    };
    setTimeout(slice, 0);
  }

  /** A line for the Chronicle once the next game opens (begin may catch up first). */
  private noteOnReady: string | null = null;

  private ready(game: Game, key: string, fromCloud: boolean, slot: number | null): void {
    if (this.noteOnReady) {
      game.log(this.noteOnReady, 'success');
      this.noteOnReady = null;
    }
    game.onSaved = (saved, ok) => {
      // An earlier copy once an hour, and at once when saving starts to fail (platform/backups.ts).
      void backupAfterSave(key, saved, ok);
      if (this.snap.mode === 'cloud') {
        this.dirty = true;
        if (this.snap.sync.state === 'synced') this.setSync({ state: 'pending' });
      }
    };
    game.save();
    if (fromCloud) this.dirty = false;
    // Any other tab playing this cultivator gives way to this one.
    this.tabs?.postMessage({ type: 'claim', key, tab: TAB_ID });

    const ranked = this.rankedPlay;
    this.timers.push(
      setInterval(() => {
        game.update(ranked ? ranked.clock() : Date.now());
        ranked?.tick();
      }, UPDATE_MS),
    );
    this.timers.push(setInterval(() => game.save(), AUTOSAVE_MS));
    if (this.snap.mode === 'cloud') this.timers.push(setInterval(() => void this.pushIfDirty(), CLOUD_SYNC_MS));
    // A reward paid into a cloud cultivator is settled once a write to the account carries it, so a
    // copy opened elsewhere never misses it (platform/receipts.ts, fair-play audit F3).
    followCloud(this.snap.mode === 'cloud' ? () => {
      this.dirty = true;
      void this.pushIfDirty();
    } : null);
    // A gift or sect share claimed but never saved (the tab closed in between) arrives now (platform/receipts.ts).
    if (this.snap.mode === 'cloud' && slot !== null) void collectWaiting(game, slot);
    // The running game, for the console in development and for the browser tests, which build in
    // 'a11y' mode (playwright.config.ts) and use it to stage moments that are too random to reach
    // by playing, such as a tribulation. Never in a build that is deployed.
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') (window as unknown as { game: Game }).game = game;

    this.set({
      status: 'ready',
      slot: slot ?? this.snap.slot,
      game,
      sync: { state: this.snap.mode === 'cloud' ? (fromCloud ? 'synced' : 'pending') : 'local', lastSyncedAt: fromCloud ? Date.now() : null, error: null },
    });
  }

  // ── Sync ───────────────────────────────────────────────
  async syncNow(): Promise<void> {
    this.snap.game?.save();
    this.dirty = true;
    await this.pushIfDirty();
  }

  /**
   * Deletes the cloud copy of the save (the right to erasure, docs/SPEC.md ("Compliance")). The local save is untouched, and
   * nothing is pushed again until the player changes something.
   */
  async deleteCloudSave(): Promise<string | null> {
    if (!this.user) return 'You are not signed in.';
    // Everything about the cultivator being erased is taken now: by the time the server answers,
    // the player may have switched to another, and that one's sync state is not this one's.
    const user = this.user;
    const game = this.snap.game;
    const slot = this.snap.slot ?? 0;
    const key = this.key;
    // No write may race the erasure: one already on its way finishes first (so it cannot land after
    // the delete and put the copy back), and none starts until the delete is answered.
    this.deleting++;
    try {
      await this.whenIdle();
      await deleteCloudSave(user.id, slot);
      if (key) {
        if (this.key === key && this.snap.game === game) this.setBase(key, { ...this.base, stamp: null });
        // Switched away meanwhile: this cultivator's own remembered version, not the open one's.
        else writeSyncBase(key, { ...(readSyncBase(key) ?? { touched: false }), stamp: null });
      }
      if (this.snap.game === game && this.user?.id === user.id) {
        this.dirty = false;
        this.setSync({ state: 'local', lastSyncedAt: null, error: null });
      }
      return null;
    } catch (e) {
      return (e as Error).message;
    } finally {
      this.deleting--;
    }
  }

  /**
   * A write that landed after the player left that cultivator: the account now holds this device's
   * version, so the cultivator's remembered version says so. Left behind, opening it again looked
   * like another device had played it. Whether it was played since is kept as it was.
   */
  private rememberLateWrite(key: string, r: { ok: boolean; stamp?: string }): void {
    if (!r.ok || !r.stamp) return;
    writeSyncBase(key, { touched: readSyncBase(key)?.touched ?? false, stamp: r.stamp });
  }

  /** Until no write or check of the account is under way (deleteCloudSave). */
  private async whenIdle(): Promise<void> {
    for (let i = 0; i < 400 && (this.pushing || this.reconciling); i++) await new Promise((r) => setTimeout(r, 25));
  }

  private async pushIfDirty(): Promise<void> {
    const game = this.snap.game;
    if (!this.user || !game || !this.dirty || this.pushing || this.reconciling || this.deleting || this.snap.mode !== 'cloud' || !game.state.created) return;
    const user = this.user;
    if (!navigator.onLine) {
      this.setSync({ state: 'offline' });
      return;
    }
    // Opened offline from a device that had never synced: look at the account before writing to it.
    if (this.base.stamp === 'unknown') return this.reconcile();
    this.pushing = true;
    this.dirty = false;
    this.setSync({ state: 'saving' });
    const touches = this.touches;
    const key = this.key!;
    let refused = false;
    // The rewards paid so far ride in this write, and are settled if it lands (platform/receipts.ts).
    const ride = receiptsRidingWrite();
    let landed = false;
    try {
      const r = await this.withSignIn(() => pushCloudSave(user.id, game.state, this.snap.slot ?? 0, this.base.stamp));
      landed = r.ok;
      if (this.snap.game !== game) return this.rememberLateWrite(key, r);
      if (r.ok) {
        this.setBase(this.key!, { stamp: r.stamp, touched: this.touches !== touches });
        this.setSync({ state: this.dirty ? 'pending' : 'synced', lastSyncedAt: r.at, error: null });
        // A cultivator on the Heavenly Ranking keeps their standing there up to date.
        void keepStandingFresh(this.user.id, this.snap.slot ?? 0, game);
        // And their universe is there for friends to cross into.
        void keepUniverseShared(game.state);
        // And their profile card, for friends who are not on the ranking.
        void keepProfileShared(game);
      } else {
        this.dirty = true;
        refused = true;
      }
    } catch (e) {
      // A late failure belongs to the cultivator it was for. Another one opened since, or the player
      // signed out, and this must not mark that one unsynced or show this one's error on it.
      if (this.snap.game !== game || this.user?.id !== user.id) return;
      this.dirty = true;
      this.syncFailed(e, game);
    } finally {
      this.pushing = false;
      ride(landed);
    }
    // Another device wrote first.
    if (refused) await this.reconcile();
  }

  /**
   * The account holds a version of this character that this device did not come from: another
   * device has played it. If nothing has been played here since this device last synced, the
   * account's copy is simply newer, and it is loaded in place. If both were played, the player
   * chooses, as on opening. Neither is ever written over unasked.
   */
  private async reconcile(retried = false): Promise<void> {
    const user = this.user;
    const game = this.snap.game;
    const slot = this.snap.slot;
    const key = this.key;
    if (!user || !game || slot === null || !key || this.reconciling || this.snap.mode !== 'cloud') return;
    this.reconciling = true;
    let pushAgain = false;
    try {
      const cloud = await this.withSignIn(() => fetchCloudSave(user.id, slot));
      if (this.snap.game !== game || this.user?.id !== user.id) return;
      if (!cloud) {
        // Gone from the account (deleted elsewhere, or never there): this device's copy goes up.
        this.setBase(key, { ...this.base, stamp: null });
        pushAgain = true;
      } else if (sameStamp(this.base.stamp, cloud.stamp) && !retried) {
        // The same version under another spelling: take the server's own and write again.
        this.setBase(key, { ...this.base, stamp: cloud.stamp });
        pushAgain = true;
      } else if (!this.base.touched) {
        this.stopGame();
        // Said once the game is open: catching up on the time away may come first.
        this.noteOnReady = '☁️ This cultivator was played on another device. That progress is loaded here.';
        this.beginFromCloud(cloud, key, slot, game.state);
      } else {
        game.save();
        this.stopGame();
        this.pending = { key, local: game.state, cloud, legacy: null, slot };
        this.set({ status: 'conflict', game: null, conflict: { local: localMeta(game.state), cloud: cloud.meta, localDetail: copyDetail(game.state), cloudDetail: copyDetail(cloud.state) } });
      }
    } catch (e) {
      if (this.snap.game !== game || this.user?.id !== user.id) return;
      if (isNewerSave(e)) {
        // Another device on a newer version has moved this cultivator on. Playing on here could only
        // be chosen against it later: put it down, kept on this device, and say to reload.
        game.save();
        this.stopGame();
        this.dirty = false;
        this.set({ status: 'roster', game: null, slot: null, message: NEWER_SAVE_NOTE });
        void this.loadRoster();
        return;
      }
      this.dirty = true;
      this.syncFailed(e, game);
    } finally {
      this.reconciling = false;
    }
    if (pushAgain && !retried) {
      this.dirty = true;
      await this.pushOnceMore();
    }
  }

  /** After a refusal that turned out to be the same version: one more write, and if that is refused too, it is real. */
  private async pushOnceMore(): Promise<void> {
    const game = this.snap.game;
    if (!this.user || !game || this.pushing || this.deleting || this.base.stamp === 'unknown') return;
    const user = this.user;
    this.pushing = true;
    this.dirty = false;
    // As in pushIfDirty: play made while this write is on its way is not in it, and must still
    // count as this device's own when the account is next weighed against it.
    const touches = this.touches;
    const key = this.key!;
    let refused = false;
    const ride = receiptsRidingWrite();
    let landed = false;
    try {
      const r = await this.withSignIn(() => pushCloudSave(user.id, game.state, this.snap.slot ?? 0, this.base.stamp));
      landed = r.ok;
      if (this.snap.game !== game) return this.rememberLateWrite(key, r);
      if (r.ok) {
        this.setBase(this.key!, { stamp: r.stamp, touched: this.touches !== touches });
        this.setSync({ state: this.dirty ? 'pending' : 'synced', lastSyncedAt: r.at, error: null });
      } else {
        this.dirty = true;
        refused = true;
      }
    } catch (e) {
      if (this.snap.game !== game || this.user?.id !== user.id) return;
      this.dirty = true;
      this.syncFailed(e, game);
    } finally {
      this.pushing = false;
      ride(landed);
    }
    if (refused) await this.reconcile(true);
  }

  /** On coming back to the game: has the account moved on while this device was away? */
  private async checkCloud(): Promise<void> {
    const user = this.user;
    const game = this.snap.game;
    const slot = this.snap.slot;
    if (!user || !game || slot === null || this.snap.status !== 'ready' || this.snap.mode !== 'cloud' || !navigator.onLine) return;
    if (this.pushing || this.reconciling) return;
    if (this.base.stamp === 'unknown') return this.reconcile();
    try {
      const stamp = await this.withSignIn(() => fetchCloudStamp(user.id, slot));
      if (this.snap.game !== game) return;
      if (!sameStamp(this.base.stamp, stamp)) await this.reconcile();
    } catch (e) {
      // Out of reach: the next write looks again. A sign-in turned away is said at once.
      if (e instanceof SignInLost && this.snap.game === game) this.syncFailed(e, game);
    }
  }

  /** A last write on the way out, over the version this device came from only. */
  private async lastPush(): Promise<void> {
    const game = this.snap.game;
    if (!this.user || !game || !this.dirty || this.snap.mode !== 'cloud' || !game.state.created || this.base.stamp === 'unknown') return;
    try {
      const user = this.user;
      const r = await withTimeout(this.withSignIn(() => pushCloudSave(user.id, game.state, this.snap.slot ?? 0, this.base.stamp)), SIGN_OUT_FLUSH_TIMEOUT_MS);
      if (r.ok && this.key) this.setBase(this.key, { stamp: r.stamp, touched: false });
    } catch {
      // The device copy is safe; it is weighed against the account's next time.
    }
  }

  /**
   * A call to the account, and if it turns the sign-in away, once more after renewing it. A device that
   * slept past its sign-in's hour usually gets a fresh one here; only when that fails is it lost.
   */
  private async withSignIn<T>(call: () => Promise<T>): Promise<T> {
    try {
      return await call();
    } catch (e) {
      if (!(e instanceof SignInLost) || !(await renewSignIn())) throw e;
      return call();
    }
  }

  /** A write or check that failed, said on the save's sync line; a lost sign-in also in the game's log, once. */
  private syncFailed(e: unknown, game: Game): void {
    if (e instanceof SignInLost) {
      if (this.snap.sync.state !== 'signIn') game.log(`⚠️ ${SIGN_IN_LOST_NOTE}`, 'danger');
      this.setSync({ state: 'signIn', error: SIGN_IN_LOST_NOTE });
      return;
    }
    this.setSync({ state: navigator.onLine ? 'error' : 'offline', error: (e as Error).message });
  }

  /**
   * The player's own call: play the account's copy of this cultivator in place of this device's
   * (slotherer, 2026-12-10: "is there someway I can force it to load the cloud version"). This
   * device's copy is kept under Earlier copies first, and nothing changes if it cannot be.
   */
  async loadAccountCopy(): Promise<string | null> {
    const user = this.user;
    const game = this.snap.game;
    const slot = this.snap.slot;
    const key = this.key;
    if (!user || !game || slot === null || !key || this.snap.mode !== 'cloud') return 'You are not signed in.';
    if (this.pushing || this.reconciling || this.deleting) return 'A sync is under way. Try again in a moment.';
    this.reconciling = true;
    try {
      const cloud = await this.withSignIn(() => fetchCloudSave(user.id, slot));
      if (this.snap.game !== game || this.user?.id !== user.id) return null;
      if (!cloud) return 'Your account holds no copy of this cultivator yet.';
      game.save();
      if (!(await keepBackup(key, game.state, true))) return "Couldn't keep a copy of this device's save first, so nothing was changed.";
      if (this.snap.game !== game) return null;
      this.stopGame();
      this.dirty = false;
      this.noteOnReady = "☁️ Your account's copy is loaded. This device's copy is under Settings, Earlier copies.";
      this.beginFromCloud(cloud, key, slot);
      return null;
    } catch (e) {
      if (isNewerSave(e)) return NEWER_SAVE_NOTE;
      if (e instanceof SignInLost) return SIGN_IN_LOST_NOTE;
      return (e as Error).message;
    } finally {
      this.reconciling = false;
    }
  }

  /** A key or a tap while playing: this device now holds play the account has not seen. */
  private touched(): void {
    if (this.snap.status !== 'ready' || this.snap.mode !== 'cloud' || !this.key) return;
    this.touches++;
    if (!this.base.touched) this.setBase(this.key, { ...this.base, touched: true });
  }

  private setBase(key: string, base: SyncBase): void {
    this.base = base;
    // An 'unknown' that nothing has been played on is not worth remembering: the old guess serves.
    if (base.stamp !== 'unknown' || base.touched) writeSyncBase(key, base);
  }

  private stopGame(): void {
    this.beginSeq++;
    // Rewards waiting for a write stay unsettled: the server hands them back to whichever copy opens next.
    followCloud(null);
    for (const t of this.timers) clearInterval(t);
    this.timers = [];
    this.rankedPlay?.stop();
    this.rankedPlay = null;
    this.snap.game?.dispose();
  }

  private flushLocal(alsoCloud: boolean): void {
    this.snap.game?.save();
    this.rankedPlay?.keep();
    if (alsoCloud) void this.rankedPlay?.flush();
    if (alsoCloud) void this.pushIfDirty();
  }

  private teardown(status: SessionStatus): void {
    this.stopGame();
    this.pending = null;
    this.key = null;
    this.dirty = false;
    if (status === 'signedOut') {
      this.user = null;
      forgetSupporter();
    }
    this.set({
      status,
      game: null,
      conflict: null,
      claim: null,
      slot: null,
      roster: status === 'signedOut' ? [] : this.snap.roster,
      sync: { state: 'local', lastSyncedAt: null, error: null },
      guest: false,
      ranked: null,
      ...(status === 'signedOut' ? { linkSignIn: false } : {}),
      // Signed out from a guest cultivator (played in 'local' mode), the menu is the account one again.
      ...(status === 'signedOut' && (this.snap.guest || this.snap.ranked) ? { mode: cloudConfigured ? ('cloud' as const) : ('local' as const) } : {}),
    });
  }
}

export const session = new SessionController();
