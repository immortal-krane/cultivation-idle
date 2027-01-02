// What ships is whole without the rest. The owner says yes land by land, place by place or house by house (list.ts), and whatever has
// a yes may want something that has none yet: a topic, a book, goods, a deed, a place. Such a piece is held back, the piece alone and
// never the whole place, and it comes by itself on the day the other gets its yes, for all of this is worked out anew every time.
// NOTHING OF THE GAME MAY IMPORT THIS FILE: it is for `node scripts/ship-spots.mjs` and the tests.
//
// How: the approved world is played through (checks/reach.ts). Whatever can never be done or seen in it is taken out, and it is played
// again, until nothing more falls out. So nothing has to be written down about what waits for what, and nothing can be forgotten.
import { ITEMS } from '../../data/items';
import { CRAFTS, HONEYS, isDeed, JAR_USES, PIECE_BY_ID, PIECES } from '../../data/steamCrafts';
import type { Goods } from '../../data/steamWorks';
import type { Gain } from '../../engine/systems/knownGain';
import { Reach, type Entry, type Graph } from '../checks/reach';
import { approvedLiving, LIVING, type Living } from '../living/list';
import { saidId, withEvents } from '../living/run';
import type { LivingEvent, Rumour } from '../living/types';
import { ROOM_DEFS } from '../rooms/more';
import type { RoomKind } from '../rooms/types';
import { ROOM_KINDS } from '../rooms/uses';
import { usesOf } from '../tasks/keeps';
import { TASKS } from '../tasks/list';
import type { KeepUse, Task } from '../tasks/types';
import type { Tune } from '../tunes.types';
import { emptyDefs } from '../works/defs';
import { isMore } from '../works/registry';
import { DEF_LISTS, type DefList, type Defs, type More } from '../works/types';
import { APPROVED, APPROVED_EVENTS, APPROVED_MORE, APPROVED_ROOMS, APPROVED_RUMOURS, approvedDefs, approvedOf, approvedRooms, defsFor, placeOf } from './list';
import { SHIPPED_TASKS } from './shipped';
import type { Ask, Spot, SpotPerson, SpotThing, Work } from './types';

/** Everything the owner has said yes to: places, their second layers, kinds of house, days, and the lands whose hearsay it is. */
export interface Yes { places: string[]; second: string[]; rooms: string[]; events: string[]; hearsay: string[] }
export const YES: Yes = { places: APPROVED, second: APPROVED_MORE, rooms: APPROVED_ROOMS, events: APPROVED_EVENTS, hearsay: APPROVED_RUMOURS };
/**
 * The places whose first words went into the game before anything was held back. They stay as they were read, to the letter: of the
 * Tipsy Heron one activity (`leaf`) waits in sight for Roofs Below. What their second layer adds is held back like everything else.
 */
export const AS_READ = ['willowmere:tipsyHeron', 'willowmere:gooseDroverAtNight'];

export interface Drafts { spots: Spot[]; tasks: Task[]; tunes?: Tune[]; more?: More[] }
export interface Ship { spots: Spot[]; tasks: Task[]; tunes: Tune[]; flute: string; defs: Defs; rooms: RoomKind[]; living: Living }
/** `id`: the piece, by its place in the drafts. `wants`: what is missing, in words. `from`: the yeses that would bring it, any of which may do. */
export interface Held { id: string; wants: string[]; from: string[] }
export interface Settled { ship: Ship; held: Held[]; /** Waits in sight, because it was read and shipped so (AS_READ). */ open: Held[] }

const copies = new Set<Task>(SHIPPED_TASKS);
/** What was in the game before any of these places. */
const BASE = TASKS.filter((t) => !copies.has(t));
const GIVEN = new Set(BASE.map((t) => t.id));

/** Whatever has a yes, before anything of it is held back. */
export function raw(all: Drafts, yes: Yes): Ship {
  const rooms = approvedRooms(ROOM_KINDS, yes.rooms), defs = approvedDefs(all.more ?? [], yes.places, yes.second), house = defsFor(rooms, ROOM_DEFS);
  for (const k of DEF_LISTS) (defs[k] as unknown[]).push(...house[k]);
  return { ...approvedOf(all, yes.places, yes.second), defs, rooms, living: approvedLiving(LIVING, yes.places, yes.events, yes.hearsay) };
}
/** The approved world as the solver plays it. */
export const graphOf = (x: Ship): Graph => ({
  spots: withEvents(x.spots, x.living.events, x.living.rumours), tasks: new Map([...BASE, ...x.tasks, ...x.living.events.flatMap((e) => e.tasks ?? [])].map((t) => [t.id, t])),
  given: GIVEN, defs: x.defs, rooms: x.rooms, events: x.living.events, hearsay: new Set(x.living.rumours.map(saidId)),
});

// ---- The same world without what is held back

const PIECE = (w: Extract<Work, { is: 'craft' }>): string[] => PIECES.filter((p) => !p.from && !isDeed(p) && p.craft === w.craft && (!w.pieces || w.pieces.includes(p.id))).map((p) => p.id);
/** What may be left there, by the word the work has for it, and the piece it comes out as. */
const LEFT: Record<string, [what: string, piece: string][]> = {
  hive: Object.keys(HONEYS).map((h) => [h, `bees.${h}`]), jar: ['plum', 'honey', 'lotus', 'pine'].map((v) => [v, `brewing.${v}`]), kiln: PIECES.filter((p) => p.from === 'kiln').map((p) => [p.id, p.id]), pot: [],
};
const leaves = (w: Extract<Work, { is: 'leave' }>): [string, string][] => LEFT[w.kind].filter(([what]) => !w.what || w.what.includes(what));
const some = <T>(all: T[] | undefined): T[] | undefined => (all?.length ? all : undefined);
const clean = <T extends object>(x: T): T => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined)) as T;

