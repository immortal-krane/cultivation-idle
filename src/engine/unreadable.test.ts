import { beforeAll, describe, expect, it } from 'vitest';
import { importString, listLocalSlots, loadFromStorage, saveToStorage, storageKeyFor, unreadableExport, unreadableKeyFor } from './save';
import { createInitialState } from './state';

// A save this browser cannot read is set aside, not lost (save.ts, loadFromStorage). A player on
// itch lost everything to an update; whatever the cause, starting afresh must never write over the
// only copy of a save.

beforeAll(() => {
  const store = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  };
});

describe('a save that cannot be read', () => {
  it('is kept aside when it fails to load, and survives the fresh game saved over it', () => {
    const key = storageKeyFor('local', 0);
    localStorage.setItem(key, '{"version": 35, "broken');
    expect(loadFromStorage(key)).toBeNull();
    expect(localStorage.getItem(unreadableKeyFor(key))).toBe('{"version": 35, "broken');
    saveToStorage(createInitialState(1, 0), key);
    expect(loadFromStorage(key)).not.toBeNull();
    expect(localStorage.getItem(unreadableKeyFor(key))).toBe('{"version": 35, "broken');
    // Not taken for a slot of its own.
    expect(listLocalSlots('local')).toEqual([0]);
  });

  it('can be exported, and a readable one set aside imports again', () => {
    const key = storageKeyFor('local', 1);
    const good = createInitialState(7, 0);
    good.player.name = 'Kept';
    localStorage.setItem(unreadableKeyFor(key), JSON.stringify(good));
    expect(importString(unreadableExport(key)!).player.name).toBe('Kept');
    expect(unreadableExport(storageKeyFor('local', 9))).toBeNull();
  });
});
