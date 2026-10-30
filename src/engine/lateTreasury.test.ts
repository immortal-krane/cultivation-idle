import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { COMMON_TREASURY, SECT_RANKS } from '../data/sects';

// The late treasury: every rank of a sect has something on its shelf, up to Sect Ancestor.

describe('the late sect treasury', () => {
  it('stocks something at every rank, all of it real', () => {
    for (let rank = 0; rank < SECT_RANKS.length; rank++) {
      expect(COMMON_TREASURY.some((e) => e.rank === rank), SECT_RANKS[rank].name).toBe(true);
    }
    for (const e of COMMON_TREASURY) expect(ITEMS[e.itemId], e.itemId).toBeDefined();
  });
});