function without(x: Ship, held: ReadonlySet<string>): Ship {
  if (!held.size) return x;
  const on = (id: string): boolean => !held.has(id);
  const list = <T>(all: T[] | undefined, id: (v: T, i: number) => string): T[] | undefined => (all ? some(all.filter((v, i) => on(id(v, i)))) : undefined);
  const works = (at: string, all: Work[] | undefined): Work[] | undefined => some((all ?? []).flatMap((w, i): Work[] => {
    const id = `${at} works[${i}]`;
    if (!on(id)) return [];
    if (w.is === 'gift') return [{ ...w, likes: w.likes.filter((v) => on(`${id} ${v}`)) }];
    if (w.is === 'records') return [{ ...w, courses: w.courses.filter((v) => on(`${id} ${v}`)) }];
    if (w.is === 'craft') { const may = PIECE(w).filter((v) => on(`${id} ${v}`)); return [may.length === PIECE(w).length ? w : { ...w, pieces: may }]; }
    if (w.is === 'leave' && w.kind !== 'pot') { const may = leaves(w).filter(([v]) => on(`${id} ${v}`)); return [may.length === leaves(w).length ? w : { ...w, what: may.map(([v]) => v) }]; }
    return [w];
  }));
  const offers = (at: string, all: string[] | undefined): string[] | undefined => (all ? some(all.filter((v) => on(`task ${v}`) && on(`${at} offers ${v}`))) : undefined);
  const person = (place: string) => <P extends SpotPerson>(p: P): P => {
    const at = `person ${place}.${p.id}`;
    return clean({ ...p, lines: p.lines.filter((_, i) => !i || on(`${at} lines[${i}]`)), asks: list(p.asks, (a) => `${at} asks.${a.id}`), offers: offers(at, p.offers), works: works(at, p.works) });
  };
  const thing = (place: string) => <T extends Omit<SpotThing, 'hidden'>>(t: T): T => {
    const at = `thing ${place}.${t.id}`;
    return clean({ ...t, text: t.text.filter((_, i) => !i || on(`${at} text[${i}]`)), asks: list(t.asks, (a) => `${at} asks.${a.id}`), offers: offers(at, t.offers), works: works(at, t.works) });
  };
  const task = (t: Task): Task => {
    const uses = usesOf(t).filter(([as]) => on(`task ${t.id} use.${as}`)), one = uses.length === 1 && !uses[0][0];
    return clean({
      ...t, use: one ? uses[0][1] : uses.length ? Object.fromEntries(uses) as Record<string, KeepUse> : undefined,
      parts: t.parts.map((p, i) => (p.is === 'give' ? { ...p, gives: p.gives.filter((_, j) => on(`task ${t.id} parts[${i}][${j}]`)) } : p)),
      when: t.when && (on(`task ${t.id} unless`) ? t.when : clean({ ...t.when, unless: undefined })),
    });
  };
  const tasks = (all: Task[] | undefined): Task[] => (all ?? []).filter((t) => on(`task ${t.id}`)).map(task);
  const d = x.defs, def = <T extends { id: string }>(k: DefList, all: T[], one: (v: T) => T = (v) => v): T[] => all.filter((v) => on(`${k} ${v.id}`)).map(one);
  const at = <T, V>(k: DefList, v: { id: string }, what: string, all: T[], key: (t: T, i: number) => V): T[] => all.filter((t, i) => on(`${k} ${v.id} ${what}.${key(t, i)}`));
  const i = <T>(_: T, n: number): number => n;
  return {
    ...x,
    spots: x.spots.map((s) => {
      const shut = (s.standing ?? []).findIndex((_, n) => !on(`${s.id} standing.${n}`));
      return clean<Spot>({
        ...s, standing: shut < 0 ? s.standing : some((s.standing ?? []).slice(0, shut)) as Spot['standing'],
        people: s.people.filter((p) => on(`person ${s.id}.${p.id}`)).map(person(s.id)), things: s.things.filter((t) => on(`thing ${s.id}.${t.id}`)).map(thing(s.id)),
      });
    }),
    tasks: tasks(x.tasks),
    tunes: x.tunes.filter((t) => on(`tune.${t.id}`)),
    flute: x.flute && on(`task ${x.flute}`) ? x.flute : '',
    defs: {
      ladders: def('ladders', d.ladders), topics: def('topics', d.topics), writings: def('writings', d.writings), eyes: def('eyes', d.eyes), contests: def('contests', d.contests), roams: def('roams', d.roams),
      boards: def('boards', d.boards, (v) => { const { day, ...rest } = v, players = at('boards', v, 'players', v.players, (p) => p.id); return { ...rest, players, names: v.names.filter((m) => m.beaten <= players.length), ...(day && on(`boards ${v.id} day`) && { day }) }; }),
      makers: def('makers', d.makers, (v) => ({ ...v, makes: at('makers', v, 'makes', v.makes, i) })),
      libraries: def('libraries', d.libraries, (v) => ({ ...v, floors: at('libraries', v, 'floors', v.floors.map((f, n) => ({ ...f, books: f.books.filter((b) => on(`writings ${b}`)), n })), (f) => f.n).map(({ n: _, ...f }) => f) })),
      beasts: def('beasts', d.beasts, (v) => ({ ...v, eats: at('beasts', v, 'eats', v.eats, (e) => e) })),
      grounds: def('grounds', d.grounds, (v) => { const shut = v.depths.findIndex((_, n) => !on(`grounds ${v.id} depths.${n}`)); return shut < 0 ? v : { ...v, depths: v.depths.slice(0, shut) }; }),
      lenders: def('lenders', d.lenders, (v) => ({ ...v, things: at('lenders', v, 'things', v.things, (t) => t.id) })),
      rides: def('rides', d.rides, (v) => ({ ...v, stops: at('rides', v, 'stops', v.stops, i) })),
      inns: def('inns', d.inns, (v) => ({ ...v, rooms: at('inns', v, 'rooms', v.rooms, (r) => r.id) })),
      pools: def('pools', d.pools, (v) => ({ ...v, pools: at('pools', v, 'pools', v.pools, (p) => p.id) })),
      supplies: def('supplies', d.supplies, (v) => ({ ...v, wants: at('supplies', v, 'wants', v.wants, i) })),
    },
    rooms: x.rooms.map((k) => ({ ...k, things: k.things.map((t) => clean({ ...t, does: list(t.does, (_, n) => `room.${k.id}.${t.id} does[${n}]`) })) })),
    living: {
      events: x.living.events.map((e): LivingEvent => clean({
        ...e, tasks: some(tasks(e.tasks)), says: list(e.says, (v) => `person ${e.place}.${v.who}`), asks: list(e.asks, (v) => `${e.id} asks.${v.id}`),
        people: some((e.people ?? []).filter((p) => on(`person ${e.place}.${p.id}`)).map(person(e.place))), things: some((e.things ?? []).filter((t) => on(`thing ${e.place}.${t.id}`)).map(thing(e.place))),
      })),
      rumours: x.living.rumours.filter((r) => on(saidId(r))),
      tellers: x.living.tellers.filter((t) => on(`${t} tells`)),
    },
  };
}

