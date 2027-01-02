// Who can ever do what: the world played as a graph, from a new cultivator on. Realm, sect, season and the game's own items are given
// to them as time goes by. Everything else has to be reached by something that can be reached: a task by whoever offers it, a topic by
// what teaches it, a craft by its teacher, a door by what opens it. What never comes true is a fault of whoever wrote it.
//
// An answer is given once in all their lives (known.ts, noteChoice). So each thing that can be reached knows the answers it takes, and
// two that take different answers to one question are never had together.
import { ITEMS } from '../../data/items';
import { HIVE_WAX, HONEYS, isDeed, JAR_USES, PIECE_BY_ID, PIECES, PIECES_A_RANK, POT_GIVES } from '../../data/steamCrafts';
import { CUP, RAWS, WINE_AGES, wineItem, type WineId } from '../../data/steamGoods';
import { BOND_AT, type RoamDef } from '../../data/steamWorks';
import { WALK_DAY_SEC } from '../../data/time';
import { itemSources } from '../../engine/systems/codex';
import type { Gain } from '../../engine/systems/knownGain';
import { calendarAt } from '../../engine/systems/time';
import { LAND } from '../../world3d/regions';
import { weatherAt } from '../../world3d/sky';
import type { LivingEvent } from '../living/types';
import { stopOn } from '../living/roam';
import type { RoomKind } from '../rooms/types';
import { comesOn, landOf } from '../spots/run';
import type { Ask, Spot, SpotPerson, Work } from '../spots/types';
import { usesOf } from '../tasks/keeps';
import { inHours } from '../tasks/run';
import type { Hours, Task } from '../tasks/types';
import { FOR_SHOWN, FOR_TASK, TALK_MOST } from '../works/bonds';
import { isMore } from '../works/registry';
import type { Defs } from '../works/types';

export interface Giver { spot: Spot; who?: SpotPerson; ways: Way[] }
export interface Graph { spots: Spot[]; tasks: Map<string, Task>; /** In the game whatever the places offer. */ given: Set<string>; defs: Defs; rooms: RoomKind[]; events: LivingEvent[]; hearsay: Set<string> }

/** The answers something takes, by the task. */
export type Way = ReadonlyMap<string, string>;
const FREE: Way[] = [new Map()];
const WAYS_MOST = 12, DAYS = 6000;

function both(a: Way, b: Way): Way | null {
  if (!b.size) return a;
  const out = new Map(a);
  for (const [k, v] of b) { if ((out.get(k) ?? v) !== v) return null; out.set(k, v); }
  return out;
}
const within = (a: Way, b: Way): boolean => [...a].every(([k, v]) => b.get(k) === v);
/** Only those that take no more than another does. */
function least(all: Way[]): Way[] {
  const out: Way[] = [];
  for (const w of [...all].sort((a, b) => a.size - b.size)) if (!out.some((o) => within(o, w))) out.push(w);
  return out.slice(0, WAYS_MOST);
}
const join = (all: (Way[] | undefined)[]): Way[] => all.reduce<Way[]>((sum, x) => least(sum.flatMap((a) => (x ?? []).map((b) => both(a, b)).filter((w): w is Way => !!w))), FREE);

/** Something with a condition, and where it stands. */
export interface Entry { at: string; when: Ask[]; spot: Spot; who?: SpotPerson; hours?: Hours[]; sky?: string[]; every?: { days: number; on: number } }
const NOWHERE: Spot = { id: '', people: [], things: [] };

export class Reach {
  readonly facts = new Map<string, Way[]>();
  /** Who or what brings each of them, by its whole id; what stands in a house as "room.<kind>.<thing>". */
  readonly from = new Map<string, Set<string>>();
  /** Who offers each task, of those who can be met. */
  givers = new Map<string, Giver[]>();
  private src = '';
  /** The definition through which it comes, when there is one. */
  private def = '';
  private readonly events: Map<string, LivingEvent>;
  private readonly roams: Map<string, RoamDef>;
  private readonly days = new Map<string, boolean>();
  private grew = false;
  readonly g: Graph;
  /** `had`: what can be had and done already, from elsewhere. */
  constructor(g: Graph, had: ReadonlyMap<string, Way[]> = new Map()) {
    this.g = g;
    for (const [fact, ways] of had) this.facts.set(fact, ways);
    this.events = new Map(g.events.map((e) => [e.id, e]));
    this.roams = new Map(g.defs.roams.map((r) => [r.id, r]));
    for (const id of g.given) this.add(`did ${id}`, FREE);
    do { this.grew = false; this.round(); } while (this.grew);
  }

