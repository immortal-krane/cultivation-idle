// The days and the hearsay as drafts, and which of them may ship. NOTHING OF THE GAME MAY IMPORT THIS FILE: the engine knows only
// shipped.ts, which `node scripts/ship-spots.mjs` writes from here. The yes is given in spots/list.ts, as for the places.
import { APPROVED, APPROVED_EVENTS, APPROVED_RUMOURS } from '../spots/list';
import { EVENTS } from './drafts/events';
import { RUMOURS, TELLERS } from './drafts/rumours';
import type { LivingEvent, Rumour } from './types';

export interface Living { events: LivingEvent[]; rumours: Rumour[]; tellers: string[] }
export const LIVING: Living = { events: EVENTS, rumours: RUMOURS, tellers: TELLERS };
const landOf = (id: string): string => id.slice(0, id.indexOf(':'));
const placeOf = (id: string): string => id.slice(0, id.lastIndexOf('.'));

/** What may ship: a day or a sentence with its own yes, at or about a place that has one too. */
export const approvedLiving = (all: Living = LIVING, places = APPROVED, events = APPROVED_EVENTS, lands = APPROVED_RUMOURS): Living => ({
  events: all.events.filter((e) => events.includes(e.id) && places.includes(e.place)),
  rumours: all.rumours.filter((r) => lands.includes(landOf(r.of)) && places.includes(r.of)),
  tellers: all.tellers.filter((t) => lands.length > 0 && places.includes(placeOf(t))),
});
/** What has a yes and cannot ship yet. */
export function livingWaits(all: Living = LIVING, places = APPROVED, events = APPROVED_EVENTS): string[] {
  return events.flatMap((id) => {
    const e = all.events.find((x) => x.id === id);
    return !e ? [`the day "${id}" is approved, and nobody has written it`] : places.includes(e.place) ? [] : [`the day "${id}" waits for a yes to ${e.place}`];
  });
}
