import { describe, expect, it } from 'vitest';
import { BOND_PERKS, BOND_PER_LEVEL_SQ, COMPANION_BY_ID, ETERNAL_VOW_LEVEL, ONE_ROAD_PCT, ownGift } from '../data/companions';
import { layersOf } from './modifiers';
import { RIVALS } from '../data/rivals';
import { Game } from './game';
import { createInitialState } from './state';
import { bondLevel, companionModifierSources } from './systems/companions';

// The deeper bond perks: something at every level of the bond, and a gift that is the person's own.

function bound(level: number, partner = 'huaLian'): Game {
  const g = new Game(createInitialState(77, 0), 'test');
  g.createCharacter({
    name: 'Partner',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.companions.partner = partner;
  g.state.companions.dualCultivation = false;
  g.state.companions.bond = (level - 1) ** 2 * BOND_PER_LEVEL_SQ;
  g.invalidate();
  return g;
}

describe('deeper bond perks', () => {
  it('give something at every level of the bond', () => {
    const levels = new Set(BOND_PERKS.map((p) => p.level));
    for (let l = 1; l <= ETERNAL_VOW_LEVEL; l++) expect(levels.has(l), `level ${l}`).toBe(true);
  });

  it('open as the bond deepens, and count apart from dual cultivation', () => {
    const low = bound(1);
    expect(bondLevel(low.state)).toBe(1);
    const high = bound(9);
    expect(bondLevel(high.state)).toBe(9);
    expect(companionModifierSources(high.state).length).toBeGreaterThan(companionModifierSources(low.state).length);
    // The bond's rates are a layer of their own (Bonds of the heart): Two Daos, One Road is in it.
    const bonds = (g: Game) => layersOf(g.mods(), 'cultivationPct').layers.find((l) => l.layer === 'bonds')?.pct ?? 0;
    expect(bonds(high)).toBeGreaterThanOrEqual(bonds(low) + ONE_ROAD_PCT);
    expect(high.mods().cultivationPct).toBeGreaterThan(low.mods().cultivationPct);
    expect(high.mods().breakthroughChance).toBeGreaterThanOrEqual(low.mods().breakthroughChance + 3);
  });

  it('their own gift is theirs: the herbalist’s is a harvest, the oracle’s is fortune', () => {
    expect(ownGift(COMPANION_BY_ID.huaLian).key).toBe('gatherYieldPct');
    expect(ownGift(COMPANION_BY_ID.shenYue).key).toBe('opportunityChancePct');
    for (const r of RIVALS.filter((x) => COMPANION_BY_ID[x.id])) expect(ownGift(COMPANION_BY_ID[r.id]).value, r.id).toBeGreaterThan(0);
    const g = bound(5, 'huaLian');
    expect(g.mods().gatherYieldPct).toBeGreaterThanOrEqual(10);
  });
});
