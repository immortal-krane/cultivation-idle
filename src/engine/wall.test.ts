import { describe, expect, it } from 'vitest';
import { EARLY_EXIT_DAO_HEART, WALL_KARMA_PER_DAY, wallDays } from '../data/seclusion';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { facingWall, inSeclusion, seclusionProgress, tickSeclusion, wallBlocker } from './systems/seclusion';

// Facing the Wall (面壁思过): a sealed term that returns karma to nothing. See data/seclusion.ts.

function newGame(karma: number): Game {
  const game = new Game(createInitialState(11, 0), 'test');
  game.createCharacter({
    name: 'Penitent',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  game.state.player.karma = karma;
  game.state.action = null;
  return game;
}

describe('facing the wall', () => {
  it('lasts a day for every five points of karma, either way, and never less than a day', () => {
    expect(WALL_KARMA_PER_DAY).toBe(5);
    expect(wallDays(-100)).toBe(20);
    expect(wallDays(100)).toBe(20);
    expect(wallDays(-23)).toBe(5);
    expect(wallDays(2)).toBe(1);
  });

  it('is refused when there is nothing to face, or while already sealed in', () => {
    expect(wallBlocker(newGame(0).state)).toMatch(/nothing to face/);
    const game = newGame(-40);
    expect(game.faceWall()).toBe(true);
    expect(wallBlocker(game.state)).toMatch(/already sealed/);
  });

  it('seals you in like any term: you meditate, and nothing else can be done meanwhile', () => {
    const game = newGame(-40);
    game.faceWall();
    expect(inSeclusion(game.state)).toBe(true);
    expect(facingWall(game.state)).toBe(true);
    expect(seclusionProgress(game.state).total).toBe(8);
    expect(game.state.action).toEqual({ type: 'meditate' });
    game.startCombat('whisperingWoods', 'jadeRabbit');
    expect(game.state.action).toEqual({ type: 'meditate' });
  });

  it('served in full, returns a demonic ledger to nothing and says so', () => {
    const game = newGame(-60);
    game.faceWall();
    game.state.time.worldSec += DAY_REAL_SEC * 12;
    tickSeclusion(game);
    expect(inSeclusion(game.state)).toBe(false);
    expect(game.state.player.karma).toBe(0);
    const r = game.state.seclusion.pendingReport!;
    expect(r.karmaBefore).toBe(-60);
    expect(r.karmaAfter).toBe(0);
    expect(r.insight).toBe(0);
  });

  it('clears a righteous ledger too', () => {
    const game = newGame(35);
    game.faceWall();
    game.state.time.worldSec += DAY_REAL_SEC * 7;
    tickSeclusion(game);
    expect(game.state.player.karma).toBe(0);
  });

  it('broken early, clears the share served, and costs Dao Heart as any broken term does', () => {
    const game = newGame(-80);
    const heart = game.state.player.daoHeart;
    game.faceWall();
    // 16 days owed; turn away after 4.
    game.state.time.worldSec += DAY_REAL_SEC * 4;
    const r = game.breakSeclusion()!;
    expect(r.early).toBe(true);
    expect(game.state.player.karma).toBe(-60);
    expect(game.state.player.daoHeart).toBe(Math.max(0, heart - EARLY_EXIT_DAO_HEART));
  });

  it('never pushes karma past nothing, or back the way it came', () => {
    const game = newGame(-10);
    game.faceWall();
    // Karma somehow already clear before the end: the wall leaves it where it is.
    game.state.player.karma = 0;
    game.state.time.worldSec += DAY_REAL_SEC * 3;
    tickSeclusion(game);
    expect(game.state.player.karma).toBe(0);
  });
});
