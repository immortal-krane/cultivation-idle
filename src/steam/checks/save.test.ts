// The second layer of the world through the client's own way in and out: saved and opened in the middle of everything, away for a day
// and for a year, a clock put back, an older save. What was begun is still there, and nothing is given twice.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CROPS } from '../../data/farming';
import type { BeastDef, ContestDef, EyeDef, GroundDef, LadderDef, LentDef, MadeDef, WritingDef } from '../../data/steamWorks';
import { WALK_DAY_SEC } from '../../data/time';
import { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { leaveThere, leftAt, takeLeft } from '../../engine/systems/leftThere';
import { careFor } from '../../engine/systems/world/beastCare';
import { giveGift } from '../../engine/systems/world/bond';
import { placeOrder, takeOrders } from '../../engine/systems/world/commission';
import { contestToday, decide, enterContest } from '../../engine/systems/world/contest';
import { courseOf } from '../../engine/systems/world/course';
import { lotNow, tellLot } from '../../engine/systems/world/eye';
import { sitDown, understand as understood } from '../../engine/systems/world/ground';
import { sparBout } from '../../engine/systems/world/ladder';
import { borrowIt, bringBack as giveBack, daysLeft } from '../../engine/systems/world/loan';
import { carePlot, plotView, reapPlot, sowPlot } from '../../engine/systems/world/plot';
import { bringBack, isStudied, lend, study, studyLeft, understand } from '../../engine/systems/world/shelf';
import { newWorld } from '../../engine/systems/world/state';
import { hireRoom, stayNow } from '../../engine/systems/world/stay';
import { suppliedNow, supplyHouse } from '../../engine/systems/world/supply';
import * as steam from '../engine';
import type { Ask } from '../spots/types';
import { TASK_BY_ID } from '../tasks/list';
import { answer, hand, later, open, reopen, setClock, state } from '../tasks/playing';
import { HAND_LEAST } from '../tasks/run';
import type { Task } from '../tasks/types';

const Y = 'redDust:yard';
const course = (word: string, by: 'time' | 'marks', more: Partial<Task['course']> = {}): Task => ({
  id: `${Y}.${word}`, title: 'The posts', land: 'redDust', again: true, asks: ['Over all of them.'],
  course: { by, tiers: by === 'time' ? [{ name: 'A snail', within: 100 }, { name: 'A hare', within: 10, gives: { karma: 1 } }] : [{ name: 'A snail', marks: 1 }, { name: 'A hare', marks: 3 }], ...more },
  parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], spoilt: { fell: 'Down you come.' } }],
});
const DASH = course('dash', 'time'), HAND = course('hand', 'marks', { hand: 'aim' });
const WAIT: Task = { id: `${Y}.wait`, title: 'Wait', land: 'redDust', again: true, asks: ['.'], parts: [{ is: 'marks', says: '.', marks: [{ id: 'a', after: 30 }, { id: 'b' }] }] };
const LATE: Task = { id: `${Y}.late`, title: 'Run', land: 'redDust', again: true, asks: ['.'], parts: [{ is: 'marks', says: '.', within: 20, marks: [{ id: 'a' }, { id: 'b' }] }] };
const TASKS = [DASH, HAND, WAIT, LATE];
const press = (t: Task, b: string) => answer(`${t.id}@12`, b).toast;

