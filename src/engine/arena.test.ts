import { describe, expect, it } from 'vitest';
import { ARENA_PURSE_PER_ROUND, ARENA_REALM_PRICE, GAUNTLET_ROUNDS, WARD_ROUNDS } from '../data/arena';
import { Game } from './game';
import { createInitialState } from './state';
import { arenaBlocker, arenaOpen } from './systems/arena';

// Stage 66: the Arena on the Martial Stage, between Core Formation and Dao Ancestor.

function game(seed = 1, realm = 3): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Arena', root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] }, physique: null, luck: 50, manual: 'goldenEdgeClassic', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.stage = 2;
  g.state.daily.date = '2026-12-04';
  g.invalidate();
  return g;
}

describe('the Arena', () => {
  it('opens at Core Formation, and each trial is tried once a day', () => {
    const g = game(1, 2);
    expect(arenaOpen(g.state)).toBe(false);
    g.state.player.realm = 3;
    expect(arenaBlocker(g.state, 'gauntlet')).toBeNull();
    const run = g.runArena('gauntlet')!;
    expect(run.rounds).toBeGreaterThanOrEqual(0);
    expect(run.rounds).toBeLessThanOrEqual(GAUNTLET_ROUNDS);
    expect(g.runArena('gauntlet')).toBeNull();
    expect(arenaBlocker(g.state, 'gauntlet')).toMatch(/tomorrow/);
    // The other trial is still open, and a new day opens both again.
    expect(arenaBlocker(g.state, 'ward')).toBeNull();
    g.state.daily.date = '2026-12-05';
    expect(arenaBlocker(g.state, 'gauntlet')).toBeNull();
  });

  it('pays only for rounds won, a modest purse, and keeps the best run', () => {
    const g = game(2);
    const before = g.state.spiritStones;
    const run = g.runArena('gauntlet')!;
    expect(g.state.spiritStones - before).toBe(run.purse);
    expect(run.purse).toBe(Math.round(ARENA_PURSE_PER_ROUND * run.rounds * ARENA_REALM_PRICE ** 3));
    expect(g.state.arena!.best).toBe(run.rounds);
  });

  it('a trial asks something of you: across seeds, a fresh Core Formation fighter wins some rounds, and not always all', () => {
    const results = { gauntlet: [] as number[], ward: [] as number[], wardFell: 0 };
    for (let seed = 1; seed <= 30; seed++) {
      const g = game(seed);
      results.gauntlet.push(g.runArena('gauntlet')!.rounds);
      const w = g.runArena('ward')!;
      results.ward.push(w.rounds);
      if (w.fell === 'ward') results.wardFell++;
    }
    const whole = (xs: number[], n: number) => xs.filter((x) => x === n).length;
    // Some rounds are won: the Arena is not a wall.
    expect(results.gauntlet.some((x) => x > 0)).toBe(true);
    // And neither trial is a walk-over.
    expect(whole(results.gauntlet, GAUNTLET_ROUNDS)).toBeLessThan(30);
    expect(whole(results.ward, WARD_ROUNDS)).toBeLessThan(30);
  });

  it('guarding the junior keeps her standing more often than pressing the attack', () => {
    let pressFell = 0;
    let guardFell = 0;
    for (let seed = 1; seed <= 20; seed++) {
      if (game(seed).runArena('ward', 'press')!.fell === 'ward') pressFell++;
      if (game(seed).runArena('ward', 'guard')!.fell === 'ward') guardFell++;
    }
    expect(guardFell).toBeLessThan(pressFell);
  });

  it('starts on Guard, the stance that wins for a fighter not well ahead (idle audit, Phase 5 #3)', () => {
    for (let seed = 1; seed <= 5; seed++) expect(game(seed).runArena('ward')).toEqual(game(seed).runArena('ward', 'guard'));
  });
});