  private add(fact: string, ways: Way[]): void {
    if (!ways.length) return;
    for (const src of [this.src, this.def]) if (src) { const by = this.from.get(fact); if (by) by.add(src); else this.from.set(fact, new Set([src])); }
    const had = this.facts.get(fact) ?? [], now = least([...had, ...ways]);
    if (now.length === had.length && now.every((w) => had.some((o) => within(o, w) && within(w, o)))) return;
    this.facts.set(fact, now);
    this.grew = true;
  }
  readonly ways = (fact: string): Way[] => this.facts.get(fact) ?? [];

  /** An item: what the game gives anybody, or what something of this world does. */
  item(id: string): Way[] {
    const it = Object.hasOwn(ITEMS, id) ? ITEMS[id] : undefined;
    return !it ? [] : !it.steam && itemSources(it.baseId ?? id).length ? FREE : this.ways(`item ${id}`);
  }
  goods(all: { itemId: string }[]): Way[] { return join(all.map((x) => this.item(x.itemId))); }
  pairs(all: [string, number][]): Way[] { return join(all.map(([id]) => this.item(id))); }

  /** The rank in a craft that can ever be reached: three different pieces each. */
  rank(craft: string, rank: number): Way[] {
    if (rank <= 0) return FREE;
    const begun = this.ways(`craft ${craft}`), made = PIECES.filter((p) => p.craft === craft && this.facts.has(`made ${p.id}`)).length;
    return 1 + Math.floor(made / PIECES_A_RANK) >= rank ? begun : [];
  }
  /** How close somebody of the place can come. As works/bonds.ts counts it. */
  bond(spot: Spot, who: string, of: number): Way[] {
    const p = spot.people.find((x) => x.id === who);
    if (!p) return this.ways(`care ${who}`);
    let n = TALK_MOST, way = this.ways(`person ${spot.id}.${who}`)[0];
    if (!way) return [];
    const more = (ways: Way[], by: number) => { for (const w of ways) { const b = both(way, w); if (b) { way = b; n += by; return; } } };
    if ((p.works ?? []).some((w, i) => w.is === 'gift' && w.likes.some((x) => this.item(x).length) && this.facts.has(`work ${spot.id}.${who} works[${i}]`))) n += 12;
    for (const t of p.offers ?? []) if (n < BOND_AT[of - 1]) more(this.ways(`did ${t}`), FOR_TASK);
    for (const t of this.g.tasks.values()) if (n < BOND_AT[of - 1] && usesOf(t).some(([, u]) => u.is === 'show' && u.to === `${spot.id}.${who}`)) more(this.ways(`used ${t.id}`), FOR_SHOWN);
    return n >= BOND_AT[of - 1] ? [way] : [];
  }