const SWORD: MadeDef = { what: 'iron_sword', n: 1, uses: [['spirit_wood', 3]], hours: 6 };
const BOOK: WritingDef = { id: `${Y}.book`, place: Y, title: 'A book', by: 'Nobody', kind: 'travel', pages: ['One.', 'Two.'], study: { hours: 2, topic: `${Y}.topic`, gives: { karma: 1 }, says: 'So that is it.' } };
const LOANED: LentDef[] = [{ id: `${Y}.net`, name: 'A net', days: 3 } as LentDef];
const GOAT: BeastDef = { id: `${Y}.goat`, place: Y, name: 'Goat', kind: 'an old goat', eats: ['spirit_grass'], says: [{ of: 0, says: 'It chews.' }], does: { feed: 'It eats.' }, gives: [{ of: 1, gain: { karma: 1 } }] };
const EYE: EyeDef = { id: `${Y}.eye`, place: Y, name: 'Eye', says: '.', ask: '?', answers: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }], lots: Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, tells: ['.'], right: 'yes', why: '.' })), ranks: ['a', 'b', 'c'] } as unknown as EyeDef;
const GROUND: GroundDef<Ask> = { id: `${Y}.ground`, place: Y, name: 'Ground', dao: 'music', depths: [{ name: 'One', hint: '.', minutes: 10, says: 'One.' }, { name: 'Two', hint: '.', minutes: 10, says: 'Two.' }] } as unknown as GroundDef<Ask>;
const LADDER: LadderDef = { id: `${Y}.ladder`, place: Y, name: 'Log', says: '.', rungs: [{ name: 'Wu', edge: 0.5, right: 'force', says: '.', won: '.', lost: '.', gives: { karma: 1 } }] } as unknown as LadderDef;
const turn = (n: number) => ({ says: `${n}`, options: [{ id: 'well', label: 'Well', by: 20, says: '.' }, { id: 'badly', label: 'Badly', by: -10, says: '.' }] });
const CONTEST: ContestDef = { id: `${Y}.contest`, place: Y, name: 'Brew', says: '.', on: { every: 5, day: 0 }, by: { skill: 'alchemy' }, turns: [turn(1), turn(2)], rivals: [{ name: 'Fen', strength: 0, says: '.' }], gives: { karma: 1 }, won: '.', placed: '.', last: '.' };
const ROOM = { id: 'low', name: 'Low', says: '.', price: 1 as const };
const WANTS: [string, number][][] = [[['spirit_wood', 2]]];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of TASKS) TASK_BY_ID.set(t.id, t);
  open('redDust', [], 3, (s) => { s.spiritStones = 100_000; for (const i of ['spirit_wood', 'spirit_grass', 'crab_pot', CROPS[0].seed]) s.bank[i] = 50; s.tutorial.announced = [...new Set([...s.tutorial.announced, 'skill:farming'])] as never; s.time.worldSec = WALK_DAY_SEC * 100; });
});
afterEach(() => { for (const t of TASKS) TASK_BY_ID.delete(t.id); vi.useRealTimers(); });

/** Do something as the engine does it, and leave by the client's own door: what it writes is what is opened next. */
function act<T>(does: (g: Game) => T): T {
  const g = Game.fromState(state(), 'checks', Date.now());
  let out: T;
  try { out = does(g); reopen(JSON.parse(JSON.stringify(g.state)) as GameState); } finally { g.dispose(); }
  return out;
}
const pass = (sec: number) => { const s = state(); s.time.worldSec += sec; reopen(s); };
const world = () => state().kept.world;

/** One of everything, begun and not finished. */
const begun = () => act((g) => ({
  order: placeOrder(g, `${Y}.smith`, SWORD, 0), book: study(g, BOOK), lent: lend(g, { ...BOOK, id: `${Y}.other` }, `${Y}.shelf`, true), loan: borrowIt(g, `${Y}.lender`, LOANED, LOANED[0].id),
  plot: sowPlot(g, `${Y}.bed`, CROPS[0].id), fed: !!careFor(g, GOAT.id, GOAT, 'feed', 'spirit_grass'), gift: giveGift(g, `${Y}.wu`, ['spirit_grass'], 'spirit_grass'), sat: sitDown(g, GROUND.id, GROUND, true),
  eye: tellLot(g, EYE.id, EYE, lotNow(g.state, EYE.id, EYE)!.id, 'yes')?.right, bout: !!sparBout(g, LADDER.id, LADDER, 0, 'force', 0), entered: enterContest(g, CONTEST.id, true), turn: decide(g, CONTEST.id, CONTEST, true, 0, 'well')?.place,
  room: hireRoom(g, `${Y}.inn`, ROOM, true), supply: (supplyHouse(g, `${Y}.house`, 'redDust', WANTS)?.paid ?? 0) > 0, pot: leaveThere(g, 'pot', `${Y}.pot`, 'lake'),
}));

