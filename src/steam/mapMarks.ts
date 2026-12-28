// What the Steam map may set on its sheet, and why (docs/world-plan/improve/MAP.md): the new places they know, have heard of or can
// only guess at, what each is good for, what is on there today, what is shut to them, who keeps what in its streets, where a moving
// place stands, the boats and lines that go between places, the stairs and lifts that go up, and where the thing in hand leads.
//
// This file decides what somebody has learned; the client (MapScreen.Marks.cs) only draws. Whatever is not in the answer is not known
// to them, and the client says nothing of it. Of a place they have only heard of there is its name and where it lies, and what sort of
// place it is when everybody knows that. Of one nobody could place there is a point that is not where it lies.
// Nothing is kept, and nothing here is a rule: every word comes from what the pages of the places already say.
import { CRAFTS } from '../data/steamCrafts';
import { realmTitle } from '../data/realms';
import { SECT_BY_ID, SECT_RANKS } from '../data/sects';
import { SKILLS } from '../data/skills';
import type { SkillId } from '../data/types';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { isUnlocked } from '../engine/systems/tutorial';
import { ordersAt } from '../engine/systems/world/commission';
import type { PlaceOnMap } from './doorPlace';
import { daysTo, EVENT_BY_ID } from './living/run';
import { roamsNow } from './living/roam';
import type { On } from './living/types';
import { SAILS, STAIRS, type At, type High, type PinKind, type PlaceFact, type Zoom } from './mapFacts';
import { SHIPPED_FACTS } from './mapShipped';
import { BENCHES_AT, BOATS, KITCHENS, type mapWords, TOWNS } from './mapWords';
import { shut } from './page';
import { SCHOOLS } from './schools/list';
import { all, shown, SPOT_BY_ID } from './spots/run';
import type { Service, Spot, Work } from './spots/types';
import { TASK_BY_ID } from './tasks/list';
import { hand } from './tasks/run';
import { DEF } from './works/defs';

/** The map's filters are made of these (MapScreen.Marks.cs, Groups). */
export type Group = 'trade' | 'travel' | 'craft' | 'train' | 'sect' | 'people' | 'resources' | 'danger' | 'mine';

export interface Pin {
  /** The place's id, or "<place>.<who>" for somebody or something in its streets. */
  id: string;
  land: string;
  /** The mark of the client's own sheet that is this place, or empty. */
  on: string;
  /** For a pin in the streets: the place it is part of. */
  part: string;
  kind: PinKind;
  name: string;
  state: 'known' | 'heard' | 'about';
  at: At;
  /** Metres above the sea. Left out where it is not known, or not told. */
  up?: number;
  zoom: Zoom;
  /** 1 matters most. Where there is no room for all, the greater numbers go first. */
  rank: number;
  groups: Group[];
  /** Why it is shut to them now, or empty. */
  shut: string;
  /** What is on there today, or empty. */
  today: string;
  /** In how many days something is on next: 0 is today, -1 is nothing they know of. */
  soon: number;
  notes: string[];
}
/** A way over water or along a rope, between two places. The client draws one with `marks` when they have stood at either of them. */
export interface MapLine { id: string; kind: 'sail' | 'ferry' | 'cable'; from: At; to: At; zoom: Zoom; marks: { land: string; id: string }[] }
/** What goes up or down: a great stair, a lift. An end without `up` stands on the ground, whose height the client knows, `lift` metres over it. */
export interface MapWay { id: string; land: string; kind: 'stair' | 'lift'; name: string; place: string; marks: string[]; ends: { at: At; up?: number; lift: number }[] }
/** Where the thing in hand leads. */
export interface Goal { id: string; title: string; says: string; land: string; place: string; at?: At }
export interface Guide { pins: Pin[]; lines: MapLine[]; ways: MapWay[]; /** Left out with nothing in hand. */ goal?: Goal; groups: { land: string; id: string; groups: Group[] }[] }

