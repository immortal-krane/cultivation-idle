import { describe, expect, it } from 'vitest';
import { DAO_PERCENT_MAX, daoInsightBar, MAX_DAO_LEVEL } from '../data/daos';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { attemptDaoBreakthrough, gainInsight } from './systems/dao';

// O_foR_LiL_olD, 2026-11-03: excess Dao experience should bank for the next level.

function game(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.state.created = true;
  g.state.player.realm = 17;
  return g;
}

describe('a Dao full at its bottleneck', () => {
  it('banks what it goes on learning, up to the whole next level', () => {
    const g = game();
    const d = g.state.daos.sword;
    d.level = 2;
    d.percent = DAO_PERCENT_MAX;
    const bar = daoInsightBar('sword', 3) / (1 + g.mods().insightPct / 100);
    gainInsight(g, 'sword', bar * 0.3);
    expect(d.banked).toBeCloseTo(30, 0);
    gainInsight(g, 'sword', bar * 5);
    expect(d.banked).toBe(DAO_PERCENT_MAX);
  });

  it('pays it into the new level when it breaks through', () => {
    const g = game();
    const d = g.state.daos.sword;
    d.level = 2;
    d.percent = DAO_PERCENT_MAX;
    d.banked = 40;
    d.epiphany = true;
    expect(attemptDaoBreakthrough(g, 'sword', [])).toBe(true);
    expect(d.level).toBe(3);
    expect(d.percent).toBe(40);
    expect(d.banked).toBe(0);
  });

  it('banks nothing on the way to the last level, which holds no more', () => {
    const g = game();
    const d = g.state.daos.sword;
    d.level = MAX_DAO_LEVEL - 1;
    d.percent = DAO_PERCENT_MAX;
    gainInsight(g, 'sword', 1e12);
    expect(d.banked).toBe(0);
  });
});

it('a save from before starts every Dao with nothing banked', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  for (const d of Object.values(raw.daos) as { banked?: number }[]) delete d.banked;
  raw.version = 92;
  expect(upgradeRaw(raw).daos.sword.banked).toBe(0);
});