// ---- What of it can never be

/** What a piece lacks: the names the solver keeps things under. Empty when there is nothing against it. */
type Lacks = string[];
/** The names of what an ask leans on. */
function factsOf(spot: Spot, a: Ask): string[] {
  if ('met' in a) return [`person ${spot.id}.${a.met}`];
  if ('did' in a) return [`did ${a.did}`];
  if ('chose' in a) return [`did ${a.chose}`];
  if ('read' in a) return [`thing ${spot.id}.${a.read}`];
  if ('has' in a) return [`item ${a.has}`];
  if ('standing' in a) return [`standing ${spot.id} ${a.standing}`];
  if ('craft' in a) return [`craft ${a.craft}`];
  if ('made' in a) return [`made ${a.made}`];
  if ('owns' in a) return [`owns ${a.owns}`];
  if ('used' in a) return [`used ${a.used}`];
  if ('set' in a) return [`set ${a.set}`];
  if ('bond' in a) { const p = spot.people.find((x) => x.id === a.bond); return p ? [`person ${spot.id}.${p.id}`, `bond ${spot.id}.${p.id}`] : [`care ${a.bond}`]; }
  if ('knows' in a) return [`topic ${a.knows}`];
  if ('course' in a) return [`did ${a.course}`];
  if ('rung' in a) return [`ladder ${a.rung}`];
  if ('depth' in a) return [`depth ${a.depth} ${a.of}`];
  if ('eye' in a) return [`eye ${a.eye}`];
  if ('lent' in a) return [`lent ${a.lent}`];
  if ('studied' in a) return [`studied ${a.studied}`];
  if ('won' in a) return [`won ${a.won}`];
  if ('supplied' in a) return [`supplied ${a.supplied}`];
  if ('board' in a) return [`board ${a.board}${a.who ? ` ${a.who}` : ''}`];
  if ('event' in a) return [`event ${a.event}`];
  if ('stop' in a) return [`stop ${a.stop}`];
  return [];
}
const topicsOf = (all: (Gain | undefined)[]): string[] => all.flatMap((x) => (x?.topic ? [x.topic] : []));
const NOWHERE: Spot = { id: '', people: [], things: [] };

