import { describe, expect, it } from 'vitest';
import { DAILY_TASKS } from '../data/daily';
import { REALMS, stageRequirement } from '../data/realms';
import { Game } from './game';
import { createInitialState } from './state';
import { checkDailyReset, dailyTaskProgress, localDateKey } from './systems/time';

// The day's fortune sticks (ui/DailyFortune.tsx) rest on three rules kept here: a new day brings
// a new draw, the first day has none (it has the tutorial), and the streak counts days in a row.

const DAY = 86_400_000;

function newcomer(now: number): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.state.lastUpdate = now;
  const real = Date.now;
  Date.now = () => now;
  try {
    g.createCharacter({
      name: 'T', gender: 'female',
      root: { grade: 'human', elements: [{ element: 'water', purity: 60 }] },
      physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
    });
  } finally {
    Date.now = real;
  }
  return g;
}

describe('the day’s fortune', () => {
  const noon = new Date(2026, 8, 20, 12).getTime();

  it('waits for the second day: the first has the tutorial', () => {
    const g = newcomer(noon);
    expect(g.state.daily.drawn).toBe(true);
  });

  it('comes with each new day, once, and is gone once drawn', () => {
    const g = newcomer(noon);
    expect(checkDailyReset(g, noon + DAY)).toBe(true);
    expect(g.state.daily.drawn).toBe(false);
    g.drawFortune();
    expect(g.state.daily.drawn).toBe(true);
    // The same day again changes nothing.
    expect(checkDailyReset(g, noon + DAY + 3_600_000)).toBe(false);
    expect(g.state.daily.drawn).toBe(true);
  });

  it('counts days in a row, and starts again after a gap without taking anything away', () => {
    const g = newcomer(noon);
    checkDailyReset(g, noon + DAY);
    checkDailyReset(g, noon + 2 * DAY);
    expect(g.state.daily.streak).toBe(3);
    checkDailyReset(g, noon + 5 * DAY);
    expect(g.state.daily.streak).toBe(1);
  });
});

describe('a day’s task kept into a new life', () => {
  it('never asks more than the current realm does', () => {
    const g = newcomer(new Date(2026, 8, 20, 12).getTime());
    g.state.player.realm = 3;
    g.state.daily.tasks = [{ id: 'qi', target: 1.2e24, base: 0, claimed: false }];
    const { target } = dailyTaskProgress(g.state, 0);
    expect(target).toBeLessThan(1e8);
    expect(target).toBe(DAILY_TASKS.find((t) => t.id === 'qi')!.target(3));
  });
});

describe('the day turning (idle audit, Phase 3 row 1)', () => {
  const noon = new Date(2026, 8, 20, 12).getTime();

  it('pays yesterday’s finished tasks that were never claimed', () => {
    const g = newcomer(noon);
    const s = g.state;
    const task = s.daily.tasks[0];
    const def = DAILY_TASKS.find((d) => d.id === task.id)!;
    s.stats[def.stat] = task.base + dailyTaskProgress(s, 0).target;
    const stones = s.spiritStones;
    expect(checkDailyReset(g, noon + DAY)).toBe(true);
    expect(s.spiritStones).toBeGreaterThan(stones);
    expect(s.log.some((e) => e.text.startsWith('Yesterday’s finished task is paid') || e.text.startsWith("Yesterday's finished task is paid"))).toBe(true);
  });

  it('turns at midnight inside an absence, so the hours after it count for the new day', () => {
    const late = new Date(2026, 8, 20, 23).getTime();
    const g = newcomer(late);
    g.meditate();
    g.state.lastUpdate = late;
    const back = new Date(2026, 8, 21, 2).getTime();
    g.catchUp(back);
    const s = g.state;
    expect(s.daily.date).toBe(localDateKey(back));
    // The new day's tasks were dealt at midnight: what grew in the two hours after it already counts.
    const grown = s.daily.tasks.filter((t) => (s.stats[DAILY_TASKS.find((d) => d.id === t.id)!.stat] ?? 0) > t.base);
    expect(grown.length).toBeGreaterThan(0);
  });
});

it('keeps daily action counts fixed and honours progress on older tasks', () => {
  const g = newcomer(new Date(2026, 8, 20, 12).getTime());
  for (const [id, count] of Object.entries({ cycles: 60, resonance: 30, kills: 40, crafts: 80 })) {
    const def = DAILY_TASKS.find(t => t.id === id)!;
    for (let realm = 0; realm <= 41; realm++) expect(def.target(realm)).toBe(count);
    g.state.player.realm = 41;
    g.state.daily.tasks = [{ id, target: 900, base: 5, claimed: false }];
    g.state.stats[def.stat] = count + 5;
    expect(dailyTaskProgress(g.state, 0)).toEqual({ target: count, value: count, done: true });
  }
});

it('limits daily production goals and skips capped resources at the final stage', () => {
  const now = new Date(2026, 8, 20, 12).getTime();
  const g = newcomer(now);
  const s = g.state;
  for (const r of REALMS) {
    expect(DAILY_TASKS.find(t => t.id === 'qi')!.target(r.index)).toBeLessThanOrEqual(Math.ceil(r.baseRate * 3600));
    expect(DAILY_TASKS.find(t => t.id === 'insight')!.target(r.index)).toBe(150 * (r.index + 1));
  }
  s.player.realm = REALMS.length - 1;
  s.player.stage = REALMS[s.player.realm].stageNames.length - 1;
  s.player.cultivation = stageRequirement(s.player.realm, s.player.stage);
  for (const dao of Object.values(s.daos)) dao.level = 9;
  for (let day = 1; day <= 10; day++) {
    expect(checkDailyReset(g, now + day * DAY)).toBe(true);
    expect(s.daily.tasks).toHaveLength(3);
    expect(s.daily.tasks.some(t => t.id === 'insight' || t.id === 'qi')).toBe(false);
  }
});
