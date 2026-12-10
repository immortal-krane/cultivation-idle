import { describe, expect, it } from 'vitest';
import { PERK_BY_ID, TREE, TURNING_PCT } from '../data/legacy';
import { Game } from './game';
import { createInitialState } from './state';
import { buyPerk, effectiveLifespan, lifeStatus, perkBuyCheck, perkRank } from './systems/legacy';
import { imprintRoute, legacyTotals, masteryCost } from './systems/legacyPlan';

// Roadmap stage 39, release 2: the Legacy and Imprint Tree planners (review F30, topics 25 and 27)
// and the Character page's reading of a lifespan (topic 30).

function made(seed = 4): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

describe('the legacy bonuses together (F30)', () => {
  it('multiplies past lives by the wheel: +50% and +4% is +56%, not +54%', () => {
    const g = made();
    g.state.legacy.perks.cultivationMemory = 10; // +50% cultivation, past lives
    g.state.legacy.lifetime.turned = 1; // +4%, the wheel
    const cult = legacyTotals(g.state).find((t) => t.key === 'cultivationPct')!;
    expect(TURNING_PCT).toBe(4);
    expect(cult.value).toBeCloseTo(56, 6);
    expect(cult.layers.map((l) => l.pct).sort((a, b) => a - b)).toEqual([4, 50]);
  });

  it('agrees with what the game itself applies', () => {
    const g = made();
    g.state.legacy.perks.cultivationMemory = 10;
    g.state.legacy.lifetime.turned = 3;
    g.invalidate();
    const cult = legacyTotals(g.state).find((t) => t.key === 'cultivationPct')!;
    // Nothing else in a fresh life adds cultivation, so the game's total is the legacy's.
    const game = g.mods().cultivationPct;
    expect(cult.value).toBeCloseTo(game, 6);
  });
});

describe('the Imprint Tree route planner', () => {
  it('for every node, buying the planned route costs exactly what it says, in an order the tree allows', () => {
    // A node hidden until enough is engraved (Master of the 3000 Daos) is not on the board to plan for.
    for (const node of TREE.filter((n) => !n.hiddenUntil)) {
      const g = made();
      g.state.legacy.imprints = 1e9;
      const route = imprintRoute(g.state, node.perk)!;
      expect(route.steps.at(-1)!.perk).toBe(node.perk);
      const before = g.state.legacy.imprints;
      for (const step of route.steps) {
        expect(perkBuyCheck(g.state, step.perk).ok, `${node.perk}: ${step.perk} not open in the planned order`).toBe(true);
        expect(buyPerk(g, step.perk)).toBe(true);
      }
      expect(before - g.state.legacy.imprints, node.perk).toBe(route.cost);
      expect(perkRank(g.state, node.perk)).toBe(1);
    }
  });

  it('keystones that need both parents plan both; an engraved node plans only its next rank', () => {
    const g = made();
    const keystone = TREE.find((n) => n.needs === 'all' && n.from.length > 1)!;
    const route = imprintRoute(g.state, keystone.perk)!;
    for (const f of keystone.from) expect(route.steps.some((s) => s.perk === f)).toBe(true);

    g.state.legacy.perks.cultivationMemory = 2;
    const next = imprintRoute(g.state, 'cultivationMemory')!;
    expect(next.steps).toEqual([{ perk: 'cultivationMemory', rank: 3, cost: next.cost }]);
    g.state.legacy.perks.cultivationMemory = PERK_BY_ID.cultivationMemory.maxRank;
    expect(imprintRoute(g.state, 'cultivationMemory')).toBeNull();
    expect(masteryCost(g.state, 'cultivationMemory')).toBe(0);
  });
});

describe('a lifespan at a glance', () => {
  it('reads healthy, late, exhausted and the years to the end', () => {
    const g = made();
    const mods = g.mods();
    const span = effectiveLifespan(g.state, mods);
    g.state.player.ageYears = span * 0.5;
    expect(lifeStatus(g.state, mods).stage).toBe('healthy');
    g.state.player.ageYears = span * 0.95;
    expect(lifeStatus(g.state, mods).stage).toBe('late');
    g.state.player.ageYears = span * 1.05;
    const late = lifeStatus(g.state, mods);
    expect(late.stage).toBe('exhausted');
    expect(late.untilExhausted).toBe(0);
    expect(late.untilDeath).toBeCloseTo(late.deathAge - span * 1.05, 6);
  });
});

describe('the soul says what is engraved apart from the rest (tree review 2026-11-14)', () => {
  it('engraved totals leave out the wheel, an Echo and a Vow', () => {
    const g = made();
    g.state.legacy.perks.cultivationMemory = 2; // +10%, engraved
    g.state.legacy.lifetime.turned = 2; // +8%, the wheel
    const engraved = legacyTotals(g.state, (k) => k === 'engraved').find((t) => t.key === 'cultivationPct')!;
    expect(engraved.value).toBeCloseTo(10, 6);
    expect(legacyTotals(g.state).find((t) => t.key === 'cultivationPct')!.value).toBeCloseTo(18.8, 6);
  });
});
