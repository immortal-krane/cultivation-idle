// The game's bag has no limit, so nothing is ever refused for want of room in it. What has a limit is the save's store of what was
// begun in the world. With every list of it full, whatever would begin something new says why not and takes nothing: no material, no
// stone, no present is gone for nothing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CROPS } from '../../data/farming';
import { BOOKS_LENT_MOST, LOANS_MOST, ORDERS_MOST, PLOTS_MOST, type BeastDef, type ContestDef, type EyeDef, type GroundDef, type LadderDef, type LentDef, type MadeDef, type WritingDef } from '../../data/steamWorks';
import { Game } from '../../engine/game';
import { LEFT_MOST } from '../../engine/systems/kept';
import { leaveThere } from '../../engine/systems/leftThere';
import { careFor } from '../../engine/systems/world/beastCare';
import { giveGift } from '../../engine/systems/world/bond';
import { placeOrder } from '../../engine/systems/world/commission';
import { enterContest } from '../../engine/systems/world/contest';
import { tellLot } from '../../engine/systems/world/eye';
import { sitDown } from '../../engine/systems/world/ground';
import { sparBout } from '../../engine/systems/world/ladder';
import { borrowIt } from '../../engine/systems/world/loan';
import { sowPlot } from '../../engine/systems/world/plot';
import { buyCopy, copy, lend, mend, study } from '../../engine/systems/world/shelf';
import { WORLD_MOST } from '../../engine/systems/world/state';
import { supplyHouse } from '../../engine/systems/world/supply';
import type { Ask } from '../spots/types';
import { open, setClock, state } from '../tasks/playing';

const Y = 'redDust:yard', NEW = `${Y}.new`;
const SWORD: MadeDef = { what: 'iron_sword', n: 1, uses: [['spirit_wood', 3]], hours: 6 };
const BOOK: WritingDef = { id: NEW, place: Y, title: 'A book', kind: 'travel', pages: ['One.', 'Two.'], study: { hours: 2, says: 'So.' } };
const TORN: WritingDef = { ...BOOK, damaged: { pages: [1], mend: [['talisman_paper', 1]], says: 'Mice.' } };
const GOAT: BeastDef = { id: NEW, place: Y, name: 'Goat', kind: 'a goat', eats: ['spirit_grass'], says: [{ of: 0, says: 'It chews.' }], does: { feed: 'It eats.' } };
const EYE = { id: NEW, place: Y, name: 'Eye', says: '.', ask: '?', answers: [{ id: 'yes', label: 'Yes' }], lots: [{ id: 'a', tells: ['.'], right: 'yes', why: '.' }] } as unknown as EyeDef;
const GROUND = { id: NEW, place: Y, name: 'Ground', dao: 'music', says: '.', depths: [{ name: 'One', hint: '.', minutes: 10, says: 'One.' }] } as unknown as GroundDef<Ask>;
const LADDER = { id: NEW, place: Y, name: 'Log', says: '.', rungs: [{ name: 'Wu', edge: 0.5, right: 'force', says: '.', won: '.', lost: '.' }] } as unknown as LadderDef;
const CONTEST = { id: NEW } as ContestDef;
const LENT = [{ id: NEW, name: 'A net', days: 3 } as LentDef];

let g: Game;
const names = Array.from({ length: WORLD_MOST }, (_, i) => `${Y}.n${i}`);
const table = <T>(one: T): Record<string, T> => Object.fromEntries(names.map((k) => [k, one]));
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  open('redDust', [], 4, (s) => { s.spiritStones = 1e6; for (const i of ['spirit_wood', 'spirit_grass', 'talisman_paper', 'spirit_ink', 'crab_pot', CROPS[0].seed]) s.bank[i] = 50; s.tutorial.announced.push('skill:farming' as never); });
  g = Game.fromState(state(), 'full', Date.now());
});
afterEach(() => { g.dispose(); vi.useRealTimers(); });

/** Each thing that can be begun, and how its list is filled. */
const BEGIN: [what: string, fill: () => void, does: () => unknown][] = [
  ['an order at a craftsman', () => { w().orders = names.slice(0, ORDERS_MOST).map((maker) => ({ maker, what: 'iron_sword', n: 1, since: 0, hours: 6, fine: false })); }, () => placeOrder(g, NEW, SWORD, 5)],
  ['a bed that is sown', () => { w().plots = names.slice(0, PLOTS_MOST).map((at) => ({ at, crop: CROPS[0].id, since: 0, cared: 0, day: 0 })); }, () => sowPlot(g, NEW, CROPS[0].id)],
  ['a present', () => { w().bonds = table({ p: 1, day: 0, today: 0 }); }, () => giveGift(g, NEW, ['spirit_grass'], 'spirit_grass')],
  ['an animal that is fed', () => { w().bonds = table({ p: 1, day: 0, today: 0 }); }, () => careFor(g, NEW, GOAT, 'feed', 'spirit_grass')],
  ['a delivery', () => { w().supply = table({ times: 1, week: 0 }); }, () => supplyHouse(g, NEW, 'redDust', [[['spirit_wood', 2]]])],
  ['a book that is copied', () => { w().shelf.copied = [...names]; }, () => copy(g, BOOK) === null],
  ['a book that is bought', () => { w().shelf.copied = [...names]; }, () => buyCopy(g, BOOK, 12) === null],
  ['a book that is mended', () => { w().shelf.mended = [...names]; }, () => mend(g, TORN) === null],
  ['a book that is studied', () => { w().shelf.studied = [...names]; }, () => study(g, BOOK) === null],
  ['a book that is borrowed', () => { w().shelf.lent = names.slice(0, BOOKS_LENT_MOST).map((book) => ({ book, from: Y, day: 1e6 })); }, () => lend(g, BOOK, Y, true) === null],
  ['a thing that is borrowed', () => { w().loans = names.slice(0, LOANS_MOST).map((thing) => ({ lender: Y, thing, day: 1e6 })); }, () => borrowIt(g, NEW, LENT, NEW)],
  ['a look at a lot', () => { w().eyes = table({ right: 1, seen: 1, day: 0, today: 0 }); }, () => tellLot(g, NEW, EYE, 'a', 'yes')],
  ['a place to sit', () => { w().grounds = table({ depth: 1, since: 0 }); }, () => sitDown(g, NEW, GROUND, true)],
  ['a bout', () => { w().rungs = table({ rung: 0, won: 1, lost: 0, day: 0, today: 0 }); }, () => sparBout(g, NEW, LADDER, 0, 'force', 0)],
  ['a contest', () => { w().contests = table({ day: 0, times: 1, won: 0, best: 1 }); }, () => enterContest(g, CONTEST.id, true)],
  ['something left to ripen', () => { g.state.kept.left = names.slice(0, LEFT_MOST).map((at) => ({ at, kind: 'pot', what: 'lake', n: 1, since: 0 }) as never); }, () => leaveThere(g, 'pot', NEW, 'lake')],
];
const w = () => g.state.kept.world;
const whole = () => JSON.stringify({ bank: g.state.bank, stones: g.state.spiritStones, kept: g.state.kept, people: g.state.known.people, steps: g.state.known.steps });

describe('with its list full', () => {
  it.each(BEGIN)('%s is refused, and nothing is taken for it', (_, fill, does) => {
    fill();
    const was = whole();
    expect(does()).toBeFalsy();
    expect(whole()).toBe(was);
  });
  // Without this the refusals above could have any other reason.
  it.each(BEGIN)('%s is begun while there is room', (_, __, does) => {
    const was = whole();
    expect(does()).toBeTruthy();
    expect(whole()).not.toBe(was);
  });
});
