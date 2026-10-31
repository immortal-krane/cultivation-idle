import { describe, expect, it } from 'vitest';
import { withShares } from '../data/flatShares';
import { growthTalent } from '../data/ownSect';
import { ALL_PHYSIQUES, FUSED_BODIES } from '../data/physiques';
import { RANKED_PHYSIQUES } from '../data/physiqueRanks';
import { PHYSIQUES } from '../data/roots';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { createInitialState } from './state';
import { nextLevelEta } from './systems/skills';

// What players asked for on 2026-10-31 (the earlier asks are in playerAsks.test.ts).

describe('a body keeps its worth at every realm (Max4, Mostnongenericname)', () => {
  it('brings a share of the stat with every flat combat bonus', () => {
    expect(withShares([{ key: 'physiqueFlat', value: 40 }, { key: 'maxHpPct', value: 20 }], 15)).toEqual([
      { key: 'physiqueFlat', value: 40 },
      { key: 'maxHpPct', value: 20 },
      { key: 'physiquePct', value: 15 },
    ]);
    expect(withShares([{ key: 'maxHpFlat', value: 40 }, { key: 'maxHpPct', value: 20 }], 10)).toContainEqual({ key: 'maxHpPct', value: 30 });
    expect(withShares([{ key: 'hpRegenFlat', value: 10 }], 20)).toContainEqual({ key: 'hpRegenPct', value: 2 });
    expect(withShares([{ key: 'cultivationPct', value: 10 }], 20)).toEqual([{ key: 'cultivationPct', value: 10 }]);
  });

  it('does so for every body that has one: forged, fused, ranked and born', () => {
    const flats = ['physiqueFlat', 'qiShieldFlat', 'soulDefenseFlat', 'accuracyFlat', 'evasionFlat', 'maxQiFlat', 'qiRegenFlat', 'hpRegenFlat'];
    const share = (k: string) => k.replace('Flat', 'Pct');
    const bodies = [
      ...ALL_PHYSIQUES.map((b) => ({ id: b.id, mods: b.fullModifiers })),
      ...FUSED_BODIES.map((b) => ({ id: b.id, mods: b.modifiers })),
      ...RANKED_PHYSIQUES.map((b) => ({ id: b.id, mods: b.modifiers })),
      ...PHYSIQUES.map((b) => ({ id: b.id, mods: b.modifiers })),
    ];
    for (const b of bodies) for (const m of b.mods) if (flats.includes(m.key)) expect(b.mods.some((x) => x.key === share(m.key)), `${b.id} ${m.key}`).toBe(true);
  });
});

describe('a better root climbs faster, but not by its whole worth (Durendal)', () => {
  it('makes a heavenly root half again as quick as a human one, and keeps the order', () => {
    expect(growthTalent('heavenly') / growthTalent('human')).toBeLessThanOrEqual(1.5);
    const order = ['pseudo', 'mixed', 'human', 'earth', 'variant', 'heavenly'] as const;
    for (let i = 1; i < order.length; i++) expect(growthTalent(order[i])).toBeGreaterThan(growthTalent(order[i - 1]));
  });
});

describe('a profession says when its next level comes (Mostnongenericname)', () => {
  it('only while you work it, at the pace you are working', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    const herb = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level === 1)!;
    g.state.action = null;
    expect(nextLevelEta(g, 'herbGathering')).toBeNull();
    g.state.action = { type: 'skill', actionId: herb.id, progressSec: 0 };
    const eta = nextLevelEta(g, 'herbGathering')!;
    expect(eta).toBeGreaterThan(0);
    expect(Number.isFinite(eta)).toBe(true);
    expect(nextLevelEta(g, 'mining')).toBeNull();
  });
});
