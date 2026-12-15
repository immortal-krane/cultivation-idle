import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER } from '../data/daos';
import { ABILITY_LEVEL } from '../data/daoAbilities';
import { newSimGame } from './balance/sim';
import { stepMemoClose, stepMemoForget, stepMemoOpen, stepStamp } from './stepMemo';
import { enlightenedDao } from './systems/imprintDao';
import { cultivationRate, cultivationTotal } from './systems/cultivation';

// Catch-up speed (2026-12-14, PERFORMANCE-PLAN part 4): answers remembered for one game step only,
// and the cultivation total worked out without the page's breakdown. Neither may change an answer.

const [first, second] = ALL_DAO_ORDER;

function enlightened() {
  const g = newSimGame(3);
  g.state.legacy.perks.enlightenedSoul = 1;
  g.state.legacy.remembered.daos = { [first]: ABILITY_LEVEL };
  return g;
}

describe('answers remembered for a step', () => {
  it('nothing is remembered outside a step, so a page always sees the live answer', () => {
    const g = enlightened();
    expect(stepStamp()).toBe(-1);
    expect(enlightenedDao(g.state)).toBe(first);
    g.state.legacy.remembered.daos[second] = ABILITY_LEVEL + 1;
    expect(enlightenedDao(g.state)).toBe(second);
  });

  it('inside a step the answer holds, and a new record or a change the game is told of is seen', () => {
    const g = enlightened();
    stepMemoOpen();
    try {
      expect(enlightenedDao(g.state)).toBe(first);
      // A record replaced (rebirth, loading) is a new object, and is read afresh.
      g.state.legacy.remembered.daos = { [second]: ABILITY_LEVEL };
      expect(enlightenedDao(g.state)).toBe(second);
      g.state.legacy.remembered.daos[first] = ABILITY_LEVEL + 1;
      g.invalidate();
      expect(enlightenedDao(g.state)).toBe(first);
    } finally {
      stepMemoClose();
    }
    expect(stepStamp()).toBe(-1);
  });

  it('a pin is always read live', () => {
    const g = enlightened();
    g.state.legacy.remembered.daos[second] = ABILITY_LEVEL;
    stepMemoOpen();
    try {
      expect(enlightenedDao(g.state)).toBe(first);
      (g.state.legacy.marks ??= {} as never).prefs = { ...(g.state.legacy.marks?.prefs ?? {}), enlightened: second };
      expect(enlightenedDao(g.state)).toBe(second);
    } finally {
      stepMemoClose();
    }
  });

  it('a step that throws still closes, so nothing stays remembered after it', () => {
    stepMemoOpen();
    stepMemoForget();
    stepMemoClose();
    expect(stepStamp()).toBe(-1);
    const g = newSimGame(3);
    g.step(1);
    expect(stepStamp()).toBe(-1);
  });
});

describe('the cultivation total', () => {
  it('is the same number as the breakdown the page shows', () => {
    const g = newSimGame(3);
    for (let i = 0; i < 5; i++) {
      expect(cultivationTotal(g.state, g.mods())).toBe(cultivationRate(g.state, g.mods()).total);
      g.step(60);
    }
  });
});