  ask(spot: Spot, a: Ask): Way[] {
    if ('met' in a) return this.ways(`person ${spot.id}.${a.met}`);
    if ('did' in a) return this.ways(`did ${a.did}`);
    if ('chose' in a) return this.ways(`did ${a.chose}`).map((w) => both(w, new Map([[a.chose, a.as]]))).filter((w): w is Way => !!w);
    if ('read' in a) return this.ways(`thing ${spot.id}.${a.read}`);
    if ('has' in a) return this.item(a.has);
    if ('standing' in a) return this.ways(`standing ${spot.id} ${a.standing}`);
    if ('craft' in a) return this.rank(a.craft, a.rank);
    if ('made' in a) return this.ways(`made ${a.made}`);
    if ('owns' in a) return this.ways(`owns ${a.owns}`);
    if ('used' in a) return this.ways(`used ${a.used}`);
    if ('set' in a) return this.set(a.set, a.of);
    if ('bond' in a) return this.bond(spot, a.bond, a.of);
    if ('knows' in a) return this.ways(`topic ${a.knows}`);
    if ('course' in a) return this.ways(`did ${a.course}`);
    if ('rung' in a) return this.ways(`ladder ${a.rung}`);
    if ('depth' in a) return this.ways(`depth ${a.depth} ${a.of}`);
    if ('eye' in a) return this.ways(`eye ${a.eye}`);
    if ('lent' in a) return this.ways(`lent ${a.lent}`);
    if ('studied' in a) return this.ways(`studied ${a.studied}`);
    if ('won' in a) return this.ways(`won ${a.won}`);
    if ('supplied' in a) return this.ways(`supplied ${a.supplied}`);
    if ('board' in a) return a.who ? this.ways(`board ${a.board} ${a.who}`) : (this.g.defs.boards.find((d) => d.id === a.board)?.players ?? []).filter((p) => this.facts.has(`board ${a.board} ${p.id}`)).length >= a.of ? this.ways(`use ${a.board}`) : [];
    if ('event' in a) return this.events.has(a.event) || this.g.hearsay.has(a.event) ? FREE : [];
    if ('stop' in a) return this.roams.get(a.stop)?.stops.some((x) => x.id === a.at) ? FREE : [];
    return FREE; // a realm, a sense, a sect, a season: these come to whoever goes on
  }
  private set(name: string, of: number): Way[] {
    let n = 0, way: Way = new Map();
    for (const t of this.g.tasks.values()) for (const [as, u] of usesOf(t)) {
      if (u.is !== 'set' || u.set !== name) continue;
      const w = this.ways(`did ${t.id}`).map((x) => (as ? both(x, new Map([[t.id, as]])) : x)).map((x) => x && both(way, x)).find((x) => !!x);
      if (w) { way = w; n++; break; }
    }
    return n >= of ? [way] : [];
  }

  /** Whether all of it can hold on one day and at one hour: a season, a day of the place, a stop, somebody who comes now and then. */
  together(e: Entry, asks: Ask[]): boolean {
    const get = <K extends string>(k: K) => asks.filter((a): a is Extract<Ask, Record<K, unknown>> => k in a);
    const seasons = get('season').map((a) => a.season), stops = get('stop'), events = get('event').flatMap((a) => this.events.get(a.event)?.on ?? []);
    if (new Set(get('sect').map((a) => a.sect)).size > 1) return false;
    if (new Set(events.flatMap((o) => ('festival' in o ? [o.festival] : []))).size > 1) return false;
    const walk = events.flatMap((o) => ('every' in o ? [o] : [])), hours = [...(e.hours ?? []), ...(e.who?.hours ? [e.who.hours] : [])];
    const comes = e.who?.comes ? e.who : undefined, land = landOf(e.spot);
    if (!seasons.length && !stops.length && !walk.length && !comes && !hours.length && !e.sky && !e.every) return true;
    const key = JSON.stringify([seasons, stops, walk, hours, comes && `${e.spot.id}.${comes.id}`, e.sky && [land, e.sky], e.every]);
    const had = this.days.get(key);
    if (had !== undefined) return had;
    let ok = false;
    for (let d = 0; d < DAYS && !ok; d++) {
      if (e.every && d % e.every.days !== e.every.on) continue;
      const season = calendarAt(d * WALK_DAY_SEC).season;
      if (seasons.some((x) => x !== season) || walk.some((o) => d % o.every !== o.day || (o.season && o.season !== season))) continue;
      if (stops.some((x) => stopOn(this.roams.get(x.stop)!, d).id !== x.at) || (comes && !comesOn(e.spot, comes, d))) continue;
      for (let h = 0; h < 24 && !ok; h += 0.5) ok = hours.every((x) => inHours(h, x)) && (!e.sky || e.sky.includes(weatherAt(land, d, h, season, LAND[land]?.seed ?? 1).kind));
    }
    this.days.set(key, ok);
    return ok;
  }
  /** What of an entry's own conditions, and of whoever it belongs to, can never be had. Empty when it can come true. */
  why(e: Entry): string {
    const asks = [...e.when, ...(e.who?.seen ?? [])], shut = asks.filter((a) => !this.ask(e.spot, a).length);
    if (shut.length) return `waits for what never comes: ${shut.map((a) => JSON.stringify(a)).join(' and ')}`;
    if (!join(asks.map((a) => this.ask(e.spot, a))).length) return `waits for two answers to one question: ${asks.map((a) => JSON.stringify(a)).join(' and ')}`;
    return this.together(e, asks) ? '' : `waits for what never comes on one day and at one hour: ${JSON.stringify([...asks, ...(e.hours ?? []), ...(e.who?.hours ? [{ here: e.who.hours }] : []), ...(e.who?.comes ? [{ comes: e.who.comes }] : []), ...(e.sky ? [{ sky: e.sky }] : []), ...(e.every ? [{ every: e.every }] : [])])}`;
  }
  can(e: Entry): Way[] { return this.why(e) ? [] : join([...e.when, ...(e.who?.seen ?? [])].map((a) => this.ask(e.spot, a))); }

