import { describe, expect, it } from 'vitest';
import { REALMS, stageRequirement } from '../data/realms';
import { ROUTES } from '../data/cycles';
import { Game } from './game';
import { playerStats, statSteps, statValue, type StatKey } from './stats';
import { createInitialState } from './state';
import { cultivationRate, lastBreakthroughChange, meditationRate } from './systems/cultivation';
import { lapSeconds, qiPerLap } from './systems/circulation';

// The working shown under a number must be the number's own arithmetic, in its own order. These
// multiply and add the rows the way a player would with a calculator and compare to the game's figure.

function character(realm: number, stage: number) {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'male',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null, luck: 50, manual: 'azureWoodScripture', path: 'quan',
  });
  g.state.player.realm = realm;
  g.state.player.stage = stage;
  g.invalidate();
  return g;
}

const STATES: { name: string; setup: (g: Game) => void }[] = [
  { name: 'a fresh start', setup: () => {} },
  { name: 'a later stage with a flat bonus and a percentage', setup: (g) => {
    g.state.player.realm = 3;
    g.state.player.stage = 4;
    g.state.buffs.push({ id: 'x', name: 'X', kind: 'state', remainingSec: 999, modifiers: [{ key: 'cultivationPct', value: 150 }, { key: 'attackPct', value: 60 }, { key: 'attackFlat', value: 25 }, { key: 'maxHpFlat', value: 40 }, { key: 'maxHpPct', value: 35 }] });
  } },
  { name: 'a penalty heavier than the floor', setup: (g) => {
    g.state.buffs.push({ id: 'y', name: 'Y', kind: 'state', remainingSec: 999, modifiers: [{ key: 'cultivationPct', value: -400 }] });
  } },
  { name: 'old past its lifespan, with more multipliers', setup: (g) => {
    g.state.player.realm = 5;
    g.state.player.ageYears = 1e9;
    g.state.buffs.push({ id: 'z', name: 'Z', kind: 'state', remainingSec: 999, modifiers: [{ key: 'cultivationMorePct', value: 80 }, { key: 'attackMorePct', value: 50 }, { key: 'maxHpMorePct', value: 30 }, { key: 'maxQiFlat', value: 500 }] });
  } },
];

describe('cultivation speed rows', () => {
  for (const { name, setup } of STATES) {
    it(`multiply to the total for ${name}`, () => {
      const g = character(1, 2);
      setup(g);
      g.invalidate();
      const rate = cultivationRate(g.state, g.mods());
      const product = rate.steps.reduce((m, s) => m * s.factor, 1);
      expect(product).toBeCloseTo(rate.total, 8);
      expect(rate.total).toBeGreaterThan(0);
      expect(rate.steps[0].label).toMatch(/base$/);
      // The percentage is one step, and it comes after the abode and before lifespan, seclusion and Life Fire.
      const labels = rate.steps.map((s) => s.label);
      const pctAt = labels.indexOf('All percentages, added once');
      expect(pctAt).toBeGreaterThan(5);
      expect(labels.findIndex((l) => l.startsWith('Abode'))).toBeLessThan(pctAt);
    });
  }

  it('shows the floor when it applies and not otherwise', () => {
    const g = character(1, 0);
    expect(cultivationRate(g.state, g.mods()).floored).toBe(false);
    g.state.buffs.push({ id: 'y', name: 'Y', kind: 'state', remainingSec: 999, modifiers: [{ key: 'cultivationPct', value: -400 }] });
    g.invalidate();
    const rate = cultivationRate(g.state, g.mods());
    expect(rate.floored).toBe(true);
    expect(rate.pct).toBe(-90);
    expect(rate.steps.find((s) => s.sub)!.sub!.some((x) => x.text === '-90%')).toBe(true);
  });

  it('the meditating figures match what a lap gives', () => {
    const g = character(2, 1);
    g.state.circulation.resonance = 0.3;
    const med = meditationRate(g.state, g.mods());
    expect(med.perLap).toBeCloseTo(qiPerLap(g), 8);
    expect(med.lapSec).toBeCloseTo(lapSeconds(g.state), 8);
    expect(med.perSec).toBeCloseTo(qiPerLap(g) / lapSeconds(g.state), 8);
    expect(med.resonance).toBe(0.3);
  });
});

describe('combat stat rows', () => {
  const KEYS: StatKey[] = ['attack', 'maxHp', 'maxQi', 'physicalDefense', 'qiDefense', 'soulDefense', 'accuracy', 'evasion'];
  for (const { name, setup } of STATES) {
    it(`follow to playerStats for ${name}`, () => {
      const g = character(1, 2);
      setup(g);
      g.invalidate();
      const mods = g.mods();
      const stats = playerStats(g.state, mods);
      for (const key of KEYS) {
        const steps = statSteps(g.state, mods, key);
        let v = 0;
        for (const st of steps) {
          if (st.op === 'start') v = st.amount;
          else if (st.op === 'mul') v *= st.amount;
          else if (st.op === 'add') v += st.amount;
          else v = Math.round(v);
          expect(st.after).toBeCloseTo(v, 8);
        }
        expect(v).toBeCloseTo(statValue(stats, key), 6);
      }
    });
  }

  it('Attack ends on Body Might, added after the multipliers', () => {
    const g = character(3, 3);
    g.state.bodyRoad = { ...(g.state.bodyRoad as object), realm: 3 } as typeof g.state.bodyRoad;
    g.state.player.activePath = 'quan';
    g.invalidate();
    const stats = playerStats(g.state, g.mods());
    const steps = statSteps(g.state, g.mods(), 'attack');
    if (stats.might) expect(steps[steps.length - 1].label).toBe('Body Might');
    expect(steps[steps.length - 1].after).toBeCloseTo(stats.attack, 6);
  });
});

describe('what the last breakthrough changed', () => {
  it('is empty before any breakthrough this session', () => {
    const g = character(1, 0);
    expect(lastBreakthroughChange(g.state)).toBeNull();
  });

  it('holds the figures from either side of a realm breakthrough, in memory', () => {
    const g = character(0, 0);
    const s = g.state;
    s.player.stage = REALMS[0].stageNames.length - 1;
    s.player.cultivation = stageRequirement(0, s.player.stage);
    s.circulation.phase = 'stabilize';
    s.circulation.stability = 100;
    s.circulation.opened = [...new Set(ROUTES.flatMap((r) => r.points))];
    s.buffs = [];
    g.invalidate();
    const beforeAttack = playerStats(s, g.mods()).attack;
    const beforeRate = cultivationRate(s, g.mods()).total;
    for (let i = 0; i < 30 && s.player.realm === 0; i++) {
      g.attemptBreakthrough([]);
      if (s.player.realm === 0) {
        s.player.stage = REALMS[0].stageNames.length - 1;
        s.player.cultivation = stageRequirement(0, s.player.stage);
        s.circulation.phase = 'stabilize';
        s.circulation.stability = 100;
        g.invalidate();
      }
    }
    expect(s.player.realm).toBe(1);
    const change = lastBreakthroughChange(s);
    expect(change).not.toBeNull();
    expect(change!.before.attack).toBeCloseTo(beforeAttack, 8);
    expect(change!.before.qiPerSec).toBeCloseTo(beforeRate, 8);
    expect(change!.after.attack).toBeCloseTo(playerStats(s, g.mods()).attack, 8);
    expect(change!.after.qiPerSec).toBeCloseTo(cultivationRate(s, g.mods()).total, 8);
  });
});
