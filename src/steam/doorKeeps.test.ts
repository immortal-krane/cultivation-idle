// What a keepsake is good for (tasks/keeps.ts), by an invented place: shown, used at a gate, put on the shelf, looked at closely,
// and gathered into a set. And what a place may ask of a sect. Through the engine's way in as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../engine/state';
import * as steam from './engine';
import type { Came } from './page';
import { YARD, YARD_ID, YARD_TASKS } from './spots/invented';
import { SPOT_BY_ID } from './spots/run';
import type { Spot } from './spots/types';
import { TASK_BY_ID } from './tasks/list';
import { open, reopen, setClock, state } from './tasks/playing';
import type { KeepUse, Task } from './tasks/types';

const id = (what: string) => `${YARD_ID}.${what}`;
const speak = (what: string) => JSON.parse(steam.speak('spot', `${id(what)}@12`)) as Came;
const answer = (what: string, button: string) => JSON.parse(steam.answer('spot', `${id(what)}@12`, button)) as Came;
const own = (page: string, button: string) => JSON.parse(steam.answer('self', page, button)) as Came;
const now = () => {
  const all = JSON.parse(steam.changed('redDust', 12)) as { marked: string[]; places: { id: string; things: string[] }[] };
  return { ...all, places: all.places.filter((x) => x.id === YARD_ID) };
};
const ids = (c: Came) => (c.page?.buttons ?? []).map((b) => b.id);

const kept = (word: string, use?: KeepUse | Record<string, KeepUse>, more: Partial<Task> = {}): Task =>
  ({ id: id(word), title: `The ${word}`, land: 'redDust', keep: `a ${word}`, use, asks: ['Do it.'], parts: [{ is: 'marks', marks: [{ id: 'x' }] }], ...more });
