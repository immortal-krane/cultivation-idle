// Which day it is at a new place, and what people tell of the others (living/types.ts). It keeps nothing of its own: a place
// heard of, or stood at, is a step in the save's one store under "map.<place>", how often a sentence was told is one under
// "said.<land>.<word>", and that somebody has told their piece today is a day in the same store (engine/systems/known.ts).
import { FESTIVAL_BY_ID } from '../../data/festivals';
import type { SeasonId } from '../../data/types';
import { neighboursOf, REGION_MAP_BY_ID } from '../../data/map';
import { WALK_DAY_SEC } from '../../data/time';
import { wallClock } from '../../engine/clock';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { festivalNow } from '../../engine/systems/festivals';
import { choiceAt, metToday, stepOf, walkDay } from '../../engine/systems/known';
import { calendarAt } from '../../engine/systems/time';
import { knowsTopic } from '../../engine/systems/world/topic';
import { LAND } from '../../world3d/regions';
import { weatherAt } from '../../world3d/sky';
import { button, type Button } from '../page';
import type { Spot, SpotPerson } from '../spots/types';
import { TASK_BY_ID } from '../tasks/list';
import { choiceName, isDone, rightToday } from '../tasks/run';
import { DEF } from '../works/defs';
import { roamsNow } from './roam';
import { SHIPPED_EVENTS, SHIPPED_RUMOURS, SHIPPED_TELLERS } from './shipped';
import type { LivingEvent, Now, On, Rumour } from './types';

export const EVENT_BY_ID = new Map(SHIPPED_EVENTS.map((e) => [e.id, e]));
const landOf = (place: string): string => place.slice(0, place.indexOf(':'));
/** Under this name it is kept how often this was told, whoever told it. */
export const saidId = (r: Rumour): string => `said.${landOf(r.of)}.${r.id ?? r.of.slice(r.of.indexOf(':') + 1)}`;
/** The one sentence for each place, by the place: it has the place's name for the map. */
export const RUMOUR_OF = new Map(SHIPPED_RUMOURS.filter((r) => !r.id).map((r) => [r.of, r]));
/** What is true only now and then, by the name it is kept under. */
export const HEARSAY = new Map(SHIPPED_RUMOURS.filter((r) => r.id).map((r) => [saidId(r), r]));
export const TELLERS = new Set(SHIPPED_TELLERS);

// ---- Days

const onDay = (on: On, day: number): boolean => 'every' in on && day % on.every === on.day && (!on.season || calendarAt(day * WALK_DAY_SEC).season === on.season);
/** Whether it is on today. */
export const isOn = (s: GameState, on: On): boolean => ('festival' in on ? festivalNow(wallClock())?.def.id === on.festival : onDay(on, walkDay(s)));
/** Whether it is that day. Or, for what somebody can be asked since it was told on the road (`opens`), whether that was heard. */
export const eventOn = (s: GameState, id: string): boolean => { const e = EVENT_BY_ID.get(id); return e ? isOn(s, e.on) : id.startsWith('said.') && stepOf(s, id) > 0; };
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
const big = (t: string): string => t.replace(/^./, (c) => c.toUpperCase());
/**
 * The places as they are with their days in them, and with what can be asked there by whoever heard of it on the road. Whoever and
 * whatever comes for a day waits for it, so nothing else has to know.
 */