  private gain(g: Gain | undefined, ways: Way[]): void {
    if (!g || !ways.length) return;
    if (g.topic) this.add(`topic ${g.topic}`, ways);
    if (g.item) this.add(`item ${g.item}`, ways);
    if (g.craft) this.add(`craft ${g.craft}`, ways);
    if (g.recipe) this.add(`recipe ${g.recipe}`, ways);
    const craft = g.piece ? PIECE_BY_ID[g.piece]?.craft : undefined;
    if (g.piece && craft) this.add(`made ${g.piece}`, join([ways, this.ways(`craft ${craft}`)]));
  }

  /** What a task waits for besides whoever offers it. */
  taskWhy(t: Task, givers: Giver[]): { why: string; ways: Way[] } {
    const w = t.when ?? {}, need: Way[][] = [];
    for (const id of w.done ?? []) { const x = this.ways(`did ${id}`); if (!x.length) return { why: `waits for "${id}", which can never be done`, ways: [] }; need.push(x); }
    if (w.craft) { const x = this.rank(w.craft.is, w.craft.rank); if (!x.length) return { why: `waits for rank ${w.craft.rank} in ${w.craft.is}, which nobody can reach`, ways: [] }; need.push(x); }
    for (const p of t.parts) if (p.is === 'give') {
      const x = least(p.gives.flatMap((gift) => this.goods(gift)));
      if (!x.length) return { why: `wants what nothing gives: ${JSON.stringify(p.gives)}`, ways: [] };
      need.push(x);
    }
    if (t.order?.wants) { const x = this.goods(t.order.wants); if (!x.length) return { why: `wants what nothing gives: ${JSON.stringify(t.order.wants)}`, ways: [] }; need.push(x); }
    if (!givers.length) return { why: 'nobody who can be met offers it', ways: [] };
    const own = join(need).filter((x) => !w.unless || x.get(w.unless.chose) !== w.unless.as);
    if (!own.length) return { why: 'wants two answers to one question', ways: [] };
    const met = givers.filter((v) => this.together({ at: t.id, when: [], spot: v.spot, who: v.who, hours: w.hours ? [w.hours] : [], sky: w.sky, every: w.every }, v.who?.seen ?? []));
    if (!met.length) return { why: `is wanted when nobody who offers it is there: ${JSON.stringify(w)}`, ways: [] };
    const ways = least(met.flatMap((v) => join([v.ways, own])));
    return { why: ways.length ? '' : 'is offered only to whoever gave another answer than it wants', ways };
  }