const vote: Task = { ...YARD_TASKS[1], use: { his: { is: 'show', to: id('singer'), says: 'I know that bell.' } } };
const TASKS = [
  kept('key', { is: 'opens', at: id('jars'), says: 'It turns.' }), kept('whistle', { is: 'show', to: id('keeper'), says: 'Where did you find that?' }),
  kept('pot', { is: 'shelf', line: 'It leans a little.' }), kept('map', { is: 'map', place: 'redDust:inventedWell', name: 'The Invented Well' }),
  kept('leaf1', { is: 'set', set: 'leaves' }), kept('leaf2', { is: 'set', set: 'leaves' }), kept('stick'), YARD_TASKS[0], vote, YARD_TASKS[2],
];
const did = (...words: string[]) => { const s = state(); for (const w of words) s.known.steps[id(w)] = TASK_BY_ID.get(id(w))!.parts.length; reopen(s); };
function lay(change: (x: Spot) => void): void { const x = structuredClone(YARD); change(x); SPOT_BY_ID.set(x.id, x); }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of TASKS) TASK_BY_ID.set(t.id, t);
  lay((x) => {
    x.people[0].lines.push({ says: 'My brother’s whistle.', when: [{ used: id('whistle') }] });
    x.things.push({ id: 'cellar', name: 'The cellar', use: 'Go down', text: [{ says: ['Cool.'] }], hidden: { until: [{ used: id('key') }] } }, { id: 'book', name: 'The book', use: 'Read it', text: [{ says: ['Whole again.'] }], hidden: { until: [{ set: 'leaves', of: 2 }] } });
  });
  open('redDust');
});
afterEach(() => { for (const t of TASKS) TASK_BY_ID.delete(t.id); SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('a keepsake that does something', () => {
  it('is shown once to whoever it is for, who has another line afterwards', () => {
    expect(ids(speak('keeper'))).not.toContain(`keep:${id('whistle')}`);
    expect(answer('keeper', `keep:${id('whistle')}`).page!.text).not.toEqual(['“Where did you find that?”']); // nobody shows what they have not got
    did('whistle');
    expect(speak('keeper').page!.buttons.find((b) => b.id === `keep:${id('whistle')}`)).toMatchObject({ label: 'Show what you kept', under: 'a whistle', can: true });
    const c = answer('keeper', `keep:${id('whistle')}`);
    expect(c.page!.text).toEqual(['“Where did you find that?”']);
    expect(ids(c)).not.toContain(`keep:${id('whistle')}`);
    expect(speak('keeper').page!.text).toEqual(['“My brother’s whistle.”']);
    reopen(state());
    expect(speak('keeper').page!.text).toEqual(['“My brother’s whistle.”']);
  });

  it('opens what was shut, where it belongs and nowhere else', () => {
    did('key');
    expect(now().places[0].things).not.toContain('cellar');
    expect(ids(speak('stone'))).not.toContain(`keep:${id('key')}`);
    expect(answer('jars', `keep:${id('key')}`).page!.text).toEqual(['It turns.']);
    expect(now().places[0].things).toContain('cellar');
    expect(speak('cellar').page!.text).toEqual(['Cool.']);
  });

  it('is one of a set, and the set together opens something', () => {
    did('leaf1');
    expect(now().places[0].things).not.toContain('book');
    did('leaf2');
    expect(now().places[0].things).toContain('book');
  });

  it('belongs to the answer that was given, if each answer keeps something else', () => {
    const s = state();
    s.known.steps[vote.id] = 2; s.known.chose[`${vote.id}.1`] = 'hers';
    s.known.people[`${YARD_ID}.x`] = { met: 1, day: 0 };
    reopen(s);
    expect(own('deeds', `keep:${vote.id}`).page).toMatchObject({ title: 'A goat’s rope', notes: [] });
    s.known.chose[`${vote.id}.1`] = 'his';
    reopen(s);
    expect(own('deeds', `keep:${vote.id}`).page).toMatchObject({ title: 'A goat’s bell', notes: ['Somebody in Red Dust Crossroads should see this: A singer.'] });
  });

  it('all of them stand on one page, and what can be done with one is done there', () => {
    open('redDust', [], 4);
    did('pot', 'map', 'stick', 'key', 'whistle', 'leaf1');
    const list = own('deeds', 'kept:0');
    expect(list.page!.buttons.length).toBeLessThanOrEqual(8);
    expect(list.page!.buttons.map((b) => b.label)).toContain('A key');
    expect(own('deeds', `keep:${id('stick')}`).page).toMatchObject({ title: 'A stick', notes: [], buttons: [{ id: 'kept:0' }] });
    // The shelf at home.
    expect(ids(own('home', 'home'))).not.toContain('keeps:0');
    expect(own('deeds', `use:${id('pot')}`).page).toMatchObject({ text: [expect.stringContaining('The pot'), 'It leans a little.'], notes: ['It stands on your shelf at home.'] });
    expect(ids(own('home', 'home'))).toContain('keeps:0');
    expect(own('home', 'keeps:0').page!.text).toEqual(['A pot. It leans a little.']);
    // A way to somewhere, on the map from now on.
    expect(now().marked).toEqual([]);
    expect(own('deeds', `use:${id('map')}`).page!.notes[0]).toContain('The Invented Well');
    expect(now().marked).toEqual(['redDust:inventedWell']);
    // What belongs to somebody or something is not used up from here.
    own('deeds', `use:${id('key')}`);
    expect(state().known.steps[`${id('key')}.used`]).toBeUndefined();
  });
});

describe('what a place asks of a sect', () => {
  const says = (change: (s: GameState) => void) => { const s = state(); change(s); reopen(s); return speak('goatherd').page!.text[0]; };
  it('knows who is of it, and how high they stand', () => {
    lay((x) => { x.people[1].lines.push({ says: 'One of ours.', when: [{ sect: 'hundredPills' }] }, { says: 'Elder.', when: [{ sect: 'hundredPills' }, { sectRank: 4 }] }); });
    expect(says(() => {})).toContain('Mine');
    expect(says((s) => { s.sect.id = 'azureCloud'; s.sect.rank = 5; })).toContain('Mine');
    expect(says((s) => { s.sect.id = 'hundredPills'; s.sect.rank = 0; })).toBe('“One of ours.”');
    expect(says((s) => { s.sect.id = 'hundredPills'; s.sect.rank = 4; })).toBe('“Elder.”');
  });
  it('a task can be for its own only', () => {
    const t = kept('oath', undefined, { when: { sect: 'hundredPills', sectRank: 2 } });
    TASK_BY_ID.set(t.id, t);
    const under = () => (JSON.parse(steam.beside('task', `${t.id}@12`)) as { under: string }).under;
    expect(under()).toBe('This is for the Hundred Pills Valley’s own.');
    const s = state(); s.sect.id = 'hundredPills'; s.sect.rank = 1; reopen(s);
    expect(under()).toMatch(/^This is for .+ and above\.$/);
    s.sect.rank = 2; reopen(s);
    expect(under()).toBe('');
    TASK_BY_ID.delete(t.id);
  });
});
