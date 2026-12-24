// The days and the hearsay as drafts, and which of them may ship. NOTHING OF THE GAME MAY IMPORT THIS FILE: the engine knows only
// shipped.ts, which `node scripts/ship-spots.mjs` writes from here. The yes is given in spots/list.ts, as for the places.
import { APPROVED, APPROVED_EVENTS, APPROVED_RUMOURS } from '../spots/list';
import { DAYS } from './drafts/days';
import { EVENTS } from './drafts/events';
import { HEARSAY } from './drafts/hearsay';
import { RUMOURS, TELLERS } from './drafts/rumours';
import type { LivingEvent, MoreDay, Rumour } from './types';

export interface Living { events: LivingEvent[]; rumours: Rumour[]; tellers: string[] }
/** The days with what was written for them afterwards laid beside what was there. */
export const withDays = (events: LivingEvent[], more: Record<string, MoreDay>): LivingEvent[] => events.map((e) => {
  const m = more[e.id];
  return m ? { ...e, ...Object.fromEntries(Object.entries(m).map(([k, all]) => [k, [...((e as unknown as Record<string, unknown[]>)[k] ?? []), ...(all as unknown[])]])) } : e;
});
export const LIVING: Living = { events: withDays(EVENTS, DAYS), rumours: [...RUMOURS, ...HEARSAY], tellers: TELLERS };
const landOf = (id: string): string => id.slice(0, id.indexOf(':'));
const placeOf = (id: string): string => id.slice(0, id.lastIndexOf('.'));

/** Every place and every day that a sentence leans on: it is only told once all of them are in the game. */
const leansOn = (r: Rumour): { places: string[]; days: string[] } => {
  const out = { places: [r.of], days: [] as string[] };
  if (r.helps) out.places.push(placeOf(r.helps));
  for (const w of r.when ?? []) {
    if ('day' in w) out.days.push(w.day);
    else for (const k of ['opens', 'did', 'undone', 'chose', 'unknown'] as const) if (k in w) out.places.push(placeOf((w as unknown as Record<string, string>)[k]));
    for (const k of ['stands', 'stood', 'unseen'] as const) if (k in w) out.places.push((w as unknown as Record<string, string>)[k]);
  }
  return out;
};
/** What may ship: a day or a sentence with its own yes, at or about a place that has one too. */
export const approvedLiving = (all: Living = LIVING, places = APPROVED, events = APPROVED_EVENTS, lands = APPROVED_RUMOURS): Living => ({
  events: all.events.filter((e) => events.includes(e.id) && places.includes(e.place)),
  rumours: all.rumours.filter((r) => { const on = leansOn(r); return lands.includes(landOf(r.of)) && on.places.every((p) => places.includes(p)) && on.days.every((d) => events.includes(d)); }),
  tellers: all.tellers.filter((t) => lands.length > 0 && places.includes(placeOf(t))),
});
/** What has a yes and cannot ship yet. */
export function livingWaits(all: Living = LIVING, places = APPROVED, events = APPROVED_EVENTS): string[] {
  return events.flatMap((id) => {
    const e = all.events.find((x) => x.id === id);
    return !e ? [`the day "${id}" is approved, and nobody has written it`] : places.includes(e.place) ? [] : [`the day "${id}" waits for a yes to ${e.place}`];
  });
}
