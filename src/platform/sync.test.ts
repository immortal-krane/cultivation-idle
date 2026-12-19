import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../engine/state';

// The session against a pretend account: a phone and a desktop playing one character, and the
// account never written over by a device that did not see its latest version.

type Row = { state: GameState; stamp: string };
const account = new Map<number, Row>();
let clock = Date.parse('2026-10-14T10:00:00Z');
const nextStamp = () => new Date((clock += 1000)).toISOString().replace('Z', '+00:00');
let writes = 0;
/** The account's copy was written by a newer build than this page (save.ts refuses to read it). */
let newerOnAccount = false;

// The account's view of this device's sign-in: `gone` turns every call away (401) until a renewal
// that `renews` lets through.
const signIn = vi.hoisted(() => ({ gone: false, renews: true, renewals: 0 }));
/** The season's server, only while a season test sets it. */
const season = vi.hoisted(() => ({ client: null as unknown }));
vi.mock('./supabase', () => ({
  cloudConfigured: true,
  get supabase() {
    return season.client;
  },
  renewSignIn: async () => {
    signIn.renewals++;
    if (signIn.renews) signIn.gone = false;
    return signIn.renews;
  },
}));
// The copy kept before a conflict replaces one (idle audit, Phase 3 row 9): seen here, not in IndexedDB.
const keptBackups: GameState[] = [];
vi.mock('./backups', async (actual) => ({
  ...(await actual<typeof import('./backups')>()),
  keepBackup: async (_k: string, state: GameState) => {
    keptBackups.push(state);
    return true;
  },
}));
let downloads = 0;

vi.mock('./cloudSaves', async (actual) => {
  const real = await actual<typeof import('./cloudSaves')>();
  const copy = (s: GameState) => JSON.parse(JSON.stringify(s)) as GameState;
  const turnedAway = () => {
    if (signIn.gone) throw new real.SignInLost();
  };
  return {
    ...real,
    fetchCloudSave: async (_u: string, slot = 0) => {
      turnedAway();
      downloads++;
      if (newerOnAccount) throw new Error('This save is from a newer version of the game.');
      const r = account.get(slot);
      return r ? { state: copy(r.state), meta: { ...real.localMeta(r.state), updatedAt: Date.parse(r.stamp) }, stamp: r.stamp } : null;
    },
    fetchCloudStamp: async (_u: string, slot = 0) => {
      turnedAway();
      return account.get(slot)?.stamp ?? null;
    },
    listCloudSaves: async () => [...account.entries()].map(([slot, r]) => ({ ...real.localMeta(r.state), slot })),
    pushCloudSave: async (_u: string, state: GameState, slot: number, base: string | null) => {
      turnedAway();
      const r = account.get(slot);
      if (base === null ? r : r?.stamp !== base) return { ok: false };
      const stamp = nextStamp();
      account.set(slot, { state: copy(state), stamp });
      writes++;
      return { ok: true, stamp, at: Date.parse(stamp) };
    },
  };
});

const store = new Map<string, string>();
// Each device hears only its own keys and its own coming back into view.
let listeners = new Map<string, (() => void)[]>();
const on = (type: string, fn: () => void) => listeners.set(type, [...(listeners.get(type) ?? []), fn]);
const heard = new WeakMap<object, Map<string, (() => void)[]>>();
const fire = (s: object, type: string) => (heard.get(s)!.get(type) ?? []).forEach((fn) => fn());
const doc = { visibilityState: 'visible', addEventListener: on };

// The session pulls in the whole engine, and the first import of it transforms every file, which
// alone took 20 seconds of the first test's clock. Paid here instead, each device() after it only
// re-runs modules that are already transformed.
beforeAll(async () => {
  await import('./session');
}, 120_000);

