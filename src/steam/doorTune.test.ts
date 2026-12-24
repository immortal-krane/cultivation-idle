// A flute of one's own (doorTune.ts), with the five drafted tunes and an invented place for each to be heard at.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DRAFTS } from './tasks/drafts';
import { TASK_BY_ID } from './tasks/list';
import type { Task } from './tasks/types';
import { nextDay, open, setClock, state } from './tasks/playing';
import { MUSIC } from './doorTune';
import * as steam from './engine';
import type { Came, Near } from './page';
import { SPOT_BY_ID } from './spots/run';
import { FLUTE, TUNES } from './tunes';

const near = (place = '') => JSON.parse(steam.beside('flute', place)) as Near;
const speak = (place = '') => JSON.parse(steam.speak('flute', place)) as Came;
const answer = (button: string, place = '') => JSON.parse(steam.answer('flute', place, button)) as Came;
/** Five notes, pressed one after the other as they stand on the page. */
function playOn(place: string, notes: string[]): Came {
  let c = speak(place);
  for (const n of notes) c = answer(c.page!.buttons.find((b) => b.id.endsWith(n) && b.id.split(/[:.]/).at(-1) === n)!.id, place);
  return c;
}
/** Written by the lands' writers, so an invented one of the same name stands in where theirs is still to come. */
const HEARD: Task[] = [...DRAFTS, ...TUNES.flatMap((t) => t.learned.flatMap((a) => ('did' in a && !DRAFTS.some((d) => d.id === a.did) ? [{ id: a.did, title: 'Heard', land: 'willowmere', asks: ['Listen.'], parts: [{ is: 'marks', marks: [{ id: 'heard' }] }] } satisfies Task] : [])))];
const heard = TUNES.flatMap((t) => t.learned.flatMap((a) => ('did' in a ? [a.did] : [])));
const [canes, crossing] = TUNES;
const music = () => JSON.stringify(state().daos.music ?? null);

const was = { ...MUSIC };
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  Object.assign(MUSIC, { tunes: TUNES, flute: FLUTE });
  for (const t of HEARD) TASK_BY_ID.set(t.id, t);
  for (const t of TUNES) SPOT_BY_ID.set(t.place, { id: t.place, people: [], things: [] });
});
afterEach(() => {
  Object.assign(MUSIC, was);
  for (const t of HEARD) TASK_BY_ID.delete(t.id);
  for (const t of TUNES) SPOT_BY_ID.delete(t.place);
  vi.useRealTimers();
});

describe('a flute of one’s own', () => {
  it('is nothing to whoever has made none', () => {
    open('willowmere');
    expect(near()).toEqual({ line: '', under: '', key: false, done: false });
    expect(speak()).toMatchObject({ page: null });
    expect(answer('play:low.high.high.middle.low', canes.place)).toMatchObject({ page: null, toast: '' });
  });

  it('knows the tune it was made with, and hints at one more only', () => {
    open('willowmere', [FLUTE]);
    expect(near().key).toBe(true);
    const page = speak().page!;
    expect(page.sub).toBe('1 of 5 tunes known');
    expect(page.buttons.map((b) => b.label)).toEqual(['Low', 'Half low', 'Middle', 'Half high', 'High']);
    expect(page.notes).toEqual([`${canes.name}: Low, high, high, middle, low.`, crossing.hint]);
  });

  it('is answered where the tune belongs, teaches a little of music there once, and then only answers', () => {
    open('willowmere', [FLUTE]);
    const before = music();
    const first = playOn(canes.place, canes.notes);
    expect(first.page!.text).toContain(canes.answers);
    expect(first.page!.text.length).toBeGreaterThan(2);
    const after = music();
    expect(after).not.toBe(before);
    nextDay();
    const second = playOn(`${canes.place}@21`, canes.notes);
    expect(second.page!.text).toEqual([expect.stringContaining(canes.name), canes.again]);
    expect(music()).toBe(after);
  });

  it('is answered nowhere else, not for a tune unheard, and not from over a border', () => {
    open('willowmere', [FLUTE]);
    expect(playOn('', canes.notes).page!.text.at(-1)).toBe('Nothing here answers it.');
    expect(playOn(crossing.place, canes.notes).page!.text.at(-1)).toBe('Nothing here answers it.');
    expect(playOn(crossing.place, crossing.notes).page!.text.at(-1)).toBe('It is no tune that you know.');
    expect(playOn(canes.place, ['low', 'low', 'low', 'low', 'low']).page!.text.at(-1)).toBe('It is no tune that you know.');
    open('azureFoothills', [FLUTE]);
    expect(playOn(canes.place, canes.notes).page!.text.at(-1)).toBe('Nothing here answers it.');
  });

  it('has five tunes, each answered at its own place once it was heard', () => {
    open('willowmere', [FLUTE, ...heard]);
    expect(speak().page!.sub).toBe('5 of 5 tunes known');
    for (const t of TUNES) expect(playOn(t.place, t.notes).page!.text, t.id).toContain(t.answers);
    expect(speak().page!.notes).toHaveLength(5);
  });

  it('keeps nothing of a tune that is not finished, and takes no note that is none', () => {
    open('willowmere', [FLUTE]);
    const s = steam.stateJson();
    expect(answer('play:low.high').page!.text).toEqual(['Low, high.']);
    expect(answer('play:low.gong.high').page!.text).toEqual(['Low, high.']);
    expect(answer('home').page!.text).toEqual(['Five notes, and then you listen.']);
    expect(steam.stateJson()).toBe(s);
  });
});
