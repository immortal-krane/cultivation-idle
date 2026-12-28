import { afterEach, describe, expect, it, vi } from 'vitest';
import { foldForNewcomer, getSettings, NEWCOMER_FOLDED, updateSettings } from './settings';

// A first cultivator starts with the long sidebar groups folded; anyone who has played keeps theirs.
function storage(start: Record<string, string> = {}) {
  const map = new Map(Object.entries(start));
  vi.stubGlobal('localStorage', { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) });
  return map;
}

describe('foldForNewcomer', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('leaves an account with other cultivators, and a device with settings, as they are', () => {
    const map = storage();
    foldForNewcomer(1);
    expect(getSettings().navFolded).toEqual([]);
    expect(map.size).toBe(0);
    storage({ 'ascendant-dao:settings:v1': '{}' });
    foldForNewcomer(0);
    expect(getSettings().navFolded).toEqual([]);
  });

  it('folds for a first cultivator, without pinning what follows the device', () => {
    const map = storage();
    foldForNewcomer(0);
    expect(getSettings().navFolded).toEqual(NEWCOMER_FOLDED);
    const stored = JSON.parse(map.get('ascendant-dao:settings:v1')!);
    expect(stored.navFolded).toEqual(NEWCOMER_FOLDED);
    expect(stored).not.toHaveProperty('reducedMotion');
    expect(stored).not.toHaveProperty('lightWalk');
    updateSettings({ navFolded: [] });
  });
});
