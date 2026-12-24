// Their own flute, wherever they are: five notes, and the few places that answer a tune (tunes.types.ts). What they have played so
// far is in the buttons and nowhere else. The first time a place answers it teaches a little of the Dao of Music, once ever each.
//
// The kind is "flute" and the id is the place they stand at, or nothing: "redDust:someWell@21". A button is
// "play:<the notes so far, parted by points>".
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { stepOf } from '../engine/systems/known';
import { button, came, refused, type Button, type Came, type Near, type Page } from './page';
import { SHIPPED_FLUTE, SHIPPED_TUNES } from './spots/shipped';
import { all, landOf, SPOT_BY_ID } from './spots/run';
import { TASK_BY_ID } from './tasks/list';
import { isDone } from './tasks/run';
import type { Note, Tune } from './tunes.types';

const NOTES: Record<Note, string> = { low: 'Low', halfLow: 'Half low', middle: 'Middle', halfHigh: 'Half high', high: 'High' };
const isNote = (x: string): x is Note => Object.hasOwn(NOTES, x);
const LENGTH = 5;

/** What there is to play, and the activity that leaves a flute. The tests lay their own in here. */
export const MUSIC = { tunes: SHIPPED_TUNES, flute: SHIPPED_FLUTE };

export function hasFlute(s: GameState): boolean {
  const t = TASK_BY_ID.get(MUSIC.flute);
  return !!t && isDone(s, t);
}
/** Whether they have heard it where it is to be heard. */
function knows(s: GameState, t: Tune): boolean {
  const spot = SPOT_BY_ID.get(t.place);
  return !!spot && all(s, spot, t.learned);
}
const stepName = (t: Tune): string => `tune.${t.id}`;
const said = (notes: string[]): string => { const x = notes.map((n) => NOTES[n as Note].toLowerCase()).join(', '); return `${x.charAt(0).toUpperCase()}${x.slice(1)}.`; };

export function tuneNear(g: Game): Near {
  return hasFlute(g.state) ? { line: 'Play your flute', under: '', key: true, done: false } : { line: '', under: '', key: false, done: false };
}
export const tuneHome = (g: Game): Came => came({ page: hasFlute(g.state) ? flutePage(g.state, []) : null });

export function tunePress(g: Game, id: string, pressed: string): Came {
  const s = g.state;
  if (!hasFlute(s)) return came({});
  const notes = pressed.startsWith('play:') ? pressed.slice('play:'.length).split('.').filter(isNote) : [];
  if (notes.length < LENGTH) return came({ page: flutePage(s, notes) });
  return came({ page: { ...flutePage(s, []), text: played(g, id.split('@')[0], notes.slice(0, LENGTH)) } });
}

function flutePage(s: GameState, notes: Note[]): Page {
  const known = MUSIC.tunes.filter((t) => knows(s, t));
  const next = MUSIC.tunes.find((t) => !knows(s, t));
  const buttons: Button[] = (Object.keys(NOTES) as Note[]).map((n) => button(`play:${[...notes, n].join('.')}`, NOTES[n]));
  return {
    title: 'Your flute', sub: `${known.length} of ${MUSIC.tunes.length} tunes known`, text: notes.length ? [said(notes)] : ['Five notes, and then you listen.'],
    notes: [...known.map((t) => `${t.name}: ${said(t.notes)}`), ...(next ? [next.hint] : [])],
    buttons: [...buttons, ...(notes.length ? [button('home', 'Begin again')] : [])],
  };
}

/** What comes of five notes, here. */
function played(g: Game, place: string, notes: Note[]): string[] {
  const s = g.state;
  const heard = said(notes);
  const t = MUSIC.tunes.find((x) => x.notes.join() === notes.join());
  if (!t || !knows(s, t)) return [heard, 'It is no tune that you know.'];
  // Over a border nothing counts, as at every other place.
  if (t.place !== place || refused(s, landOf(SPOT_BY_ID.get(place)!))) return [`${heard} It is “${t.name}”.`, 'Nothing here answers it.'];
  const before = stepOf(s, stepName(t)) > 0;
  if (!before) g.rememberStep(stepName(t), 1);
  return [`${heard} It is “${t.name}”.`, before ? t.again : t.answers, ...(before ? [] : g.gainAt(stepName(t), { insight: 'music' }))];
}
