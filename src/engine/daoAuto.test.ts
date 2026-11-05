import { describe, expect, it } from 'vitest';
import { DAO_AUTO_MAX_LEVEL, DAO_BARRIER_LEVELS, DAO_PERCENT_MAX } from '../data/daos';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { autoBreaks, tickDaos } from './systems/dao';

// O_foR_LiL_olD, 2026-11-04, and the owner: the early Dao levels may break through by themselves.

function fullAt(level: number, auto: number): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.state.created = true;
  g.state.player.realm = 17;
  g.state.daoAuto = auto;
  const d = g.state.daos.sword;
  d.level = level;
  d.percent = DAO_PERCENT_MAX;
  d.epiphany = true;
  return g;
}

describe('the early Dao levels breaking through by themselves', () => {
  it('break through when it is on, and wait when it is off', () => {
    const on = fullAt(0, 0.5);
    tickDaos(on, 1);
    expect(on.state.daos.sword.level).toBe(1);
    const off = fullAt(0, 0);
    tickDaos(off, 1);
    expect(off.state.daos.sword.level).toBe(0);
  });

  it('never a Dao Barrier, and nothing past the early levels', () => {
    const barrier = fullAt(DAO_BARRIER_LEVELS[0] - 1, 0.5);
    tickDaos(barrier, 1);
    expect(barrier.state.daos.sword.level).toBe(DAO_BARRIER_LEVELS[0] - 1);
    const late = fullAt(DAO_AUTO_MAX_LEVEL, 0.5);
    tickDaos(late, 1);
    expect(late.state.daos.sword.level).toBe(DAO_AUTO_MAX_LEVEL);
    expect(autoBreaks(late.state, 'sword')).toBe(false);
  });

  it('waits for the chance chosen', () => {
    const g = fullAt(DAO_AUTO_MAX_LEVEL - 1, 0.9);
    g.state.daos.sword.epiphany = false;
    tickDaos(g, 1);
    expect(g.state.daos.sword.level).toBe(DAO_AUTO_MAX_LEVEL - 1);
  });
});

it('a save from before has it off', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  delete raw.daoAuto;
  raw.version = 93;
  expect(upgradeRaw(raw).daoAuto).toBe(0);
});
