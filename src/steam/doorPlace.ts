// A new place as the map has it: known, heard of or guessed at, what was said of it, which day comes there next, and their own sign
// on it. The client marks these on its map, opens the card of one as it opens any page, and says when somebody walks in.
//
// Their own notes are signs, one of a few, since the save holds names and not free words. A sign is kept as a person is, with its
// number where the day would be (engine/systems/known.ts, noteStamp), so it can be changed and rubbed out, and the next life
// begins with a map nobody has written on.
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { lastStamp, stepOf } from '../engine/systems/known';
import { beenTo, EVENT_BY_ID, eventOn, HEARD, mapId, nextWords, RUMOUR_OF, STOOD, type Depth } from './living/run';
import { button, came, refused, type Came, type Page } from './page';
import { SPOT_BY_ID } from './spots/run';
import { isUsed, theirs } from './tasks/keeps';

/** Never change the order, nor take one out: the save holds the number. A new one goes last. */
export const SIGNS = ['', 'Come back here', 'When you are stronger', 'Somebody to see again', 'Something is hidden here', 'Good for a rest', 'Nothing more for you here'];

/** One place on the map. `name` may be empty for a place they know: the client has it. `sign` is empty for none. */
export interface PlaceOnMap { id: string; land: string; depth: Depth; name: string; says: string; days: string[]; sign: string }

const signId = (place: string): string => `sign.${place}`;
const signOf = (s: GameState, place: string): number => { const n = lastStamp(s, signId(place)); return n > 0 && n < SIGNS.length ? n : 0; };

/** Every new place they know, have heard of or can guess at. The others are not here, and the client keeps to its own rule for them. */
export function placesOnMap(s: GameState): PlaceOnMap[] {
  const been = beenTo(s);
  const shown = new Map(theirs(s, 'map').filter((x) => isUsed(s, x.t.id)).map((x) => [x.use.place, x.use.name]));
  const out: PlaceOnMap[] = [];
  for (const id of new Set([...SPOT_BY_ID.keys(), ...RUMOUR_OF.keys(), ...shown.keys()])) {
    const r = RUMOUR_OF.get(id), heard = stepOf(s, mapId(id)) >= HEARD, known = been.has(id);
    if (!known && !(heard && r) && !shown.has(id)) continue;
    const depth: Depth = known ? 'known' : shown.has(id) || !r?.as ? 'heard' : 'guessed';
    out.push({
      id, land: id.slice(0, id.indexOf(':')), depth, name: depth === 'guessed' ? r!.as! : (shown.get(id) ?? r?.name ?? ''), says: heard && r ? r.says : '',
      days: known ? [...EVENT_BY_ID.values()].filter((e) => e.place === id).map((e) => nextWords(s, e)) : [], sign: SIGNS[signOf(s, id)],
    });
  }
  return out;
}

const WORDS: Record<Depth, string> = { known: 'You have been here.', heard: 'You have only heard of it.', guessed: 'Nobody could say quite where.' };
function card(s: GameState, p: PlaceOnMap, writing = false): Page {
  const n = signOf(s, p.id);
  return {
    title: p.name, sub: WORDS[p.depth], text: p.says ? [p.says] : [], notes: [...p.days, ...(n ? [`Your sign: ${SIGNS[n]}.`] : [])],
    buttons: writing ? [...SIGNS.flatMap((x, i) => (i && i !== n ? [button(`sign:${i}`, x)] : [])), ...(n ? [button('sign:0', 'Rub it out')] : []), button('home', 'Back')] : [button('write', n ? 'Change your sign' : 'Put a sign on it')],
  };
}

/** The card of a place, by its id. Nothing for one that is not on their map. */
export function placeHome(g: Game, id: string): Came {
  const p = placesOnMap(g.state).find((x) => x.id === id);
  return p ? came({ page: card(g.state, p) }) : came({});
}
export function placePress(g: Game, id: string, pressed: string): Came {
  const s = g.state;
  const p = placesOnMap(s).find((x) => x.id === id);
  if (!p) return came({});
  const n = /^sign:\d$/.test(pressed) ? Number(pressed.slice(5)) : -1;
  if (n >= 0 && n < SIGNS.length && n !== signOf(s, id)) g.rememberStamp(signId(id), n);
  return came({ page: card(s, p, pressed === 'write') });
}

/** They walked in. Null when there is nothing to say: only what was heard of before, or what is on today, is worth a word. */
export function placeReached(g: Game, id: string): Came | null {
  const s = g.state;
  // Whoever walked over a border has not made the journey, and nothing there counts yet.
  if (!SPOT_BY_ID.has(id) || refused(s, id.slice(0, id.indexOf(':')))) return null;
  const before = beenTo(s).has(id), was = stepOf(s, mapId(id));
  if (was < HEARD) g.rememberStep(mapId(id), HEARD);
  if (was < STOOD) g.rememberStep(mapId(id), STOOD);
  const r = RUMOUR_OF.get(id);
  const today = [...EVENT_BY_ID.values()].filter((e) => e.place === id && eventOn(s, e.id));
  const told = [...(!before && was === HEARD && r ? [`So this is what they meant: ${r.name}.`] : []), ...(today.length && g.rememberPerson(`${id}.today`) ? [`Today here: ${today.map((e) => e.name.replace(/^./, (c) => c.toLowerCase())).join(', ')}.`] : [])];
  return told.length ? came({ toast: told.join(' ') }) : was < STOOD ? came({}) : null;
}
