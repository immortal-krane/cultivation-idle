// The pages of an inn: the rooms, the one they have, and the guest book.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MORNING_HOUR } from '../../data/steamCrafts';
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

const WORK: MoreWork = { is: 'rooms', inn: `${YARD_ID}.inn` };
const DEFS = { inns: [{
  id: `${YARD_ID}.inn`, place: YARD_ID, name: 'The Leaning Inn', book: ['One was here.', 'Two were here.', 'Three were here.'],
  rooms: [{ id: 'plain', name: 'A bed by the stove', says: 'It is warm.', price: 1 as const }, { id: 'upper', name: 'The upper room', says: 'It has a door.', price: 3 as const, quiet: true as const }, { id: 'best', name: 'The room nobody mentions', says: 'Hm.', price: 8 as const, when: [{ realm: 20 }] }],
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

describe('an inn', () => {
  it('lets a room for one price, sleeps them in it, and seats them where it is quiet', () => {
    change((s) => { s.spiritStones = 30; });
    let c = press(speak(), 'Ask about a room');
    expect(labels(c)).toEqual(['A bed by the stove', 'The upper room', 'Read the guest book', 'Back to Old Invented Wen']);
    c = press(c, 'The upper room');
    const hire = find(c, 'Take it, 24 spirit stones').id;
    c = answer(hire);
    expect(answer(hire).toast).toBe('It is yours until tomorrow already.');
    expect(state().spiritStones).toBe(6);
    expect(press(c, 'Sit down')).toMatchObject({ sits: true, page: null });
    expect(press(c, 'Sleep until')).toMatchObject({ wakes: MORNING_HOUR, page: null });
    expect(state().spiritStones).toBe(6);
    expect(find(speak(), 'Ask about a room').under).toBe('You have one here until tomorrow');
    const sleep = find(c, 'Sleep until').id, sit = find(c, 'Sit down').id;
    change((s) => { s.time.worldSec += WALK_DAY_SEC; });
    expect(answer(sleep)).toMatchObject({ toast: 'The room is not yours any more.' });
    expect(answer(sleep).wakes).toBeUndefined();
    expect(answer(sit).sits).toBeUndefined();
  });

  it('does not speak of a room that is not for them, and lets no page take it', () => {
    change((s) => { s.spiritStones = 1000; });
    answer('work:0>hire:best');
    expect([state().spiritStones, state().kept.world.stay]).toEqual([1000, null]);
  });

  it('has a guest book that is read page by page', () => {
    let c = press(press(speak(), 'Ask about a room'), 'Read the guest book');
    expect([c.page!.sub, c.page!.text]).toEqual(['Page 1 of 2', ['One was here.', 'Two were here.']]);
    c = press(c, 'Turn the page');
    expect(c.page!.text).toEqual(['Three were here.']);
    expect(labels(press(c, 'Back to the rooms'))).toContain('The upper room');
  });
});