/** The facts of the places there are. A test puts its own in. */
export const FACTS = new Map<string, PlaceFact>(Object.entries(SHIPPED_FACTS));

const landOf = (id: string): string => id.slice(0, id.indexOf(':'));
const inside = (name: string): string => name.replace(/^The /, 'the ');

// ---- What a place is good for

type Told = [group: Group, label: string];
/** Those of a hidden thing are not here: its page tells of it, and the map does not. */
const SERVES: Partial<Record<Service, Told>> = {
  market: ['trade', 'Market'], restaurant: ['trade', 'Meals'], teahouse: ['trade', 'Tea'], board: ['trade', 'Requests'], doctor: ['trade', 'Doctor'], union: ['trade', 'Merchants’ union'],
  merchant: ['trade', 'Merchant'], feast: ['trade', 'Feasts'], auction: ['trade', 'Auction'], bed: ['trade', 'Beds'], trade: ['trade', 'Goods'], ferry: ['travel', 'Ferry'],
};
function worksAs(w: Work): Told | null {
  switch (w.is) {
    case 'craft': return ['craft', CRAFTS[w.craft].name];
    case 'bench': return ['craft', SKILLS[w.craft]?.name ?? 'Bench'];
    case 'order': return ['craft', 'Made to order'];
    case 'judge': return ['craft', 'Judging'];
    case 'grow': return ['craft', 'Garden'];
    case 'raw': return ['resources', 'Digging'];
    case 'supply': return ['trade', 'Supplies'];
    case 'borrow': return ['trade', 'Lending'];
    case 'pledge': return ['trade', 'Pledges'];
    case 'rooms': return ['trade', 'Rooms'];
    case 'ride': return ['travel', 'A ride'];
    case 'boat': return ['travel', 'Your boat'];
    case 'house': return ['mine', 'Your house'];
    case 'spar': return ['train', 'Bouts'];
    case 'dwell': return ['train', 'A ground to sit at'];
    case 'pool': return ['train', 'Baths'];
    case 'library': return ['train', 'Books'];
    case 'records': return ['train', 'Best runs'];
    case 'contest': return ['train', 'Contest'];
    case 'care': return ['people', 'Kept animal'];
    default: return null;
  }
}
const KIND_FOR: Partial<Record<Group, PinKind>> = { trade: 'shop', travel: 'boat', craft: 'craft', train: 'drill' };

/** What somebody or something keeps that they could see for themselves today, whatever the hour. */
function keeps(s: GameState, spot: Spot, x: { serves?: Service[]; works?: Work[]; offers?: string[]; seat?: string }): Told[] {
  const out: Told[] = [];
  const add = (t: Told | null | undefined) => { if (t && !out.some((o) => o[1] === t[1])) out.push(t); };
  for (const v of x.serves ?? []) add(SERVES[v]);
  for (const w of x.works ?? []) if (all(s, spot, w.when)) add(worksAs(w));
  if ((x.offers ?? []).some((t) => TASK_BY_ID.get(t)?.course)) add(['train', 'A course to run']);
  if (x.seat) add(['train', 'A quiet seat']);
  return out;
}
/** Whoever keeps something there, by their id. Somebody nobody sees yet, and a thing that is hidden, is not among them. */
function keepers(s: GameState, spot: Spot): { id: string; told: Told[] }[] {
  return [
    ...spot.people.filter((p) => all(s, spot, p.seen)).map((p) => ({ id: p.id, told: keeps(s, spot, p) })),
    ...spot.things.filter((x) => shown(s, spot, x)).map((x) => ({ id: x.id, told: keeps(s, spot, x) })),
  ].filter((x) => x.told.length);
}

// ---- What is shut to them, and when a place is there

