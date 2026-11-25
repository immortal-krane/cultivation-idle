import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInitialState } from '../engine/state';

// Earlier copies of a cultivator (platform/backups.ts) under failure (bug sprint 2026-11-24,
// findings 4-6): a copy that failed to write, a run of failing autosaves, and two copies taken in one
// millisecond. IndexedDB is a small in-memory stand-in that can be told to fail its next writes.

type Rec = { id: string; key: string; at: number; data: string };
let rows = new Map<string, Rec>();
let failWrites = 0;

function request<T>(run: () => T) {
  const req: { result?: T; error?: Error; onsuccess?: () => void; onerror?: () => void } = {};
  queueMicrotask(() => {
    try {
      req.result = run();
      req.onsuccess?.();
    } catch (e) {
      req.error = e as Error;
      req.onerror?.();
    }
  });
  return req;
}

function fakeIndexedDB() {
  const db = {
    transaction(_store: string, mode = 'readonly') {
      const ops: (() => void)[] = [];
      // backups.ts tells a transaction from a request by its oncomplete: present, even before it is set.
      const tx: { oncomplete?: () => void; onerror?: () => void; onabort?: () => void; error?: Error; objectStore: () => unknown } = {
        oncomplete: undefined,
        objectStore: () => ({
          add(r: Rec) {
            ops.push(() => {
              if (rows.has(r.id)) throw new Error('ConstraintError');
              rows.set(r.id, structuredClone(r));
            });
          },
          put(r: Rec) {
            ops.push(() => void rows.set(r.id, structuredClone(r)));
          },
          delete(id: string) {
            ops.push(() => void rows.delete(id));
          },
          get: (id: string) => request(() => rows.get(id)),
          index: () => ({
            getAll: (key: string) => request(() => [...rows.values()].filter((r) => r.key === key)),
            getAllKeys: (key: string) => request(() => [...rows.values()].filter((r) => r.key === key).map((r) => r.id)),
          }),
        }),
      };
      setTimeout(() => {
        const failing = mode === 'readwrite' && ops.length > 0 && failWrites > 0;
        if (failing) {
          failWrites--;
          tx.error = new Error('QuotaExceededError');
          tx.onabort?.();
          return;
        }
        try {
          for (const op of ops) op();
          tx.oncomplete?.();
        } catch (e) {
          tx.error = e as Error;
          tx.onerror?.();
        }
      }, 0);
      return tx;
    },
  };
  return {
    open: () => {
      const req: { result?: unknown; onsuccess?: () => void; onupgradeneeded?: () => void } = {};
      queueMicrotask(() => {
        req.result = db;
        req.onsuccess?.();
      });
      return req;
    },
  };
}

const KEY = 'ascendant-dao:u1:0';
const HOUR = 60 * 60 * 1000;
const T0 = Date.parse('2026-11-24T08:00:00Z');

async function fresh() {
  vi.resetModules();
  rows = new Map();
  failWrites = 0;
  vi.stubGlobal('indexedDB', fakeIndexedDB());
  return import('./backups');
}
function cultivator(playSec: number) {
  const s = createInitialState(1, T0);
  s.player.name = 'Disposable';
  s.playSec = playSec;
  return s;
}

beforeEach(() => {
  vi.unstubAllGlobals();
});

describe('a copy that could not be written (finding 4)', () => {
  it('is tried again at the next ordinary save, not an hour later', async () => {
    const b = await fresh();
    failWrites = 1;
    expect(await b.keepBackup(KEY, cultivator(10), false, T0)).toBe(false);
    expect(await b.listBackups(KEY)).toHaveLength(0);
    // Storage works again; an ordinary save a minute later makes the missing copy.
    expect(await b.keepBackup(KEY, cultivator(70), false, T0 + 60_000)).toBe(true);
    expect(await b.listBackups(KEY)).toHaveLength(1);
  });

  it('a copy that was kept still stops another within the hour', async () => {
    const b = await fresh();
    expect(await b.keepBackup(KEY, cultivator(10), false, T0)).toBe(true);
    expect(await b.keepBackup(KEY, cultivator(70), false, T0 + 60_000)).toBe(false);
    expect(await b.keepBackup(KEY, cultivator(70), false, T0 + HOUR + 1)).toBe(true);
    expect(await b.listBackups(KEY)).toHaveLength(2);
  });
});