describe('saved and opened in the middle of it', () => {
  it('keeps every kind of work as it was, however often', () => {
    const did = begun();
    expect(did).toMatchObject({ order: true, book: null, lent: null, loan: true, plot: true, fed: true, gift: 3, sat: true, eye: true, bout: true, entered: true, turn: 0, room: true, supply: true, pot: true });
    const w = world(), { left } = state().kept;
    expect(w).toMatchObject({ orders: [{ what: 'iron_sword' }], loans: [{ thing: LOANED[0].id }], plots: [{ crop: CROPS[0].id }], shelf: { at: { book: BOOK.id }, lent: [{ book: `${Y}.other` }] }, stay: { room: 'low' } });
    for (let i = 0; i < 3; i++) reopen(state());
    expect([world(), state().kept.left]).toEqual([w, left]);
    // The day's own limits stand, too.
    act((g) => {
      expect(careFor(g, GOAT.id, GOAT, 'feed', 'spirit_grass')).toBeNull();
      expect(giveGift(g, `${Y}.wu`, ['spirit_grass'], 'spirit_grass')).toBeNull();
      expect(supplyHouse(g, `${Y}.house`, 'redDust', WANTS)).toBeNull();
      expect(borrowIt(g, `${Y}.lender`, LOANED, LOANED[0].id)).toBe(false);
      expect(contestToday(g.state, CONTEST.id)).toEqual({ turn: 1, place: 0 });
      expect(decide(g, CONTEST.id, CONTEST, true, 0, 'well')).toBeNull();
    });
  });

  it('gives each thing once at its end, and nothing for opening the same save again after it', () => {
    begun();
    pass(WALK_DAY_SEC * 4 + 1);
    later(86_400);
    const end = () => act((g) => ({
      order: takeOrders(g, `${Y}.smith`).length, book: understand(g, BOOK)?.length ?? 0, plot: reapPlot(g, `${Y}.bed`, CROPS[0].id).length, sat: understood(g, GROUND.id, GROUND, true)?.depth ?? 0, loan: giveBack(g, `${Y}.lender`, LOANED[0].id), pot: takeLeft(g, `${Y}.pot`).length,
    }));
    for (let i = 0; i < 40 && plotView(state(), `${Y}.bed`)?.ready === false; i++) pass(WALK_DAY_SEC);
    for (let i = 0; i < 40 && !leftAt(state(), `${Y}.pot`)?.ready; i++) pass(WALK_DAY_SEC);
    for (let i = 0; i < 40 && world().orders[0].since + 6 * 3600 > state().time.worldSec; i++) pass(WALK_DAY_SEC);
    const first = end();
    expect(first).toMatchObject({ order: 1, sat: 1, loan: true });
    for (const n of [first.book, first.plot, first.pot]) expect(n).toBeGreaterThan(0);
    const bank = state().bank, karma = state().player.karma;
    expect(end()).toEqual({ order: 0, book: 0, plot: 0, sat: 0, loan: false, pot: 0 });
    expect([state().bank, state().player.karma]).toEqual([bank, karma]);
    expect(isStudied(state(), BOOK.id)).toBe(true);
  });

  it('keeps a course and a hand game in hand, and goes on where they were', () => {
    press(DASH, 'begin'); press(DASH, 'did:a'); later(3); reopen(state());
    expect(hand()).toMatchObject({ id: DASH.id, did: 1 });
    press(DASH, 'did:b'); later(3); press(DASH, 'did:c');
    expect(courseOf(state(), DASH.id)).toEqual({ best: 6, runs: 1, tier: 2 });
    press(HAND, 'begin'); later(HAND_LEAST.aim + 1); press(HAND, 'did:a'); reopen(state());
    expect(hand()).toMatchObject({ id: HAND.id, did: 1 });
    // What ended the round counts what was reached before the save, once.
    press(HAND, 'did:fell');
    expect(courseOf(state(), HAND.id)).toMatchObject({ best: 1, runs: 1 });
    press(HAND, 'did:fell');
    expect(courseOf(state(), HAND.id).runs).toBe(1);
  });
});

