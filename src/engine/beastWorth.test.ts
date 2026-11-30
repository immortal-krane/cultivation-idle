import { describe, expect, it } from 'vitest';
import { BEAST_BY_ID, BEAST_SPECIES } from '../data/beasts';
import { BEAST_WORTH, BEAST_WORTH_FLOOR, beastWorth, beastWorthTarget } from '../data/beastWorth';

// Roadmap stage 56, "a pass over every pet, moth against fox first" (Xardio, Legion): every beast
// grows to the same cap, so a later beast must give more per level than an early one.

describe('every beast is worth its taming level', () => {
  it('every stat a beast gives has a weight on the scale', () => {
    for (const b of BEAST_SPECIES) for (const m of b.perLevel) expect(BEAST_WORTH[m.key], `${b.id} ${m.key}`).toBeDefined();
  });

  it('no beast falls far under what its taming level should give', () => {
    const short = BEAST_SPECIES.filter((b) => beastWorth(b.perLevel) < BEAST_WORTH_FLOOR * beastWorthTarget(b.tamingLevel)).map((b) => b.id);
    expect(short).toEqual([]);
  });

  it('the lantern moth gives more per level than the cloud fox', () => {
    expect(beastWorth(BEAST_BY_ID.lanternMoth.perLevel)).toBeGreaterThan(beastWorth(BEAST_BY_ID.cloudFox.perLevel) * 1.1);
  });
});