describe('a run of failing saves (finding 5)', () => {
  it('keeps one emergency copy and the earlier history, then a new copy for a new failure', async () => {
    const b = await fresh();
    // Four hours of good saves: four hourly copies.
    for (let h = 0; h < 4; h++) expect(await b.backupAfterSave(KEY, cultivator(h * 3600), true, T0 + h * HOUR + 1)).toBe(true);
    const history = (await b.listBackups(KEY)).map((c) => c.at);
    expect(history).toHaveLength(4);

    // The save starts failing: one emergency copy at once, then every 15 s autosave fails for 10 minutes.
    const failAt = T0 + 3 * HOUR + 30 * 60_000;
    expect(await b.backupAfterSave(KEY, cultivator(99_000), false, failAt)).toBe(true);
    for (let i = 1; i <= 40; i++) await b.backupAfterSave(KEY, cultivator(99_000 + i * 15), false, failAt + i * 15_000);
    const during = (await b.listBackups(KEY)).map((c) => c.at);
    expect(during).toHaveLength(5);
    expect(during).toContain(failAt);
    for (const at of history) expect(during).toContain(at);

    // It recovers, then fails again later: the new failure is captured at once.
    await b.backupAfterSave(KEY, cultivator(100_000), true, failAt + 20 * 60_000);
    const again = failAt + 25 * 60_000;
    expect(await b.backupAfterSave(KEY, cultivator(100_300), false, again)).toBe(true);
    expect((await b.listBackups(KEY))[0].at).toBe(again);
  });

  it('an emergency copy that could not be written is tried again on the next failure', async () => {
    const b = await fresh();
    failWrites = 1;
    expect(await b.backupAfterSave(KEY, cultivator(10), false, T0)).toBe(false);
    expect(await b.backupAfterSave(KEY, cultivator(25), false, T0 + 15_000)).toBe(true);
  });
});

describe('two copies in one millisecond (finding 6)', () => {
  it('are both kept and both restorable, as when an import protects the save it replaces', async () => {
    const b = await fresh();
    expect(await b.keepBackup(KEY, cultivator(111), true, T0)).toBe(true);
    expect(await b.keepBackup(KEY, cultivator(222), true, T0)).toBe(true);
    const copies = await b.listBackups(KEY);
    expect(copies).toHaveLength(2);
    expect(new Set(copies.map((c) => c.id)).size).toBe(2);
    const data = await Promise.all(copies.map((c) => b.backupData(c.id)));
    expect(data.every((d) => typeof d === 'string' && d.length > 0)).toBe(true);
    expect(new Set(data).size).toBe(2);
  });
});

describe('reading the copies (the interface review, 2026-11-24, finding 2)', () => {
  it('says a failed read apart from a device with no copies, and finds them again once it can', async () => {
    const b = await fresh();
    expect(await b.readBackups(KEY)).toEqual({ ok: true, copies: [] });
    expect(await b.keepBackup(KEY, cultivator(10), true, T0)).toBe(true);
    // The browser refuses its storage this once: a failure, never "none".
    const working = (globalThis as { indexedDB?: unknown }).indexedDB;
    vi.resetModules();
    vi.stubGlobal('indexedDB', {
      open: () => {
        const req: { error?: Error; onerror?: () => void } = {};
        queueMicrotask(() => {
          req.error = new Error('UnknownError');
          req.onerror?.();
        });
        return req;
      },
    });
    const refused = await import('./backups');
    expect(await refused.readBackups(KEY)).toEqual({ ok: false });
    // Storage back: the copy kept before is still there.
    vi.resetModules();
    vi.stubGlobal('indexedDB', working);
    const again = await import('./backups');
    const got = await again.readBackups(KEY);
    expect(got.ok && got.copies).toHaveLength(1);
  });
});
