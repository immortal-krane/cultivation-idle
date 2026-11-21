import { describe, expect, it } from 'vitest';
import { ERA_YEARS, ERAS } from '../data/eras';
import { SKILL_ACTIONS } from '../data/skills';
import { YEAR_REAL_SEC } from '../data/time';
import { newSimGame } from './balance/sim';
import { cultivationRate } from './systems/cultivation';
import { eraAt, gatherTimeBonusPct } from './systems/time';

// Eras: the world's long weather, on qi and on what the land gives (players, 2026-11-21).

const SPAN = ERA_YEARS * YEAR_REAL_SEC;
const mine = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'mining' && !a.inputs.length && !a.seasonBonusPct && !a.nightBonusPct)!;

describe('eras', () => {
  it('turn in order every few years of the world, and say what is next', () => {
    expect(eraAt(0).era.id).toBe(ERAS[0].id);
    expect(eraAt(SPAN + 1).era.id).toBe(ERAS[1].id);
    expect(eraAt(SPAN * ERAS.length).era.id).toBe(ERAS[0].id);
    expect(eraAt(SPAN - 10).leftSec).toBe(10);
    expect(eraAt(0).next.id).toBe(ERAS[1].id);
  });

  it('change cultivation, and the breakdown names the era', () => {
    const g = newSimGame(1);
    const s = g.state;
    const at = (n: number) => {
      s.time.worldSec = SPAN * n + YEAR_REAL_SEC * 0.6; // autumn-free month in each, same season
      return cultivationRate(s, g.mods());
    };
    const rising = at(0);
    const withering = at(2);
    expect(rising.total).toBeGreaterThan(withering.total);
    expect(rising.parts.some((p) => p.label === 'Era of Rising Qi')).toBe(true);
  });

  it('change what gathering gives: ore in the Era of Iron Veins', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.time.worldSec = SPAN * 1 + 100; // Iron Veins, early spring
    const iron = gatherTimeBonusPct(s, mine);
    s.time.worldSec = 100; // Rising Qi, early spring
    const rising = gatherTimeBonusPct(s, mine);
    expect(iron - rising).toBe(20);
  });

  it('time away crosses an era the same as time here', () => {
    const a = newSimGame(3);
    const b = newSimGame(3);
    for (const g of [a, b]) g.state.time.worldSec = SPAN - 600;
    a.simulate(1200, 1);
    for (let i = 0; i < 1200; i++) b.simulate(1, 1);
    expect(eraAt(a.state.time.worldSec).era.id).toBe(ERAS[1].id);
    expect(Math.abs(a.state.player.qi - b.state.player.qi) / Math.max(1, b.state.player.qi)).toBeLessThan(0.01);
  });
});