/** Goes through every piece of `x` that is in `view`, its trimmed self, and tells `say` what each lacks. */
function check(x: Ship, view: Ship, say: (id: string, lacks: Lacks) => void): void {
  const g = graphOf(view), r = new Reach(g), had = (f: string): boolean => r.facts.has(f);
  const homes = new Map(g.spots.map((s) => [s.id, s])), topics = new Set(view.defs.topics.map((t) => t.id));
  const lacks = (spot: Spot, e: Partial<Entry> & { when: Ask[] }): Lacks => {
    const entry: Entry = { at: '', spot, ...e };
    if (!r.why(entry)) return [];
    const asks = [...e.when, ...(e.who?.seen ?? [])], shut = asks.filter((a) => !r.ask(spot, a).length);
    return shut.length ? shut.flatMap((a) => factsOf(spot, a)) : ['together', ...asks.flatMap((a) => factsOf(spot, a))];
  };
  const goods = (all: Goods): Lacks => all.filter(([id]) => !r.item(id).length).map(([id]) => `item ${id}`);
  const taught = (all: (Gain | undefined)[]): Lacks => topicsOf(all).filter((t) => !topics.has(t)).map((t) => `topic ${t}`);
  const need = (...facts: string[]): Lacks => facts.filter((f) => !had(f));

  const works = (at: string, spot: Spot, all: Work[] | undefined, before: Ask[], who?: SpotPerson): void => (all ?? []).forEach((w, i) => {
    const id = `${at} works[${i}]`, no = lacks(spot, { when: [...before, ...(w.when ?? [])], who });
    if (no.length) return say(id, no);
    if (w.is === 'gift') { const cant = w.likes.filter((v) => !r.item(v).length); for (const v of cant) say(`${id} ${v}`, [`item ${v}`]); if (cant.length === w.likes.length) say(id, goods(w.likes.map((v) => [v, 1]))); }
    else if (w.is === 'records') { const cant = w.courses.filter((v) => !had(`did ${v}`)); for (const v of cant) say(`${id} ${v}`, [`did ${v}`]); if (cant.length === w.courses.length) say(id, cant.map((v) => `did ${v}`)); }
    else if (w.is === 'craft') { const cant = PIECE(w).filter((v) => !had(`made ${v}`)); for (const v of cant) say(`${id} ${v}`, pieceLacks(v)); if (cant.length === PIECE(w).length && !w.teaches) say(id, cant.flatMap((v) => pieceLacks(v))); }
    else if (w.is === 'leave' && w.kind === 'pot') say(id, goods([['crab_pot', 1]]));
    else if (w.is === 'leave') { const cant = leaves(w).filter(([, p]) => !had(`made ${p}`)); for (const [v, p] of cant) say(`${id} ${v}`, pieceLacks(p, w.kind)); if (cant.length === leaves(w).length) say(id, cant.flatMap(([, p]) => pieceLacks(p, w.kind))); }
    else if (isMore(w)) { const d = target(w); if (d && !defIds.has(d)) say(id, [`def ${d.slice(d.indexOf(' ') + 1)}`]); }
  });
  const pieceLacks = (id: string, kind = ''): Lacks => {
    const p = PIECE_BY_ID[id], no = [...goods([...(p.uses ?? []), ...(kind === 'jar' ? JAR_USES : []), ...(kind === 'jar' ? [['wine_jar', 1] as [string, number]] : [])]), ...(p.taught ? need(`recipe ${id}`) : []), ...(p.craft && !r.rank(p.craft, p.rank).length ? [`craft ${p.craft}`] : [])];
    return no.length ? no : [`made ${id}`];
  };
  const defIds = new Set(DEF_LISTS.flatMap((k) => (view.defs[k] as { id: string }[]).map((d) => `${k} ${d.id}`)));
  /** A task of another place that somebody has as well. One of their own that is held back is told of by itself. */
  const own = new Set([...x.tasks, ...x.living.events.flatMap((e) => e.tasks ?? [])].map((t) => t.id)), offers = (at: string, all: string[] | undefined): void => { for (const t of all ?? []) if (!own.has(t) && !GIVEN.has(t)) say(`${at} offers ${t}`, [`did ${t}`]); };
  /** `place`: the raw one. What it says of itself is judged beside who and what is really there. */
  const people = (place: string, all: SpotPerson[]): void => {
    const spot = homes.get(place)!;
    for (const p of all) {
      const at = `person ${place}.${p.id}`, who = spot.people.find((q) => q.id === p.id);
      if (!who) continue; // held back already
      const no = lacks(spot, { when: [], who });
      if (no.length) { say(at, no); continue; }
      p.lines.forEach((l, i) => { if (i && (l.when || l.hours || l.sky)) say(`${at} lines[${i}]`, lacks(spot, { when: l.when ?? [], who, ...(l.hours && { hours: [l.hours] }), sky: l.sky })); });
      for (const a of p.asks ?? []) if (a.when) say(`${at} asks.${a.id}`, lacks(spot, { when: a.when, who }));
      offers(at, p.offers);
      works(at, spot, p.works, [], who);
    }
  };
  const things = (place: string, all: (Omit<SpotThing, 'hidden'>)[]): void => {
    const spot = homes.get(place)!;
    for (const t of all) {
      const at = `thing ${place}.${t.id}`, here = spot.things.find((q) => q.id === t.id);
      if (!here) continue;
      const before = here.hidden?.until ?? [], no = lacks(spot, { when: before });
      if (no.length) { say(at, no); continue; }
      t.text.forEach((l, i) => { if (i && l.when) say(`${at} text[${i}]`, lacks(spot, { when: [...before, ...l.when] })); });
      for (const a of t.asks ?? []) if (a.when) say(`${at} asks.${a.id}`, lacks(spot, { when: [...before, ...a.when] }));
      offers(at, t.offers);
      works(at, spot, t.works, before);
    }
  };
  const inView = new Map(g.tasks);
  const tasks = (all: Task[]): void => {
    for (const t of all) {
      const now = inView.get(t.id);
      if (!now) continue;
      const w = t.when ?? {}, no = taught([t.gives, ...Object.values(t.givesBy ?? {}), ...(t.course?.tiers.map((v) => v.gives) ?? [])]);
      t.parts.forEach((p, i) => { if (p.is === 'give') p.gives.forEach((gift, j) => { if (p.gives.length > 1) say(`task ${t.id} parts[${i}][${j}]`, goods(gift.map((v) => [v.itemId, v.qty]))); }); });
      if (w.unless && !inView.has(w.unless.chose)) say(`task ${t.id} unless`, [`did ${w.unless.chose}`]);
      // A mark by the name of another place is that place: they are sent there.
      for (const p of t.parts) if (p.is === 'marks') for (const m of p.marks) { const to = PLACE.get(m.id); if (to && to !== placeOf(t.id) && !homes.has(to)) no.push(`place ${to}`); }
      if (!had(`did ${t.id}`)) {
        const why = [...need(...(w.done ?? []).map((d) => `did ${d}`)), ...(w.craft && !r.rank(w.craft.is, w.craft.rank).length ? [`craft ${w.craft.is}`] : []),
          ...t.parts.flatMap((p) => (p.is === 'give' && !p.gives.some((gift) => r.goods(gift).length) ? goods(p.gives.flat().map((v) => [v.itemId, v.qty])) : [])), ...goods((t.order?.wants ?? []).map((v) => [v.itemId, v.qty]))];
        no.push(...(why.length ? why : r.givers.get(t.id)?.length ? ['together'] : [`offer ${t.id}`]));
      }
      if (no.length) { say(`task ${t.id}`, no); continue; }
      for (const [as, u] of usesOf(t)) say(`task ${t.id} use.${as}`, u.is === 'show' ? need(`person ${u.to}`) : u.is === 'opens' ? need(`thing ${u.at}`) : u.is === 'map' && !homes.has(u.place) ? [`place ${u.place}`] : []);
    }
  };

  for (const s of x.spots) {
    const spot = homes.get(s.id)!;
    (s.standing ?? []).forEach((when, n) => say(`${s.id} standing.${n}`, lacks(spot, { when })));
    people(s.id, s.people); things(s.id, s.things);
  }
  tasks(x.tasks);
  for (const t of x.tunes) say(`tune.${t.id}`, lacks(homes.get(t.place) ?? NOWHERE, { when: t.learned }));
  for (const e of x.living.events) {
    const spot = homes.get(e.place)!;
    people(e.place, e.people ?? []); things(e.place, e.things ?? []); tasks(e.tasks ?? []);
    for (const a of e.asks ?? []) { const who = spot.people.find((p) => p.id === a.who); say(`${e.id} asks.${a.id}`, who ? lacks(spot, { when: [{ event: e.id }, ...(a.when ?? [])], who }) : [`person ${e.place}.${a.who}`]); }
  }
  for (const v of x.living.rumours) say(saidId(v), rumourLacks(v));
  for (const t of x.living.tellers) say(`${t} tells`, need(`person ${t}`));
  function rumourLacks(v: Rumour): Lacks {
    const task = (id: string): Lacks => (inView.has(id) ? [] : [`did ${id}`]);
    return [...(v.helps ? task(v.helps) : []), ...(v.opens ? need(`person ${v.of}.${v.opens.who}`) : []), ...(v.when ?? []).flatMap((w): Lacks => ('opens' in w ? task(w.opens) : 'did' in w ? task(w.did) : 'undone' in w ? task(w.undone) : 'chose' in w ? task(w.chose) : 'unknown' in w ? (topics.has(w.unknown) ? [] : [`topic ${w.unknown}`]) : []))];
  }

  const { defs } = x, at = (d: { place: string }): Spot => homes.get(d.place) ?? NOWHERE;
  /** A list of which each entry stands by itself. With none of them left there is nothing to have. */
  const parts = <T>(k: DefList, d: { id: string }, what: string, all: T[], key: (v: T, n: number) => string | number, no: (v: T) => Lacks): void => {
    const why = all.map(no); why.forEach((l, n) => say(`${k} ${d.id} ${what}.${key(all[n], n)}`, l));
    if (all.length && why.every((l) => l.length)) say(`${k} ${d.id}`, why.flat());
  };
  const n = <T>(_: T, k: number): number => k;
  for (const d of defs.topics) say(`topics ${d.id}`, need(`topic ${d.id}`));
  for (const d of defs.ladders) say(`ladders ${d.id}`, [...need(`use ${d.id}`), ...taught(d.rungs.map((v) => v.gives))]);
  for (const d of defs.eyes) say(`eyes ${d.id}`, [...need(`use ${d.id}`), ...taught(d.gives ?? [])]);
  for (const d of defs.contests) say(`contests ${d.id}`, [...need(`use ${d.id}`), ...('event' in d.on && !g.events.some((e) => e.id === (d.on as { event: string }).event) ? [`event ${d.on.event}`] : []), ...('course' in d.by ? need(`did ${d.by.course}`) : 'ladder' in d.by ? need(`ladder ${d.by.ladder}`) : 'eye' in d.by ? need(`eye ${d.by.eye}`) : 'craft' in d.by ? need(`craft ${d.by.craft}`) : []), ...taught([d.gives])]);
  for (const d of defs.writings) say(`writings ${d.id}`, [...need(`book ${d.id}`), ...goods(d.damaged?.mend ?? []), ...taught([d.study?.gives, d.study?.topic ? { topic: d.study.topic } : undefined])]);
  for (const d of defs.makers) { say(`makers ${d.id}`, need(`use ${d.id}`)); parts('makers', d, 'makes', d.makes, n, (m) => [...goods(m.uses), ...(m.bond && d.who && !r.bond(at(d), d.who, m.bond).length ? [`bond ${d.place}.${d.who}`] : [])]); }
  for (const d of defs.libraries) { say(`libraries ${d.id}`, need(`use ${d.id}`)); parts('libraries', d, 'floors', d.floors, n, (f) => { const no = lacks(at(d), { when: f.when ?? [] }), left = f.books.filter((b) => defIds.has(`writings ${b}`)); return no.length || left.length || f.shelves?.length ? no : f.books.map((b) => `book ${b}`); }); }
  for (const d of defs.beasts) { say(`beasts ${d.id}`, [...need(`use ${d.id}`), ...taught((d.gives ?? []).map((v) => v.gain))]); parts('beasts', d, 'eats', d.eats, (e) => e, (e) => goods([[e, 1]])); }
  for (const d of defs.grounds) {
    say(`grounds ${d.id}`, need(`use ${d.id}`));
    d.depths.forEach((p, k) => { const no = [...lacks(at(d), { when: p.when ?? [] }), ...(p.topic && !topics.has(p.topic) ? [`topic ${p.topic}`] : [])]; say(`grounds ${d.id} depths.${k}`, no); if (!k) say(`grounds ${d.id}`, no); });
  }
  for (const d of defs.lenders) { say(`lenders ${d.id}`, need(`use ${d.id}`)); parts('lenders', d, 'things', d.things, (t) => t.id, (t) => need(`lent ${t.id}`)); }
  for (const d of defs.rides) { say(`rides ${d.id}`, need(`use ${d.id}`)); parts('rides', d, 'stops', d.stops, n, (v) => (homes.has(v.place) ? lacks(at(d), { when: v.when ?? [] }) : [`place ${v.place}`])); }
  for (const d of defs.boards) {
    const person = (p: { person?: string }): Lacks => (p.person ? need(`person ${d.place}.${p.person}`) : []);
    say(`boards ${d.id}`, need(`use ${d.id}`)); parts('boards', d, 'players', d.players, (p) => p.id, (p) => [...person(p), ...lacks(at(d), { when: p.when ?? [] }), ...taught([p.first])]);
    if (d.day) say(`boards ${d.id} day`, [...(g.events.some((e) => e.id === d.day!.event) ? [] : [`event ${d.day.event}`]), ...person(d.players.find((p) => p.id === d.day!.who) ?? {}), ...taught([d.day.first])]);
  }
  for (const d of defs.inns) { say(`inns ${d.id}`, need(`use ${d.id}`)); parts('inns', d, 'rooms', d.rooms, (v) => v.id, (v) => lacks(at(d), { when: v.when ?? [] })); }
  for (const d of defs.pools) { say(`pools ${d.id}`, need(`use ${d.id}`)); parts('pools', d, 'pools', d.pools, (v) => v.id, (v) => [...lacks(at(d), { when: v.when ?? [] }), ...goods(v.herbs ?? [])]); }
  for (const d of defs.supplies) { say(`supplies ${d.id}`, need(`use ${d.id}`)); parts('supplies', d, 'wants', d.wants, n, (v) => goods(v.goods)); }
  for (const k of x.rooms) for (const t of k.things) (t.does ?? []).forEach((a, i) => {
    const id = `room.${k.id}.${t.id} does[${i}]`;
    if (a.is === 'offer') say(id, [...goods(a.goods), ...taught([a.gives])]);
    if (a.is === 'use') { const d = target(a.work); if (d && !defIds.has(d)) say(id, [`def ${d.slice(d.indexOf(' ') + 1)}`]); }
  });
}
/** Every new place by the last word of its id, which is how a task's mark names it. A town is there without a yes: only who is met in it is new. */
const PLACE = new Map(LIVING.rumours.filter((r) => !r.id).map((r) => [r.of.slice(r.of.indexOf(':') + 1), r.of]));
/** The definition a work leads to, with its list before it, or empty for the kinds that have none. */
const LIST: Record<string, DefList> = { ladder: 'ladders', maker: 'makers', library: 'libraries', beast: 'beasts', ground: 'grounds', eye: 'eyes', lender: 'lenders', contest: 'contests', line: 'rides', inn: 'inns', pool: 'pools', house: 'supplies', board: 'boards' };
const target = (w: Work): string => { const v = Object.entries(w).find(([k, id]) => Object.hasOwn(LIST, k) && typeof id === 'string'); return v ? `${LIST[v[0]]} ${v[1]}` : ''; };

