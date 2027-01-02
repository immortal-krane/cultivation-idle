// What is wrong with a land's places as they are written: every id that leads nowhere, everything too long for a page, every
// promise that nobody could reach. For lands.test.ts and scripts/ship-spots.mjs only; no part of the game reads this file.
//
// A fault must be mended before the land can ship. A note is for the writer to look at, and may be right as it is.
import { ITEMS } from '../../data/items';
import { DUNGEON_BY_ID } from '../../data/dungeons';
import { HIDDEN_MASTERS } from '../../data/finds';
import { ELEMENT_INFO, ROOT_GRADES } from '../../data/roots';
import { SECT_BY_ID, SECT_RANKS } from '../../data/sects';
import { CRAFTS, HONEYS, isDeed, LEFT, PIECE_BY_ID, PIECES } from '../../data/steamCrafts';
import { WINES } from '../../data/steamGoods';
import { SECRET_REALM_BY_ID } from '../../data/secretRealms';
import { marketStock, SETTLEMENT_BY_REGION, SETTLEMENTS, type VenueKind } from '../../data/settlements';
import { VEIN_BY_ID } from '../../data/veins';
import { BOND_AT } from '../../data/steamWorks';
import type { SeasonId } from '../../data/types';
import { LAND } from '../../world3d/regions';
import { weatherAt } from '../../world3d/sky';
import { rawKnown } from '../doorCraft';
import { idle, usesOf } from '../tasks/keeps';
import { faults as taskFaults, inHours } from '../tasks/run';
import type { Hours, Task } from '../tasks/types';
import type { Tune } from '../tunes.types';
import { placeOf, type LandDraft } from './list';
import type { Ask, Line, Service, Spot, SpotPerson, SpotThing } from './types';
import { emptyDefs } from '../works/defs';
import { moreFaults, workFault, type With } from '../works/faults';
import { isMore } from '../works/registry';
import type { Defs, More } from '../works/types';

/** What only files outside src know: shared/world, and the figures the builder has (scripts/check-world.mjs, loadKnown). */
export interface World {
  /** `from`: the file beside places.json that names it (scripts/check-world.mjs, morePlaces). */
  places: { id: string; land: string; realm: number; do: { service: string; of?: string }[]; from?: string }[];
  words: Record<string, { name: string; people?: string }>;
  looks: Set<string>;
  /** Tasks and errands that ship already, by id: an errand has no parts here. */
  tasks: Map<string, Task>;
  errands: Set<string>;
  /** The days there are, by id (living/types.ts). */
  events?: Set<string>;
  /** The second layer: its definitions, and what each place has of it. */
  defs?: Defs;
  more?: Map<string, More>;
}
/** `idle`: keepsakes that do nothing yet but be looked at (tasks/types.ts, `use`). */
export interface Told { faults: string[]; notes: string[]; missing: string[]; idle: string[] }

/** Whoever has `a` has `b` too. */
function brings(a: Ask, b: Ask): boolean {
  if (JSON.stringify(a) === JSON.stringify(b)) return true;
  if ('met' in a && 'met' in b) return a.met === b.met && a.days >= b.days;
  if ('chose' in a && 'did' in b) return a.chose === b.did;
  if ('used' in a && 'did' in b) return a.used === b.did;
  if ('set' in a && 'set' in b) return a.set === b.set && a.of >= b.of;
  if ('craft' in a && 'craft' in b) return a.craft === b.craft && a.rank >= b.rank;
  for (const k of ['realm', 'sense', 'standing', 'sectRank'] as const) if (k in a && k in b) return (a as Record<string, number>)[k] >= (b as Record<string, number>)[k];
  return false;
}
/** `over` fits whenever `under` does. */
const covers = (over: Line, under: Line): boolean =>
  (over.when ?? []).every((b) => (under.when ?? []).some((a) => brings(a, b)))
  && (!over.hours || JSON.stringify(over.hours) === JSON.stringify(under.hours))
  && (!over.sky || (!!under.sky && under.sky.every((x) => over.sky!.includes(x))));

// Eight rows fit on a page; whoever has more has a second page and a third (doorSpot.ts, homePage).
const ROWS = 8, ROWS_IN_ALL = 21, PARAGRAPHS = 4, PAGE = 900, TASK_PAGE = 699, SAID = 420, TOAST = 329, LABEL = 42, NAME_MOST = 40;
const SERVICES: Record<Service, 'town' | 'opens' | 'plain'> = {
  market: 'town', restaurant: 'town', teahouse: 'town', board: 'town', doctor: 'plain', union: 'town', merchant: 'town', feast: 'town', auction: 'town',
  bed: 'plain', ferry: 'plain', trade: 'plain', tribulation: 'plain', gu: 'plain', master: 'opens', realm: 'opens', dungeon: 'opens', vein: 'opens',
};
const VENUES: string[] = ['market', 'restaurant', 'teahouse', 'auction'];
const SKIES = ['clear', 'mist', 'rain', 'storm', 'snow', 'ash', 'dust', 'motes'];
const SEASONS: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
/** An id by itself: one short word, for ever. */
const WORD = /^[a-z][A-Za-z0-9]{0,23}$/;
/** What the save takes for a name (engine/systems/known.ts). */
const KEPT = /^[A-Za-z][\w:.-]{0,59}$/;
const PICTURES = /\p{Extended_Pictographic}|\u{FE0F}/u;

const memo = new Map<string, Set<string>>();
/** "<hour>" for every hour of a year on which a land has this weather. */
function hoursOf(land: string, sky: string[]): Set<string> {
  const key = `${land}:${sky.join()}`;
  let out = memo.get(key);
  if (!out) {
    out = new Set();
    for (const season of SEASONS) for (let day = 0; day < 60; day++) for (let h = 0; h < 24; h++) if (sky.includes(weatherAt(land, day, h, season, LAND[land]?.seed ?? 1).kind)) out.add(String(h));
    memo.set(key, out);
  }
  return out;
}
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const badHours = (h: Hours | undefined): boolean => !!h && (h.length !== 2 || h.some((x) => !Number.isFinite(x) || x < 0 || x > 24) || h[0] === h[1]);

