import { describe, expect, it } from 'vitest';
import { SECRET_REALMS } from '../data/secretRealms';
import { luckCheckOdds } from './systems/opportunities';
import { sneakDifficulty } from './systems/secretRealm';

// A chance is a chance: never below nothing, never above certain. A secret realm's sneak read -16%
// on floor 21 (a player's screenshot), because its difficulty rose past 100% with no ceiling.

describe('chances stay between 0 and 100%', () => {
  it('a luck check, whatever the luck and however hard', () => {
    for (let luck = 0; luck <= 150; luck += 5) {
      for (let d = -0.5; d <= 2; d += 0.05) {
        const odds = luckCheckOdds(luck, d);
        expect(odds, `luck ${luck}, difficulty ${d}`).toBeGreaterThanOrEqual(0);
        expect(odds, `luck ${luck}, difficulty ${d}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('sneaking past a beast stays possible on the deepest floor of every realm', () => {
    const deepest = Math.max(...Object.values(SECRET_REALMS).map((r) => r.floors));
    expect(sneakDifficulty(deepest)).toBeLessThan(1);
    expect(luckCheckOdds(50, sneakDifficulty(deepest))).toBeGreaterThan(0.1);
  });
});
