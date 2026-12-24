// Something lent, by an invented keeper through the engine's way in, as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LenderDef } from '../../data/steamWorks';
import { WALK_DAY_SEC } from '../../data/time';
import type { GameState } from '../../engine/state';
import * as steam from '../engine';
import type { Came, Page } from '../page';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import type { Work } from '../spots/types';
import { open, reopen, setClock, state } from '../tasks/playing';
import { addDefs } from './defs';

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

const thing = (id: string, name: string) => ({ id, name, says: `${name}, a little worn.`, days: 2, back: `${name}: not a scratch.` });
const LENDER: LenderDef = { id: `${YARD_ID}.shed`, place: YARD_ID, name: 'The invented shed', says: 'Take what you need.', late: 'I had begun to think it was yours.', things: ['lamp', 'rope', 'pole', 'kite', 'drum', 'bell', 'sieve'].map((x) => thing(x, `The ${x}`)) };
const days = (n: number) => change((s) => { s.time.worldSec += n * WALK_DAY_SEC; });
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  undo = addDefs({ lenders: [LENDER] });
  lay({ is: 'borrow', lender: LENDER.id });
  open('redDust');
});
afterEach(() => { undo(); SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('something lent', () => {
  it('is taken, shown with its days, and given back once', () => {
    let c = press(press(speak(), 'Borrow something'), 'The lamp');
    expect(c.page!.text).toEqual(['The lamp, a little worn.']);
    const take = find(c, 'Borrow it').id, bank = state().bank;
    c = press(c, 'Borrow it');
    expect([c.toast, c.page!.notes]).toEqual(['The lamp: with you for 2 days.', ['You have it for 2 days more.']]);
    answer(take);
    expect(state().kept.world.loans).toHaveLength(1);
    expect(state().bank).toEqual(bank);
    expect(find(speak(), 'Borrow something').under).toBe('You have 1 thing from here');
    const back = find(c, 'Give it back').id;
    c = press(c, 'Give it back');
    expect(c.page!.text).toEqual(['The lamp: not a scratch.']);
    expect(answer(back).page!.text).toEqual(['The lamp, a little worn.']);
    expect(state().kept.world.loans).toEqual([]);
  });

  it('is late, and the keeper says so and lends nothing else until it is back', () => {
    press(press(press(speak(), 'Borrow something'), 'The rope'), 'Borrow it');
    days(2);
    expect(find(press(speak(), 'Borrow something'), 'The rope').under).toBe('You have it, and it is due today');
    days(3);
    expect(find(speak(), 'Borrow something').under).toBe('Something you have is late');
    let c = press(speak(), 'Borrow something');
    expect(c.page!.text).toEqual([LENDER.late]);
    expect(find(c, 'The rope').under).toBe('You have it, and it is 3 days late');
    expect(find(press(c, 'The lamp'), 'Borrow it')).toMatchObject({ can: false });
    expect(answer('work:0>take:lamp').toast).toContain('late');
    c = press(press(press(speak(), 'Borrow something'), 'The rope'), 'Give it back');
    expect(press(c, 'The lamp').page!.buttons[0].can).toBe(true);
  });

  it('can be left here when its keeper is gone, and a page from before does nothing', () => {
    change((s) => { s.kept.world.loans = [{ lender: 'redDust:gone.shed', thing: 'spade', day: 0 }, { lender: LENDER.id, thing: 'oldThing', day: 0 }]; });
    let c = press(speak(), 'Borrow something');
    expect(c.page!.buttons.length).toBeLessThanOrEqual(8);
    c = press(c, 'Leave what nobody asks for');
    expect(state().kept.world.loans).toEqual([]);
    expect(c.page!.buttons.some((b) => b.label.startsWith('Leave what'))).toBe(false);
    for (const x of ['take:toString', 'take:', 'back:lamp', 'more:9', 'more:x', 'lost', 'zzz']) answer(`work:0>${x}`);
    expect(state().kept.world.loans).toEqual([]);
  });
});