/** Every text in a thing written by hand, with the way to it, but for ids. */
function texts(x: unknown, path = ''): [string, string][] {
  if (typeof x === 'string') return [[path, x]];
  if (Array.isArray(x)) return x.flatMap((v, i) => texts(v, `${path}[${i}]`));
  if (x && typeof x === 'object') return Object.entries(x).filter(([k]) => !['id', 'look', 'offers', 'serves', 'goods', 'opens', 'land', 'right', 'is', 'to', 'at', 'place', 'set', 'kind', 'what', 'raw', 'pieces', 'craft', 'by', 'model', 'dao', 'skill', 'uses', 'eats', 'likes', 'mend', 'goods', 'floors.books', 'shelves', 'ladder', 'maker', 'library', 'beast', 'ground', 'eye', 'lender', 'contest', 'line', 'inn', 'pool', 'house', 'courses', 'when', 'on', 'topic', 'who', 'gives', 'herbs', 'crops'].includes(k)).flatMap(([k, v]) => texts(v, path ? `${path}.${k}` : k));
  return [];
}

/** The names of people that a place's words give: two capitals in a row or more ("Abbot Shi Wen"), but for places and lands. */
export function namesIn(text: string, others: Set<string>): string[] {
  const found = [...text.matchAll(/\b[A-Z][a-z’'-]+(?: [A-Z][a-z’'-]+)+/g)].map((m) => m[0].replace(/^(?:The|A|An|About|Two|Three|Four|Five|Six|One|And|But|Only|Her|His|Their|Old people) /, ''));
  return [...new Set(found)].filter((n) => n.includes(' ') && ![...others].some((o) => o.includes(n) || n.includes(o)));
}

/** What is wrong with the tunes. One that waits for something not written yet cannot be learned, which is a note. */
export function checkTunes(tunes: Tune[], flute: string, drafts: LandDraft[], world: World): Told {
  const told: Told = { faults: [], notes: [], missing: [], idle: [] };
  const tasks = new Set([...world.tasks.keys(), ...drafts.flatMap((d) => d.tasks.map((t) => t.id))]);
  const spots = new Map(drafts.flatMap((d) => d.spots).map((x) => [x.id, x]));
  if (!tasks.has(flute)) told.faults.push(`flute: there is no task "${flute}"`);
  tunes.forEach((t, i) => {
    const bad = (why: string) => { told.faults.push(`tune.${t.id}: ${why}`); };
    if (!WORD.test(t.id) || tunes.findIndex((x) => x.id === t.id) !== i) bad('wants a short id of its own');
    if (tunes.findIndex((x) => x.notes.join() === t.notes.join()) !== i) bad('has the notes of another');
    if (t.notes.length !== 5) bad('has five notes');
    if (!world.places.some((p) => p.id === t.place)) bad(`there is no place "${t.place}"`);
    if (!t.learned.length) bad('is known to everybody');
    if (!spots.has(t.place)) told.notes.push(`tune.${t.id}: ${t.place} is not written yet, so nobody can learn it`);
    for (const a of t.learned) {
      if ('did' in a && !tasks.has(a.did)) told.notes.push(`tune.${t.id}: waits for "${a.did}", which is not written yet`);
      const spot = spots.get(t.place);
      if ('met' in a && spot && !spot.people.some((p) => p.id === a.met)) bad(`nobody at ${t.place} is called "${a.met}"`);
      if ('read' in a && spot && !spot.things.some((x) => x.id === a.read)) bad(`there is no thing "${a.read}" at ${t.place}`);
    }
    for (const [k, x] of texts(t)) {
      if (PICTURES.test(x) || x.includes('—') || / – /.test(x)) bad(`${k} has a picture or a long dash`);
      if (x.length > SAID) bad(`${k} is ${x.length} letters long, and ${SAID} fit`);
    }
  });
  return told;
}

/** A file that is no land's (lands/towns.ts) has places of many: each land's share of it is looked at as that land's. */
function shares(d: LandDraft, lands: Set<string>): LandDraft[] {
  if (lands.has(d.land)) return [d];
  const of = (id: string) => id.slice(0, Math.max(0, id.indexOf(':')));
  const all = [...new Set([...d.spots.map((x) => of(x.id)), ...d.tasks.map((t) => of(t.id))])];
  return all.map((land) => ({ land, spots: d.spots.filter((x) => of(x.id) === land), tasks: d.tasks.filter((t) => of(t.id) === land), broken: [] }));
}

