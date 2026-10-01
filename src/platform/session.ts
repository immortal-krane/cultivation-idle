import type { User } from '@supabase/supabase-js';
import { Game } from '../engine/game';
import { newSeed } from '../engine/rng';
import { clearStorage, LEGACY_STORAGE_KEY, listLocalSlots, loadFromStorage, storageKeyFor } from '../engine/save';
import { createInitialState, type GameState } from '../engine/state';
import {
  deleteCloudSave,
  fetchCloudSave,
  firstFreeSlot,
  listCloudSaves,
  localMeta,
  MAX_SLOTS,
  pushCloudSave,
  type CloudSave,
  type SaveMeta,
  type SlotSummary,
} from './cloudSaves';
import type { AuthFailure } from './authErrors';
import { cloudConfigured, supabase } from './supabase';

const UPDATE_MS = 100;
const AUTOSAVE_MS = 15_000;
const CLOUD_SYNC_MS = 60_000;
const SIGN_OUT_FLUSH_TIMEOUT_MS = 5_000;
/** Saves whose play time differs by less than this are "the same progress"; the newer write wins. */
const SAME_PROGRESS_SEC = 30;
const LOCAL_ACCOUNT_ID = 'local';

/**
 * Whether this device has been through the front door before.
 *
 * A title screen is right the first time and wrong the two hundredth. This is an idle game people
 * open for thirty seconds on a phone, and making them click past a menu every time to reach a save
 * they already have is friction with nothing on the other side of it. So the menu is shown once,
 * and after that the game opens where the player left off.
 *
 * Leaving the game — "Sign out", or "Leave game" without an account — forgets this, because that is
 * the one moment a player has said they want out rather than in, and the menu is what out looks
 * like. It is per device, not part of the save, for the same reason the volume is.
 */
const ENTERED_KEY = 'ascendant-dao:entered:v1';

export function hasEnteredBefore(): boolean {
  try {
    return localStorage.getItem(ENTERED_KEY) === '1';
  } catch {
    return false; // private mode or storage blocked: show the title, it is the safe answer
  }
}

export function rememberEntered(): void {
  try {
    localStorage.setItem(ENTERED_KEY, '1');
  } catch {
    // Nothing to do; the title simply shows again next time.
  }
}

export function forgetEntered(): void {
  try {
    localStorage.removeItem(ENTERED_KEY);
  } catch {
    // As above.
  }
}

/**
 * How long the loading frame is held when entering the game. Long enough to be read as a
 * transition, short enough that a player who plays daily never resents it.
 */
const ENTER_SPLASH_MS = 850;

export type SessionStatus = 'loading' | 'signedOut' | 'recovery' | 'resolving' | 'roster' | 'claim' | 'conflict' | 'ready';
export type SyncState = 'local' | 'synced' | 'pending' | 'saving' | 'offline' | 'error';

export interface SessionSnapshot {
  status: SessionStatus;
  mode: 'cloud' | 'local';
  cloudConfigured: boolean;
  email: string | null;
  game: Game | null;
  sync: { state: SyncState; lastSyncedAt: number | null; error: string | null };
  conflict: { local: SaveMeta; cloud: SaveMeta } | null;
  claim: SaveMeta | null;
  message: string | null;
  /** Every character on the account. The cloud is the authority; local-only rows are marked. */
  roster: SlotSummary[];
  /** The slot currently being played, or null on the roster screen. */
  slot: number | null;
  rosterError: string | null;
}

const NOT_CONFIGURED: AuthFailure = { message: 'Cloud accounts are not configured.' };

