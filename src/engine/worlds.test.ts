import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER } from '../data/daos';
import { MYRIAD_PER_EPOCH } from '../data/universe';
import { WORLD_LIT_LEVEL } from '../data/worlds';
import { Game } from './game';
import { createInitialState } from './state';
import { mainWorldLit, smallWorldLit, worldsLit } from './systems/worlds';

// Which of the Three Thousand worlds are lit (roadmap stage 42): the game's own Daos at Dao Seed in
// any life, the small Daos as they arrive. Lit stays lit.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  return g;
}

describe('the worlds that are lit', () => {
  it('a new cultivator has none', () => {
    expect(worldsLit(game().state)).toEqual({ main: 0, small: 0, total: 0 });
  });

  it('one of your own Daos lights its world at Dao Seed, and stays lit in a later life', () => {
    const s = game().state;
    s.daos.fire.level = WORLD_LIT_LEVEL - 1;
    expect(mainWorldLit(s, 'fire')).toBe(false);
    s.daos.fire.level = WORLD_LIT_LEVEL;
    expect(mainWorldLit(s, 'fire')).toBe(true);
    // A new life: the Dao sleeps again, but the furthest it went is remembered.
    s.daos.fire.level = 0;
    s.legacy.remembered.daos.fire = WORLD_LIT_LEVEL + 1;
    expect(mainWorldLit(s, 'fire')).toBe(true);
    expect(worldsLit(s).main).toBe(1);
  });

  it('the small Daos light their worlds in the order they arrive, a hundred an epoch', () => {
    const s = game().state;
    expect(smallWorldLit(s, 0)).toBe(false);
    s.legacy.universe.epoch = 2;
    expect(smallWorldLit(s, 2 * MYRIAD_PER_EPOCH - 1)).toBe(true);
    expect(smallWorldLit(s, 2 * MYRIAD_PER_EPOCH)).toBe(false);
    expect(worldsLit(s).small).toBe(2 * MYRIAD_PER_EPOCH);
  });

  it('counts every great Dao once', () => {
    const s = game().state;
    for (const id of ALL_DAO_ORDER) s.daos[id].level = WORLD_LIT_LEVEL;
    expect(worldsLit(s).main).toBe(ALL_DAO_ORDER.length);
  });
});
