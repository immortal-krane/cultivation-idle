// Being taken somewhere: the hours, the sky, the stop that is shut, and one fare for one ride.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import type { RideDef } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState, type GameState } from '../../state';
import { fareOf, pageStamp, ride, rideWhy, talkOf } from './ride';

let now = 0;
let g: Game;
const s = (): GameState => g.state;
beforeEach(() => {
  now = Date.UTC(2026, 9, 6, 12);
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'world-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  s().time.worldSec = 1440 * 10;
});
afterEach(() => { g.dispose(); setClock(null); });

const BOAT: RideDef<never> = { id: 'redDust:yard.boat', place: 'redDust:yard', name: 'The boat', by: 'boat', says: 'A boat.', stops: [{ place: 'redDust:mill', name: 'The mill' }, { place: 'redDust:tower', name: 'The tower', shut: 'The tower is shut.' }], fare: 3, hours: [6, 18], sky: ['clear', 'mist'], talk: ['One.', 'Two.', 'Three.'] };
const NOON = { hour: 12, sky: 'clear' };
const go = (stamp = pageStamp(s()), at = NOON, may = true) => ride(g, BOAT, 'redDust:mill', may, at, stamp);

describe('a ride', () => {
  it('takes one fare for one ride, however often an old page is pressed', () => {
    s().spiritStones = 10;
    const page = pageStamp(s());
    s().time.worldSec += 5;
    expect(go(page)).toMatchObject({ to: 'redDust:mill', by: 'boat' });
    expect(s().spiritStones).toBe(7);
    expect(go(page)).toBeNull();
    s().time.worldSec += 5;
    expect(go(page)).toBeNull();
    expect(s().spiritStones).toBe(7);
    expect(go()).not.toBeNull();
    expect(s().spiritStones).toBe(4);
  });

  it('does not set out at the wrong hour, under the wrong sky, for too few stones or to a stop that is shut, and takes nothing then', () => {
    s().spiritStones = 10;
    expect(rideWhy(s(), BOAT, { hour: 18, sky: 'clear' })).toBe('It goes from 6 in the morning to 6 in the evening.');
    expect(rideWhy(s(), BOAT, { hour: 12, sky: 'storm' })).toContain('weather');
    expect(rideWhy(s(), BOAT, { hour: NaN, sky: '' })).toBeNull();
    for (const x of [go(undefined, { hour: 3, sky: 'clear' }), go(undefined, { hour: 12, sky: 'storm' }), go(undefined, NOON, false), go(NaN), go(pageStamp(s()) + 100), ride(g, BOAT, 'redDust:none', true, NOON, pageStamp(s()))]) expect(x).toBeNull();
    s().spiritStones = 2;
    expect(go()).toBeNull();
    expect(s().spiritStones).toBe(2);
  });

  it('runs through the night when its hours do, and never costs more than five', () => {
    expect(rideWhy(s(), { ...BOAT, fare: 0, hours: [20, 4] }, { hour: 1, sky: 'clear' })).toBeNull();
    expect(rideWhy(s(), { ...BOAT, fare: 0, hours: [20, 4] }, NOON)).not.toBeNull();
    expect([fareOf({ ...BOAT, fare: 90 }), fareOf({ ...BOAT, fare: -4 })]).toEqual([5, 0]);
  });

  it('has something else to tell on each day until all of it is told', () => {
    const told = [0, 1, 2].map(() => { const t = talkOf(s(), BOAT); expect(talkOf(s(), BOAT)).toBe(t); s().time.worldSec += WALK_DAY_SEC; return t; });
    expect(new Set(told).size).toBe(3);
  });
});
