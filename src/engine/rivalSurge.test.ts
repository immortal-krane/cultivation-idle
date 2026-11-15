import { describe, expect, it } from 'vitest';
import { DAY_REAL_SEC } from '../data/time';
import { GRUDGE_MAX, GRUDGE_STEP, RIVALS, SURGE_LEAD } from '../data/rivals';
import { UNIVERSE_REALM } from '../data/universe';
import { Game } from './game';
import { createInitialState } from './state';
import { duelRival, grudgeMult, playerProgress, rivalProgress, rivalStats, surging } from './systems/rivals';

// ElOP, 2026-11-03: NPCs who can challenge you and even pass you on the Martial Stage.

function game(): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.state.created = true;
  g.state.player.realm = 6;
  g.state.time.worldSec = 400 * DAY_REAL_SEC;
  return g;
}

const gifted = RIVALS.find((r) => r.talent >= 1.2)!;

describe('a rival who breaks through', () => {
  it('stands a step past you while it lasts, and falls back after', () => {
    const g = game();
    const s = g.state;
    const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
    s.rivals[gifted.id].surgeUntilDay = today + 3;
    expect(surging(s, gifted.id)).toBe(true);
    expect(rivalProgress(s, gifted)).toBeGreaterThanOrEqual(playerProgress(s) + SURGE_LEAD - 1e-9);
    s.time.worldSec += 4 * DAY_REAL_SEC;
    expect(surging(s, gifted.id)).toBe(false);
  });
});

describe('a rival you beat', () => {
  it('trains for the rematch, up to a limit, and beating you clears it', () => {
    const g = game();
    const s = g.state;
    const before = rivalStats(s, gifted).attack;
    s.rivals[gifted.id].grudge = 2;
    expect(grudgeMult(s, gifted.id)).toBeCloseTo(1 + 2 * GRUDGE_STEP);
    expect(rivalStats(s, gifted).attack).toBeCloseTo(before * (1 + 2 * GRUDGE_STEP));
    s.rivals[gifted.id].grudge = 99;
    expect(grudgeMult(s, gifted.id)).toBeCloseTo(1 + GRUDGE_MAX * GRUDGE_STEP);
  });

  it('a duel won adds to it and ends a breakthrough; a duel lost clears it', () => {
    const g = game();
    const s = g.state;
    const rec = s.rivals[gifted.id];
    rec.grudge = 1;
    rec.surgeUntilDay = 10_000;
    const r = duelRival(g, gifted.id);
    if (r.won) {
      expect(rec.grudge).toBe(2);
      expect(rec.surgeUntilDay).toBe(-1);
    } else {
      expect(rec.grudge).toBe(0);
    }
  });
});

describe('rivals past Dao Ancestor', () => {
  it('never stand past the realms your epochs open, a partner carried through breakthroughs included (Mostnongenericname)', () => {
    const g = game();
    const s = g.state;
    s.player.realm = UNIVERSE_REALM + 2;
    s.player.stage = 0;
    s.legacy.universe.epoch = 1;
    // A Dao companion seen through breakthrough after breakthrough: ten realms of lift.
    s.companions.lift[gifted.id] = 10;
    expect(Math.floor(rivalProgress(s, gifted))).toBe(UNIVERSE_REALM + 2);
    // Another epoch, and the ceiling rises two realms with it.
    s.legacy.universe.epoch = 2;
    expect(Math.floor(rivalProgress(s, gifted))).toBe(UNIVERSE_REALM + 4);
    // Below Dao Ancestor nothing changes: the lift is theirs to keep.
    s.player.realm = 6;
    s.legacy.universe.epoch = 0;
    expect(rivalProgress(s, gifted)).toBeGreaterThan(s.player.realm + 5);
  });
});