// ---- And who would bring it

const CACHE = new WeakMap<object, { full: Ship; from: Reach['from']; facts: Reach['facts'] }>();
/** The whole world, as if everything had its yes. */
export const everything = (all: Drafts): Yes => ({ places: all.spots.map((s) => s.id), second: all.spots.map((s) => s.id), rooms: ROOM_KINDS.map((k) => k.id), events: LIVING.events.map((e) => e.id), hearsay: [...new Set(all.spots.map((s) => s.id.split(':')[0]))] });
function whole(all: Drafts) {
  const had = CACHE.get(all.spots);
  if (had) return had;
  const full = raw(all, everything(all)), most = new Reach(graphOf(full)), now = { full, from: most.from, facts: most.facts };
  CACHE.set(all.spots, now);
  return now;
}

/** What ships of these, and what is held back until something else has its yes. */
export function settle(all: Drafts, yes: Yes = YES, asRead: string[] = AS_READ): Settled {
  const x = raw(all, yes), asWas = asRead.filter((id) => yes.places.includes(id));
  const stays = new Set<string>();
  if (asWas.length) { const old = { ...approvedOf(all, asWas, []), defs: emptyDefs(), rooms: [], living: { events: [], rumours: [], tellers: [] } }; check(old, old, (id) => stays.add(id)); }
  const held = new Map<string, Set<string>>(), open = new Map<string, Set<string>>();
  let view = x;
  for (let grew = true; grew;) {
    grew = false;
    const now: [string, Lacks][] = [];
    open.clear();
    check(x, view, (id, lacks) => { if (lacks.length && !held.has(id)) now.push([id, lacks]); });
    for (const [id, lacks] of now) {
      const to = stays.has(id) ? open : held;
      if (to === held && !held.has(id)) grew = true;
      to.set(id, new Set([...(to.get(id) ?? []), ...lacks]));
    }
    view = without(x, new Set(held.keys()));
  }
  // What belongs to something that is held back as a whole is not told of beside it.
  const both = new Map([...held, ...open]), under = (id: string): boolean => { const cut = id.lastIndexOf(' '); return cut > 0 && (both.has(id.slice(0, cut)) || under(id.slice(0, cut))); };
  const tell = (list: Map<string, Set<string>>): Held[] => [...list].filter(([id]) => !under(id)).map(([id, lacks]) => ({ id, wants: [...new Set([...lacks].map((f) => wordsOf(all, f)))], from: unitsOf(all, yes, both, id, lacks) })).sort((a, b) => a.id.localeCompare(b.id));
  return { ship: view, held: tell(held), open: tell(open) };
}

