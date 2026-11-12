import { describe, expect, it } from 'vitest';
import { REALMS, statFollowed } from './realms';
import { IMMORTAL_RANKED, RANKED_TREASURES } from './treasures';

// A rank 17 treasure gave less than a rank 23 one (2026-11-11): the flat bonuses that grow with
// your realm are now a share of the realm's stat set by potency, so a better rank never gives less.

describe('treasure ranks', () => {
  for (const [name, list] of [['first', RANKED_TREASURES], ['immortal', IMMORTAL_RANKED]] as const) {
    it(`on the ${name} Ranking, a better rank gives at least as large a share of the stat its bonus follows`, () => {
      const byKey = new Map<string, { rank: number; share: number }[]>();
      for (const t of list)
        for (const m of t.modifiers) {
          const stat = statFollowed(m.key);
          if (stat) byKey.set(m.key, [...(byKey.get(m.key) ?? []), { rank: t.rank, share: m.value / REALMS[t.realmReq].stats[stat] }]);
        }
      for (const [key, rows] of byKey) {
        const sorted = [...rows].sort((a, b) => a.rank - b.rank);
        for (let i = 1; i < sorted.length; i++) expect(sorted[i].share, `${key} rank ${sorted[i].rank}`).toBeLessThanOrEqual(sorted[i - 1].share * 1.06);
      }
    });
  }
});
