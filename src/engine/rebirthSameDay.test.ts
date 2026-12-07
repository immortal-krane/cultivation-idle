import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { cachesLeft, exchangeWeek } from './systems/caches';
import { glintWaiting, wandererWaiting } from './systems/roads';
import { endLife, rebirthState } from './systems/legacy';
import { DAY_REAL_SEC } from '../data/time';

// The world's day and week run on through a rebirth, and what was taken from them stays taken
// (fair-play audit F7, docs/LOOPHOLE-AUDIT-2026-12-07.md). A new life could dig every cache, pick
// every glint, meet every traveller and buy the Exchange's shelf again in the same day or week.

const LAND = 'mortalVillage';

function taken(): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  const s = g.state;
  const day = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  s.caches = { day, dug: [`${LAND}:0`, `${LAND}:1`, `${LAND}:2`] };
  s.exchange = { week: exchangeWeek(s), bought: ['x'] };
  s.roads.glints = [`${LAND}:${day}`];
  s.roads.wanderers = [`${LAND}:${day}`];
  return g;
}

describe('what a day or week gave stays taken through a rebirth', () => {
  it('caches dug, the shelf bought, glints and travellers stay taken the same day', () => {
    const g = taken();
    const left = cachesLeft(g.state, LAND);
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(cachesLeft(next, LAND)).toBe(left);
    expect(next.exchange.bought).toEqual(['x']);
    const day = Math.floor(next.time.worldSec / DAY_REAL_SEC);
    expect(next.roads.glints).toContain(`${LAND}:${day}`);
    expect(next.roads.wanderers).toContain(`${LAND}:${day}`);
    expect(glintWaiting(next, LAND)).toBe(false);
    expect(wandererWaiting(next, LAND)).toBe(false);
  });

  it('the next day the caches are back', () => {
    const g = taken();
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    const before = cachesLeft(next, LAND);
    next.time.worldSec += DAY_REAL_SEC;
    expect(cachesLeft(next, LAND)).toBeGreaterThan(before);
  });
});
