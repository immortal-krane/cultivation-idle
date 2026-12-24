// The pages of a contest: the day, the rivals, the decisions and the list.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WALK_DAY_SEC } from '../../data/time';
import * as steam from '../engine';
import type { Came } from '../page';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import { open, reopen, setClock, state } from '../tasks/playing';
import { addDefs } from './defs';
import type { MoreWork } from './types';

const ID = `${YARD_ID}.keeper`;
const speak = (hour = 12) => JSON.parse(steam.speak('spot', `${ID}@${hour}`)) as Came;
const answer = (id: string, hour = 12) => JSON.parse(steam.answer('spot', `${ID}@${hour}`, id)) as Came;
const labels = (c: Came) => c.page!.buttons.map((b) => b.label);
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${labels(c).join(' | ')}`); return b; };
/** Press the button of these words on the page that is open. */
const press = (c: Came, label: string, hour = 12) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id, hour); };
const change = (f: (s: ReturnType<typeof state>) => void) => { const s = state(); f(s); reopen(s); };

const WORK: MoreWork = { is: 'contest', contest: `${YARD_ID}.brew` };
const turn = (n: number) => ({ says: `Turn ${n}.`, options: [{ id: 'well', label: 'Slowly', by: 20, says: 'It smells right.' }, { id: 'badly', label: 'Fast', by: -10, says: 'It spits.' }] });
const DEFS = { contests: [{
  id: `${YARD_ID}.brew`, place: YARD_ID, name: 'The brewing', says: 'Three pots.', on: { every: 5, day: 0 }, by: { skill: 'alchemy' as const }, turns: [turn(1), turn(2)],
  rivals: [{ name: 'Fen', strength: 60, says: 'She hums.' }, { name: 'Bao', strength: 80, says: 'He does not.' }, { name: 'Lu', strength: 0, says: 'It is his first time.' }], won: 'You won.', placed: 'Not bad.', last: 'Next year.',
}] };
/** So many days from one on which it is held. */
const day = (n: number) => change((s) => { s.time.worldSec = WALK_DAY_SEC * (500 + n) + 60; });
let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  const yard = structuredClone(YARD);
  Object.assign(yard.people[0], { works: [WORK], offers: [], serves: [], goods: undefined, asks: [] });
  SPOT_BY_ID.set(YARD_ID, yard);
  undo = addDefs(DEFS);
  open('redDust');
});
afterEach(() => { undo(); SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('a contest', () => {
  it('says when it is held, what counts and who else is there, and takes no name on another day', () => {
    day(3);
    const c = press(speak(), 'The brewing');
    expect(c.page!.notes[0]).toBe('Held every fifth day. The next is in 2 days.');
    expect(c.page!.notes[1]).toMatch(/^What counts is your Alchemy: \d+ of 100 today\.$/);
    expect(labels(c)).toEqual(['Who else is here', 'Back to Old Invented Wen']);
    expect(press(c, 'Who else').page!.text).toEqual(['Fen. She hums.', 'Bao. He does not.']);
    expect(press(press(c, 'Who else'), 'The others').page!.text).toEqual(['Lu. It is his first time.']);
    answer('work:0>enter');
    expect(state().kept.world.contests).toEqual({});
  });

  it('is decided turn by turn, and the end is the same whenever the page is opened', () => {
    day(0);
    let c = press(press(speak(), 'The brewing'), 'Put your name down');
    expect(c.page!.text).toEqual(['Turn 1.']);
    const first = find(c, 'Slowly').id;
    c = press(c, 'Fast');
    expect(c.page!.text).toEqual(['It spits.', 'Turn 2.']);
    // The first page is still open somewhere: nothing is decided twice.
    expect(answer(first).page!.text).toEqual(['Turn 2.']);
    c = press(c, 'Fast');
    expect(c.page!.text[0]).toBe('It spits.');
    const end = c.page!.notes;
    expect(end[0]).toMatch(/^The list: 1 /);
    expect(press(speak(), 'The brewing').page).toMatchObject({ sub: c.page!.sub, notes: end });
    expect(state().kept.world.contests[`${YARD_ID}.brew`].times).toBe(1);
    day(1);
    expect(press(speak(), 'The brewing').page!.notes[2]).toContain('You have been in it once.');
  });

  it('is over when the day is, whatever page is still open', () => {
    day(0);
    const c = press(press(speak(), 'The brewing'), 'Put your name down');
    day(1);
    expect(answer(find(c, 'Slowly').id).toast).toContain('The day is over');
    expect(state().kept.world.contests[`${YARD_ID}.brew`]).toBeUndefined();
  });
});
