import { beforeAll, describe, expect, it } from 'vitest';
import { firstFreeSlot, MAX_SLOTS, type SlotSummary } from './cloudSaves';
import { listLocalSlots, saveToStorage, storageKeyFor, clearStorage } from '../engine/save';
import { createInitialState } from '../engine/state';

// Multiple cultivators on one account. See docs/SPEC.md (M12).
//
// The suite runs in node, which has no localStorage, and the save layer swallows that by design so
// the game keeps running where storage is blocked. A small in-memory stand-in lets these tests
// exercise the real code path instead of the silent fallback.
beforeAll(() => {
  const store = new Map<string, string>();
  const stub = {
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  };
  (globalThis as { localStorage?: unknown }).localStorage = stub;
});

const summary = (slot: number): SlotSummary => ({
  slot,
  name: `C${slot}`,
  realm: 0,
  stage: 0,
  playSec: 0,
  updatedAt: 0,
});

describe('character slots', () => {
  it('a save key is per account and per slot, so two cultivators never share one', () => {
    expect(storageKeyFor('user-a', 0)).toBe('ascendant-dao:user-a:0');
    expect(storageKeyFor('user-a', 3)).toBe('ascendant-dao:user-a:3');
    expect(storageKeyFor('user-a', 0)).not.toBe(storageKeyFor('user-b', 0));
    expect(storageKeyFor('user-a', 0)).not.toBe(storageKeyFor('user-a', 1));
  });

  it('the first free slot fills gaps rather than always appending', () => {
    expect(firstFreeSlot([])).toBe(0);
    expect(firstFreeSlot([summary(0), summary(1)])).toBe(2);
    // A deleted middle slot is reused.
    expect(firstFreeSlot([summary(0), summary(2)])).toBe(1);
  });

  it('a full account has no free slot, and says so instead of overwriting', () => {
    const full = Array.from({ length: MAX_SLOTS }, (_, i) => summary(i));
    expect(firstFreeSlot(full)).toBeNull();
  });

  it('local slots are listed per account, and one account cannot see another', () => {
    const a = createInitialState(1, 0);
    a.created = true;
    saveToStorage(a, storageKeyFor('acct-a', 0));
    saveToStorage(a, storageKeyFor('acct-a', 2));
    saveToStorage(a, storageKeyFor('acct-b', 0));

    expect(listLocalSlots('acct-a')).toEqual([0, 2]);
    expect(listLocalSlots('acct-b')).toEqual([0]);
    expect(listLocalSlots('acct-c')).toEqual([]);

    clearStorage(storageKeyFor('acct-a', 0));
    expect(listLocalSlots('acct-a')).toEqual([2]);

    clearStorage(storageKeyFor('acct-a', 2));
    clearStorage(storageKeyFor('acct-b', 0));
  });

  it('deleting one cultivator leaves the others alone', () => {
    const state = createInitialState(2, 0);
    state.created = true;
    for (const slot of [0, 1, 2]) saveToStorage(state, storageKeyFor('acct-d', slot));
    expect(listLocalSlots('acct-d')).toEqual([0, 1, 2]);

    clearStorage(storageKeyFor('acct-d', 1));
    expect(listLocalSlots('acct-d')).toEqual([0, 2]);

    for (const slot of [0, 2]) clearStorage(storageKeyFor('acct-d', slot));
  });

  it('an existing single-character account keeps slot 0, so nothing is lost', () => {
    // This is what every current player looks like: one save, at slot 0.
    const existing = createInitialState(3, 0);
    existing.created = true;
    existing.player.name = 'xiao feng';
    saveToStorage(existing, storageKeyFor('acct-e', 0));

    expect(listLocalSlots('acct-e')).toEqual([0]);
    expect(firstFreeSlot([summary(0)])).toBe(1);

    clearStorage(storageKeyFor('acct-e', 0));
  });
});
