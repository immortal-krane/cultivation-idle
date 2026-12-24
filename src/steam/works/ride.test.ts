// The page of a ride: where it goes, why it does not, and that the client is told to take them.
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

const WORK: MoreWork = { is: 'ride', line: `${YARD_ID}.cart` };
const DEFS = { rides: [{
  id: `${YARD_ID}.cart`, place: YARD_ID, name: 'The mule cart', by: 'cart' as const, says: 'The mule decides.', stops: [{ place: 'redDust:mill', name: 'To the mill' }, { place: 'redDust:tower', name: 'To the tower', when: [{ realm: 9 }], shut: 'The mule will not go near it.' }],
  fare: 2, hours: [6, 18] as [number, number], talk: ['He talks of rain.', 'He talks of his knee.'],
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

describe('a ride', () => {
  it('takes the fare once and hands them to the client', () => {
    change((s) => { s.spiritStones = 10; });
    const c = press(speak(), 'Ask to be taken');
    const mill = find(c, 'To the mill');
    expect(mill.under).toBe('2 spirit stones');
    expect(answer(mill.id)).toMatchObject({ goes: { to: 'redDust:mill', by: 'cart' }, page: null, toast: expect.stringContaining('He talks of') });
    const again = answer(mill.id);
    expect([again.goes, state().spiritStones]).toEqual([undefined, 8]);
  });

  it('says why it does not go, at the stop and at the hour, and an old page does not get round it', () => {
    change((s) => { s.spiritStones = 10; });
    const c = press(speak(), 'Ask to be taken'), tower = find(c, 'To the tower'), mill = find(c, 'To the mill');
    expect(tower).toMatchObject({ can: false, under: 'The mule will not go near it.' });
    expect(answer(tower.id)).toMatchObject({ toast: 'The mule will not go near it.' });
    const late = answer(mill.id, 22);
    expect([late.goes, late.toast]).toEqual([undefined, 'It goes from 6 in the morning to 6 in the evening.']);
    expect(find(late, 'To the mill').can).toBe(false);
    change((s) => { s.spiritStones = 1; });
    expect(press(speak(), 'Ask to be taken').page!.notes[0]).toContain('The fare is 2 spirit stones');
    expect(state().spiritStones).toBe(1);
  });
});
