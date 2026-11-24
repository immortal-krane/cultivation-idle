import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../engine/state';

// The session's writes to the account racing what the player does meanwhile (bug sprint
// 2026-11-24, findings 1-3): play made while an upload is on its way, a late answer arriving after
// the player moved to another cultivator or signed out, and erasing the cloud copy while switching.
// The account is pretend; any write or delete can be held and answered later.

type Row = { state: GameState; stamp: string };
const account = new Map<number, Row>();
let clock = Date.parse('2026-10-14T10:00:00Z');
const nextStamp = () => new Date((clock += 1000)).toISOString().replace('Z', '+00:00');
let writes = 0;

/** Writes and deletes to hold: each held call waits here until the test answers it. */
let holdPushes = 0;
let holdDeletes = 0;
type Held = { answer: () => void; fail: (e: Error) => void };
const heldPushes: Held[] = [];
const heldDeletes: Held[] = [];

vi.mock('./supabase', () => ({ cloudConfigured: true, supabase: null }));

vi.mock('./cloudSaves', async (actual) => {
  const real = await actual<typeof import('./cloudSaves')>();
  const copy = (s: GameState) => JSON.parse(JSON.stringify(s)) as GameState;
  const write = (state: GameState, slot: number, base: string | null) => {
    const r = account.get(slot);
    if (base === null ? r : r?.stamp !== base) return { ok: false as const };
    const stamp = nextStamp();
    account.set(slot, { state, stamp });
    writes++;
    return { ok: true as const, stamp, at: Date.parse(stamp) };
  };
  return {
    ...real,
    fetchCloudSave: async (_u: string, slot = 0) => {
      const r = account.get(slot);
      return r ? { state: copy(r.state), meta: { ...real.localMeta(r.state), updatedAt: Date.parse(r.stamp) }, stamp: r.stamp } : null;
    },
    fetchCloudStamp: async (_u: string, slot = 0) => account.get(slot)?.stamp ?? null,
    listCloudSaves: async () => [...account.entries()].map(([slot, r]) => ({ ...real.localMeta(r.state), slot })),
    pushCloudSave: (_u: string, state: GameState, slot: number, base: string | null) => {
      // Serialised when the request is made, as the real client does.
      const sent = copy(state);
      if (holdPushes > 0) {
        holdPushes--;
        return new Promise((resolve, reject) => heldPushes.push({ answer: () => resolve(write(sent, slot, base)), fail: reject }));
      }
      return Promise.resolve(write(sent, slot, base));
    },
    deleteCloudSave: (_u: string, slot = 0) => {
      if (holdDeletes > 0) {
        holdDeletes--;
        return new Promise<void>((resolve, reject) =>
          heldDeletes.push({
            answer: () => {
              account.delete(slot);
              resolve();
            },
            fail: reject,
          }),
        );
      }
      account.delete(slot);
      return Promise.resolve();
    },
  };
});

const store = new Map<string, string>();
let listeners = new Map<string, (() => void)[]>();
const on = (type: string, fn: () => void) => listeners.set(type, [...(listeners.get(type) ?? []), fn]);
const fire = (type: string) => (listeners.get(type) ?? []).forEach((fn) => fn());

beforeAll(async () => {
  await import('./session');
}, 120_000);

beforeEach(() => {
  vi.useFakeTimers();
  account.clear();
  store.clear();
  writes = 0;
  holdPushes = 0;
  holdDeletes = 0;
  heldPushes.length = 0;
  heldDeletes.length = 0;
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
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: on });
  vi.stubGlobal('navigator', { onLine: true });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const USER = { id: 'u1', email: 'a@b.c' };
type Session = InstanceType<typeof import('./session').SessionController>;

