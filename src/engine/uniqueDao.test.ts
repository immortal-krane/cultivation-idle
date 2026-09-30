import { describe, expect, it } from 'vitest';
import { DAO_PERCENT_MAX, MAX_DAO_LEVEL, UNIQUE_DAOS, UNIQUE_LEVEL_REALM_REQ } from '../data/daos';
import type { ModifierKey } from '../data/types';
import { Game } from './game';
import { createInitialState } from './state';
import { gainInsight, uniqueBreakthroughPreview, uniqueDaoBlocker } from './systems/dao';

// Unique Daos (data/daos.ts): two Daos at Unity fuse into one of your own, one a life.

function newGame(): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({
    name: 'Sage',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }, { element: 'earth', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  game.state.action = null;
  return game;
}

const master = (g: Game, ...ids: (keyof Game['state']['daos'])[]) => {
  for (const id of ids) g.state.daos[id] = { ...g.state.daos[id], level: MAX_DAO_LEVEL, percent: 0 };
};

describe('unique Daos', () => {
  it('each is fused from two different Daos, no pair twice, and gives something', () => {
    const pairs = UNIQUE_DAOS.map((d) => [...d.parents].sort().join('+'));
    expect(new Set(pairs).size).toBe(pairs.length);
    for (const d of UNIQUE_DAOS) {
      expect(d.parents[0]).not.toBe(d.parents[1]);
      expect(d.perLevel.length).toBeGreaterThan(0);
      for (const m of d.perLevel) expect(typeof (m.key as ModifierKey)).toBe('string');
    }
  });

  it('needs both halves at Unity with the Dao', () => {
    const g = newGame();
    master(g, 'fire');
    expect(uniqueDaoBlocker(g.state, 'ashRebirth')).toMatch(/Dao of Wood/);
    master(g, 'wood');
    expect(uniqueDaoBlocker(g.state, 'ashRebirth')).toBeNull();
  });

  it('one a life: once taken, no other can be', () => {
    const g = newGame();
    master(g, 'fire', 'wood', 'water');
    expect(g.takeUniqueDao('ashRebirth')).toBe(true);
    expect(g.state.uniqueDao.id).toBe('ashRebirth');
    expect(g.takeUniqueDao('endlessSpring')).toBe(false);
    expect(uniqueDaoBlocker(g.state, 'endlessSpring')).toMatch(/for this life/);
  });

  it('insight a mastered Dao can no longer hold flows into your own', () => {
    const g = newGame();
    master(g, 'fire', 'wood');
    g.takeUniqueDao('ashRebirth');
    gainInsight(g, 'fire', 500);
    expect(g.state.uniqueDao.percent).toBeGreaterThan(0);
  });

  it('its levels open only at their realms, and it pays per level once past the first', () => {
    const g = newGame();
    master(g, 'fire', 'wood');
    g.takeUniqueDao('ashRebirth');
    g.state.uniqueDao.percent = DAO_PERCENT_MAX;
    g.state.player.realm = UNIQUE_LEVEL_REALM_REQ[1] - 1;
    expect(uniqueBreakthroughPreview(g).reason).toMatch(/not open to you until/);
    g.state.player.realm = UNIQUE_LEVEL_REALM_REQ[1];
    g.state.uniqueDao.epiphany = true;
    expect(g.attemptUniqueBreakthrough()).toBe(true);
    expect(g.state.uniqueDao.level).toBe(1);
    g.invalidate();
    const before = g.mods().preserveChancePct;
    g.state.uniqueDao.level = 2;
    g.invalidate();
    expect(g.mods().preserveChancePct).toBeGreaterThan(before);
  });

  it('comprehending it is an action that fills its bar', () => {
    const g = newGame();
    master(g, 'fire', 'wood');
    g.takeUniqueDao('ashRebirth');
    g.comprehendUnique();
    expect(g.state.action?.type).toBe('comprehendUnique');
    g.simulate(600, 1);
    expect(g.state.uniqueDao.percent).toBeGreaterThan(0);
  });

  it('a new life chooses again', () => {
    const s = createInitialState(1, 0);
    expect(s.uniqueDao.id).toBeNull();
  });
});