/** The yes that a source belongs to: a place, the second layer of one that has its first, or a kind of house. Empty when it has it. */
function unitOf(all: Drafts, yes: Yes, src: string): string {
  if (src.startsWith('room.')) { const kind = src.split('.')[1]; return yes.rooms.includes(kind) ? '' : `houses: ${kind}`; }
  const place = all.spots.some((s) => s.id === src) ? src : placeOf(src);
  if (!yes.places.includes(place)) return place;
  if (!yes.second.includes(place) && !firstLayer(all).has(src)) return `${place} (second layer)`;
  return '';
}
const ALONE = new WeakMap<object, Reach['from']>();
/**
 * Somebody of the first layer may have what gives it from the second: a glass blower who stands there and is not yet at work. Told by
 * the first layer alone, in a world that wants for nothing: whoever does not bring it there brings it by their second.
 */
function bySecond(all: Drafts, yes: Yes, src: string, fact: string): string {
  const place = placeOf(src);
  if (!yes.places.includes(place) || yes.second.includes(place) || !firstLayer(all).has(src)) return '';
  const alone = ALONE.get(all.spots) ?? new Reach(graphOf(raw(all, { ...everything(all), second: [] })), whole(all).facts).from;
  ALONE.set(all.spots, alone);
  return whole(all).from.get(fact)?.has(src) && !alone.get(fact)?.has(src) ? `${place} (second layer)` : '';
}
const KINDS = new Map<string, string[]>();
/** The kinds of house that lead to a definition of theirs. Empty when one of them has its yes. */
function houseOf(yes: Yes, id: string): string {
  if (!KINDS.size) for (const k of ROOM_KINDS) { const d = defsFor([k], ROOM_DEFS); for (const l of DEF_LISTS) for (const v of d[l] as { id: string }[]) KINDS.set(v.id, [...(KINDS.get(v.id) ?? []), k.id]); }
  const kinds = KINDS.get(id) ?? [];
  return kinds.some((k) => yes.rooms.includes(k)) || !kinds.length ? '' : `houses: ${kinds[0]}`;
}
const FIRST = new WeakMap<object, Set<string>>();
function firstLayer(all: Drafts): Set<string> {
  const had = FIRST.get(all.spots);
  if (had) return had;
  const out = new Set([...all.tasks.map((t) => t.id), ...all.spots.flatMap((s) => [s.id, ...s.people.map((p) => `${s.id}.${p.id}`), ...s.things.map((t) => `${s.id}.${t.id}`)])]);
  FIRST.set(all.spots, out);
  return out;
}
/** Where a missing thing comes from in the whole world: sources by their whole ids. */
function sources(all: Drafts, yes: Yes, fact: string): string[] {
  const { full, from } = whole(all), [kind, id = ''] = [fact.slice(0, fact.indexOf(' ')), fact.slice(fact.indexOf(' ') + 1)];
  if (kind === 'place') return [id];
  if (kind === 'event') return full.living.events.filter((e) => e.id === id).map((e) => `day ${e.id}`);
  const day = full.living.events.find((e) => e.tasks?.some((v) => v.id === id));
  if ((kind === 'did' || kind === 'used') && day) return [`day ${day.id}`, id];
  if (kind === 'did') return [id];
  // More of a craft is more of its pieces, and those want goods and whoever shows them.
  if (kind === 'craft') return [...(from.get(fact) ?? []), ...PIECES.filter((p) => p.craft === id).flatMap((p) => [...(p.uses ?? []).flatMap(([v]) => [...(from.get(`item ${v}`) ?? [])]), ...(from.get(`recipe ${p.id}`) ?? [])])];
  // The name of what is learned belongs to the second layer, whoever teaches it.
  const at = kind === 'topic' ? full.defs.topics.find((d) => d.id === id)?.place : '';
  if (at && !yes.second.includes(at)) return [`yes ${yes.places.includes(at) ? `${at} (second layer)` : at}`, ...(from.get(fact) ?? [])];
  if (kind === 'offer') return [id, ...full.spots.flatMap((s) => [...s.people, ...s.things].filter((v) => v.offers?.includes(id)).map((v) => `${s.id}.${v.id}`))];
  if (kind === 'book' || kind === 'studied') return [...(from.get(fact) ?? []), id, ...full.defs.libraries.filter((l) => l.floors.some((v) => v.books.includes(id))).map((l) => l.id)];
  if (kind === 'set') return full.tasks.filter((t) => usesOf(t).some(([, u]) => u.is === 'set' && u.set === id)).map((t) => t.id);
  if (kind === 'bond') { const p = full.spots.flatMap((s) => s.people.map((q) => [`${s.id}.${q.id}`, q] as const)).find(([at]) => at === id)?.[1]; return [...(p?.offers ?? []), ...full.tasks.filter((t) => usesOf(t).some(([, u]) => u.is === 'show' && u.to === id)).map((t) => t.id)]; }
  if (kind === 'def') return [...(from.get(`use ${id}`) ?? []), id];
  // With whoever has it, the definition itself: it may be that which is held back.
  return [...(from.get(fact) ?? []), ...(id.includes(':') || id.startsWith('house.') ? [id.split(' ')[0]] : [])];
}
const LISTS = new Set<string>(['task', 'person', 'thing', ...DEF_LISTS]);
const BY_SOURCE = new WeakMap<object, Map<string, string[]>>();
/** What is held back, by the id of what it belongs to. */
function bySource(held: Map<string, Set<string>>): Map<string, string[]> {
  let out = BY_SOURCE.get(held);
  if (!out) { out = new Map(); for (const k of held.keys()) { const w = k.split(' '), src = LISTS.has(w[0]) ? w[1] : w[0]; out.set(src, [...(out.get(src) ?? []), k]); } BY_SOURCE.set(held, out); }
  return out;
}
/** The yeses that would bring what a piece lacks. What lacks something that is itself held back waits for what that waits for. */
function unitsOf(all: Drafts, yes: Yes, held: Map<string, Set<string>>, id: string, lacks: Set<string>): string[] {
  const out = new Set<string>(), seen = new Set([id]), asked = new Set<string>(), by = bySource(held);
  const go = (facts: Iterable<string>): void => {
    for (const f of facts) for (const src of asked.has(f) ? [] : (asked.add(f), sources(all, yes, f))) {
      const second = src.includes(':') && !src.includes(' ') ? bySecond(all, yes, src, f) : '';
      if (second) { out.add(second); continue; }
      if (asked.has(`from ${src}`)) continue;
      asked.add(`from ${src}`);
      if (src.startsWith('yes ')) { out.add(src.slice(4)); continue; }
      if (src.startsWith('day ')) { const e = whole(all).full.living.events.find((v) => v.id === src.slice(4))!; if (!yes.places.includes(e.place)) out.add(e.place); if (!yes.events.includes(e.id)) out.add(src); continue; }
      const unit = src.startsWith('house.') ? houseOf(yes, src) : src.includes(':') || src.startsWith('room.') ? unitOf(all, yes, src) : '';
      if (unit) { out.add(unit); continue; }
      for (const k of by.get(src) ?? []) if (!seen.has(k)) { seen.add(k); go(held.get(k)!); }
    }
  };
  go(lacks);
  return [...out].sort();
}

