// Which day it is at a new place, and what people tell of the others (living/types.ts). It keeps nothing of its own: a place
// heard of, or stood at, is a step in the save's one store under "map.<place>", and that somebody has told their piece today is a
// day in the same store, as every meeting is (engine/systems/known.ts).
import { FESTIVAL_BY_ID } from '../../data/festivals';
import { neighboursOf, REGION_MAP_BY_ID } from '../../data/map';
import { WALK_DAY_SEC } from '../../data/time';
import { wallClock } from '../../engine/clock';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { festivalNow } from '../../engine/systems/festivals';
import { metToday, stepOf, walkDay } from '../../engine/systems/known';
import { calendarAt } from '../../engine/systems/time';
import { button, type Button } from '../page';
import type { Spot, SpotPerson } from '../spots/types';
import { SHIPPED_EVENTS, SHIPPED_RUMOURS, SHIPPED_TELLERS } from './shipped';
import type { LivingEvent, On, Rumour } from './types';

export const EVENT_BY_ID = new Map(SHIPPED_EVENTS.map((e) => [e.id, e]));
export const RUMOUR_OF = new Map(SHIPPED_RUMOURS.map((r) => [r.of, r]));
export const TELLERS = new Set(SHIPPED_TELLERS);

// ---- Days

const onDay = (on: On, day: number): boolean => 'every' in on && day % on.every === on.day && (!on.season || calendarAt(day * WALK_DAY_SEC).season === on.season);
/** Whether it is on today. */
export const isOn = (s: GameState, on: On): boolean => ('festival' in on ? festivalNow(wallClock())?.def.id === on.festival : onDay(on, walkDay(s)));
export const eventOn = (s: GameState, id: string): boolean => { const e = EVENT_BY_ID.get(id); return !!e && isOn(s, e.on); };
/** Four years: whatever comes at all comes in them. */
const FAR = 240;
/** In how many days it is on next: 0 is today, -1 is never. A festival has the wall's dates, not the walk's, and is not counted. */
export function daysTo(s: GameState, on: On): number {
  if ('festival' in on) return isOn(s, on) ? 0 : -1;
  for (let d = 0, today = walkDay(s); d < FAR; d++) if (onDay(on, today + d)) return d;
  return -1;
}
const NUMBERS = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
export const onWords = (on: On): string =>
  'festival' in on ? `at the ${FESTIVAL_BY_ID[on.festival].name}`
    // A season is fifteen days long, so what comes no oftener than that comes once in it.
    : on.season && on.every >= 15 ? `one day in ${on.season}`
      : `every ${on.every === 2 ? 'other day' : NUMBERS[on.every] ? `${NUMBERS[on.every]} day` : `${on.every} days`}${on.season ? ` in ${on.season}` : ''}`;
/** "Race day: every seventh day. The next is in 2 days." */
export function nextWords(s: GameState, e: LivingEvent): string {
  const d = daysTo(s, e.on);
  const next = d === 0 ? ' It is today.' : d === 1 ? ' The next is tomorrow.' : d > 1 ? ` The next is in ${d} days.` : '';
  return `${e.name}: ${onWords(e.on)}.${next}`;
}

/** Without whom they stand beside, which is for the layout alone. */
const asOurs = <T extends { by: string }>(x: T): Omit<T, 'by'> => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'by')) as Omit<T, 'by'>;
/** The places as they are with their days in them. Whoever and whatever comes for one waits for it, so nothing else has to know. */
export function withEvents(spots: Spot[], events: LivingEvent[]): Spot[] {
  if (!events.length) return spots;
  return spots.map((spot) => {
    const here = events.filter((e) => e.place === spot.id);
    if (!here.length) return spot;
    const changed = [...(spot.changed ?? []), ...here.flatMap((e) => (e.put ?? []).map((o) => ({ id: o.id, when: [{ event: e.id }] })))];
    return {
      ...spot,
      people: [
        ...spot.people.map((p) => ({ ...p, lines: [...p.lines, ...here.flatMap((e) => (e.says ?? []).filter((l) => l.who === p.id).map((l) => ({ says: l.says, when: [{ event: e.id }], ...(l.hours && { hours: l.hours }) })))] })),
        ...here.flatMap((e) => (e.people ?? []).map((p) => ({ ...asOurs(p), seen: [{ event: e.id }, ...(p.seen ?? [])] }))),
      ],
      things: [...spot.things, ...here.flatMap((e) => (e.things ?? []).map((x) => ({ ...asOurs(x), hidden: { until: [{ event: e.id }] } })))],
      ...(changed.length && { changed }),
    };
  });
}

