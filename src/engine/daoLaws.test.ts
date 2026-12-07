// Dao Laws (data/daoLaws.ts, docs/PROGRESSION_REWORK.md batch 3): only genuine surplus gathers, a Law
// is debited once as previewed, and each Law's deed does what it says and no more.
import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER, DAO_CATEGORIES, MAX_DAO_LEVEL, UNIQUE_DAOS, daoOpen } from '../data/daos';
import { DAO_LAW_BY_ID, LAW_HOUR, lawLearnCost, lawUseCost, WOOD_LAW_MULT } from '../data/daoLaws';
import { CROPS } from '../data/farming';
import { Game } from './game';
import { createInitialState, type GameState } from './state';
import { deserialize, serialize } from './save';
import { gainInsightSpilling, insightIsSurplus } from './systems/dao';
import { fireLawLift, lawDeedPreview, lawSurplus, learnLawBlocker, noteRoadSailed } from './systems/daoLaws';
import { harvest } from './systems/farming';
import { itemCount } from './systems/inventory';

function game(realm = 12): Game {
  const g = new Game(createInitialState(1, 0), 'test');
  g.save = () => {};
  g.createCharacter({ name: 'Tester', root: { grade: 'heavenly', elements: [{ element: 'wood', purity: 80 }] } as never, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.save = () => {};
  g.state.player.realm = realm;
  return g;
}

/** Every Dao open to the realm at Unity, as a mastered cultivator's are. */
function master(s: GameState): void {
  for (const id of ALL_DAO_ORDER) if (s.daos[id] && daoOpen(s.player.realm, id)) Object.assign(s.daos[id], { level: MAX_DAO_LEVEL, percent: 0 });
}

const open = (s: GameState) => ALL_DAO_ORDER.filter((id) => s.daos[id] && daoOpen(s.player.realm, id));

describe('surplus insight gathers only when nothing can learn it', () => {
  it('a mastered save from before the Laws starts gathering, raised by its insight bonuses', () => {
    const g = game();
    master(g.state);
    delete g.state.legacy.daoLaw;
    expect(insightIsSurplus(g.state)).toBe(true);
    gainInsightSpilling(g, null, 1000);
    expect(lawSurplus(g.state)).toBeCloseTo(1000 * (1 + g.mods().insightPct / 100), 0);
  });

  it('a Dao below Unity, even full at its bottleneck, means it is not surplus', () => {
    const g = game();
    master(g.state);
    const one = open(g.state)[0];
    Object.assign(g.state.daos[one], { level: MAX_DAO_LEVEL - 1, percent: 100 });
    expect(insightIsSurplus(g.state)).toBe(false);
    gainInsightSpilling(g, null, 1000);
    expect(lawSurplus(g.state)).toBe(0);
  });

  it('a newly opened kind of Dao stops the surplus until it too is mastered', () => {
    const g = game(0);
    // The first realm a later category opens at.
    const later = [...DAO_CATEGORIES].map((c) => c.opensAt).filter((r) => r > 0).sort((a, b) => a - b)[0];
    g.state.player.realm = later - 1;
    master(g.state);
    expect(insightIsSurplus(g.state)).toBe(true);
    g.state.player.realm = later;
    expect(insightIsSurplus(g.state)).toBe(false);
  });

  it('your own Dao, still learning, takes it first', () => {
    const g = game();
    master(g.state);
    g.state.uniqueDao.id = UNIQUE_DAOS[0].id;
    expect(insightIsSurplus(g.state)).toBe(false);
    g.state.uniqueDao.level = MAX_DAO_LEVEL;
    expect(insightIsSurplus(g.state)).toBe(true);
  });
});

describe('learning and wearing a Law', () => {
  it('the price shown is the price taken, once; short of it, nothing is spent', () => {
    const g = game();
    const cost = lawLearnCost(DAO_LAW_BY_ID.wood);
    expect(cost).toBe(DAO_LAW_BY_ID.wood.learnHours * LAW_HOUR);
    g.state.legacy.daoLaw = { surplus: cost - 1, learned: [], worn: null, charges: {}, roads: [] };
    expect(learnLawBlocker(g.state, 'wood')).toMatch(/Needs/);
    g.learnDaoLaw('wood');
    expect(lawSurplus(g.state)).toBe(cost - 1);
    g.state.legacy.daoLaw.surplus = cost + 50;
    g.learnDaoLaw('wood');
    g.learnDaoLaw('wood');
    expect(lawSurplus(g.state)).toBe(50);
    expect(g.state.legacy.daoLaw.worn).toBe('wood');
  });

  it('kept through a reload and into the next life', () => {
    const g = game();
    g.state.legacy.daoLaw = { surplus: 123, learned: ['fire'], worn: 'fire', charges: { fire: 2 }, roads: [] };
    const back = deserialize(serialize(g.state));
    expect(back.legacy.daoLaw).toEqual(g.state.legacy.daoLaw);
    g.endLife();
    g.reincarnate();
    expect(g.state.legacy.daoLaw?.learned).toEqual(['fire']);
    expect(g.state.legacy.daoLaw?.surplus).toBe(123);
  });
});

describe('the deeds', () => {
  it('Wood: the next harvest bears twice over, once, and only while Wood is worn', () => {
    const g = game();
    g.state.skills.farming.xp = 1e12;
    const crop = CROPS[0];
    const ripe = () => {
      g.state.farming.plots[0] = { crop: crop.id, growthSec: 1e9, fertilized: false };
    };
    g.state.legacy.daoLaw = { surplus: lawUseCost(DAO_LAW_BY_ID.wood) * 2, learned: ['wood', 'fire'], worn: 'wood', charges: {}, roads: [] };
    const preview = lawDeedPreview(g.state)!;
    expect(preview.blocker).toBeNull();
    g.useDaoLaw();
    expect(lawSurplus(g.state)).toBeCloseTo(lawUseCost(DAO_LAW_BY_ID.wood) * 2 - preview.cost);
    // Worn elsewhere, the deed waits.
    g.wearDaoLaw('fire');
    ripe();
    harvest(g, 0);
    expect(g.state.legacy.daoLaw.charges.wood).toBe(1);
    g.wearDaoLaw('wood');
    const before = itemCount(g.state, crop.harvest);
    ripe();
    harvest(g, 0);
    const got = itemCount(g.state, crop.harvest) - before;
    expect(g.state.legacy.daoLaw.charges.wood).toBe(0);
    expect(got).toBeGreaterThanOrEqual(crop.yield[0] * WOOD_LAW_MULT - 1);
  });

  it('Fire: a grade finer when one is there to reach, and kept when there is none', () => {
    const g = game();
    g.state.legacy.daoLaw = { surplus: 0, learned: ['fire'], worn: 'fire', charges: { fire: 1 }, roads: [] };
    // At the top (or your cap), nothing to reach: the deed waits.
    expect(fireLawLift(g.state, 3, 3)).toBe(3);
    expect(g.state.legacy.daoLaw.charges.fire).toBe(1);
    expect(fireLawLift(g.state, 1, 3)).toBe(2);
    expect(g.state.legacy.daoLaw.charges.fire).toBe(0);
    expect(fireLawLift(g.state, 1, 3)).toBe(1);
  });

  it('Space: only a road sailed before, half the voyage left behind, debited once', () => {
    const g = game();
    const now = 1_000_000_000;
    g.state.legacy.expeditions = [{ from: 'a', to: 'b', toRegion: 'Far Reach', fromStage: 1, depart: now - 3600_000, back: now + 10 * 3600_000 }];
    g.state.legacy.daoLaw = { surplus: lawUseCost(DAO_LAW_BY_ID.space), learned: ['space'], worn: 'space', charges: {}, roads: [] };
    expect(lawDeedPreview(g.state, now)!.blocker).toMatch(/sailed home/);
    noteRoadSailed(g.state, 'a', 'Far Reach');
    const p = lawDeedPreview(g.state, now)!;
    expect(p.blocker).toBeNull();
    expect(p.does).toMatch(/5\.0 hours sooner/);
  });
});
