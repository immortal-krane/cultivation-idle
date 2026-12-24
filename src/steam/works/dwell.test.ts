// The page of a ground: sitting down, looking again, and reading over what was understood.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../../engine/game';
import { createInitialState } from '../../engine/state';
import * as steam from '../engine';
import type { Came } from '../page';
import { YARD, YARD_ID } from '../spots/invented';
import { SPOT_BY_ID } from '../spots/run';
import { open, reopen, setClock, state } from '../tasks/playing';
import { addDefs } from './defs';
import { morePress, type Ctx } from './registry';
import type { MoreWork } from './types';

const ID = `${YARD_ID}.keeper`;
const speak = (hour = 12) => JSON.parse(steam.speak('spot', `${ID}@${hour}`)) as Came;
const answer = (id: string, hour = 12) => JSON.parse(steam.answer('spot', `${ID}@${hour}`, id)) as Came;
const labels = (c: Came) => c.page!.buttons.map((b) => b.label);
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${labels(c).join(' | ')}`); return b; };
/** Press the button of these words on the page that is open. */
const press = (c: Came, label: string, hour = 12) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id, hour); };
const change = (f: (s: ReturnType<typeof state>) => void) => { const s = state(); f(s); reopen(s); };

const WORK: MoreWork = { is: 'dwell', ground: `${YARD_ID}.stone` };
const DEFS = { grounds: [{
  id: `${YARD_ID}.stone`, place: YARD_ID, name: 'The standing stone', dao: 'sword' as const, kind: 'sword' as const, says: 'It leans.',
  depths: [{ name: 'The edge', minutes: 5, hint: 'No hint.', says: 'It was cut once.' }, { name: 'The weight', minutes: 5, when: [{ realm: 9 }], hint: 'It is heavier than you are yet.', says: 'It was carried.' }],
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

describe('a ground', () => {
  it('seats them, wants its minutes, and then tells what became clear', () => {
    let c = press(speak(), 'Sit with it');
    expect(c.page!.text).toEqual(['It leans.']);
    const sat = press(c, 'Sit down');
    expect(sat).toMatchObject({ sits: true, page: null, toast: 'You sit down. In about 5 min, look again.' });
    expect(state().action?.type).toBe('meditate');
    c = press(speak(), 'Sit with it');
    expect(c.page!.notes.join()).toContain('It wants about 5 min more.');
    change((s) => { s.time.worldSec += 301; });
    expect(find(speak(), 'Sit with it').under).toBe('Something has become clear');
    c = press(speak(), 'Sit with it');
    const old = find(c, 'See what').id;
    c = answer(old);
    expect([c.page!.sub, c.page!.text]).toEqual(['The edge', ['It was cut once.']]);
    // The same press again shows the place, and gives nothing.
    expect(answer(old).page!.text).toEqual(['It leans.']);
    expect(state().kept.world.grounds[`${YARD_ID}.stone`]).toEqual({ depth: 1, since: 0 });
  });

  it('says what the next depth waits for, still lets them sit, and keeps what was told', () => {
    change((s) => { s.kept.world.grounds[`${YARD_ID}.stone`] = { depth: 1, since: 0 }; });
    let c = press(speak(), 'Sit with it');
    expect(c.page!.notes).toEqual(['It is heavier than you are yet.']);
    expect(press(c, 'Sit down')).toMatchObject({ sits: true, toast: 'You sit down. Nothing new comes, and it is quiet.' });
    expect(state().kept.world.grounds[`${YARD_ID}.stone`].since).toBe(0);
    c = press(press(press(speak(), 'Sit with it'), 'What you have understood'), 'The edge');
    expect(c.page!.text).toEqual(['It was cut once.']);
    // A depth they do not have is not read off a page.
    expect(JSON.stringify(answer('work:0>past:2'))).not.toContain('carried');
  });

  it('is another ground in every town, when it stands in every house of a kind', () => {
    const mat = { ...DEFS.grounds[0], id: 'hall.mat', place: '' }, off = addDefs({ grounds: [mat] });
    const g = new Game(createInitialState(7, Date.now()), 'dwell-test');
    const at = (town: string): Ctx => ({ id: `redDust:room.${town}.hall.mat`, place: `redDust:room.${town}.hall`, land: 'redDust', hour: 12 });
    morePress(g, at('one'), { is: 'dwell', ground: 'hall.mat' }, 'sit');
    g.state.time.worldSec += 301;
    expect(morePress(g, at('two'), { is: 'dwell', ground: 'hall.mat' }, 'see').page!.text).toEqual(['It leans.']);
    expect(morePress(g, at('one'), { is: 'dwell', ground: 'hall.mat' }, 'see').page!.text).toEqual(['It was cut once.']);
    expect(Object.keys(g.state.kept.world.grounds)).toEqual(['redDust:room.one.hall.hall.mat']);
    g.dispose(); off();
  });
});
