// The page of an eye: the lot, the answer, the why, and the rank.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from '../engine';
import type { Came } from '../page';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import { open, setClock, state } from '../tasks/playing';
import { addDefs } from './defs';
import type { MoreWork } from './types';

const ID = `${YARD_ID}.keeper`;
const speak = (hour = 12) => JSON.parse(steam.speak('spot', `${ID}@${hour}`)) as Came;
const answer = (id: string, hour = 12) => JSON.parse(steam.answer('spot', `${ID}@${hour}`, id)) as Came;
const labels = (c: Came) => c.page!.buttons.map((b) => b.label);
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${labels(c).join(' | ')}`); return b; };
/** Press the button of these words on the page that is open. */
const press = (c: Came, label: string, hour = 12) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id, hour); };

const WORK: MoreWork = { is: 'judge', eye: `${YARD_ID}.fish` };
const DEFS = { eyes: [{
  id: `${YARD_ID}.fish`, place: YARD_ID, name: 'The fish table', says: 'Six fish.', answers: [{ id: 'fresh', label: 'Caught today' }, { id: 'old', label: 'Caught before that' }],
  lots: Array.from({ length: 6 }, (_, i) => ({ id: `f${i}`, says: `Fish ${i}.`, right: i % 2 ? 'fresh' : 'old', why: `Its eye, ${i}.` })), ranks: ['A fair eye', 'A good eye', 'The eye'] as [string, string, string],
}] };
const lotOf = (c: Came) => DEFS.eyes[0].lots.find((l) => c.page!.text.includes(l.says))!;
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

describe('an eye', () => {
  it('tells why either way, three times a day, and names the rank', () => {
    let c = press(speak(), 'Tell one');
    expect(c.page!.text[0]).toBe('Six fish.');
    for (let i = 0; i < 3; i++) {
      const lot = lotOf(c), told = press(c, lot.right === 'old' ? 'Caught before' : 'Caught today');
      expect(told.page!.text).toEqual(['You have it.', lot.why]);
      if (i < 2) c = press(told, 'The next one'); else { expect(told.page!.sub).toBe('A fair eye'); expect(labels(told)).toEqual(['Back to Old Invented Wen']); }
    }
    expect(find(speak(), 'Tell one').under).toBe('No more today');
    expect(press(speak(), 'Tell one').page!.notes[0]).toContain('long enough for one day');
  });

  it('says what it was when they are wrong, and an old page answers nothing', () => {
    const c = press(speak(), 'Tell one'), lot = lotOf(c);
    const wrong = find(c, lot.right === 'old' ? 'Caught today' : 'Caught before').id, right = find(c, lot.right === 'old' ? 'Caught before' : 'Caught today').id;
    expect(answer(wrong).page!.text).toEqual([`No. It is this: ${lot.right === 'old' ? 'Caught before that' : 'Caught today'}.`, lot.why]);
    expect(lotOf(answer(right)).id).not.toBe(lot.id);
    expect(state().kept.world.eyes[`${YARD_ID}.fish`]).toMatchObject({ seen: 1, right: 0 });
  });

  it('puts no second stop after an answer that ends with its own', () => {
    undo();
    const eye = DEFS.eyes[0], told = ['It is well. Go on.', 'Stop. It is done.'];
    undo = addDefs({ eyes: [{ ...eye, answers: eye.answers.map((a, i) => ({ ...a, label: told[i] })) }] });
    const c = press(speak(), 'Tell one'), lot = lotOf(c), right = lot.right === 'fresh' ? told[0] : told[1];
    expect(press(c, right === told[0] ? told[1] : told[0]).page!.text).toEqual([`No. It is this: ${right}`, lot.why]);
  });
});