describe('away', () => {
  it.each([['a day', 1], ['a year', 365]])('for %s: nothing is lost, and nothing comes twice', (_, days) => {
    begun();
    const was = world();
    later(86_400 * days);
    const s = state();
    s.lastUpdate = Date.now() - 86_400_000 * days;
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    const w = world();
    expect(state().time.worldSec).toBeGreaterThan(s.time.worldSec);
    // What waits, waits: nobody fetched it, sold it, ate it or took it back.
    expect([w.orders, w.plots, w.loans, w.shelf.lent, w.shelf.at, w.bonds, w.contests, w.eyes, w.rungs, w.supply]).toEqual([was.orders, was.plots, was.loans, was.shelf.lent, was.shelf.at, was.bonds, was.contests, was.eyes, was.rungs, was.supply]);
    act((g) => {
      expect(takeOrders(g, `${Y}.smith`)).toHaveLength(1);
      expect(takeOrders(g, `${Y}.smith`)).toHaveLength(0);
      expect(stayNow(g.state)).toBeNull();
      expect(daysLeft(g.state, g.state.kept.world.loans[0], 3)).toBeLessThan(0);
      expect(giveBack(g, `${Y}.lender`, LOANED[0].id)).toBe(true);
      expect(studyLeft(g.state, BOOK)).toBe(0);
      expect(suppliedNow(g.state, `${Y}.house`)).toBe(false);
      // A book that is late still goes back.
      bringBack(g, `${Y}.other`, `${Y}.shelf`);
      expect(g.state.kept.world.shelf.lent).toEqual([]);
    });
  }, 60_000);
});

describe('a clock that was put back', () => {
  it('is no fast run: a course by time begins again, and gives nothing for it', () => {
    press(DASH, 'begin'); press(DASH, 'did:a'); press(DASH, 'did:b');
    later(-3600);
    const karma = state().player.karma;
    press(DASH, 'did:c');
    expect(courseOf(state(), DASH.id)).toEqual({ best: 0, runs: 0, tier: 0 });
    expect(state().player.karma).toBe(karma);
    // And it can be run at once.
    expect(hand()).toMatchObject({ id: DASH.id, did: 0 });
    for (const m of ['a', 'b']) press(DASH, `did:${m}`);
    later(50); press(DASH, 'did:c');
    expect(courseOf(state(), DASH.id)).toEqual({ best: 50, runs: 1, tier: 1 });
  });
  it('makes nobody wait for as long as it was put back', () => {
    press(WAIT, 'begin'); later(-86_400);
    press(WAIT, 'did:a'); later(31); press(WAIT, 'did:a');
    expect(hand()).toMatchObject({ id: WAIT.id, did: 1 });
    press(HAND, 'begin'); later(-86_400);
    press(HAND, 'did:a'); later(HAND_LEAST.aim + 1); press(HAND, 'did:a');
    expect(hand()).toMatchObject({ id: HAND.id, did: 1 });
  });
  it('leaves nobody a day for what must be done in seconds', () => {
    press(LATE, 'begin'); press(LATE, 'did:a'); later(-86_400);
    expect(hand()!.seconds).toBeLessThanOrEqual(20);
    later(30);
    press(LATE, 'did:b');
    expect(state().known.steps[LATE.id] ?? 0).toBe(0);
  });
  it('neither ripens nor spoils what goes by the world’s own time', () => {
    begun();
    const was = world();
    later(-86_400 * 30);
    reopen(state());
    expect(world()).toEqual(was);
    act((g) => { expect(takeOrders(g, `${Y}.smith`)).toEqual([]); expect(carePlot(g, `${Y}.bed`)).toBe(false); });
  });
});

describe('another save', () => {
  it('from before all this opens with an empty store, and one that is spoilt with what can be read', () => {
    const s = state();
    delete (s.kept as Partial<GameState['kept']>).world;
    reopen(s);
    expect(world()).toEqual(newWorld());
    const bad = state();
    Object.assign(bad.kept, { world: { orders: [null, 3, { maker: `${Y}.smith`, what: 'iron_sword', since: 1e30, hours: NaN }], plots: 'x', bonds: { constructor: { p: 9 }, [`${Y}.wu`]: { p: 'many' } }, topics: [7, `${Y}.topic`, `${Y}.topic`], eyes: [], shelf: null, stay: { inn: 5 }, supply: { [`${Y}.house`]: { times: -4, week: Infinity } } } });
    reopen(bad);
    const w = world();
    expect(w.topics).toEqual([`${Y}.topic`]);
    expect(w.orders).toHaveLength(1);
    expect(w.orders[0].since).toBeLessThanOrEqual(state().time.worldSec);
    expect(w.bonds).toEqual({ [`${Y}.wu`]: { p: 0, day: 0, today: 0 } });
    expect([w.orders[0].hours, w.supply[`${Y}.house`]]).toEqual([1, { times: 0, week: 0 }]);
    expect([w.eyes, w.plots, w.shelf]).toEqual([{}, [], newWorld().shelf]);
    expect(w.stay).toBeNull();
  });
});