const NOTE_BY: Record<string, string> = {
  hour: 'It is not the same at every hour.', weather: 'The weather has a say in it.', tide: 'The water has a say in it.', season: 'It is not the same in every season.',
  boat: 'It is reached over water.', flight: 'It is reached through the air.', fee: 'There is a price to go further in.', favour: 'Some of it is only for those the place knows well.', opening: 'It is not always open.',
};
function shutTo(s: GameState, land: string, f: PlaceFact | undefined, known: boolean): string {
  // The road is asked as if they stood still: being on the way somewhere shuts no place.
  const road = shut({ ...s, map: { ...s.map, travellingTo: null } }, land);
  if (road || !f || !known) return road;
  const own = f.part ? 'The inner part is' : 'It is';
  if (f.realm && s.player.realm < f.realm) return `${own} for ${realmTitle(f.realm)} and above.`;
  const sect = f.sect ? SECT_BY_ID[f.sect] : undefined;
  if (f.rank && sect && (s.sect.id !== sect.id || s.sect.rank < f.rank)) return `${own} for those of the ${inside(sect.name)}, from ${SECT_RANKS[f.rank].name} on.`;
  return '';
}

/** What is on there, today and next: the days of the place, and the contests held at it. */
function daysOf(s: GameState, place: string): { today: string; soon: number } {
  const on: { name: string; on: On }[] = [...EVENT_BY_ID.values()].filter((e) => e.place === place);
  for (const c of DEF.contests.values()) if (c.place === place) { const e = 'event' in c.on ? EVENT_BY_ID.get(c.on.event)?.on : c.on; if (e) on.push({ name: c.name, on: e }); }
  const when = on.map((e) => ({ name: e.name, d: daysTo(s, e.on) })).filter((e) => e.d >= 0).sort((a, b) => a.d - b.d);
  return { today: when.filter((e) => e.d === 0).map((e) => e.name).filter((n, i, a) => a.indexOf(n) === i).join(', '), soon: when[0]?.d ?? -1 };
}

// ---- The pins

/** How wide a guess is on the map, and how far its middle lies off at the most: the place is always inside it. */
export const WIDE = 250, ASIDE = 150;
/** Off to one side, the same way every time. */
export function thereabouts(id: string, at: At): At {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h >>>= 0;
  const turn = ((h & 1023) / 1023) * Math.PI * 2, far = ASIDE * (0.45 + 0.55 * (((h >>> 10) & 255) / 255));
  return [Math.round((at[0] + Math.sin(turn) * far) / 10) * 10, Math.round((at[1] + Math.cos(turn) * far) / 10) * 10];
}

const RANK_OF: Record<PinKind, number> = { town: 1, village: 2, sect: 2, boat: 3, shop: 3, shrine: 3, under: 3, drill: 3, craft: 3, wild: 4, cart: 3, place: 4, hall: 5 };

/** A new place on the sheet, or null when it is never set there. */
export function pinOf(s: GameState, p: PlaceOnMap, f: PlaceFact): Pin | null {
  if (f.never) return null;
  const known = p.depth === 'known', about = p.depth === 'guessed';
  const base = { id: p.id, land: p.land, on: about ? '' : (f.on ?? ''), part: '', name: p.name, shut: shutTo(s, p.land, f, known) };
  // Of a guess there is nothing but the patch: not how high it lies, nor what it is.
  if (about) return { ...base, kind: 'place', state: 'about', at: thereabouts(p.id, f.at), zoom: f.zoom, rank: 5, groups: [], today: '', soon: -1, notes: [] };
  const spot = SPOT_BY_ID.get(p.id);
  const kind: PinKind = known || f.plain ? f.kind : 'place';
  if (!known) return { ...base, kind, state: 'heard', at: f.at, ...(f.plain && f.up !== undefined && { up: f.up }), zoom: f.zoom, rank: RANK_OF[kind] + 1, groups: [], today: '', soon: -1, notes: [] };
  const good = new Set<Group>((spot ? keepers(s, spot) : []).flatMap((x) => x.told.map((t) => t[0])));
  if (f.sect || f.kind === 'sect') good.add('sect');
  if (f.kind === 'wild') good.add('danger');
  if (p.sign) good.add('mine');
  if (f.rides?.length) good.add('travel');
  const { today, soon } = daysOf(s, p.id);
  const ready = [...DEF.makers.values()].some((m) => m.place === p.id && ordersAt(s, m.id).some((o) => o.ready));
  if (today || ready) good.add('mine');
  return {
    ...base, kind, state: 'known', at: (f.under && f.mouth) || f.at, ...(f.up !== undefined && !(f.under && f.mouth) && { up: f.up }), zoom: f.zoom, rank: today || ready || p.sign ? Math.min(2, RANK_OF[kind]) : RANK_OF[kind],
    groups: [...good], today, soon, notes: [...(ready ? ['Something you had made here is ready.'] : []), ...(f.under ? ['It lies under the ground. The mark is at the way in.'] : []), ...(f.by ?? []).flatMap((b) => NOTE_BY[b] ?? [])],
  };
}