  private round(): void {
    const { spots, tasks, rooms } = this.g;
    const givers = new Map<string, Giver[]>();
    this.givers = givers;
    const offer = (ids: string[] | undefined, x: Giver) => { for (const id of ids ?? []) givers.set(id, [...(givers.get(id) ?? []), x]); };
    for (const spot of spots) {
      this.src = spot.id;
      (spot.standing ?? []).reduce<Way[]>((had, asks, i) => { const now = join([had, this.can({ at: '', when: asks, spot })]); this.add(`standing ${spot.id} ${i + 1}`, now); return now; }, FREE);
      for (const who of spot.people) {
        this.src = `${spot.id}.${who.id}`;
        const here = this.can({ at: '', when: [], spot, who });
        this.add(`person ${spot.id}.${who.id}`, here);
        if (here.length) offer(who.offers, { spot, who, ways: here });
        (who.works ?? []).forEach((w, i) => { const x = this.can({ at: '', when: w.when ?? [], spot, who }); if (x.length) { this.add(`work ${spot.id}.${who.id} works[${i}]`, x); this.work(w, x, spot); } });
      }
      for (const x of spot.things) {
        this.src = `${spot.id}.${x.id}`;
        const here = this.can({ at: '', when: x.hidden?.until ?? [], spot });
        this.add(`thing ${spot.id}.${x.id}`, here);
        if (here.length) offer(x.offers, { spot, ways: here });
        (x.works ?? []).forEach((w) => { const y = join([here, this.can({ at: '', when: [...(x.hidden?.until ?? []), ...(w.when ?? [])], spot })]); if (y.length) this.work(w, y, spot); });
      }
    }
    for (const k of rooms) for (const x of k.things) for (const a of x.does ?? []) {
      this.src = `room.${k.id}.${x.id}`;
      if (a.is === 'use') this.work(a.work, FREE, NOWHERE);
      if (a.is === 'water') this.add(`item ${CUP.full}`, this.item(CUP.empty));
      if (a.is === 'offer') this.gain(a.gives, this.pairs(a.goods));
    }
    for (const t of tasks.values()) {
      this.src = t.id;
      if (!this.g.given.has(t.id)) this.add(`did ${t.id}`, this.taskWhy(t, givers.get(t.id) ?? []).ways);
      const done = this.ways(`did ${t.id}`);
      if (!done.length) continue;
      this.gain(t.gives, done);
      for (const [as, g] of Object.entries(t.givesBy ?? {})) this.gain(g, join([done, [new Map([[t.id, as]])]]));
      for (const x of t.course?.tiers ?? []) this.gain(x.gives, done);
      if (t.pay && 'itemId' in t.pay) this.add(`item ${t.pay.itemId}`, done);
      if (t.owns) this.add(`owns ${t.owns}`, done);
      for (const [as, u] of usesOf(t)) {
        const kept = as ? join([done, [new Map([[t.id, as]])]]) : done;
        this.add(`used ${t.id}`, u.is === 'show' ? join([kept, this.ways(`person ${u.to}`)]) : u.is === 'opens' ? join([kept, this.ways(`thing ${u.at}`)]) : u.is === 'shelf' || u.is === 'map' ? kept : []);
      }
    }
    // A bench makes what its craft and its goods allow. Whose bench it was is written down with the piece.
    this.src = '';
    for (const p of PIECES) {
      const made = this.ways(`made ${p.id}`);
      if (p.makes && made.length) for (const by of this.from.get(`made ${p.id}`) ?? ['']) { this.src = by; this.add(`item ${p.makes[0]}`, made); }
    }
    this.src = '';
  }

