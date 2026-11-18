import { describe, expect, it } from 'vitest';
import { DAILY_TASKS } from '../data/daily';
import { Game } from './game';
import { createInitialState } from './state';
import { checkDailyReset, dailyTaskProgress } from './systems/time';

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
