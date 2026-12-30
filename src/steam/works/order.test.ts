// Something made to order, by an invented keeper through the engine's way in, as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gradedItemId, gradesOf, isGraded, ITEMS } from '../../data/items';
import { ORDERS_MOST, type MakerDef } from '../../data/steamWorks';
import { priceOf } from '../../engine/systems/world/commission';
import type { GameState } from '../../engine/state';
import * as steam from '../engine';
import type { Came, Page } from '../page';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import type { Work } from '../spots/types';
import { open, reopen, setClock, state } from '../tasks/playing';
import { addDefs } from './defs';
import { READ } from './read';

const KEEPER = `${YARD_ID}.keeper@12`;
const speak = () => JSON.parse(steam.speak('spot', KEEPER)) as Came;
const answer = (button: string) => { const c = JSON.parse(steam.answer('spot', KEEPER, button)) as Came; fits(c); return c; };
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${c.page?.buttons.map((x) => x.label).join(' | ')}`); return b; };
const press = (c: Came, label: string) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id); };
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
/** What the client can draw: eight buttons, four paragraphs, words that fit, and nothing that is no word. */
function fits(c: Came): void {
  expect(c.toast.length).toBeLessThanOrEqual(329);
  const p: Page | null = c.page;
  if (!p) return;
  expect(p.buttons.length, p.title).toBeLessThanOrEqual(8);
  expect(p.text.length, p.title).toBeLessThanOrEqual(4);
  for (const b of p.buttons) expect(b.label.length, b.label).toBeLessThanOrEqual(42);
  expect(JSON.stringify([c.toast, p])).not.toMatch(/undefined|NaN|Infinity|—|\p{Extended_Pictographic}/u);
}
function lay(...works: Work[]): void {
  const x = structuredClone(YARD);
  Object.assign(x.people[0], { works, offers: [], serves: [], goods: undefined, asks: [] });
  SPOT_BY_ID.set(x.id, x);
}
let undo = () => {};

const BASKETS = ['furn_caneBasket', 'blue_clay', 'thin_cane', 'lake_reed', 'spirit_grass'];
const MAKER: MakerDef = {
  id: `${YARD_ID}.smith`, place: YARD_ID, who: 'keeper', name: 'The invented forge', says: 'Bring me wood.', done: 'There. Mind the edge.',
  makes: [{ what: 'iron_sword', n: 1, uses: [['spirit_wood', 3]], hours: 6 }, { what: 'spirit_ink', n: 2, uses: [['spirit_wood', 1]], hours: 2, bond: 2 }, ...BASKETS.map((what) => ({ what, n: 1, uses: [['spirit_wood', 1]] as [string, number][], hours: 1 }))],
};
const HOUSE: MakerDef = { ...MAKER, id: 'potter', place: '', who: undefined, name: 'A potter' };
const pass = (hours: number) => change((s) => { s.time.worldSec += hours * 3600; });
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  undo = addDefs({ makers: [MAKER, HOUSE] });
  lay({ is: 'order', maker: MAKER.id }, { is: 'order', maker: 'potter' });
  open('redDust');
  change((s) => { s.bank.spirit_wood = 50; s.spiritStones = 1e6; });
});
afterEach(() => { READ.length = 0; undo(); SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('something made to order', () => {
  it('is chosen, paid for, waited for and fetched, and the price is the engine’s', () => {
    let c = press(press(speak(), 'Have something made'), 'Cold Iron Sword');
    expect(c.page!.notes.join(' ')).toContain('3 Spirit Wood (you have 50)');
    const stones = state().spiritStones;
    c = press(c, 'Order it');
    expect(c.toast).toBe('It is being made. Come back in about 6 h, or whenever you like.');
    expect([state().bank.spirit_wood, state().spiritStones]).toEqual([47, stones - priceOf(MAKER.makes[0])]);
    expect(c.page!.notes.join(' ')).toContain('Being made: 1 Cold Iron Sword');
    expect(find(speak(), 'Have something made').under).toMatch(/^Yours is ready in about 6 h$/);
    expect(c.page!.buttons.some((b) => b.label === 'Fetch it')).toBe(false);
    pass(6);
    expect(find(speak(), 'Have something made').under).toBe('1 ready for you');
    c = press(press(speak(), 'Have something made'), 'Fetch it');
    expect(c.page!.text).toEqual([MAKER.done]);
    expect(c.toast).toMatch(/^You fetch 1 Cold Iron Sword/);
    const bank = state().bank;
    expect(answer('work:0>take').toast).toBe('');
    expect(state().bank).toEqual(bank);
  });

  it('is not ordered twice by one button, nor by a page from before, nor when it is on no list', () => {
    const b = find(press(press(speak(), 'Have something made'), 'Cold Iron Sword'), 'Order it');
    answer(b.id);
    answer(b.id);
    for (const x of ['make:1:jade_tally', 'make:1:toString', 'make::iron_sword', 'make:x:iron_sword', 'pick:nothing', 'more:99', 'more:x', 'zzz']) answer(`work:0>${x}`);
    expect(state().kept.world.orders).toHaveLength(1);
    for (let i = 1; i < ORDERS_MOST; i++) answer(`work:0>make:${i}:iron_sword`);
    expect(answer(`work:0>make:${ORDERS_MOST}:iron_sword`).toast).toContain('Fetch one of them first');
    expect(state().kept.world.orders).toHaveLength(ORDERS_MOST);
    pass(9);
    expect(press(speak(), 'Have something made').page!.buttons.length).toBeLessThanOrEqual(8);
  });

  it('can be taken back, after being asked once more, once, and not at all before the owner has read the words', () => {
    let c = press(press(press(speak(), 'Have something made'), 'Cold Iron Sword'), 'Order it');
    press(press(c, 'Cold Iron Sword'), 'Order it');
    const stones = state().spiritStones;
    expect(press(c, 'Cold Iron Sword').page!.buttons.map((b) => b.label)).not.toContain('Take an order back');
    answer(`work:0>undo:2:${priceOf(MAKER.makes[0])}:iron_sword`);
    expect(state().kept.world.orders).toHaveLength(2);
    READ.push('takeBack');
    expect(press(c, 'Cold Iron Sword').page!.notes.join(' ')).toContain('only in the first hour');
    expect(press(press(c, 'Cold Iron Sword'), 'Take an order back').page!.notes.join(' ')).toContain('has not begun');
    pass(1);
    c = press(press(c, 'Cold Iron Sword'), 'Take an order back');
    expect(c.page!.notes.join(' ')).toContain('3 Spirit Wood');
    const once = find(c, 'Take it back').id;
    expect(answer(once).toast).toContain('You take the order back');
    answer(once);
    expect(state().kept.world.orders).toHaveLength(1);
    expect([state().bank.spirit_wood, state().spiritStones]).toEqual([47, stones]);
    pass(6);
    expect(press(speak(), 'Have something made').page!.buttons[0].label).toBe('Fetch it');
    answer('work:0>undo:1:0:iron_sword');
    expect(state().kept.world.orders).toHaveLength(1);
  });

  it('says what is lost before the yes, and asks again when the first hour ran out over the page', () => {
    READ.push('takeBack');
    const price = priceOf(MAKER.makes[0]), stones = state().spiritStones;
    let c = press(press(press(speak(), 'Have something made'), 'Cold Iron Sword'), 'Order it');
    c = press(press(c, 'Cold Iron Sword'), 'Take an order back');
    expect(c.page!.notes.join(' ')).toContain('the difference is lost');
    expect(c.page!.notes.join(' ')).toContain('you get back your');
    const early = find(c, 'Take it back').id;
    pass(1);
    c = answer(early);
    expect([c.toast, state().kept.world.orders.length]).toEqual(['', 1]);
    expect(c.page!.notes.join(' ')).toContain('that you paid are lost');
    expect(press(c, 'Take it back').toast).toBe('You take the order back, and your materials with it.');
    expect([state().bank.spirit_wood, state().spiritStones, state().kept.world.orders]).toEqual([50, stones - price, []]);
  });

  it('gives the price of a short order back until it is ready, and then offers to hand it over', () => {
    READ.push('takeBack');
    const short = MAKER.makes.find((m) => m.what === 'thin_cane')!, stones = state().spiritStones;
    const page = () => answer('work:0>pick:thin_cane');
    answer('work:0>make:0:thin_cane');
    change((s) => { s.time.worldSec = s.kept.world.orders[0].since + 3599; });
    expect(press(page(), 'Take an order back').page!.notes.join(' ')).toContain('you get back your');
    const late = find(press(page(), 'Take an order back'), 'Take it back').id;
    change((s) => { s.time.worldSec = s.kept.world.orders[0].since + 3600; });
    const c = answer(late);
    expect([c.toast, c.page!.buttons[0].label]).toEqual(['', 'Fetch it']);
    expect(page().page!.buttons.map((b) => b.label)).not.toContain('Take an order back');
    expect(press(page(), 'Fetch what is ready').toast).toMatch(/^You fetch/);
    expect([state().spiritStones, state().kept.world.orders]).toEqual([stones - priceOf(short), []]);
  });

  it('says the three lines as the owner read them', () => {
    READ.push('takeBack');
    const price = priceOf(MAKER.makes[0]).toLocaleString('en-US');
    let c = press(press(speak(), 'Have something made'), 'Cold Iron Sword');
    expect(c.page!.notes).toContain('You can take the order back until it is ready. Your materials come back in their plainest grade. Your stones come back only in the first hour, before the work begins.');
    press(c, 'Order it');
    pass(1);
    c = press(answer('work:0>pick:iron_sword'), 'Take an order back');
    expect(c.page!.notes).toEqual(['You get back 3 Spirit Wood, in the plainest grade. If you gave better ones, the difference is lost.', `The work has begun, so the ${price} spirit stones that you paid are lost.`]);
  });

  it('gives a better grade back in the plainest, and nobody gains by ordering and taking back', () => {
    READ.push('takeBack');
    const pill = Object.values(ITEMS).find((i) => i.pill && !i.baseId && isGraded(i.id))!.id;
    const grades = gradesOf(pill).map((_, i) => gradedItemId(pill, i)).filter((id) => ITEMS[id]).sort((a, b) => ITEMS[a].sellPrice - ITEMS[b].sellPrice);
    expect(ITEMS[grades.at(-1)!].sellPrice).toBeGreaterThan(ITEMS[grades[0]].sellPrice);
    undo();
    undo = addDefs({ makers: [{ ...MAKER, makes: [{ what: 'iron_sword', n: 1, uses: [[pill, 3]], hours: 6 }] }, HOUSE] });
    change((s) => { s.bank = { [grades.at(-1)!]: 3 }; });
    const worth = () => { const s = state(); return s.spiritStones + Object.entries(s.bank).reduce((n, [id, q]) => n + (ITEMS[id]?.sellPrice ?? 0) * q, 0); };
    let had = worth();
    for (let i = 0; i < 8; i++) {
      answer('work:0>make:0:iron_sword');
      expect(state().kept.world.orders).toHaveLength(1);
      if (i % 2) pass(1);
      press(press(answer('work:0>pick:iron_sword'), 'Take an order back'), 'Take it back');
      expect(state().kept.world.orders).toEqual([]);
      expect(state().bank).toEqual({ [grades[0]]: 3 });
      expect(worth()).toBeLessThanOrEqual(had);
      had = worth();
    }
  });

  it('is kept for whom the maker knows well enough', () => {
    let c = press(speak(), 'Have something made');
    const ink = find(c, '2 ');
    expect(ink.under).toBe('Only for a friend');
    expect(answer(ink.id).page!.buttons[0].can).toBe(false);
    change((s) => { s.kept.world.bonds[`${YARD_ID}.keeper`] = { p: 4, day: 0, today: 0 }; });
    c = press(speak(), 'Have something made');
    expect(find(c, '2 ').under).toContain('spirit stones');
    press(press(c, '2 '), 'Order 2 of them');
    expect(state().kept.world.orders[0]).toMatchObject({ what: 'spirit_ink', n: 2 });
  });

  it('is kept house by house, and waits with any maker when its own is gone or makes it no more', () => {
    answer('work:1>make:0:iron_sword');
    expect(state().kept.world.orders[0].maker).toBe(`${YARD_ID}.potter`);
    change((s) => { s.kept.world.orders.push({ maker: 'redDust:gone.smith', what: 'spirit_grass', n: 1, since: 0, hours: 1, fine: false }); });
    pass(6);
    undo();
    undo = addDefs({ makers: [{ ...MAKER, makes: MAKER.makes.slice(1, 2) }, { ...HOUSE, makes: MAKER.makes.slice(1, 2) }] });
    expect(answer('work:0>take').toast).toContain('Spirit Grass');
    expect(state().kept.world.orders).toHaveLength(1);
    expect(answer('work:1>take').toast).toContain('Cold Iron Sword');
    expect(state().kept.world.orders).toEqual([]);
  });

  it('does not show when there is no such maker', () => {
    lay({ is: 'order', maker: 'nobody' });
    expect(speak().page!.buttons.some((b) => b.label === 'Have something made')).toBe(false);
  });
});