/** Who keeps what in the streets of a place they know. Two at one spot are one pin. */
function streets(s: GameState, place: Pin, f: PlaceFact): Pin[] {
  const spot = SPOT_BY_ID.get(place.id);
  const out: Pin[] = [];
  const pin = (id: string, x: Pick<Pin, 'kind' | 'name' | 'at' | 'groups'>) => out.push({ id: `${place.id}.${id}`, land: place.land, on: '', part: place.id, state: 'known', zoom: 3, rank: 4, shut: '', today: '', soon: -1, notes: [], ...x });
  if (f.mouth && !f.under) pin('down', { kind: 'under', name: 'A way down', at: f.mouth, groups: [] });
  if (!spot || !f.who) return out;
  for (const { id, told } of keepers(s, spot)) {
    const at = f.who[id];
    if (!at) continue;
    const near = out.find((x) => x.kind !== 'under' && Math.hypot(x.at[0] - at[0], x.at[1] - at[1]) < 4);
    const names = told.map((t) => t[1]);
    if (near) { for (const n of names) if (!near.name.split(', ').includes(n)) near.name += `, ${n}`; near.groups = [...new Set([...near.groups, ...told.map((t) => t[0])])]; continue; }
    pin(id, { kind: KIND_FOR[told[0][0]] ?? 'place', name: names.join(', '), at, groups: [...new Set(told.map((t) => t[0]))] });
  }
  return out;
}

/** A moving place stands where it stands today, as far as somebody who knows it could tell. */
function moved(s: GameState, pins: Pin[]): void {
  for (const pin of pins) if (pin.state === 'known' && !pin.part) for (const r of roamsNow(s, pin.land)) {
    if (r.place !== pin.id) continue;
    const name = DEF.roams.get(r.id)?.name ?? '';
    pin.notes.push(`${name ? `${name}, today: ` : 'Today: '}${r.near}. It goes on ${r.left === 1 ? 'tomorrow' : `in ${r.left} days`}.`);
    pin.kind = 'cart';
    // Where a stop lies is the layout's to say. Until it does, the mark stays at the place's own spot and the words say the rest.
    const stop = FACTS.get(pin.id)?.out?.[r.stop] ?? FACTS.get(pin.id)?.who?.[r.stop];
    if (stop) { pin.at = stop; delete pin.up; }
  }
}

// ---- What goes between them

