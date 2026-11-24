import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST, TECHNIQUES } from './combat';
import { artDps, FLOORED_ROLES } from './chapterFloor';
import { FAMILIES } from './techniqueFamilies';
import { catalogueTechniques } from './catalogueArts';
import { ladderTechniques } from './techniqueLadder';
import { PATHS } from './combat';

// Atyi and multi, 2026-11-22: a later chapter hit softer than an earlier one. The owner said raise them.

describe('chapters of a family', () => {
  it('none hits softer than a chapter of an earlier realm', () => {
    const low: string[] = [];
    for (const f of Object.values(FAMILIES)) {
      if (!FLOORED_ROLES.has(f.role)) continue;
      let bestBelow = 0;
      let bestHere = 0;
      let realm = -1;
      for (const id of f.chapters) {
        const t = TECHNIQUES[id];
        if (!t.damageMult) continue;
        if ((t.realm ?? 0) !== realm) {
          bestBelow = Math.max(bestBelow, bestHere);
          bestHere = 0;
          realm = t.realm ?? 0;
        }
        if (artDps(t) < bestBelow - 1e-9) low.push(`${t.name} (${f.key})`);
        bestHere = Math.max(bestHere, artDps(t));
      }
    }
    expect(low).toEqual([]);
  });

  it('every raised art says its new figure where it said the old one', () => {
    const pct = (m: number) => `${Math.round(m * 100)}%`;
    const wrong: string[] = [];
    for (const was of [...ladderTechniques(PATHS), ...catalogueTechniques()]) {
      const now = TECHNIQUES[was.id];
      if (!was.damageMult || now.damageMult === was.damageMult) continue;
      const hits = was.hits ?? 1;
      if (was.description.includes(pct(was.damageMult * hits)) && !now.description.includes(pct(now.damageMult! * hits))) wrong.push(was.name);
    }
    expect(wrong).toEqual([]);
  });

  it('the reported pair: Jade-Cored Charge no weaker than Puppet Lunge', () => {
    const lunge = TECHNIQUES.art_puppet_lunge;
    const jade = TECHNIQUE_LIST.find((t) => t.name === 'Jade-Cored Charge')!;
    expect(artDps(jade)).toBeGreaterThanOrEqual(artDps(lunge));
    // Its card says the figures it now has.
    expect(jade.description).toContain(`${Math.round(jade.damageMult! * 100)}%`);
  });
});