beforeEach(() => {
  vi.useFakeTimers();
  account.clear();
  store.clear();
  writes = 0;
  newerOnAccount = false;
  Object.assign(signIn, { gone: false, renews: true, renewals: 0 });
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  });
  vi.stubGlobal('window', { addEventListener: on });
  vi.stubGlobal('document', doc);
  vi.stubGlobal('navigator', { onLine: true });
  // Each "device" here is its own machine. Node shares one BroadcastChannel across them all, so one
  // device's tab claim reached the other and stopped it, depending on what an earlier test left open.
  vi.stubGlobal('BroadcastChannel', undefined);
});
afterEach(() => {
  season.client = null;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const USER = { id: 'u1', email: 'a@b.c' };

async function device() {
  vi.resetModules();
  const { SessionController } = await import('./session');
  const s = new SessionController();
  listeners = new Map();
  heard.set(s, listeners);
  await s.init();
  await (s as unknown as { startForUser(u: unknown): Promise<void> }).startForUser(USER);
  return s;
}

/** One device's turn at the character: its own storage, the shared account. */
async function open(own: Map<string, string>) {
  store.clear();
  for (const [k, v] of own) store.set(k, v);
  const s = await device();
  await s.playSlot(0);
  return s;
}
function keep(own: Map<string, string>) {
  own.clear();
  for (const [k, v] of store) own.set(k, v);
}
async function settle() {
  for (let i = 0; i < 5; i++) await Promise.resolve();
  await vi.advanceTimersByTimeAsync(0);
}

async function newCharacter(): Promise<Map<string, string>> {
  const s = await device();
  await s.createCharacter();
  const game = s.getSnapshot().game!;
  game.createCharacter({
    name: 'Xiao',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  await s.syncNow();
  expect(account.get(0)).toBeDefined();
  s.getSnapshot().game!.dispose();
  const own = new Map<string, string>();
  keep(own);
  return own;
}

function playOn(s: Awaited<ReturnType<typeof device>>, sec: number) {
  fire(s, 'keydown');
  const g = s.getSnapshot().game!;
  g.state.playSec += sec;
  g.save();
}

describe('a ranked season cultivator', () => {
  it('play the server never took is kept on the device and sent when the season is opened again (2026-12-15)', async () => {
    const { forPlayer, newRankedCharacter } = await import('../engine/rankedAscent');
    const at = Date.now();
    const born = newRankedCharacter(3, at, { name: 'Season', gender: 'male', path: 'jian' });
    const sent: { commands: { op: string }[] }[] = [];
    const answer = async (body: Record<string, unknown>) => {
      if (body.action === 'open') return { data: { revision: 0, lastAt: at, state: forPlayer(born.json), now: Date.now() }, error: null };
      sent.push(body.segment as (typeof sent)[number]);
      return { data: null, error: new Error('offline') };
    };
    const client = { functions: { invoke: (_f: string, o: { body: Record<string, unknown> }) => answer(o.body) } };
    const s = await device();
    season.client = client;
    expect(await s.playRanked('season-1', null)).toBeNull();
    await vi.advanceTimersByTimeAsync(2_000);
    s.getSnapshot().game!.meditate();
    // The tab is closed: nothing reached the server.
    fire(s, 'beforeunload');
    expect(sent).toHaveLength(0);
    const left = new Map(store);
    await s.returnToMenu();
    store.clear();
    for (const [k, v] of left) store.set(k, v);

    sent.length = 0;
    season.client = null;
    await vi.advanceTimersByTimeAsync(5_000);
    const again = await device();
    season.client = client;
    expect(await again.playRanked('season-1', null)).toBeNull();
    expect(again.getSnapshot().ranked?.status.problem).toMatch(/was kept/);
    expect(again.getSnapshot().game!.state.action?.type).toBe('meditate');
    await vi.advanceTimersByTimeAsync(2_000);
    expect(sent[0].commands.map((c) => c.op)).toEqual(['meditate']);
    await again.returnToMenu();
  }, 20_000);
});

describe('the account being played', () => {
  it('is the same object from one look to the next, so a page that waits on it asks the server once (2026-12-15)', async () => {
    const s = await open(await newCharacter());
    const first = s.account;
    expect(first).toEqual({ userId: 'u1', slot: 0 });
    await s.syncNow();
    expect(s.account).toBe(first);
    await s.returnToMenu();
    expect(s.account).toBeNull();
  }, 20_000);
});

describe('one character, two devices', () => {
  it('a phone left open loads the desktop’s play instead of writing its own over it', async () => {
    const phoneStore = await newCharacter();
    const phone = await open(phoneStore);
    keep(phoneStore);
    const before = phone.getSnapshot().game!.state.playSec;

    // The desktop plays an hour while the phone sits in the background.
    const deskStore = new Map(phoneStore);
    const desk = await open(deskStore);
    playOn(desk, 3600);
    await desk.syncNow();
    const deskVersion = account.get(0)!.stamp;
    desk.getSnapshot().game!.dispose();

    // The phone wakes: nothing was played on it, so the desktop's hour is what it now shows.
    store.clear();
    for (const [k, v] of phoneStore) store.set(k, v);
    fire(phone, 'visibilitychange');
    await settle();
    expect(phone.getSnapshot().status).toBe('ready');
    expect(phone.getSnapshot().game!.state.playSec).toBeGreaterThanOrEqual(before + 3600);
    expect(account.get(0)!.stamp).toBe(deskVersion);
  }, 20_000);

  it('a phone that was played as well asks, and the account keeps the desktop’s play until the player chooses', async () => {
    const phoneStore = await newCharacter();
    const phone = await open(phoneStore);
    playOn(phone, 600);
    keep(phoneStore);

    const deskStore = new Map(phoneStore);
    const desk = await open(deskStore);
    playOn(desk, 3600);
    await desk.syncNow();
    const deskVersion = account.get(0)!.stamp;
    desk.getSnapshot().game!.dispose();

    store.clear();
    for (const [k, v] of phoneStore) store.set(k, v);
    await phone.syncNow();
    await settle();
    expect(phone.getSnapshot().status).toBe('conflict');
    expect(account.get(0)!.stamp).toBe(deskVersion);
    // Each copy says which life it is in and what it carries, and the one not chosen is kept.
    const c = phone.getSnapshot().conflict!;
    expect(c.localDetail?.life).toBe(1);
    expect(c.cloudDetail?.life).toBe(1);
    keptBackups.length = 0;
    phone.resolveConflict('cloud');
    expect(keptBackups).toHaveLength(1);
    expect(keptBackups[0].playSec).toBeLessThan(account.get(0)!.state.playSec);
  }, 20_000);

  it('one device on its own syncs as before', async () => {
    const own = await newCharacter();
    const s = await open(own);
    const n = writes;
    playOn(s, 60);
    await s.syncNow();
    playOn(s, 60);
    await s.syncNow();
    expect(writes).toBe(n + 2);
    expect(s.getSnapshot().sync.state).toBe('synced');
  });

  it('opening an old device after the desktop played takes the desktop’s copy, though the old one has the longer clock', async () => {
    const phoneStore = await newCharacter();
    const phone = await open(phoneStore);
    // Left open a day: caught-up time counts as play, so this copy looks the longer-played.
    phone.getSnapshot().game!.state.playSec += 24 * 3600;
    phone.getSnapshot().game!.save();
    keep(phoneStore);
    phone.getSnapshot().game!.dispose();

    const deskStore = new Map(phoneStore);
    const desk = await open(deskStore);
    playOn(desk, 3600);
    await desk.syncNow();
    const deskVersion = account.get(0)!.stamp;
    desk.getSnapshot().game!.dispose();

    const again = await open(phoneStore);
    await settle();
    expect(again.getSnapshot().status).toBe('ready');
    expect(account.get(0)!.stamp).toBe(deskVersion);
  });
});

describe('opening a character on the device that last saved it', () => {
  it('asks only for the timestamp, and does not download the save', async () => {
    const own = await newCharacter();
    const before = downloads;
    const s = await open(own);
    await settle();
    expect(s.getSnapshot().status).toBe('ready');
    expect(downloads).toBe(before);
    s.getSnapshot().game!.dispose();
  });

  it('still downloads it when another device has moved the account on', async () => {
    const own = await newCharacter();
    const r = account.get(0)!;
    account.set(0, { ...r, stamp: nextStamp() });
    const before = downloads;
    const s = await open(own);
    await settle();
    expect(downloads).toBeGreaterThan(before);
    s.getSnapshot().game?.dispose();
  });
});


describe('a guest cultivator, signed in', () => {
  it('is kept on this device alone: never in the account, the roster or the ranking, and the account comes back after', async () => {
    await newCharacter();
    const before = account.get(0)!.stamp;
    const n = writes;
    const s = await device();
    s.playGuest();
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.getSnapshot()).toMatchObject({ status: 'ready', guest: true, mode: 'local' });
    // Nothing online can see it: the ranking, gifts and sect features all ask for the account.
    expect(s.account).toBeNull();
    s.getSnapshot().game!.createCharacter({
      name: 'Test',
      root: { grade: 'human', elements: [{ element: 'fire', purity: 100 }] },
      physique: null,
      luck: 50,
      manual: 'azureWoodScripture',
      path: 'jian',
    });
    playOn(s, 600);
    await s.syncNow();
    expect(writes, 'the guest was written to the account').toBe(n);
    expect(account.get(0)!.stamp).toBe(before);
    const { GUEST_SAVE_KEY, guestSave } = await import('./session');
    expect(store.has(GUEST_SAVE_KEY)).toBe(true);
    expect(guestSave()?.player.name).toBe('Test');

    await s.returnToMenu();
    expect(s.getSnapshot()).toMatchObject({ status: 'roster', guest: false, mode: 'cloud' });
    expect(s.getSnapshot().roster.map((r) => r.name)).toEqual(['Xiao']);

    // Start over: the next guest begins anew.
    s.forgetGuest();
    expect(guestSave()).toBeNull();
  }, 20_000);

  it('is never offered to an empty account as the device’s cultivator', async () => {
    const s = await device();
    s.playGuest();
    await vi.advanceTimersByTimeAsync(1000);
    s.getSnapshot().game!.createCharacter({
      name: 'Test',
      root: { grade: 'human', elements: [{ element: 'fire', purity: 100 }] },
      physique: null,
      luck: 50,
      manual: 'azureWoodScripture',
      path: 'jian',
    });
    await s.returnToMenu();
    expect(s.getSnapshot().status).toBe('roster');
    expect(s.getSnapshot().claim).toBeNull();
  }, 20_000);
});

describe('a save written by a newer version of the game', () => {
  // Black Jester (2026-11-24): two PCs, one not yet updated. The old page read the newer save as
  // "the cloud is unreachable" and opened its own older copy to play.
  it('is not opened from this device’s older copy: the page says to reload, and nothing is written', async () => {
    const own = await newCharacter();
    // The updated PC plays and writes; then this one, not yet updated, opens the cultivator.
    const row = account.get(0)!;
    account.set(0, { ...row, stamp: nextStamp() });
    const stamp = account.get(0)!.stamp;
    newerOnAccount = true;
    store.clear();
    for (const [k, v] of own) store.set(k, v);
    const s = await device();
    const note = await s.playSlot(0);
    const { NEWER_SAVE_NOTE } = await import('./session');
    expect(note).toBe(NEWER_SAVE_NOTE);
    expect(s.getSnapshot().status).toBe('roster');
    expect(s.getSnapshot().game).toBeNull();
    expect(s.getSnapshot().message).toBe(NEWER_SAVE_NOTE);
    expect(account.get(0)!.stamp).toBe(stamp);
  }, 20_000);

  it('found while playing, puts the cultivator down instead of playing on against it', async () => {
    const phoneStore = await newCharacter();
    const phone = await open(phoneStore);
    keep(phoneStore);
    // Another device, already updated, plays and writes.
    const deskStore = new Map(phoneStore);
    const desk = await open(deskStore);
    playOn(desk, 3600);
    await desk.syncNow();
    const deskVersion = account.get(0)!.stamp;
    desk.getSnapshot().game!.dispose();
    newerOnAccount = true;

    store.clear();
    for (const [k, v] of phoneStore) store.set(k, v);
    playOn(phone, 60);
    await phone.syncNow();
    await settle();
    expect(phone.getSnapshot().status).toBe('roster');
    expect(phone.getSnapshot().game).toBeNull();
    expect(account.get(0)!.stamp).toBe(deskVersion);
  }, 20_000);
});

// slotherer (work and home PCs, 2026-12-10): a device whose sign-in ran out had every write refused
// while it played on, shown only as "Sync failed"; the other PC found the account unchanged and kept
// its own copy, and half a day of play looked written over.
describe('a sign-in that has run out', () => {
  it('is renewed and the write goes through', async () => {
    const own = await newCharacter();
    const s = await open(own);
    signIn.gone = true;
    playOn(s, 600);
    await s.syncNow();
    expect(signIn.renewals).toBe(1);
    expect(s.getSnapshot().sync.state).toBe('synced');
    expect(account.get(0)!.state.playSec).toBe(s.getSnapshot().game!.state.playSec);
  }, 20_000);

  it('that cannot be renewed says so plainly, and keeps the play on this device', async () => {
    const own = await newCharacter();
    const s = await open(own);
    const stamp = account.get(0)!.stamp;
    signIn.gone = true;
    signIn.renews = false;
    playOn(s, 600);
    await s.syncNow();
    const { SIGN_IN_LOST_NOTE } = await import('./cloudSaves');
    expect(s.getSnapshot().sync).toMatchObject({ state: 'signIn', error: SIGN_IN_LOST_NOTE });
    expect(s.getSnapshot().game!.state.log.some((l) => l.text.includes(SIGN_IN_LOST_NOTE))).toBe(true);
    expect(account.get(0)!.stamp).toBe(stamp);
    // Signed in again: the device's play goes up, since the account has not moved meanwhile.
    signIn.gone = false;
    await s.syncNow();
    expect(s.getSnapshot().sync.state).toBe('synced');
  }, 20_000);
});

describe("loading the account's copy on purpose", () => {
  it("plays the account's copy and keeps this device's under Earlier copies", async () => {
    const homeStore = await newCharacter();
    const home = await open(homeStore);
    keep(homeStore);
    // The work PC plays an hour and writes it (straight to the account: a second session in this
    // process would hear the first on the tab channel).
    const row = account.get(0)!;
    const workPlay = row.state.playSec + 3600;
    account.set(0, { state: { ...row.state, playSec: workPlay }, stamp: nextStamp() });

    playOn(home, 60);
    const homePlay = home.getSnapshot().game!.state.playSec;
    keptBackups.length = 0;
    expect(await home.loadAccountCopy()).toBeNull();
    await settle();
    expect(home.getSnapshot().status).toBe('ready');
    expect(home.getSnapshot().game!.state.playSec).toBeGreaterThanOrEqual(workPlay);
    expect(keptBackups.map((b) => b.playSec)).toContain(homePlay);
  }, 20_000);
});
