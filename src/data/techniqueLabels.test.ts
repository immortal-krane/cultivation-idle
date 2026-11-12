import { describe, expect, it } from 'vitest';
import { MASTERY_TIERS, TECHNIQUE_LIST } from './combat';
import { howToLearn, pavilionFloor } from './techniqueSources';
import { masteredBuff, masteryEffectMult } from '../engine/systems/combat';

// Release 1 of the technique overhaul (2026-11-11): every art says honestly where it stands.

describe('technique labels', () => {
  it('every art has its own realm', () => {
    expect(TECHNIQUE_LIST.filter((t) => t.realm === undefined).map((t) => t.id)).toEqual([]);
  });

  it('no name repeats a word, and no two arts share a name', () => {
    expect(TECHNIQUE_LIST.filter((t) => /\b(\w+) \1\b/i.test(t.name)).map((t) => t.name)).toEqual([]);
    const seen = new Map<string, string>();
    for (const t of TECHNIQUE_LIST) {
      expect(seen.get(t.name), `${t.name}: ${seen.get(t.name)} and ${t.id}`).toBeUndefined();
      seen.set(t.name, t.id);
    }
  });

  it('a card names the Scripture Pavilion only when the Pavilion shelves the art', () => {
    for (const t of TECHNIQUE_LIST) expect(howToLearn(t).includes('Pavilion'), t.id).toBe(pavilionFloor(t.id) !== null);
  });

  it('a stance grows with mastery, and a drawback does not', () => {
    const top = masteryEffectMult(MASTERY_TIERS.length - 1);
    expect(masteredBuff([{ key: 'attackPct', value: 10 }, { key: 'maxHpPct', value: -5 }], top)).toEqual([
      { key: 'attackPct', value: 10 * top },
      { key: 'maxHpPct', value: -5 },
    ]);
  });
});