/** What is missing, as somebody would say it. */
function wordsOf(all: Drafts, fact: string): string {
  const { full } = whole(all), [kind, id] = [fact.slice(0, fact.indexOf(' ')), fact.slice(fact.indexOf(' ') + 1)];
  const def = DEF_LISTS.flatMap((k) => full.defs[k] as { id: string; name?: string; title?: string }[]).find((d) => d.id === id);
  if (kind === 'topic') return `the topic “${def?.name ?? id}” (${id})`;
  if (kind === 'item') return `goods: ${ITEMS[id]?.name ?? id}`;
  if (kind === 'did') return `the deed ${id}`;
  if (kind === 'used') return `the keepsake of ${id}`;
  if (kind === 'offer') return 'whoever offers it';
  if (kind === 'book' || kind === 'studied') return `the book “${def?.title ?? id}” (${id})`;
  if (kind === 'made' || kind === 'recipe') return `the ${kind === 'made' ? 'piece' : 'recipe'} ${PIECE_BY_ID[id]?.name ?? id}`;
  if (kind === 'craft') return `more of ${CRAFTS[id as keyof typeof CRAFTS]?.name ?? id}`;
  if (kind === 'person' || kind === 'thing' || kind === 'place') return `the ${kind} ${id}`;
  if (kind === 'bond') return `more to do for ${id}`;
  if (kind === 'set') return `the others of the set ${id}`;
  if (kind === 'event') return `the day ${id}`;
  if (kind === 'use') return `whoever or whatever has ${id}`;
  return fact === 'together' ? 'a day and an hour that never come together' : `${kind} ${id}`;
}

