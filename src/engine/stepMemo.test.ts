import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_DAO_ORDER } from '../data/daos';
import { REGIONS } from '../data/combat';
import { ABILITY_LEVEL, DAO_ABILITY_BY_DAO } from '../data/daoAbilities';
import { newSimGame } from './balance/sim';
import { serialize } from './save';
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

describe('catching up a long absence', () => {
  afterEach(() => vi.useRealTimers());

  // What is remembered lasts a whole stretch of catching up (Game.startCatchUp), and is dropped at the
  // end of each stretch. Cut into slices of a minute it is hardly remembered at all, so the two must agree.
  it.each(['fighting', 'contemplating'] as const)('comes out the same in one stretch as in many small ones, %s', (work) => {
    const now = Date.UTC(2026, 11, 22, 12);
    vi.useFakeTimers({ now, toFake: ['Date'] });
    const away = (slices: boolean) => {
      const g = newSimGame(7);
      g.state.player.realm = 6;
      g.state.player.hp = 1e9;
      g.state.daoAuto = 0.2;
      for (const id of ALL_DAO_ORDER.slice(0, 40)) g.state.daos[id].level = 3 + (g.state.daos[id].level % 2);
      g.state.daos[first].level = ABILITY_LEVEL;
      g.state.legacy.daoBuild[DAO_ABILITY_BY_DAO[first]!.slot][0] = first;
      g.invalidate();
      if (work === 'fighting') g.startCombat('azureFoothills', REGIONS.find((r) => r.id === 'azureFoothills')!.monsters[0]);
      else g.state.action = { type: 'contemplate', daoId: second };
      g.state.lastUpdate = now - 2 * 3600_000;
      const run = g.startCatchUp(now)!;
      let turns = 1;
      while (!run.advance(slices ? 0 : Infinity)) turns++;
      return { turns, save: serialize(g.state), attempts: g.state.stats.daoAttempts ?? 0, kills: g.state.stats.kills ?? 0 };
    };
    const whole = away(false);
    const cut = away(true);
    expect(whole.turns).toBe(1);
    expect(cut.turns).toBeGreaterThan(50);
    // Something worth remembering wrongly did happen.
    expect(work === 'fighting' ? whole.kills : whole.attempts).toBeGreaterThan(0);
    expect(cut.save).toBe(whole.save);
  });
});
