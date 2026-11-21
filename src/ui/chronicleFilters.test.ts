import { describe, expect, it } from 'vitest';
import { logShown } from './chronicleFilters';

// WhirlyKing, 2026-11-20: Perfection crafts every batch filled the Chronicle and its notices.

describe('fine crafts in the Chronicle', () => {
  it('show under All and Finds, and can be kept out entirely', () => {
    expect(logShown('all', 'craft')).toBe(true);
    expect(logShown('loot', 'craft')).toBe(true);
    expect(logShown('progress', 'craft')).toBe(false);
    expect(logShown('all', 'craft', false)).toBe(false);
    // Real finds stay, whatever the setting.
    expect(logShown('all', 'loot', false)).toBe(true);
  });
});
