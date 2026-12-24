// A contest: what is measured, the decisions, the place, and that nothing about it can be tried twice.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { EYE_AT, type ContestDef, type CourseDef } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState, type GameState } from '../../state';
import { xpForLevel } from '../../xp';
import { contestOf, contestToday, decide, enterContest, enterWhy, measureOf, rivalsOn, scoreOf, SPREAD } from './contest';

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

const turn = (n: number) => ({ says: `Turn ${n}.`, options: [{ id: 'well', label: 'Well', by: 20, says: 'Good.' }, { id: 'badly', label: 'Badly', by: -10, says: 'Hm.' }] });
const BREW: ContestDef = {
  id: 'redDust:yard.brew', place: 'redDust:yard', name: 'The brewing', says: 'Brew.', on: { every: 5, day: 0 }, by: { skill: 'alchemy' }, turns: [turn(1), turn(2)],
  rivals: [{ name: 'Fen', strength: 20, says: 'Fen.' }, { name: 'Bao', strength: 60, says: 'Bao.' }], gives: { topic: 'redDust:brew' }, won: 'Won.', placed: 'Placed.', last: 'Last.',
};
const K = BREW.id;
const level = (n: number): void => { s().player.realm = 9; s().skills.alchemy.xp = xpForLevel(n); };
const run = (...how: string[]) => { enterContest(g, K, true); return how.map((h, i) => decide(g, K, BREW, true, i, h)).at(-1); };
const nextDay = (): void => { s().time.worldSec += WALK_DAY_SEC; };

describe('what they bring', () => {
  it('is 0 to 100 by each measure, and rises with what it stands for', () => {
    level(1); const low = measureOf(s(), { skill: 'alchemy' });
    level(50); const mid = measureOf(s(), { skill: 'alchemy' });
    expect(low).toBeLessThan(mid); expect(mid).toBeGreaterThan(45); expect(mid).toBeLessThan(55);
    expect(measureOf(s(), { craft: 'clay' })).toBe(0);
    const eye = (right: number) => { s().kept.world.eyes.e = { right, seen: right, day: 0, today: 0 }; return measureOf(s(), { eye: 'e' }); };
    expect([0, ...EYE_AT, 90].map(eye)).toEqual([0, 35, 65, 100, 100]);
    s().kept.world.rungs.l = { rung: 2, won: 2, lost: 0, day: 0, today: 0 };
    expect(measureOf(s(), { ladder: 'l' }, { rungs: 4 })).toBe(50);
    expect(measureOf(s(), { ladder: 'l' })).toBe(0);
    const body = (realm: number, stage: number) => { Object.assign(s().bodyRoad, { realm, stage }); return measureOf(s(), { body: true }); };
    const steps = [body(0, 0), body(0, 2), body(1, 0), body(3, 0), body(12, 0)];
    expect(steps).toEqual([...steps].sort((a, b) => a - b)); expect([steps[0], steps[4]]).toEqual([0, 100]);
    expect(measureOf(s(), { sword: true })).toBeLessThan(10);
  });

  it('goes by the best run of a course, between its tiers as well', () => {
    const time: CourseDef = { by: 'time', tiers: [{ name: 'a', within: 100 }, { name: 'b', within: 60 }] }, marks: CourseDef = { by: 'marks', tiers: [{ name: 'a', marks: 4 }, { name: 'b', marks: 8 }] };
    const of = (course: CourseDef, best: number) => { s().kept.world.courses.c = { best, runs: 1, tier: 0 }; return measureOf(s(), { course: 'c' }, { course }); };
    expect([300, 100, 80, 60, 45, 10].map((x) => of(time, x))).toEqual([0, 33, 50, 67, 100, 100]);
    expect([0, 2, 4, 6, 8].map((x) => of(marks, x))).toEqual([0, 25, 50, 75, 100]);
    delete s().kept.world.courses.c;
    expect(measureOf(s(), { course: 'c' }, { course: time })).toBe(0);
  });

  it('is helped by good decisions only as far as the hands can follow, and hurt by bad ones all the way', () => {
    expect([scoreOf(0, 80), scoreOf(40, 80), scoreOf(40, 15), scoreOf(40, -20), scoreOf(5, -40)]).toEqual([10, 70, 55, 20, 0]);
  });
});

describe('the day', () => {
  it('is entered once, only while it is held, and decided in order', () => {
    expect(enterContest(g, K, false)).toBe(false);
    expect(decide(g, K, BREW, true, 0, 'well')).toBeNull();
    expect([enterContest(g, K, true), enterContest(g, K, true)]).toEqual([true, false]);
    expect(decide(g, K, BREW, true, 1, 'well')).toBeNull();
    expect(decide(g, K, BREW, true, 0, 'none')).toBeNull();
    expect(decide(g, K, BREW, true, 0, 'badly')).toMatchObject({ says: 'Hm.', place: 0 });
    // The old page is still open, and somebody would rather have said the other thing.
    expect(decide(g, K, BREW, true, 0, 'well')).toBeNull();
    expect(contestToday(s(), K)).toEqual({ turn: 1, place: 0 });
    expect(decide(g, K, BREW, false, 1, 'well')).toBeNull();
    expect(decide(g, K, BREW, true, 1, 'well')!.place).toBeGreaterThan(0);
    expect(decide(g, K, BREW, true, 1, 'well')).toBeNull();
    expect(enterWhy(s(), K, true)).toContain('already');
    expect(contestOf(s(), K).times).toBe(1);
  });

  it('is won by whoever is good at it, gives once, and keeps the best place', () => {
    level(5);
    expect(run('badly', 'badly')).toMatchObject({ place: 3, first: false, said: [] });
    nextDay(); level(80);
    expect(run('well', 'well')).toMatchObject({ place: 1, first: true, said: [expect.any(String)] });
    expect(contestToday(s(), K)).toEqual({ turn: 2, place: 1 });
    nextDay();
    expect(contestToday(s(), K)).toBeNull();
    expect(run('well', 'well')).toMatchObject({ place: 1, first: false, said: [] });
    nextDay(); level(5); run('badly', 'badly');
    expect(contestOf(s(), K)).toEqual({ times: 4, won: 2, best: 1 });
  });

  it('lapses when they walk off in the middle, and counts for nothing', () => {
    enterContest(g, K, true); decide(g, K, BREW, true, 0, 'well'); nextDay();
    expect(decide(g, K, BREW, true, 1, 'well')).toBeNull();
    expect(contestOf(s(), K).times).toBe(0);
    expect(enterContest(g, K, true)).toBe(true);
    expect(contestToday(s(), K)!.turn).toBe(0);
  });

  it('has rivals who are the same for whoever asks on a day, and a little different on another', () => {
    const at = (day: number) => rivalsOn(K, BREW, day).map((r) => `${r.name}${r.at}`).join();
    expect(at(7)).toBe(at(7));
    expect(new Set(Array.from({ length: 30 }, (_, d) => at(d))).size).toBeGreaterThan(10);
    for (let d = 0; d < 60; d++) for (const r of rivalsOn(K, BREW, d)) expect(Math.abs(r.at - r.strength)).toBeLessThanOrEqual(SPREAD);
  });

  it('is closed in a ranked season', () => {
    s().legacy.seasonal = true;
    expect(enterContest(g, K, true)).toBe(false);
  });
});
