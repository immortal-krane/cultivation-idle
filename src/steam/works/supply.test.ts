// Supplying a house, by an invented keeper through the engine's way in, as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupplyDef } from '../../data/steamWorks';
import { DAY_REAL_SEC } from '../../data/time';
import { BOARD_WEEK_DAYS } from '../../data/wilds';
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

const HOUSE: SupplyDef = {
  id: `${YARD_ID}.larder`, place: YARD_ID, name: 'The invented larder', says: 'There is never enough of anything.',
  wants: [{ goods: [['spirit_rice', 2]], says: 'Rice, this week.' }, { goods: [['spirit_grass', 2]], says: 'Grass, this week.' }, { goods: [['spirit_wood', 2]], says: 'Wood, this week.' }],
  ranks: ['A known cart', 'A welcome cart', 'The cart'], thanks: ['You came, then.', 'You came again.', 'You always come.'],
};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  undo = addDefs({ supplies: [HOUSE] });
  lay({ is: 'supply', house: HOUSE.id });
  open('redDust');
  change((s) => { Object.assign(s.bank, { spirit_rice: 50, spirit_grass: 50, spirit_wood: 50 }); });
});
afterEach(() => { undo(); SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('supplying a house', () => {
  it('hands over what is wanted this week, once, for the pay that was told', () => {
    let c = press(speak(), 'Bring them supplies');
    expect(c.page!.text).toHaveLength(2);
    expect(c.page!.notes.join(' ')).toContain('3 are left');
    const told = Number(/It pays ([\d,]+) spirit/.exec(c.page!.notes[0])![1].replaceAll(',', '')), stones = state().spiritStones, give = find(c, 'Hand it over').id;
    c = press(c, 'Hand it over');
    expect(state().spiritStones).toBe(stones + told);
    expect([c.page!.sub, c.page!.text]).toEqual(['A known cart', ['You came, then.']]);
    expect(c.page!.notes.join(' ')).toContain('3 times more, and they have another name for you: A welcome cart.');
    answer(give);
    expect([state().spiritStones, state().kept.world.supply[HOUSE.id].times]).toEqual([stones + told, 1]);
    expect(find(speak(), 'Bring them supplies').under).toBe('They have what they need for this week');
  });

  it('hands over nothing from a page of another week', () => {
    const give = find(press(speak(), 'Bring them supplies'), 'Hand it over').id, bank = state().bank;
    change((s) => { s.time.worldSec += BOARD_WEEK_DAYS * DAY_REAL_SEC; });
    const c = answer(give);
    expect(state().bank).toMatchObject({ spirit_rice: bank.spirit_rice, spirit_grass: bank.spirit_grass, spirit_wood: bank.spirit_wood });
    press(c, 'Hand it over');
    expect(state().kept.world.supply[HOUSE.id].times).toBe(1);
  });

  it('says what is missing, and thanks them at each new name', () => {
    change((s) => { for (const x of ['spirit_rice', 'spirit_grass', 'spirit_wood']) delete s.bank[x]; });
    expect(find(press(speak(), 'Bring them supplies'), 'Hand it over')).toMatchObject({ can: false, under: expect.stringContaining('You hold 0 of 2') });
    change((s) => { Object.assign(s.bank, { spirit_rice: 50, spirit_grass: 50, spirit_wood: 50 }); s.kept.world.supply[HOUSE.id] = { times: 9, week: 99 }; });
    const c = press(press(speak(), 'Bring them supplies'), 'Hand it over');
    expect([c.page!.sub, c.page!.text]).toEqual(['The cart', ['You always come.']]);
    expect(c.page!.notes.at(-1)).toBe('You have supplied them 10 times.');
  });
});