export function check(drafts: LandDraft[], world: World, only = ''): Map<string, Told> {
  const out = new Map<string, Told>();
  const spots = new Map<string, Spot>(), tasks = new Map(world.tasks);
  const twice = new Set<string>();
  for (const d of drafts) {
    for (const x of d.spots) if (spots.has(x.id)) twice.add(x.id); else spots.set(x.id, x);
    for (const t of d.tasks) if (tasks.has(t.id)) twice.add(t.id); else tasks.set(t.id, t);
  }
  const everyTask = [...tasks.values()];
  const offered = new Set([...spots.values()].flatMap((x) => [...x.people, ...x.things].flatMap((w) => w.offers ?? [])));
  const written = new Set(drafts.filter((d) => d.tasks.length).map((d) => d.land));
  // What keepsakes are for, over all lands: how many are of each set, and what somewhere waits for.
  const setsOf = new Map<string, number>();
  for (const t of everyTask) for (const x of new Set(usesOf(t).flatMap(([, u]) => (u.is === 'set' ? [u.set] : [])))) setsOf.set(x, (setsOf.get(x) ?? 0) + 1);
  const written1 = JSON.stringify([...spots.values()]);
  const waitsForUse = new Set([...written1.matchAll(/"used":"([^"]+)"/g)].map((m) => m[1])), askedSets = new Set([...written1.matchAll(/"set":"([^"]+)"/g)].map((m) => m[1]));
  const defs = world.defs ?? emptyDefs();
  /** Every topic that a book, a sitting, an activity, an opponent or an animal somewhere teaches. */
  const teaches = new Set([...JSON.stringify([everyTask, defs]).matchAll(/"topic":"([^"]+)"/g)].map((m) => m[1]));
  const placeById = new Map(world.places.map((p) => [p.id, p]));
  const placeNames = new Set([...Object.values(world.words).map((w) => w.name.replace(/^The /, '')), ...SETTLEMENTS.map((x) => x.name)]);
  const soldAnywhere = new Set(SETTLEMENTS.flatMap((x) => marketStock(x).map((e) => e.itemId)));

  const lands = new Set(world.places.map((p) => p.land));
  const parts = drafts.filter((d) => !only || d.land === only).flatMap((whole) => {
    // A land is asked for the places of places.json, and a file of many lands for those of the list that names its own.
    const from = new Set(whole.spots.map((x) => placeById.get(x.id)?.from));
    const wanted = world.places.filter((p) => (lands.has(whole.land) ? p.land === whole.land && !p.from : !!p.from && from.has(p.from)));
    const told: Told = { faults: [...whole.broken], notes: [], missing: wanted.filter((p) => !spots.has(p.id)).map((p) => p.id), idle: whole.tasks.flatMap((t) => idle(t).map((k) => `${t.id}: ${k}`)) };
    out.set(whole.land, told);
    return shares(whole, lands).map((d) => ({ d, told }));
  });
  for (const { d, told } of parts) {
    const bad = (at: string, why: string) => { told.faults.push(`${at}: ${why}`); };
    const note = (at: string, why: string) => { told.notes.push(`${at}: ${why}`); };
    const town = SETTLEMENT_BY_REGION[d.land];
    const shelf = new Set(town ? marketStock(town).map((e) => e.itemId) : []);

    const written4 = (at: string, x: unknown) => {
      for (const [k, t] of texts(x)) {
        if (PICTURES.test(t)) bad(`${at} ${k}`, 'has a picture in it');
        if (t.includes('—') || / – /.test(t)) bad(`${at} ${k}`, 'has a long dash');
        if (/undefined|NaN|TODO|XXX/.test(t)) bad(`${at} ${k}`, 'is not finished');
        if (!t.trim()) bad(`${at} ${k}`, 'is empty');
        if (/(^|[\s(])"|"($|[\s.,)])/.test(t)) note(`${at} ${k}`, 'has straight quotation marks; the others use “ and ”');
      }
    };
    /** A task or an errand by its whole id. One in a land that nobody has written yet is only noted. */
    const task = (at: string, id: string, errands = false): Task | null => {
      const t = tasks.get(id);
      if (t || (errands && world.errands.has(id))) return t ?? null;
      const land = id.slice(0, Math.max(0, id.indexOf(':')));
      if (land && land !== d.land && !written.has(land) && placeById.has(placeOf(id))) note(at, `waits for "${id}", and the tasks of ${land} are not written yet`);
      else bad(at, `there is no task "${id}"`);
      return null;
    };
    const asks = (at: string, spot: Spot, all: Ask[] | undefined, step = -1) => {
      if (!all) return;
      const seen = new Set<string>();
      for (const a of all) {
        const key = JSON.stringify(a);
        if (seen.has(key)) bad(at, `asks the same twice: ${key}`);
        seen.add(key);
        if (Object.keys(a).filter((k) => !['days', 'as', 'rank', 'of', 'tier', 'at', 'who'].includes(k)).length !== 1) { bad(at, `asks for one thing at a time, not ${key}`); continue; }
        if ('met' in a) {
          if (!spot.people.some((p) => p.id === a.met)) bad(at, `nobody here is called "${a.met}"`);
          if (!(Number.isInteger(a.days) && a.days > 0 && a.days <= 60)) bad(at, 'asks for a number of days that is none');
        } else if ('did' in a) task(at, a.did);
        else if ('chose' in a) {
          const t = task(at, a.chose), last = t?.parts.findLast((p) => p.is === 'choose');
          if (t && last?.is !== 'choose') bad(at, `"${a.chose}" has no choice in it`);
          else if (last?.is === 'choose' && !last.options.some((o) => o.id === a.as)) bad(at, `"${a.chose}" has no answer "${a.as}", only ${last.options.map((o) => o.id).join(', ')}`);
        } else if ('read' in a) { if (!spot.things.some((x) => x.id === a.read)) bad(at, `there is no thing "${a.read}" here to read`); }
        else if ('realm' in a) { if (!(Number.isInteger(a.realm) && a.realm > 0 && a.realm <= 18)) bad(at, `there is no realm ${a.realm}`); }
        else if ('sense' in a) { if (!(a.sense > 0)) bad(at, 'asks for a sense that everybody has'); }
        else if ('has' in a) { if (!Object.hasOwn(ITEMS, a.has)) bad(at, `there is no item "${a.has}"`); }
        else if ('sect' in a) { if (!Object.hasOwn(SECT_BY_ID, a.sect)) bad(at, `there is no sect "${a.sect}"`); }
        else if ('sectRank' in a) { if (!(Number.isInteger(a.sectRank) && a.sectRank >= 1 && a.sectRank < SECT_RANKS.length)) bad(at, `a sect’s ranks are 1 to ${SECT_RANKS.length - 1}`); }
        else if ('root' in a) { if (!Object.hasOwn(ROOT_GRADES, a.root) || (a.as && !Object.hasOwn(ELEMENT_INFO, a.as))) bad(at, `nobody is born with a root "${a.root}"${a.as ? ` of ${a.as}` : ''}`); }
        else if ('craft' in a) { if (!Object.hasOwn(CRAFTS, a.craft) || ![1, 2, 3, 4].includes(a.rank)) bad(at, `there is no craft "${a.craft}" with a rank ${a.rank}: 1 to 4`); }
        else if ('made' in a) { if (!Object.hasOwn(PIECE_BY_ID, a.made)) bad(at, `no craft has a piece "${a.made}"`); }
        else if ('owns' in a) { if (!['house', 'boat'].includes(a.owns)) bad(at, `nobody can own a "${a.owns as string}" here`); }
        else if ('mount' in a) { if (a.mount !== true) bad(at, 'a mount is had or not: mount: true'); }
        else if ('open' in a) { if (!Object.hasOwn(SECRET_REALM_BY_ID, a.open)) bad(at, `there is no secret realm "${a.open}"`); }
        else if ('used' in a) { const t = task(at, a.used); if (t && !usesOf(t).some(([, u]) => u.is !== 'set')) bad(at, `the keepsake of "${a.used}" cannot be used`); }
        else if ('set' in a) { const n = setsOf.get(a.set) ?? 0; if (!n) bad(at, `no keepsake is of the set "${a.set}"`); else if (!(Number.isInteger(a.of) && a.of > 0 && a.of <= n)) bad(at, `the set "${a.set}" has ${n}, not ${a.of}`); }
        else if ('bond' in a) { const p = spot.people.find((x) => x.id === a.bond), b = defs.beasts.find((x) => x.id === a.bond); if (!p && !b) bad(at, `nobody here and no kept animal is called "${a.bond}"`); if (![1, 2, 3, 4, 5].includes(a.of)) bad(at, 'a bond is 1 to 5'); else if (p && !b && 3 + 3 * (p.offers?.length ?? 0) + ((p.works ?? []).some((w) => w.is === 'gift') ? 12 : 0) + 2 * brought(spot, p) < BOND_AT[a.of - 1]) bad(at, `nobody can be so close to ${p.name}: they have too little to ask for, and take no gifts`); }
        else if ('knows' in a) { if (!defs.topics.some((x) => x.id === a.knows)) bad(at, `there is no topic "${a.knows}"`); else if (!teaches.has(a.knows)) bad(at, `nothing in the world teaches "${a.knows}"`); }
        else if ('course' in a) { const t = task(at, a.course); if (t && !(t.course && a.tier >= 1 && a.tier <= t.course.tiers.length)) bad(at, `"${a.course}" has no tier ${a.tier}`); }
        else if ('rung' in a) { const l = defs.ladders.find((x) => x.id === a.rung); if (!l || !(a.of >= 1 && a.of <= l.rungs.length)) bad(at, `there is no ladder "${a.rung}" with ${a.of} rungs`); }
        else if ('depth' in a) { const l = defs.grounds.find((x) => x.id === a.depth); if (!l || !(a.of >= 1 && a.of <= l.depths.length)) bad(at, `there is no ground "${a.depth}" so deep as ${a.of}`); }
        else if ('eye' in a) { if (!defs.eyes.some((x) => x.id === a.eye) || ![1, 2, 3].includes(a.of)) bad(at, `there is no eye "${a.eye}" of rank ${a.of}: 1 to 3`); }
        else if ('board' in a) { const b = defs.boards.find((x) => x.id === a.board); if (!b || !(a.of >= 1 && a.of <= (a.who ? 9 : b.players.length)) || (a.who && !b.players.some((x) => x.id === a.who))) bad(at, `there is no board "${a.board}" with ${a.who ?? a.of} at it`); }
        else if ('lent' in a) { if (!defs.lenders.some((l) => l.things.some((x) => x.id === a.lent))) bad(at, `nobody lends "${a.lent}"`); }
        else if ('studied' in a) { if (!defs.writings.some((x) => x.id === a.studied && x.study)) bad(at, `there is no book "${a.studied}" to study`); }
        else if ('won' in a) { if (!defs.contests.some((x) => x.id === a.won)) bad(at, `there is no contest "${a.won}"`); }
        else if ('supplied' in a) { if (!defs.supplies.some((x) => x.id === a.supplied) || ![1, 2, 3].includes(a.of)) bad(at, `there is no house "${a.supplied}" to supply, with a rank 1 to 3`); }
        else if ('season' in a) { if (!SEASONS.includes(a.season)) bad(at, `there is no season "${a.season as string}"`); }
        else if ('stop' in a) { if (!defs.roams.some((x) => x.id === a.stop && x.stops.some((y) => y.id === a.at))) bad(at, `nothing called "${a.stop}" ever stands at "${a.at}"`); }
        else if ('event' in a) { if (!world.events?.has(a.event)) bad(at, `there is no day called "${a.event}": what is there for one is written in living/drafts/events.ts`); }
        else if ('standing' in a) {
          if (!spot.standing) bad(at, 'asks how well the place knows them, and the place has no standing');
          else if (step >= 0) bad(at, 'a step of standing cannot ask for standing: every step has those before it already');
          else if (![1, 2, 3, 4].includes(a.standing)) bad(at, 'standing is 1 to 4');
        } else bad(at, `asks for something nobody knows of: ${key}`);
      }
    };
    const lines = (at: string, spot: Spot, all: Line[]) => {
      if (!all.length) return bad(at, 'says nothing at all');
      if (all[0].when || all[0].hours || all[0].sky) bad(`${at} lines[0]`, 'the first line is the stranger’s, and waits for nothing');
      all.forEach((l, i) => {
        asks(`${at} lines[${i}].when`, spot, l.when);
        if (l.says.length > SAID) bad(`${at} lines[${i}]`, `is ${l.says.length} letters long, and ${SAID} fit`);
        if (badHours(l.hours)) bad(`${at} lines[${i}]`, 'hours that are none');
        sky(`${at} lines[${i}]`, l.sky, l.hours);
        if (i > 0 && !l.when && !l.hours && !l.sky) bad(`${at} lines[${i}]`, 'waits for nothing, so no line before it is ever said');
        // The last line that fits is said: one below this that asks for no more than this does always stands in front of it.
        const over = i > 0 ? all.findIndex((x, n) => n > i && (x.when || x.hours || x.sky) && covers(x, l)) : -1;
        if (over > 0) bad(`${at} lines[${i}]`, `is never said: lines[${over}] fits whenever this one does`);
      });
      if (all.length < 2) note(at, 'has one line only');
      else if (!all.some((l) => l.when)) note(at, 'has no line for somebody who came back or did something here');
    };
    const sky = (at: string, kinds: string[] | undefined, hours?: Hours) => {
      if (!kinds) return;
      for (const k of kinds) if (!SKIES.includes(k)) bad(at, `there is no weather "${k}", only ${SKIES.join(', ')}`);
      const at4 = hoursOf(d.land, kinds);
      if (!HOURS.some((h) => at4.has(String(h)) && (!hours || inHours(h, hours)))) bad(at, `the sky of ${d.land} is never ${kinds.join(' or ')}${hours && at4.size ? ' at those hours' : ''}`);
    };
    const keeps = (at: string, w: SpotPerson | SpotThing, place: World['places'][number] | undefined) => {
      const { serves = [], opens } = w, goods = 'goods' in w ? w.goods : undefined;
      if (new Set(serves).size !== serves.length) bad(`${at} serves`, 'keeps the same twice');
      for (const k of serves) {
        const how = (SERVICES as Record<string, string>)[k];
        if (!how) { bad(`${at} serves`, `there is no service "${k}"`); continue; }
        if (how === 'town' && (VENUES.includes(k) ? !town?.venues.includes(k as VenueKind) : !town)) bad(`${at} serves`, `${d.land} has no ${k} to open`);
        if (k === 'trade' && !goods?.length) bad(`${at} serves`, 'a counter with nothing on it: "trade" wants goods');
        if (how === 'opens' && k !== 'master') {
          const real = { realm: SECRET_REALM_BY_ID, dungeon: DUNGEON_BY_ID, vein: VEIN_BY_ID }[k as 'realm' | 'dungeon' | 'vein'];
          if (!opens) bad(`${at} serves`, `"${k}" wants "opens", the id of it`);
          else if (!Object.hasOwn(real, opens)) bad(`${at} opens`, `there is no ${k} "${opens}"`);
          else if (!place?.do.some((x) => x.service === k && x.of === opens)) bad(`${at} opens`, `places.json has no ${k} "${opens}" at this place`);
        }
        if (k === 'master' && !HIDDEN_MASTERS.some((m) => m.regionId === d.land)) bad(`${at} serves`, `no hidden master lives in ${d.land}`);
        if (k === 'master' && opens && opens !== d.land) bad(`${at} opens`, `a hidden master has no id but the land’s: "${d.land}", or leave it out`);
        const plain = ['bed', 'trade', 'doctor'];
        if (place && !plain.includes(k) && !place.do.some((x) => x.service === k)) note(`${at} serves`, `places.json does not promise "${k}" here`);
      }
      if (opens && !serves.some((k) => SERVICES[k] === 'opens' || k === 'gu' || k === 'tribulation')) bad(`${at} opens`, 'opens something, and serves nothing that would');
      if (goods && !serves.includes('trade')) bad(`${at} goods`, 'has goods and does not serve "trade"');
      if (goods && goods.length > ROWS - 1) bad(`${at} goods`, `lays out ${goods.length} things, and ${ROWS - 1} fit`);
      if (goods && new Set(goods).size !== goods.length) bad(`${at} goods`, 'lays out the same twice');
      for (const g of goods ?? []) {
        if (!Object.hasOwn(ITEMS, g)) bad(`${at} goods`, `there is no item "${g}"`);
        else if (!soldAnywhere.has(g)) bad(`${at} goods`, `no market in the world sells ${ITEMS[g].name}, so no counter may`);
        else if (!shelf.has(g)) note(`${at} goods`, `the market of ${d.land} does not sell ${ITEMS[g].name}`);
      }
    };
    /** The works of somebody or something (doorCraft.ts): every id of the engine's, and one spot for each thing left. */
    const works = (at: string, spot: Spot, w: SpotPerson | SpotThing) => {
      (w.works ?? []).forEach((k, i) => {
        const here = `${at} works[${i}]`;
        asks(`${here}.when`, spot, k.when);
        if ((k.label?.length ?? 0) > LABEL) bad(here, `"${k.label}" is ${k.label!.length} letters long, and ${LABEL} fit on a button`);
        if (k.is === 'craft') {
          if (!Object.hasOwn(CRAFTS, k.craft)) bad(here, `there is no craft "${k.craft}"`);
          for (const p of k.pieces ?? []) { const d = PIECE_BY_ID[p]; if (!d || d.craft !== k.craft || d.from || isDeed(d)) bad(here, `"${p}" is nothing that is made at a bench of ${k.craft}`); }
          if ((k.says?.length ?? 0) > PAGE) bad(here, `is ${k.says!.length} letters long, and ${PAGE} fit`);
        } else if (k.is === 'leave') {
          if (!Object.hasOwn(LEFT, k.kind)) { bad(here, `nothing is left in a "${k.kind as string}"`); return; }
          if (!WORD.test(k.as) || !KEPT.test(`${spot.id}.${k.as}`)) bad(here, '"as" is one short word that starts small');
          if ([...spot.people, ...spot.things].flatMap((x) => x.works ?? []).filter((x) => x.is === 'leave' && x.as === k.as).length > 1) bad(here, `two things are left at "${k.as}"`);
          const may = k.kind === 'kiln' ? PIECES.filter((p) => p.from === 'kiln').map((p) => p.id) : k.kind === 'hive' ? Object.keys(HONEYS) : k.kind === 'jar' ? Object.keys(WINES) : ['lake'];
          for (const x of k.what ?? []) if (!may.includes(x)) bad(here, `"${x}" is nothing for a ${k.kind}, only ${may.join(', ')}`);
          if (k.what && !k.what.length) bad(here, 'takes nothing at all');
        } else if (k.is === 'raw') { if (!rawKnown(k.raw)) bad(here, `there is no raw thing "${k.raw}"`); }
        else if (isMore(k)) { const no = workFault(k, spot, withWorld); if (no) bad(here, no); }
        else if (!['water', 'blessing', 'house', 'boat'].includes(k.is)) bad(here, `there is no work "${(k as { is: string }).is}"`);
      });
    };
    /** The keepsakes brought out here take a button too, for as long as they are not used. */
    const brought = (spot: Spot, w: SpotPerson | SpotThing): number => everyTask.filter((t) => usesOf(t).some(([, u]) => (u.is === 'show' ? u.to : u.is === 'opens' ? u.at : '') === `${spot.id}.${w.id}`)).length;
    const offers = (at: string, w: SpotPerson | SpotThing) => {
      const all = w.offers ?? [];
      if (new Set(all).size !== all.length) bad(`${at} offers`, 'offers the same twice');
      for (const id of all) {
        const t = task(`${at} offers`, id);
        if (!t) continue;
        if (t.land !== d.land) bad(`${at} offers`, `"${id}" is done in ${t.land}, and cannot be taken up from here`);
        const own = 'hours' in w ? w.hours : undefined;
        if (own && t.when?.hours && !HOURS.some((h) => inHours(h, own) && inHours(h, t.when!.hours!))) bad(`${at} offers`, `"${id}" can be taken up from ${t.when.hours.join(' to ')}, and they are here from ${own.join(' to ')}`);
      }
    };
    const withWorld: With = { bad, note, asks, task: (id) => tasks.get(id), places: new Set(placeById.keys()), events: world.events ?? new Set(), defs };
    const name = (at: string, n: string) => { if (!n || n.length > NAME_MOST) bad(at, `a name has 1 to ${NAME_MOST} letters`); };

    for (const spot of d.spots) {
      const at = spot.id, place = placeById.get(spot.id);
      if (twice.has(spot.id)) bad(at, 'is written twice');
      if (!place) bad(at, 'there is no such place in shared/world/places.json');
      else if (place.land !== d.land) bad(at, `belongs to ${place.land}`);
      written4(at, spot);
      const ids = [...spot.people, ...spot.things].map((x) => x.id);
      for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) bad(at, `two of its people and things are called "${id}"`);
      for (const id of ids) {
        if (!WORD.test(id)) bad(`${at}.${id}`, 'an id is one short word that starts small');
        if (!KEPT.test(`${at}.${id}.met`)) bad(`${at}.${id}`, 'the id is too long for the save');
      }
      if (!ids.length) bad(at, 'has nobody and nothing');
      if (spot.standing) {
        if (spot.standing.length !== 4) bad(`${at} standing`, 'has four steps');
        spot.standing.forEach((all, i) => { asks(`${at} standing[${i}]`, spot, all, i); if (!all.length) bad(`${at} standing[${i}]`, 'asks nothing, so nobody ever stands before it'); });
        const flat = spot.standing.flat().map((a) => JSON.stringify(a));
        if (new Set(flat).size !== flat.length) bad(`${at} standing`, 'asks for the same twice');
      }
      for (const p of spot.people) {
        const who = `${at}.${p.id}`;
        name(`${who} name`, p.name);
        if (!world.looks.has(p.look)) bad(`${who} look`, `nobody looks like "${p.look}"`);
        if (!p.who && !p.nameOnly) bad(`${who} who`, 'is empty');
        if (p.who && p.nameOnly) bad(`${who} who`, 'is said, and "nameOnly" says it is not');
        lines(who, spot, p.lines);
        const rows = (p.asks?.length ?? 0) + (p.offers?.length ?? 0) + (p.serves?.length ?? 0) + (p.works?.length ?? 0) + brought(spot, p);
        if (rows > ROWS_IN_ALL) bad(who, `has ${rows} buttons, and ${ROWS_IN_ALL} fit on three pages`);
        else if (rows > ROWS && !world.more?.has(spot.id)) bad(who, `has ${rows} buttons, and ${ROWS} fit`);
        const names = (p.asks ?? []).map((a) => a.id);
        if (new Set(names).size !== names.length || names.some((x) => !WORD.test(x))) bad(`${who} asks`, 'each wants a short id of its own');
        for (const a of p.asks ?? []) {
          asks(`${who} asks.${a.id}`, spot, a.when);
          if (a.ask.length > LABEL) bad(`${who} asks.${a.id}`, `"${a.ask}" is ${a.ask.length} letters long, and ${LABEL} fit on a button`);
          const most = Math.max(0, ...(a.by ?? []).map((b) => b.says.length + 1)) + a.says.length;
          if (most > PAGE) bad(`${who} asks.${a.id}`, `the answer is ${most} letters long, and ${PAGE} fit`);
          if (a.by && (a.by.length < 2 || a.by.some((b) => !b.says || !b.when.length))) bad(`${who} asks.${a.id}`, 'goes on in two ways or more, and each has its words and whom it is for');
          (a.by ?? []).forEach((b, i) => asks(`${who} asks.${a.id} by[${i}]`, spot, b.when));
        }
        if (badHours(p.hours)) bad(`${who} hours`, 'hours that are none');
        else if (p.hours) p.lines.forEach((l, i) => { if (l.hours && !badHours(l.hours) && !HOURS.some((h) => inHours(h, l.hours!) && inHours(h, p.hours!))) bad(`${who} lines[${i}]`, 'is said at hours when they are not here'); });
        if (p.comes) {
          if (!(Number.isInteger(p.comes.oneIn) && p.comes.oneIn >= 2 && p.comes.oneIn <= 30)) bad(`${who} comes`, 'comes one day in 2 to 30');
          const other = p.comes.with && spot.people.find((x) => x.id === p.comes!.with);
          if (p.comes.with && (!other || other === p)) bad(`${who} comes`, `comes with "${p.comes.with}", who is nobody else of this place`);
          else if (other && !other.comes) bad(`${who} comes`, `comes with ${other.name}, who is always here`);
          else if (other && other.comes!.oneIn !== p.comes.oneIn) bad(`${who} comes`, `comes with ${other.name}, who comes one day in ${other.comes!.oneIn}`);
        }
        asks(`${who} seen`, spot, p.seen);
        offers(who, p);
        works(who, spot, p);
        keeps(who, p, place);
      }
      for (const x of spot.things) {
        const what = `${at}.${x.id}`;
        name(`${what} name`, x.name);
        if (!x.use || x.use.length > LABEL) bad(`${what} use`, `says what the key does in 1 to ${LABEL} letters`);
        if (!x.text.length) bad(`${what} text`, 'there is nothing to see');
        x.text.forEach((t, i) => {
          asks(`${what} text[${i}].when`, spot, t.when);
          if (i === 0 && t.when) bad(`${what} text[0]`, 'the first is for everybody, and waits for nothing');
          if (i > 0 && !t.when) bad(`${what} text[${i}]`, 'waits for nothing, so nothing before it is ever read');
          if (!t.says.length || t.says.length > PARAGRAPHS) bad(`${what} text[${i}]`, `has ${t.says.length} paragraphs, and 1 to ${PARAGRAPHS} fit`);
          const long = t.says.join('').length;
          if (long > PAGE) bad(`${what} text[${i}]`, `is ${long} letters long, and ${PAGE} fit on a page`);
        });
        const tries = x.asks ?? [], ids = tries.map((a) => a.id);
        if (new Set(ids).size !== ids.length || ids.some((v) => !WORD.test(v))) bad(`${what} asks`, 'each wants a short id of its own');
        for (const a of tries) {
          asks(`${what} asks.${a.id}`, spot, a.when);
          if (a.ask.length > LABEL) bad(`${what} asks.${a.id}`, `"${a.ask}" is ${a.ask.length} letters long, and ${LABEL} fit on a button`);
          if (a.says.length > PAGE) bad(`${what} asks.${a.id}`, `the answer is ${a.says.length} letters long, and ${PAGE} fit`);
          if (a.under !== undefined && !tries.some((b) => b.id === a.under && b.under === undefined)) bad(`${what} asks.${a.id}`, `comes under "${a.under}", which is no first one of it`);
          if (tries.filter((b) => b.under === a.id).length > ROWS - 1) bad(`${what} asks.${a.id}`, 'has more under it than fit on a page');
        }
        const rows = tries.filter((a) => a.under === undefined).length + (x.offers?.length ?? 0) + (x.serves?.length ?? 0) + (x.works?.length ?? 0) + brought(spot, x) + (x.seat ? 1 : 0);
        if (rows > ROWS_IN_ALL || (rows > ROWS && !world.more?.has(spot.id))) bad(what, `has ${rows} buttons, and ${ROWS} fit`);
        if (x.hidden) { asks(`${what} hidden`, spot, x.hidden.until); if (!x.hidden.until.length) bad(`${what} hidden`, 'waits for nothing'); if (x.hidden.until.some((a) => 'read' in a && a.read === x.id)) bad(`${what} hidden`, 'waits to be read before it can be seen'); }
        offers(what, x);
        works(what, spot, x);
        keeps(what, x, place);
      }
      const more = world.more?.get(spot.id);
      if (more) { moreFaults(more, spot, withWorld); written4(`${at} more`, { ...more, people: undefined, things: undefined, newPeople: undefined, newThings: undefined, tasks: undefined }); }
      const objects = [...(spot.changed ?? []), ...(spot.doors ?? [])].map((c) => c.id);
      if (new Set(objects).size !== objects.length || objects.some((x) => !WORD.test(x))) bad(`${at} changed`, 'each object wants a short id of its own');
      for (const c of spot.changed ?? []) { asks(`${at} changed.${c.id}`, spot, c.when); if (!c.when.length) bad(`${at} changed.${c.id}`, 'waits for nothing, so it never changes'); }
      for (const c of spot.doors ?? []) { asks(`${at} doors.${c.id}`, spot, c.when); if (!c.when.length) bad(`${at} doors.${c.id}`, 'is open to everybody, so it is no door that asks'); }
      // The names the owner reads in PLACES-TO-READ.md are the names here.
      const people = namesIn(world.words[spot.id]?.people ?? '', placeNames);
      const here = spot.people.map((p) => p.name);
      const text = JSON.stringify(spot);
      for (const n of people) {
        if (here.some((h) => h.includes(n) || n.includes(h)) || text.includes(n)) continue;
        const parts = n.split(' ').filter((w) => !['Old', 'Young', 'Uncle', 'Aunt', 'Mother', 'Father', 'Brother', 'Sister', 'Master', 'Abbot', 'Elder', 'Captain', 'Granny'].includes(w));
        const like = here.find((h) => h.split(' ').some((w) => parts.includes(w)));
        if (like) bad(`${at}`, `"${like}" is called ${n} in the plan`);
        else note(at, `the plan names ${n}, who is not here`);
      }
    }

    // ---- What is done there
    let gain = 0;
    for (const t of d.tasks) {
      const place = placeById.get(placeOf(t.id));
      if (twice.has(t.id)) bad(t.id, 'is written twice');
      for (const f of taskFaults(t, everyTask)) if (!(twice.has(t.id) && f.endsWith('a name used twice'))) told.faults.push(f);
      if (!place) bad(t.id, 'its name is not that of a place in places.json and a word after a point');
      if (t.land !== d.land) bad(t.id, `says it is in ${t.land}`);
      if (t.when?.realm !== undefined && !(t.when.realm > 0 && t.when.realm <= 18)) bad(`${t.id} when`, `there is no realm ${t.when.realm}`);
      if (!KEPT.test(`${t.id}.tries`) || !KEPT.test(`${t.id}.given`)) bad(t.id, 'the id is too long for the save');
      written4(t.id, t);
      if (d.spots.length && !offered.has(t.id)) bad(t.id, 'nobody and nothing offers it');
      for (const id of t.when?.done ?? []) task(`${t.id} when.done`, id, true);
      const un = t.when?.unless;
      if (un) { const last = task(`${t.id} when.unless`, un.chose)?.parts.findLast((x) => x.is === 'choose'); if (last?.is === 'choose' && !last.options.some((o) => o.id === un.as)) bad(`${t.id} when.unless`, `nobody can answer "${un.as}" there`); }
      if (!badHours(t.when?.hours)) sky(`${t.id} when`, t.when?.sky, t.when?.hours); else bad(`${t.id} when`, 'hours that are none');
      if (t.title.length > LABEL) bad(`${t.id} title`, `is ${t.title.length} letters long, and ${LABEL} fit on a button`);
      if (t.asks.length > PARAGRAPHS) bad(`${t.id} asks`, `has ${t.asks.length} paragraphs, and ${PARAGRAPHS} fit`);
      if ((t.later?.asks?.length ?? 0) > PARAGRAPHS || (t.later?.asks ?? []).join('').length > TASK_PAGE) bad(`${t.id} later.asks`, 'is longer than its page');
      // The pay and what is given are told in the same breath, so an ending with them has less room.
      const room = t.pay || t.gives || t.givesBy || t.order ? TOAST - 70 : TOAST;
      (t.later?.ends ?? []).forEach((x, i) => { if (x.length > room) bad(`${t.id} later.ends[${i}]`, `is ${x.length} letters long, and ${room} fit across the screen`); });
      // What is told at its end depends on all it gives, so the play of it says when that is too long (tasks/playing.ts).
      if ([t.gives, ...Object.values(t.givesBy ?? {})].some((x) => x?.insight || x?.body || x?.art)) gain++;
      for (const [as, u] of usesOf(t)) {
        const w = `${t.id} use${as ? `.${as}` : ''}`;
        if (!t.keep) { bad(w, 'a use, and nothing is kept'); break; }
        if (as && (typeof t.keep === 'string' || !Object.hasOwn(t.keep, as))) bad(w, `"${as}" keeps nothing`);
        const about = u.is === 'show' ? u.to : u.is === 'opens' ? u.at : u.is === 'map' ? u.place : '';
        const spot = spots.get(u.is === 'map' ? about : placeOf(about));
        if (u.is === 'show' || u.is === 'opens') {
          const word = about.slice(about.lastIndexOf('.') + 1);
          if (u.says.length > SAID) bad(w, `is ${u.says.length} letters long, and ${SAID} fit`);
          if (!spot) { if (placeById.has(placeOf(about))) note(w, `${placeOf(about)} is not written yet`); else bad(w, `there is no place "${placeOf(about)}"`); }
          else if (!(u.is === 'show' ? spot.people : spot.things).some((x) => x.id === word)) bad(w, `there is ${u.is === 'show' ? 'nobody' : 'nothing'} called "${word}" at ${spot.id}`);
          else if (u.is === 'opens' && !waitsForUse.has(t.id)) bad(w, `opens nothing: nothing in the world waits for { used: '${t.id}' }`);
        } else if (u.is === 'map') {
          if (!placeById.has(about)) bad(w, `there is no place "${about}"`);
          else if (world.words[about] && world.words[about].name !== u.name) bad(w, `${about} is called ${world.words[about].name}`);
        } else if (u.is === 'set') {
          if (!WORD.test(u.set)) bad(w, 'a set is one short word that starts small');
          if ((setsOf.get(u.set) ?? 0) < 2) bad(w, `is the only one of the set "${u.set}"`);
          if (!askedSets.has(u.set)) bad(w, `nobody asks for the set "${u.set}": somebody has to wait for { set: '${u.set}', of: … }`);
        } else if (u.is === 'shelf') { if (u.line.length > SAID / 2) bad(w, `is ${u.line.length} letters long, and ${SAID / 2} fit on the shelf`); }
        else if (u.is === 'thing') { if (!(t.owns || t.pay && 'itemId' in t.pay || [t.gives, ...Object.values(t.givesBy ?? {})].some((x) => x?.item || x?.recipe))) bad(w, 'is said to be the thing itself, and nothing is handed over'); }
        else bad(w, `a keepsake cannot "${(u as { is: string }).is}"`);
      }
      for (const x of t.order?.wants ?? []) if (!Object.hasOwn(ITEMS, x.itemId)) bad(`${t.id} order`, `there is no item "${x.itemId}"`);
      t.parts.forEach((p, i) => {
        const w = `${t.id} parts[${i}]`;
        // Going on with it shows what was asked at first and this part's own words.
        const page = [...t.asks, p.says ?? ''].join('').length;
        if (page > TASK_PAGE) bad(w, `its page is ${page} letters long, and ${TASK_PAGE} fit`);
        if (i > 0 && p.says && t.asks.length >= PARAGRAPHS) bad(w, `its page has ${t.asks.length + 1} paragraphs, and ${PARAGRAPHS} fit`);
        const rows = p.is === 'choose' ? p.options : p.is === 'solve' ? p.turns : p.is === 'guess' ? p.among : [];
        if (rows.length > ROWS) bad(w, `has ${rows.length} buttons, and ${ROWS} fit`);
        for (const r of rows) if (r.label.length > LABEL) bad(`${w}.${r.id}`, `"${r.label}" is ${r.label.length} letters long, and ${LABEL} fit on a button`);
        if (new Set(rows.map((r) => r.label)).size !== rows.length) bad(w, 'two of its buttons say the same');
        if (p.is === 'marks') {
          for (const m of p.marks) { if ((m.says?.length ?? 0) > TOAST) bad(`${w}.${m.id}`, `is ${m.says!.length} letters long, and ${TOAST} fit across the screen`); if (badHours(m.hours)) bad(`${w}.${m.id}`, 'hours that are none'); }
          for (const [k, x] of Object.entries(p.spoilt ?? {})) if (x.length > TOAST) bad(`${w}.spoilt.${k}`, `is ${x.length} letters long, and ${TOAST} fit across the screen`);
          if ((p.says?.length ?? 0) > TOAST) bad(w, `is ${p.says!.length} letters long, and ${TOAST} fit across the screen`);
        }
        if (p.is === 'give') {
          for (const gift of p.gives) {
            if (!gift.length) bad(w, 'gives nothing');
            for (const g of gift) {
              if (!Object.hasOwn(ITEMS, g.itemId)) bad(w, `there is no item "${g.itemId}"`);
              else if (ITEMS[g.itemId].baseId) bad(w, `ask for the plain ${ITEMS[ITEMS[g.itemId].baseId!]?.name ?? g.itemId}: any grade of it will do`);
              if (!(Number.isInteger(g.qty) && g.qty > 0)) bad(w, 'a number of things that is none');
            }
          }
        }
      });
    }
    if (d.tasks.length && !d.spots.length) bad(d.land, `its ${d.tasks.length} activities are written, and no place yet (spots/lands/${d.land}.ts): nobody offers them`);
    const titles = d.tasks.map((t) => t.title);
    for (const x of new Set(titles.filter((y, i) => titles.indexOf(y) !== i))) bad(d.land, `two activities are called "${x}"`);
    if (d.tasks.length && gain > Math.ceil(d.tasks.length / 4)) bad(d.land, `${gain} of ${d.tasks.length} activities give insight, body or an art: at most one in four may`);
    // What waits for something that waits for it.
    const round = (id: string, seen: string[]): boolean => seen.includes(id) || (tasks.get(id)?.when?.done ?? []).some((x) => round(x, [...seen, id]));
    for (const t of d.tasks) if (round(t.id, [])) bad(`${t.id} when.done`, 'waits for something that waits for it');
  }
  return out;
}
