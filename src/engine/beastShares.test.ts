import { describe, expect, it } from 'vitest';
import { ROOMS } from '../data/abode';
import { BEAST_SPECIES } from '../data/beasts';
import type { Modifier, ModifierKey } from '../data/types';

// El [FATE], 2026-11-09: a beast's and a room's stats "don't seem to scale properly as we progress".
// A flat combat stat is worth a great deal at Qi Refining and next to nothing later, so each one now
// comes with a share of the same stat that grows with the beast's level, as the bodies' and the
// Daos' flat bonuses do (data/flatShares.ts).

const SHARE_OF: Partial<Record<ModifierKey, ModifierKey>> = {
  physiqueFlat: 'physiquePct',
  qiShieldFlat: 'qiShieldPct',
  soulDefenseFlat: 'soulDefensePct',
  accuracyFlat: 'accuracyPct',
  evasionFlat: 'evasionPct',
  maxQiFlat: 'maxQiPct',
  qiRegenFlat: 'qiRegenPct',
  maxHpFlat: 'maxHpPct',
  attackFlat: 'attackPct',
  hpRegenFlat: 'hpRegenPct',
};

function missingShares(mods: Modifier[]): ModifierKey[] {
  return mods.filter((m) => SHARE_OF[m.key] && !mods.some((x) => x.key === SHARE_OF[m.key])).map((m) => m.key);
}

describe('flat stats that keep up', () => {
  it('every beast that gives a flat combat stat also gives a share of it', () => {
    for (const b of BEAST_SPECIES) expect(missingShares(b.perLevel), b.id).toEqual([]);
  });

  it('every abode room that gives a flat combat stat also gives a share of it', () => {
    for (const r of ROOMS) expect(missingShares(r.perLevel), r.id).toEqual([]);
  });
});