  /** What a piece takes: its craft, its rank, a teacher where it wants one, and its goods. */
  private piece(id: string): Way[] {
    const p = PIECE_BY_ID[id];
    return join([p.craft ? this.rank(p.craft, p.rank) : FREE, p.taught ? this.ways(`recipe ${id}`) : FREE, this.pairs(p.uses ?? [])]);
  }
  private work(w: Work, x: Way[], spot: Spot): void { this.through(w, x, spot); this.def = ''; }
  private through(w: Work, x: Way[], spot: Spot): void {
    const { defs } = this.g, find = <T extends { id: string }>(all: T[], id: string) => all.find((d) => d.id === id);
    const mk = (fact: string, ...need: Way[][]) => { this.add(fact, join([x, ...need])); return this.ways(fact); };
    if (!isMore(w)) {
      if (w.is === 'craft') {
        if (w.teaches) mk(`craft ${w.craft}`);
        for (const p of PIECES) if (!p.from && !isDeed(p) && (p.craft === w.craft || p.craft === null) && (!w.pieces || w.pieces.includes(p.id))) mk(`made ${p.id}`, this.piece(p.id));
      } else if (w.is === 'raw') mk(`item ${RAWS[w.raw]?.itemId}`);
      else if (w.is === 'water') mk(`item ${CUP.full}`, this.item(CUP.empty));
      else if (w.is === 'leave' && w.kind === 'pot') mk(`item ${POT_GIVES[0]}`, this.item('crab_pot'));
      else if (w.is === 'leave' && w.kind === 'hive') for (const h of Object.keys(HONEYS) as (keyof typeof HONEYS)[]) { if (w.what && !w.what.includes(h)) continue; const got = mk(`made bees.${h}`, this.piece(`bees.${h}`)); if (got.length) { mk(`item ${HONEYS[h].itemId}`, got); if (HIVE_WAX) mk('item beeswax', got); } }
      else if (w.is === 'leave' && w.kind === 'jar') for (const v of ['plum', 'honey', 'lotus', 'pine'] as WineId[]) { if (w.what && !w.what.includes(v)) continue; const got = mk(`made brewing.${v}`, this.piece(`brewing.${v}`), this.pairs(JAR_USES), this.item('wine_jar')); if (got.length) { mk('made brewing.old', got); for (const age of WINE_AGES) mk(`item ${wineItem(v, age.id)}`, got); } }
      else if (w.is === 'leave' && w.kind === 'kiln') for (const p of PIECES) if (p.from === 'kiln' && (!w.what || w.what.includes(p.id))) mk(`made ${p.id}`, this.piece(p.id));
      return;
    }
    const used = 'ladder' in w ? w.ladder : 'eye' in w ? w.eye : 'beast' in w ? w.beast : 'lender' in w ? w.lender : 'house' in w ? w.house : 'maker' in w ? w.maker : 'ground' in w ? w.ground : 'contest' in w ? w.contest : 'library' in w ? w.library : 'line' in w ? w.line : 'inn' in w ? w.inn : 'pool' in w ? w.pool : 'board' in w ? w.board : '';
    this.def = used;
    if (used) mk(`use ${used}`);
    if (w.is === 'spar') { const d = find(defs.ladders, w.ladder); if (d) { const got = mk(`ladder ${d.id}`); for (const r of d.rungs) this.gain(r.gives, got); } }
    if (w.is === 'board') { const d = find(defs.boards, w.board); for (const p of d?.players ?? []) this.gain(p.first, mk(`board ${d!.id} ${p.id}`, this.can({ at: '', when: p.when ?? [], spot }), p.person ? this.ways(`person ${spot.id}.${p.person}`) : FREE)); if (d?.day && this.events.has(d.day.event)) this.gain(d.day.first, x); }
    if (w.is === 'judge') { const d = find(defs.eyes, w.eye); if (d) { const got = mk(`eye ${d.id}`); for (const g of d.gives ?? []) this.gain(g, got); } }
    if (w.is === 'care') { const d = find(defs.beasts, w.beast); if (d) { const got = mk(`care ${d.id}`, least(d.eats.flatMap((i) => this.item(i)))); for (const y of d.gives ?? []) this.gain(y.gain, got); } }
    if (w.is === 'borrow') for (const t of find(defs.lenders, w.lender)?.things ?? []) mk(`lent ${t.id}`);
    if (w.is === 'supply') { const d = find(defs.supplies, w.house); if (d) mk(`supplied ${d.id}`, join(d.wants.map((y) => this.pairs(y.goods)))); }
    if (w.is === 'order') { const d = find(defs.makers, w.maker); for (const m of d?.makes ?? []) mk(`item ${m.what}`, this.pairs(m.uses), m.bond && d!.who ? this.bond(spot, d!.who, m.bond) : FREE); }
    if (w.is === 'dwell') { const d = find(defs.grounds, w.ground); let had = x; d?.depths.forEach((p, i) => { had = join([had, this.can({ at: '', when: p.when ?? [], spot })]); this.add(`depth ${d.id} ${i + 1}`, had); if (p.topic) this.add(`topic ${p.topic}`, had); }); }
    if (w.is === 'contest') { const d = find(defs.contests, w.contest); if (d && this.contestWhy(d) === '') this.gain(d.gives, mk(`won ${d.id}`)); }
    if (w.is === 'library') for (const f of find(defs.libraries, w.library)?.floors ?? []) {
      const up = join([x, this.can({ at: '', when: f.when ?? [], spot })]);
      for (const id of f.books) {
        const b = find(defs.writings, id);
        if (!b) continue;
        this.add(`book ${id}`, up);
        if (b.study) { const got = join([up, b.damaged ? this.pairs(b.damaged.mend) : FREE]); this.add(`studied ${id}`, got); if (b.study.topic && got.length) this.add(`topic ${b.study.topic}`, got); this.gain(b.study.gives, got); }
      }
    }
  }
  /** Whether what a contest is measured by can be had at all, and its day comes. */
  contestWhy(d: Defs['contests'][number]): string {
    const { by, on } = d;
    if ('event' in on && !this.events.has(on.event)) return `there is no day "${on.event}"`;
    const fact = 'course' in by ? `did ${by.course}` : 'ladder' in by ? `ladder ${by.ladder}` : 'eye' in by ? `eye ${by.eye}` : 'craft' in by ? `craft ${by.craft}` : '';
    return fact && !this.facts.has(fact) ? `is measured by what nobody can have: ${fact}` : '';
  }

