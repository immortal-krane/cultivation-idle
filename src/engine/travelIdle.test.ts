import { describe, expect, it } from 'vitest';
import { HOME_REGION, REGION_MAP_BY_ID } from '../data/map';
import { DAY_REAL_SEC } from '../data/time';
import { SOUL_REALM } from '../data/soul';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { idleBlocker, queueRunning, startIdle } from './systems/activityQueue';
import { isTravelling, roadDaysTo } from './systems/map';
import { CORE_BODY } from './systems/ascent';
import type { IdleActivity } from './state';

// A player: the default activity (temper, soul) and the queue started on the road, where the manual
// buttons refuse. They wait until you arrive.

function onTheRoad(idle: IdleActivity): { game: Game; to: string } {
  const game = newSimGame(1);
  const s = game.state;
  s.player.realm = Math.max(s.player.realm, SOUL_REALM);
  s.spiritStones = 1e9;
  s.physique.focus = CORE_BODY;
  game.chooseAscent('ironSkin');
  game.setIdleActivity(idle);
  s.activityQueue = [];
  game.stopAction();
  const to = REGION_MAP_BY_ID[HOME_REGION].neighbours[0];
  expect(game.travelTo(to)).toBe(true);
  return { game, to };
}

function arrive(game: Game, to: string): void {
  game.state.time.worldSec += DAY_REAL_SEC * (roadDaysTo(game.state, to) + 1);
  game.simulate(1, 1);
  expect(isTravelling(game.state)).toBe(false);
}

describe.each(['temper', 'nurtureSoul'] as const)('the %s default activity on the road', (idle) => {
  it('is not started when nothing is scheduled, until you arrive', () => {
    const { game, to } = onTheRoad(idle);
    const s = game.state;
    // Anything that would start it on the road (a finished job, a stopped activity) lands here.
    expect(idleBlocker(game, idle)).toMatch(/on the road/);
    startIdle(game, false);
    expect(s.action).toMatchObject({ type: 'meditate', idle: true });
    game.simulate(120, 1);
    expect(isTravelling(s)).toBe(true);
    expect(s.action).toMatchObject({ type: 'meditate', idle: true });

    arrive(game, to);
    expect(idleBlocker(game, idle)).toBeNull();
    expect(s.action).toMatchObject({ type: idle, idle: true });
  });

  it('the queue does not start it on the road, and does once you arrive', () => {
    const { game, to } = onTheRoad(idle);
    const s = game.state;
    expect(game.queueTimed(idle, 1)).toBe(true);
    // The queue waiting for a job it may start: the state the minute's retry works from.
    s.action = { type: 'meditate', queued: true, idle: true };
    game.simulate(150, 1);
    expect(isTravelling(s)).toBe(true);
    expect(s.action?.type).toBe('meditate');
    expect(queueRunning(s)).toBe(false);

    arrive(game, to);
    expect(s.action).toMatchObject({ type: idle, queued: true });
    expect(queueRunning(s)).toBe(true);
  });
});