async function device(): Promise<Session> {
  vi.resetModules();
  const { SessionController } = await import('./session');
  const s = new SessionController();
  listeners = new Map();
  await s.init();
  await (s as unknown as { startForUser(u: unknown): Promise<void> }).startForUser(USER);
  return s;
}
async function settle() {
  for (let i = 0; i < 5; i++) await Promise.resolve();
  await vi.advanceTimersByTimeAsync(0);
}
async function make(s: Session, name: string) {
  await s.createCharacter();
  s.getSnapshot().game!.createCharacter({
    name,
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  await s.syncNow();
}
/** A in slot 0 and B in slot 1, both in the account, with A open. */
async function twoCultivators(s: Session) {
  await make(s, 'A');
  await s.leaveCharacter();
  await make(s, 'B');
  await s.leaveCharacter();
  await s.playSlot(0);
  await settle();
  expect(s.getSnapshot().game!.state.player.name).toBe('A');
}
/** The player at the keys: a tap, and some play saved on this device. */
function play(s: Session, sec: number) {
  fire('keydown');
  const g = s.getSnapshot().game!;
  g.state.playSec += sec;
  g.save();
}
/** Another device writes a newer version of slot 0 over whatever is there. */
function otherDeviceWrites(sec: number) {
  const r = account.get(0)!;
  account.set(0, { state: { ...r.state, playSec: r.state.playSec + sec }, stamp: nextStamp() });
}
const syncBase = (slot: number) => JSON.parse(store.get(`ascendant-dao:u1:${slot}:cloud`) ?? 'null');

describe('play made while an upload is on its way (finding 1)', () => {
  it('still counts as this device’s own after an ordinary write lands: a newer cloud copy asks instead of loading over it', async () => {
    const s = await device();
    await make(s, 'Xiao');
    holdPushes = 1;
    const sync = s.syncNow();
    await settle();
    play(s, 900); // played while the write is in flight
    heldPushes[0].answer();
    await sync;
    otherDeviceWrites(3600);
    fire('visibilitychange');
    await settle();
    expect(s.getSnapshot().status).toBe('conflict');
  }, 30_000);

  it('still counts after the one-more retry lands too', async () => {
    const s = await device();
    await make(s, 'Xiao');
    // The account lost the row (deleted elsewhere): the write is refused, the copy is looked for and
    // is gone, and the retry (pushOnceMore) is the write that is held.
    account.delete(0);
    play(s, 60);
    holdPushes = 0;
    const firstWrites = writes;
    // Hold only the retry: the first write is refused at once.
    const realHold = () => {
      holdPushes = 1;
    };
    // The first push is refused synchronously by the pretend account, so arm the hold right after it.
    const sync = s.syncNow();
    realHold();
    await settle();
    expect(heldPushes).toHaveLength(1);
    play(s, 900);
    heldPushes[0].answer();
    await sync;
    await settle();
    expect(writes).toBe(firstWrites + 1);
    otherDeviceWrites(3600);
    fire('visibilitychange');
    await settle();
    expect(s.getSnapshot().status).toBe('conflict');
  }, 30_000);
});

describe('a late failure belongs to its own cultivator (finding 2)', () => {
  it('a failed write for A, answered after switching to B, leaves B’s sync alone', async () => {
    const s = await device();
    await twoCultivators(s);
    play(s, 60);
    holdPushes = 1;
    const sync = s.syncNow();
    await settle();
    // Away from A, to B, while A's write is still out.
    await s.leaveCharacter();
    await s.playSlot(1);
    await settle();
    expect(s.getSnapshot().game!.state.player.name).toBe('B');
    const before = s.getSnapshot().sync;
    heldPushes[0].fail(new Error('Network down'));
    await sync;
    await settle();
    expect(s.getSnapshot().sync.state).toBe(before.state);
    expect(s.getSnapshot().sync.error).toBeNull();
  }, 30_000);

  it('signing out while a write is out: its failure shows nowhere', async () => {
    const s = await device();
    await make(s, 'A');
    play(s, 60);
    holdPushes = 1;
    const sync = s.syncNow();
    await settle();
    const out = s.signOut();
    await settle();
    heldPushes[0].fail(new Error('Network down'));
    await sync;
    await out;
    await settle();
    expect(s.getSnapshot().status).toBe('signedOut');
    expect(s.getSnapshot().sync).toEqual({ state: 'local', lastSyncedAt: null, error: null });
  }, 30_000);

  it('a write for A that lands after switching is remembered as A’s version', async () => {
    const s = await device();
    await twoCultivators(s);
    play(s, 60);
    holdPushes = 1;
    const sync = s.syncNow();
    await settle();
    await s.leaveCharacter();
    await s.playSlot(1);
    await settle();
    heldPushes[0].answer();
    await sync;
    expect(syncBase(0).stamp).toBe(account.get(0)!.stamp);
  }, 30_000);
});

describe('erasing the cloud copy (finding 3)', () => {
  it('finishes against the cultivator it began on, not the one switched to', async () => {
    const s = await device();
    await twoCultivators(s);
    holdDeletes = 1;
    const erase = s.deleteCloudSave();
    await settle();
    await s.leaveCharacter();
    await s.playSlot(1);
    await settle();
    play(s, 120); // B has changes of its own waiting
    const bBase = syncBase(1);
    heldDeletes[0].answer();
    expect(await erase).toBeNull();
    await settle();
    expect(account.has(0)).toBe(false);
    expect(account.has(1)).toBe(true);
    expect(syncBase(1).stamp).toBe(bBase.stamp);
    expect(syncBase(0).stamp).toBeNull();
    expect(s.getSnapshot().game!.state.player.name).toBe('B');
    expect(s.getSnapshot().sync.state).not.toBe('local');
  }, 30_000);

  it('an upload already on its way finishes first, and cannot put the copy back afterwards', async () => {
    const s = await device();
    await make(s, 'A');
    play(s, 60);
    holdPushes = 1;
    const sync = s.syncNow();
    await settle();
    const erase = s.deleteCloudSave();
    await settle();
    expect(account.has(0)).toBe(true); // the delete waits for the write
    heldPushes[0].answer();
    await sync;
    await vi.advanceTimersByTimeAsync(100);
    expect(await erase).toBeNull();
    expect(account.has(0)).toBe(false);
    // An autosave while nothing changed pushes nothing back.
    await vi.advanceTimersByTimeAsync(120_000);
    expect(account.has(0)).toBe(false);
  }, 30_000);
});