/** Everything that is held back or waits in sight, in sentences. */
export function waitsFor(all: Drafts, yes: Yes = YES, asRead: string[] = AS_READ): string[] {
  const { held, open } = settle(all, yes, asRead), end = (h: Held): string => `${h.wants.join(', ')}${h.from.length ? `, which would come with a yes to ${h.from.slice(0, 4).join(' or ')}${h.from.length > 4 ? ` or ${h.from.length - 4} more` : ''}` : ', and nothing in the drafts brings that: it is a fault'}`;
  return [...held.map((h) => `${h.id} is held back. It waits for ${end(h)}`), ...open.map((h) => `${h.id} is in the game and cannot be done yet. It waits for ${end(h)}`)];
}
/** Which single yes would let most of it through: how many pieces that are held back now would not be, for each. A whole land counts as one. */
export function freesMost(all: Drafts, yes: Yes = YES, most = 8): { yes: string; frees: number }[] {
  // What waits in sight waits all the same.
  const waiting = (y: Yes): Held[] => { const { held, open } = settle(all, y); return [...held, ...open]; };
  const held = waiting(yes), now = new Set(held.map((h) => h.id)), count = new Map<string, number>();
  for (const h of held) for (const u of h.from) count.set(u, (count.get(u) ?? 0) + 1);
  const land = (u: string): string => (u.includes(':') && !u.startsWith('houses: ') && !u.startsWith('day ') ? u.slice(0, u.indexOf(':')) : '');
  const lands = [...new Set([...count.keys()].map(land).filter(Boolean))];
  const often = [...count].sort((a, b) => b[1] - a[1]).slice(0, most).map(([u]) => u);
  const frees = (more: Partial<Yes>): number => { const then = new Set(waiting(join(yes, more)).map((h) => h.id)); return [...now].filter((id) => !then.has(id)).length; };
  const one = (u: string): Partial<Yes> => { const place = u.replace(/ \(second layer\)$/, ''); return u.startsWith('houses: ') ? { rooms: [u.slice(8)] } : u.startsWith('day ') ? { events: [u.slice(4)] } : { places: [place], second: [place] }; };
  return [...often.map((u) => ({ yes: u, frees: frees(one(u)) })), ...lands.map((l) => ({ yes: `the whole of ${l}`, frees: frees(landYes(all, [l])) }))].filter((v) => v.frees > 0).sort((a, b) => b.frees - a.frees).slice(0, most);
}
export const join = (a: Yes, b: Partial<Yes>): Yes => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, [...new Set([...v, ...(b[k as keyof Yes] ?? [])])]])) as unknown as Yes;
/** A yes to everything of these lands: both layers, their days and their hearsay. */
export function landYes(all: Drafts, lands: string[]): Yes {
  const of = (id: string): boolean => lands.includes(id.slice(0, id.indexOf(':'))), ids = all.spots.map((s) => s.id).filter(of);
  return { places: ids, second: ids, rooms: [], events: LIVING.events.filter((e) => of(e.place)).map((e) => e.id), hearsay: lands };
}

// ---- What code cannot hold back: words

export interface Mention { at: string; says: string; names: string; from: string }
/** Every sentence that ships, with where it stands. */
function said(x: Ship): [at: string, says: string][] {
  const out: [string, string][] = [];
  const walk = (at: string, v: unknown): void => {
    if (typeof v === 'string') { if (/[a-z] [a-z]/i.test(v)) out.push([at, v]); }
    else if (Array.isArray(v)) v.forEach((y) => walk(at, y));
    else if (v && typeof v === 'object') { const id = (v as { id?: unknown }).id, to = typeof id === 'string' ? (id.includes(':') || !at || at === 'house' ? id : `${at}.${id}`) : at; for (const [k, y] of Object.entries(v)) if (k !== 'id') walk(to, y); }
  };
  walk('', x.spots); walk('', x.tasks); walk('house', DEF_LISTS.map((k) => x.defs[k])); walk('house', x.rooms);
  for (const e of x.living.events) walk(`day.${e.id}`, { ...e, id: undefined });
  for (const r of x.living.rumours) walk(saidId(r), { says: r.says, opens: r.opens });
  return out;
}
/**
 * The sentences that ship and name a place, a person or a book that does not. No code can tell whether that is a promise ("go and see
 * her") or only talk of the wide world, so whoever gives the yes reads them. What can be pressed never is among them: that is held back.
 */
export function promises(all: Drafts, x: Ship): Mention[] {
  const { full } = whole(all), places = new Set(x.spots.map((s) => s.id)), books = new Set(x.defs.writings.map((d) => d.id));
  const who = new Set([...x.spots.flatMap((s) => s.people.map((p) => p.name)), ...x.living.events.flatMap((e) => (e.people ?? []).map((p) => p.name))]);
  const names: [name: string, from: string][] = [
    ...LIVING.rumours.filter((r) => !r.id && !r.as && !places.has(r.of)).map((r): [string, string] => [r.name.replace(/^the /i, ''), r.of]),
    ...full.spots.flatMap((s) => s.people.filter((p) => !who.has(p.name)).map((p): [string, string] => [p.name.replace(/^the /i, ''), `${s.id}.${p.id}`])),
    ...full.defs.writings.filter((d) => !books.has(d.id)).map((d): [string, string] => [d.title, d.id]),
  ].filter(([n]) => /^[A-Z]/.test(n) && n.includes(' '));
  const by = new Map(names), any = new RegExp(`(?<![A-Za-z])(${[...by.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![A-Za-z])`, 'g');
  return !by.size ? [] : said(x).flatMap(([at, says]) => [...new Set([...says.matchAll(any)].map((m) => m[1]))].map((n) => ({ at, says, names: n, from: by.get(n)! })));
}