/** A Supabase auth error as the screen needs it: its text, its code, and why a password was refused. */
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
  };
  private listeners = new Set<() => void>();
  private user: User | null = null;
  private timers: ReturnType<typeof setInterval>[] = [];
  private dirty = false;
  private pushing = false;
  private pending: { key: string; local: GameState | null; cloud: CloudSave | null; legacy: GameState | null; slot?: number } | null = null;
  private started = false;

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
    });
    window.addEventListener('beforeunload', () => this.flushLocal(false));

    if (!supabase) {
      // No accounts in this build, so there is exactly one save and exactly one thing a returning
      // player wants. Without this, skipping the title on itch would only move the click rather
      // than remove it: they would land on the "play on this device" card and press that instead.
      const existing = loadFromStorage(storageKeyFor(LOCAL_ACCOUNT_ID)) ?? loadFromStorage(LEGACY_STORAGE_KEY);
      if (hasEnteredBefore() && existing?.created) {
        this.playLocally();
        return;
      }
      this.set({ status: 'signedOut' });
      return;
    }
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        this.set({ status: 'recovery', email: session?.user.email ?? null });
      } else if (event === 'SIGNED_OUT') {
        if (this.snap.status !== 'signedOut') this.teardown('signedOut');
      } else if (session?.user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        if (this.user?.id !== session.user.id && this.snap.status !== 'recovery') void this.startForUser(session.user);
      }
    });
    const { data } = await supabase.auth.getSession();
    if (!data.session && this.snap.status === 'loading') this.set({ status: 'signedOut' });
  }

  // ── Auth actions ───────────────────────────────────────
  // Each returns the whole failure, not just its text: the sign-in screen turns it into plain
  // advice and the next step to offer (platform/authErrors.ts).
  async signIn(email: string, password: string): Promise<AuthFailure | null> {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return failure(error);
  }

  async signUp(email: string, password: string): Promise<{ error: AuthFailure | null; needsConfirmation: boolean }> {
    if (!supabase) return { error: NOT_CONFIGURED, needsConfirmation: false };
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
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
  async resendConfirmation(email: string): Promise<AuthFailure | null> {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: window.location.origin } });
    return failure(error);
  }

  async requestPasswordReset(email: string): Promise<AuthFailure | null> {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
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
    forgetEntered();
    if (this.snap.mode === 'local') {
      this.teardown('signedOut');
      return;
    }
    this.flushLocal(false);
    if (this.user && this.snap.game && this.dirty) {
      this.setSync({ state: 'saving' });
      try {
        await withTimeout(pushCloudSave(this.user.id, this.snap.game.state, this.snap.slot ?? 0), SIGN_OUT_FLUSH_TIMEOUT_MS);
      } catch {
        // Local copy is safe on this device; it will sync on next sign-in.
      }
    }
    this.teardown('signedOut');
    await supabase?.auth.signOut();
  }

  /** Play without an account (used when cloud accounts are not configured). */
  playLocally(): void {
    const key = storageKeyFor(LOCAL_ACCOUNT_ID);
    const state = loadFromStorage(key) ?? loadFromStorage(LEGACY_STORAGE_KEY) ?? createInitialState(newSeed(), Date.now());
    this.set({ mode: 'local', email: null, status: 'resolving', message: null });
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
    this.set({ status: 'resolving', mode: 'cloud', email: user.email ?? null, message: null });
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
      const legacy = loadFromStorage(LEGACY_STORAGE_KEY);
      if (legacy?.created) {
        this.pending = { key: storageKeyFor(user.id, 0), local: null, cloud: null, legacy };
        this.set({ status: 'claim', claim: localMeta(legacy) });
      }
    }
  }

  /** Begin a character from the roster, resolving device against cloud for that slot only. */
  async playSlot(slot: number): Promise<void> {
    const user = this.user;
    if (!user) return;
    this.set({ status: 'resolving', slot, message: null });
    await this.resolveSlot(user, slot);
  }

  /** Start a new cultivator in the first free slot. */
  async createCharacter(): Promise<string | null> {
    const user = this.user;
    if (!user) return 'You are not signed in.';
    const slot = firstFreeSlot(this.snap.roster);
    if (slot === null) return `An account holds ${MAX_SLOTS} cultivators. Delete one first.`;
    this.set({ status: 'resolving', slot });
    this.begin(createInitialState(newSeed(), Date.now()), storageKeyFor(user.id, slot), false, slot);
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
    await this.loadRoster();
    return null;
  }

  /** Put the current character down and go back to the roster. */
  async leaveCharacter(): Promise<void> {
    this.flushLocal(false);
    if (this.user && this.snap.game && this.dirty) {
      try {
        await withTimeout(
          pushCloudSave(this.user.id, this.snap.game.state, this.snap.slot ?? 0),
          SIGN_OUT_FLUSH_TIMEOUT_MS,
        );
      } catch {
        // The device copy is safe; it will sync next time.
      }
    }
    for (const t of this.timers) clearInterval(t);
    this.timers = [];
    this.snap.game?.dispose();
    this.dirty = false;
    await this.loadRoster();
  }

  private async resolveSlot(user: User, slot: number): Promise<void> {
    const key = storageKeyFor(user.id, slot);
    const local = loadFromStorage(key);
    let cloud: CloudSave | null = null;
    let reachable = true;
    try {
      cloud = await fetchCloudSave(user.id, slot);
    } catch {
      reachable = false;
    }
    if (this.user?.id !== user.id) return; // signed out or switched while fetching

    if (!reachable) {
      this.begin(local ?? createInitialState(newSeed(), Date.now()), key, false, slot);
      this.setSync({ state: 'offline', error: 'Could not reach the cloud. Playing on this device; will sync when back online.' });
      this.dirty = true;
      return;
    }

    if (!local?.created && !cloud) {
      this.begin(createInitialState(newSeed(), Date.now()), key, false, slot);
      return;
    }
    if (!cloud) return this.beginAndPush(local!, key, slot);
    if (!local?.created) return this.begin(cloud.state, key, true, slot);

    const dPlay = local.playSec - cloud.state.playSec;
    if (Math.abs(dPlay) < SAME_PROGRESS_SEC) {
      return local.lastUpdate > cloud.meta.updatedAt
        ? this.beginAndPush(local, key, slot)
        : this.begin(cloud.state, key, true, slot);
    }
    if (dPlay > 0 && local.lastUpdate >= cloud.meta.updatedAt - 5000) return this.beginAndPush(local, key, slot);
    if (dPlay < 0 && cloud.meta.updatedAt >= local.lastUpdate - 5000) return this.begin(cloud.state, key, true, slot);

    this.pending = { key, local, cloud, legacy: null, slot };
    this.set({ status: 'conflict', conflict: { local: localMeta(local), cloud: cloud.meta } });
  }

  resolveConflict(choice: 'local' | 'cloud'): void {
    const p = this.pending;
    if (!p?.local || !p.cloud) return;
    this.pending = null;
    this.set({ conflict: null });
    if (choice === 'local') this.beginAndPush(p.local, p.key, p.slot ?? 0);
    else this.begin(p.cloud.state, p.key, true, p.slot ?? 0);
  }

  resolveClaim(accept: boolean): void {
    const p = this.pending;
    if (!p) return;
    this.pending = null;
    this.set({ claim: null });
    if (accept && p.legacy) this.beginAndPush(p.legacy, p.key, p.slot ?? 0);
    else void this.loadRoster();
  }

  private beginAndPush(state: GameState, key: string, slot: number): void {
    this.begin(state, key, false, slot);
    this.dirty = true;
    void this.pushIfDirty();
  }

  private begin(state: GameState, key: string, fromCloud = false, slot: number | null = null): void {
    const game = Game.fromState(state, key);
    game.onSaved = () => {
      if (this.snap.mode === 'cloud') {
        this.dirty = true;
        if (this.snap.sync.state === 'synced') this.setSync({ state: 'pending' });
      }
    };
    game.save();
    if (fromCloud) this.dirty = false;

    this.timers.push(setInterval(() => game.update(Date.now()), UPDATE_MS));
    this.timers.push(setInterval(() => game.save(), AUTOSAVE_MS));
    if (this.snap.mode === 'cloud') this.timers.push(setInterval(() => void this.pushIfDirty(), CLOUD_SYNC_MS));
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
    try {
      await deleteCloudSave(this.user.id, this.snap.slot ?? 0);
      this.dirty = false;
      this.setSync({ state: 'local', lastSyncedAt: null, error: null });
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  }

  private async pushIfDirty(): Promise<void> {
    const game = this.snap.game;
    if (!this.user || !game || !this.dirty || this.pushing || this.snap.mode !== 'cloud' || !game.state.created) return;
    if (!navigator.onLine) {
      this.setSync({ state: 'offline' });
      return;
    }
    this.pushing = true;
    this.dirty = false;
    this.setSync({ state: 'saving' });
    try {
      const at = await pushCloudSave(this.user.id, game.state, this.snap.slot ?? 0);
      this.setSync({ state: this.dirty ? 'pending' : 'synced', lastSyncedAt: at, error: null });
    } catch (e) {
      this.dirty = true;
      this.setSync({ state: navigator.onLine ? 'error' : 'offline', error: (e as Error).message });
    } finally {
      this.pushing = false;
    }
  }

  private flushLocal(alsoCloud: boolean): void {
    this.snap.game?.save();
    if (alsoCloud) void this.pushIfDirty();
  }

  private teardown(status: SessionStatus): void {
    for (const t of this.timers) clearInterval(t);
    this.timers = [];
    this.snap.game?.dispose();
    this.pending = null;
    this.dirty = false;
    if (status === 'signedOut') this.user = null;
    this.set({
      status,
      game: null,
      conflict: null,
      claim: null,
      slot: null,
      roster: status === 'signedOut' ? [] : this.snap.roster,
      sync: { state: 'local', lastSyncedAt: null, error: null },
    });
  }
}

export const session = new SessionController();