export function withEvents(spots: Spot[], events: LivingEvent[], rumours: Rumour[] = SHIPPED_RUMOURS): Spot[] {
  const opening = rumours.filter((r) => r.opens);
  if (!events.length && !opening.length) return spots;
  return spots.map((spot) => {
    const here = events.filter((e) => e.place === spot.id), told = opening.filter((r) => r.of === spot.id);
    if (!here.length && !told.length) return spot;
    const changed = [...(spot.changed ?? []), ...here.flatMap((e) => [...(e.put ?? []).map((o) => ({ id: o.id, when: [{ event: e.id }] })), ...(e.leaves ?? []).map((o) => ({ id: o.id, when: o.when }))])];
    const asksOf = (p: SpotPerson) => [
      ...(p.asks ?? []), ...here.flatMap((e) => (e.asks ?? []).filter((a) => a.who === p.id).map(({ id, ask, says, when }) => ({ id, ask, says, when: [{ event: e.id }, ...(when ?? [])] }))),
      ...told.flatMap((r) => (r.opens!.who === p.id ? [{ id: `heard${big(r.id!)}`, ask: r.opens!.ask, says: r.opens!.says, when: [{ event: saidId(r) }] }] : [])),
    ];
    return {
      ...spot,
      people: [
        ...spot.people.map((p) => { const asks = asksOf(p); return { ...p, ...(asks.length && { asks }), lines: [...p.lines, ...here.flatMap((e) => (e.says ?? []).filter((l) => l.who === p.id).map((l) => ({ says: l.says, when: [{ event: e.id }], ...(l.hours && { hours: l.hours }) })))] }; }),
        ...here.flatMap((e) => (e.people ?? []).map((p) => ({ ...asOurs(p), seen: [{ event: e.id }, ...(p.seen ?? [])] }))),
      ],
      things: [...spot.things, ...here.flatMap((e) => (e.things ?? []).map(({ after, ...x }) => ({ ...asOurs(x), hidden: { until: [{ event: e.id }, ...(after ?? [])] } })))],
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

function hash(t: string): number {
  let h = 2166136261;
  for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
// What is true now

/** In how many days a season begins, 0 on its first day. */
function daysToSeason(day: number, season: SeasonId): number {
  const is = (d: number) => calendarAt(d * WALK_DAY_SEC).season;
  for (let d = 0; d < FAR; d++) if (is(day + d) === season && is(day + d - 1) !== season) return d;
  return -1;
}
const EARLY_AFTERNOON = 14;
/** On how many days from today it holds first, for what has days, and otherwise 0 when it holds. -1: it does not. */
function first(s: GameState, w: Now, of: string): number {
  const day = walkDay(s), yes = (b: boolean) => (b ? 0 : -1);
  const within = (d: number, [from, to]: [number, number]) => (d >= from && d <= to ? d : -1);
  if ('sky' in w) {
    const land = landOf(of);
    for (let d = w.in[0]; d <= w.in[1]; d++) {
      const sky = weatherAt(land, day + d, EARLY_AFTERNOON, calendarAt((day + d) * WALK_DAY_SEC).season, LAND[land]?.seed ?? 1);
      if (w.sky.includes(sky.kind) && (!w.violent || sky.violent)) return d;
    }
    return -1;
  }
  if ('turns' in w) return within(daysToSeason(day, w.turns), w.in);
  if ('season' in w) return yes(calendarAt(s.time.worldSec).season === w.season);
  if ('day' in w) { const e = EVENT_BY_ID.get(w.day); return e ? within(daysTo(s, e.on), w.in) : -1; }
  if ('opens' in w) { const every = TASK_BY_ID.get(w.opens)?.when?.every; return every ? within(daysTo(s, { every: every.days, day: every.on }), w.in) : -1; }
  if ('stands' in w) return yes(roamsNow(s, landOf(w.stands)).some((r) => r.place === w.stands));
  if ('did' in w) { const t = TASK_BY_ID.get(w.did); return yes(!!t && isDone(s, t)); }
  if ('undone' in w) { const t = TASK_BY_ID.get(w.undone); return yes(!!t && !isDone(s, t)); }
  if ('chose' in w) { const t = TASK_BY_ID.get(w.chose), last = t?.parts.findLastIndex((p) => p.is === 'choose') ?? -1; return yes(!!t && last >= 0 && choiceAt(s, choiceName(t, last)) === w.as); }
  if ('stood' in w) return yes(beenTo(s).has(w.stood));
  if ('unseen' in w) return yes(!beenTo(s).has(w.unseen));
  if ('unknown' in w) return yes(DEF.topics.has(w.unknown) && !knowsTopic(s, w.unknown));
  return yes(s.player.realm >= w.realm);
}
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (n: number): string => COUNT[n] ?? String(n);
const inDays = (n: number): string => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${count(n)} days`);
/** One of today's wrong answers to a guess, as somebody would name it, or empty. */
function wrongOne(s: GameState, task: string | undefined): string {
  const t = task ? TASK_BY_ID.get(task) : undefined, p = t?.parts.find((x) => x.is === 'guess');
  if (!t || p?.is !== 'guess') return '';
  const right = rightToday(s, t, p), wrong = p.among.filter((x) => x.id !== right);
  return wrong[hash(`${t.id}/${walkDay(s)}`) % wrong.length].label.replace(/^(The|A|An|In|On|Under|Behind|Round|From|By) /, (x) => x.toLowerCase());
}
/** The sentence as it is today, or null when it is not true now. */
export function saysNow(s: GameState, r: Rumour): string | null {
  const at = (r.when ?? []).map((w) => first(s, w, r.of));
  if (at.some((d) => d < 0)) return null;
  const i = (r.when ?? []).findIndex((w) => 'in' in w), stands = r.when?.find((w) => 'stands' in w);
  const roam = stands && 'stands' in stands ? roamsNow(s, landOf(stands.stands)).find((x) => x.place === stands.stands) : undefined;
  const wrong = r.says.includes('[not ') ? wrongOne(s, r.helps) : '';
  if (r.says.includes('[not ') && !wrong) return null;
  return r.says
    .replace(/\[(in [^\]]*|today|tomorrow)\]/g, () => inDays(at[i] ?? 0))
    .replace(/\[for [^\]]*\]/g, () => `for ${count(roam?.left ?? 1)} more day${roam?.left === 1 ? '' : 's'}`)
    .replace(/\[not [^\]]*\]/g, () => `not ${wrong}`)
    .replace(/\[[A-Z][^\]]*\]/g, () => (roam ? big(roam.near).replace(/([^.!?])$/, '$1.') : ''));
}

/**
 * What this teller would say today, as it is today. Nothing is told a second time while there is anything they have not heard. Of a
 * place they have not been to, and what is true only now, before one they know; of this land before the next. Never of the teller's
 * own place, nor of one that their realm does not reach.
 */
export function rumourFor(s: GameState, teller: string, land: string, home = ''): Rumour | null {
  const { realm } = s.player;
  const near = new Set(neighboursOf(land));
  const been = beenTo(s);
  const day = walkDay(s);
  const rank = (r: Rumour) => (landOf(r.of) === land ? 0 : 1) + (r.id || !been.has(r.of) ? 0 : 2);
  const all = [...RUMOUR_OF.values(), ...HEARSAY.values()].filter((r) => r.of !== home && realm >= r.realm && (landOf(r.of) === land || (near.has(landOf(r.of)) && realm >= (REGION_MAP_BY_ID[landOf(r.of)]?.realmReq ?? 0))));
  const sorted = all.map((r) => ({ r, told: stepOf(s, saidId(r)), at: rank(r), h: hash(`${teller}/${day}/${saidId(r)}`) })).sort((a, b) => a.told - b.told || a.at - b.at || a.h - b.h);
  for (const { r } of sorted) { const says = saysNow(s, r); if (says !== null) return { ...r, says }; }
  return null;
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
  const often = stepOf(s, saidId(r)), named = RUMOUR_OF.get(r.of);
  g.rememberStep(saidId(r), often + 1);
  const isNew = !!named && !beenTo(s).has(r.of) && g.rememberStep(mapId(r.of), HEARD);
  const map = !isNew ? '' : named.as ? 'It is a guess on your map now: somewhere thereabouts.' : 'It is on your map now, as hearsay.';
  return { says: r.says, note: [map, r.opens && !often ? 'There is something to ask about it there now.' : ''].filter(Boolean).join(' ') };
}
