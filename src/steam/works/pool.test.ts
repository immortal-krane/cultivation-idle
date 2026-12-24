// The pages of the pools: which can be borne, the soak, and the herbs.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const WORK: MoreWork = { is: 'pool', pool: `${YARD_ID}.springs` };
const DEFS = { pools: [{
  id: `${YARD_ID}.springs`, place: YARD_ID, name: 'The springs', says: 'Steam.', pools: [
    { id: 'low', name: 'The low pool', heat: 1 as const, says: 'Two old men are in it.', herbs: [['spirit_grass', 2]] as [string, number][] },
    { id: 'high', name: 'The high pool', heat: 5 as const, says: 'Nobody is in it.' },
    { id: 'monks', name: 'The monks’ pool', heat: 1 as const, says: 'Quiet.', when: [{ realm: 20 }], shut: 'It is for the monks.' },
  ],
}] };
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

describe('the pools', () => {
  it('say how hot they are, and why one is not for them', () => {
    const c = press(speak(), 'Get into the water');
    expect(c.page!.buttons.slice(0, 3).map((b) => [b.can, b.under])).toEqual([[true, 'Lukewarm'], [false, expect.stringContaining('skin off you')], [false, 'It is for the monks.']]);
    expect(answer('work:0>in:high').toast).toContain('skin off you');
  });

  it('are a rest once a day, and with the herbs the day’s body lesson', () => {
    change((s) => { s.bank.spirit_grass = 5; Object.assign(s.bodyRoad, { realm: 0, stage: 0, progress: 0 }); });
    let c = press(press(speak(), 'Get into the water'), 'The low pool');
    expect(c.page!.text).toEqual(['Two old men are in it.']);
    expect(c.page!.notes.join()).toContain('(you have 5)');
    expect(press(c, 'Get in').page!.text[0]).toContain('fingers wrinkle');
    expect(press(c, 'Get in').page!.text[0]).toContain('as rested as you will get today');
    const herbs = find(c, 'Put the herbs in').id;
    c = answer(herbs);
    expect(c.page!.notes[0]).toContain('body lesson');
    expect(answer(herbs).toast).toContain('would be wasted');
    expect(state().bank.spirit_grass).toBe(3);
  });
});