function linesOf(known: Map<string, PlaceFact>): MapLine[] {
  const out: MapLine[] = SAILS.map((x) => ({ id: x.id, kind: 'sail', from: x.ends[0].at, to: x.ends[1].at, zoom: 1, marks: x.ends.map((e) => ({ land: e.land, id: e.mark })) }));
  for (const [id, f] of known) for (const r of f.rides ?? []) if (r.kind === 'cable') out.push({ id: `${id}.${r.id}`, kind: 'cable', from: r.from, to: r.to, zoom: 2, marks: [] });
  // A ride is drawn between the stops they have been to, in the order it calls at them.
  for (const r of DEF.rides.values()) {
    const stops = [r.place, ...r.stops.map((x) => x.place)].filter((x, i, a) => known.has(x) && a.indexOf(x) === i);
    for (let i = 1; i < stops.length; i++) out.push({ id: `${r.id}.${i}`, kind: 'ferry', from: known.get(stops[i - 1])!.at, to: known.get(stops[i])!.at, zoom: 1, marks: [] });
  }
  return out;
}
const highAt = ([e, n, up]: High): MapWay['ends'][number] => ({ at: [e, n], up, lift: 0 });
function waysOf(known: Map<string, PlaceFact>): MapWay[] {
  const out: MapWay[] = STAIRS.map((x) => ({ id: x.id, land: x.land, kind: 'stair', name: x.name, place: '', marks: x.marks, ends: [highAt(x.foot), highAt(x.head)] }));
  for (const [id, f] of known) for (const r of f.rides ?? []) if (r.kind === 'lift') out.push({
    id: `${id}.${r.id}`, land: landOf(id), kind: 'lift', name: '', place: id, marks: [], ends: [{ at: r.from, lift: r.up[0] }, { at: r.to, lift: r.up[1] }],
  });
  return out;
}

/** The place whose task they have in hand; or, when its next mark is one alone and far off, that mark, which the world lights for them anyway. */
export function goalOf(s: GameState): Goal | undefined {
  const t = s.known.doing && TASK_BY_ID.get(s.known.doing.id);
  const h = t && hand(s, t);
  if (!h) return undefined;
  const place = t.id.slice(0, t.id.lastIndexOf('.'));
  const f = FACTS.get(place), next = h.left.length === 1 ? f?.out?.[h.left[0]] : undefined;
  const at = next ?? (f?.under ? f.mouth : undefined) ?? f?.at;
  return { id: t.id, title: t.title, says: h.says, land: t.land, place: place.includes(':') ? place : '', ...(at && { at }) };
}

/** The finer sorting of the sheet's own marks. What is not open to them yet carries nothing, as it does in the words. */
function sorted(s: GameState, marks: ReturnType<typeof mapWords>['marks']): Guide['groups'] {
  // A hall that teaches is none of the new places (it has pages of its own), and its mark is the sheet's.
  const halls = SCHOOLS.map((h) => ({ land: h.land, id: h.id, groups: ['train' as const] }));
  return [...halls, ...marks.flatMap(({ land, id, line, tags }) => {
    const out = new Set<Group>();
    if (tags.includes('services')) {
      if (TOWNS[land]?.includes(id) || KITCHENS[land]?.[id]) out.add('trade');
      if (BENCHES_AT[land]?.[id]?.some((c: SkillId) => isUnlocked(s, `skill:${c}`))) out.add('craft');
      if (BOATS[land]?.[id]) out.add('travel');
      if (/sect business/i.test(line)) out.add('sect');
    }
    if (tags.includes('people')) out.add('people');
    if (tags.includes('resources')) out.add('resources');
    if (tags.includes('danger')) out.add('danger');
    if (tags.includes('business')) out.add('mine');
    return out.size ? [{ land, id, groups: [...out] }] : [];
  })];
}

/** Everything the map may draw beside its own sheet. `words`: what mapWords has just told of it. */
export function mapGuide(g: Game, words: Pick<ReturnType<typeof mapWords>, 'marks' | 'places'>): Guide {
  const s = g.state;
  const pins: Pin[] = [];
  const known = new Map<string, PlaceFact>();
  for (const p of words.places) {
    const f = FACTS.get(p.id);
    if (!f) continue;
    const pin = pinOf(s, p, f);
    if (!pin) continue;
    pins.push(pin);
    if (p.depth !== 'known') continue;
    known.set(p.id, f);
    pins.push(...streets(s, pin, f));
  }
  moved(s, pins);
  const goal = goalOf(s);
  return { pins, lines: linesOf(known), ways: waysOf(known), ...(goal && { goal }), groups: sorted(s, words.marks) };
}