// ---- Hearsay

/** How well a place is known. A guess has no name and no spot, only thereabouts. */
export type Depth = 'known' | 'heard' | 'guessed';
export const HEARD = 1, STOOD = 2;
export const mapId = (place: string): string => `map.${place}`;

/** Every place they have been to: stood at, or spoken, read or done something there. */
export function beenTo(s: GameState): Set<string> {
  const out = new Set<string>();
  const { read, people, steps } = s.known;
  for (const [id, n] of Object.entries(steps)) if (id.startsWith('map.')) { if (n >= STOOD) out.add(id.slice(4)); } else add(id);
  for (const id of read) add(id);
  for (const id of Object.keys(people)) if (!id.startsWith('sign.')) add(id);
  return out;
  function add(id: string) { const cut = id.indexOf('.', id.indexOf(':')); if (cut > 0 && id.includes(':')) out.add(id.slice(0, cut)); }
}

const SERVES_THE_ROAD = ['restaurant', 'bed', 'ferry', 'merchant'];
/** Whether somebody hears what the road says. Who pours the town's tea tells it over the tea (doorTown.ts, teaPage). */
export const tells = (spot: Spot, p: SpotPerson): boolean => !p.serves?.includes('teahouse') && ((p.serves ?? []).some((k) => SERVES_THE_ROAD.includes(k)) || TELLERS.has(`${spot.id}.${p.id}`));

const landOf = (place: string): string => place.slice(0, place.indexOf(':'));
function hash(t: string): number {
  let h = 2166136261;
  for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
/**
 * What this teller would say today: of a place they have not been to first, then one they have only heard of, and only then of one they
 * know; of this land before the next. Never of the teller's own place, nor of one that their realm does not reach.
 */
export function rumourFor(s: GameState, teller: string, land: string, home = ''): Rumour | null {
  const { realm } = s.player;
  const near = new Set(neighboursOf(land));
  const been = beenTo(s);
  const day = walkDay(s);
  const rank = (r: Rumour) => (been.has(r.of) ? 4 : stepOf(s, mapId(r.of)) ? 2 : 0) + (landOf(r.of) === land ? 0 : 1);
  const all = [...RUMOUR_OF.values()].filter((r) => r.of !== home && realm >= r.realm && (landOf(r.of) === land || (near.has(landOf(r.of)) && realm >= (REGION_MAP_BY_ID[landOf(r.of)]?.realmReq ?? 0))));
  return all.map((r) => ({ r, at: rank(r), h: hash(`${teller}/${day}/${r.of}`) })).sort((a, b) => a.at - b.at || a.h - b.h)[0]?.r ?? null;
}

const toldId = (teller: string): string => `${teller}.told`;
/** The button of whoever hears things, or none when nothing is told in this land. */
export function hearButton(s: GameState, teller: string, land: string, home = ''): Button[] {
  const had = metToday(s, toldId(teller));
  return had || rumourFor(s, teller, land, home) ? [button('hear', 'Ask what they hear on the road', had ? 'They have told you what there is. Come back tomorrow.' : '', !had)] : [];
}
/** One true sentence, once a day from each. It is on their map from then on. `note`: what the page says under it. */
export function hear(g: Game, teller: string, land: string, home = ''): { says: string; note: string } | null {
  const s = g.state;
  const r = metToday(s, toldId(teller)) ? null : rumourFor(s, teller, land, home);
  if (!r || !g.rememberPerson(toldId(teller))) return null;
  const isNew = !beenTo(s).has(r.of) && g.rememberStep(mapId(r.of), HEARD);
  return { says: r.says, note: !isNew ? '' : r.as ? 'It is a guess on your map now: somewhere thereabouts.' : 'It is on your map now, as hearsay.' };
}