  // ---- What never comes true

  /** Everything of the places that waits for something, with its name. */
  entries(): Entry[] {
    const out: Entry[] = [];
    const works = (at: string, spot: Spot, all: Work[] | undefined, more: Partial<Entry>, before: Ask[] = []) => (all ?? []).forEach((w, i) => { if (w.when) out.push({ at: `${at} works[${i}] ${w.is}`, when: [...before, ...w.when], spot, ...more }); });
    for (const spot of this.g.spots) {
      (spot.standing ?? []).forEach((when, i) => out.push({ at: `${spot.id} standing[${i}]`, when, spot }));
      for (const who of spot.people) {
        const at = `${spot.id}.${who.id}`;
        if (who.seen || who.comes || who.hours) out.push({ at, when: [], spot, who });
        who.lines.forEach((l, i) => { if (l.when || l.hours || l.sky) out.push({ at: `${at} lines[${i}]`, when: l.when ?? [], spot, who, ...(l.hours && { hours: [l.hours] }), sky: l.sky }); });
        for (const q of who.asks ?? []) { if (q.when) out.push({ at: `${at} asks.${q.id}`, when: q.when, spot, who }); (q.by ?? []).forEach((b, i) => out.push({ at: `${at} asks.${q.id} by[${i}]`, when: [...(q.when ?? []), ...b.when], spot, who })); }
        works(at, spot, who.works, { who });
      }
      for (const x of spot.things) {
        const at = `${spot.id}.${x.id}`, before = x.hidden?.until ?? [];
        if (before.length) out.push({ at, when: before, spot });
        x.text.forEach((t, i) => { if (t.when) out.push({ at: `${at} text[${i}]`, when: [...before, ...t.when], spot }); });
        for (const q of x.asks ?? []) if (q.when) out.push({ at: `${at} asks.${q.id}`, when: [...before, ...q.when], spot });
        works(at, spot, x.works, {}, before);
      }
      for (const c of spot.changed ?? []) out.push({ at: `${spot.id} changed.${c.id}`, when: c.when, spot });
      for (const c of spot.doors ?? []) out.push({ at: `${spot.id} doors.${c.id}`, when: c.when, spot });
    }
    const of = new Map(this.g.spots.map((x) => [x.id, x])), { defs } = this.g;
    const def = (d: { id: string; place: string }, what: string, when: Ask[] | undefined) => { if (when) out.push({ at: `${d.id} ${what}`, when, spot: of.get(d.place) ?? NOWHERE }); };
    for (const d of defs.libraries) d.floors.forEach((f, i) => def(d, `floors[${i}]`, f.when));
    for (const d of defs.grounds) d.depths.forEach((f, i) => def(d, `depths[${i}]`, f.when));
    for (const d of defs.rides) d.stops.forEach((f, i) => def(d, `stops[${i}]`, f.when));
    for (const d of defs.inns) d.rooms.forEach((f) => def(d, `rooms.${f.id}`, f.when));
    for (const d of defs.pools) d.pools.forEach((f) => def(d, `pools.${f.id}`, f.when));
    for (const d of defs.boards) d.players.forEach((p) => def(d, `players.${p.id}`, p.when));
    return out;
  }
  /** Everything that can never be, with why. */
  never(): string[] {
    const { defs, tasks, spots } = this.g, out = this.entries().map((e) => [e.at, this.why(e)]).filter(([, why]) => why).map(([at, why]) => `${at}: ${why}`);
    const say = (id: string, why: string) => { if (why) out.push(`${id}: ${why}`); }, had = (fact: string) => this.facts.has(fact);
    const givers = new Map<string, { spot: Spot; who?: SpotPerson; ways: Way[] }[]>();
    for (const spot of spots) {
      for (const who of spot.people) { const ways = this.ways(`person ${spot.id}.${who.id}`); if (ways.length) for (const id of who.offers ?? []) givers.set(id, [...(givers.get(id) ?? []), { spot, who, ways }]); }
      for (const x of spot.things) { const ways = this.ways(`thing ${spot.id}.${x.id}`); if (ways.length) for (const id of x.offers ?? []) givers.set(id, [...(givers.get(id) ?? []), { spot, ways }]); }
    }
    for (const t of tasks.values()) if (!had(`did ${t.id}`)) say(t.id, this.taskWhy(t, givers.get(t.id) ?? []).why);
    for (const d of defs.topics) if (!had(`topic ${d.id}`)) say(d.id, 'is a topic that nobody can ever learn');
    for (const d of defs.ladders) if (!had(`ladder ${d.id}`)) say(d.id, 'is a ladder that nobody can stand on');
    for (const d of defs.eyes) if (!had(`eye ${d.id}`)) say(d.id, 'is an eye that nobody can train');
    for (const d of defs.boards) if (!had(`use ${d.id}`)) say(d.id, 'is a board that nobody can sit at');
    for (const d of defs.rides) if (!had(`use ${d.id}`)) say(d.id, 'is a ride that nobody can take');
    for (const d of defs.beasts) if (!had(`care ${d.id}`)) say(d.id, 'is an animal that nobody can look after');
    for (const d of defs.grounds) if (!had(`depth ${d.id} 1`)) say(d.id, 'is a ground that nobody can sit at');
    for (const d of defs.contests) if (!had(`won ${d.id}`)) say(d.id, this.contestWhy(d) || 'is a contest that nobody can enter');
    for (const d of defs.lenders) for (const t of d.things) if (!had(`lent ${t.id}`)) say(d.id, `lends "${t.id}" to nobody`);
    for (const d of defs.makers) for (const m of d.makes) if (!this.item(m.what).length || !this.pairs(m.uses).length) say(d.id, `makes ${m.what} of what nothing gives: ${m.uses.filter(([i]) => !this.item(i).length).map(([i]) => i).join(', ')}`);
    for (const d of defs.supplies) if (!had(`supplied ${d.id}`)) say(d.id, `wants what nothing gives: ${d.wants.flatMap((w) => w.goods.map(([i]) => i)).filter((i) => !this.item(i).length).join(', ') || 'or nobody can go there'}`);
    for (const d of defs.beasts) for (const i of d.eats) if (!this.item(i).length) say(d.id, `eats ${i}, which nothing gives`);
    for (const d of defs.writings) { if (!had(`book ${d.id}`)) say(d.id, 'is a book that nobody can take down'); else if (d.study && !had(`studied ${d.id}`)) say(d.id, `can never be mended: ${d.damaged?.mend.map(([i]) => i).join(', ')}`); }
    for (const d of defs.pools) for (const p of d.pools) for (const [i] of p.herbs ?? []) if (!this.item(i).length) say(d.id, `wants ${i} in the water, which nothing gives`);
    for (const spot of spots) for (const p of spot.people) for (const w of p.works ?? []) if (w.is === 'gift') for (const i of w.likes) if (!this.item(i).length) say(`${spot.id}.${p.id}`, `likes ${i}, which nothing gives`);
    return out;
  }
}
