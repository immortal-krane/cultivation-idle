// The owner says yes land by land, place by place and house by house (spots/list.ts). Whatever ships has to be whole without the rest:
// spots/close.ts holds back what wants something that has no yes yet. Here it is looked at from outside, three ways: no id leads to
// what is not there, by the text alone; the solver finds nothing that stands before them and never opens; and nothing is held back that
// could have been let in, for each piece names a yes that is really missing and comes back with it.
import { describe, expect, it } from 'vitest';
import { LIVING } from '../living/list';
import { saidId } from '../living/run';
import { TASKS } from '../tasks/list';
import { usesOf } from '../tasks/keeps';
import { AS_READ, everything, freesMost, graphOf, join, landYes, promises, raw, settle, waitsFor, type Drafts, type Ship, type Yes } from '../spots/close';
import { ROOM_KINDS } from '../rooms/uses';
import { DEF_LISTS } from '../works/types';
import { Reach } from './reach';
import { drafts, LANDS, more } from './world';

const all: Drafts = { spots: drafts.flatMap((d) => d.spots), tasks: drafts.flatMap((d) => d.tasks), more };
const NONE: Yes = { places: [], second: [], rooms: [], events: [], hearsay: [] };
const house = (...rooms: string[]): Yes => ({ ...NONE, rooms });
/** What is the id of something of the new world: a land's, or a house's. */
const ID = new RegExp(`^((${LANDS.join('|')}):|house\\.)\\w`);
const game = new Set(TASKS.map((t) => t.id));

/** Every id that ships and leads to what does not, by the text alone: no rule of the game is asked. */
function loose(x: Ship): string[] {
  const events = x.living.events, tasks = [...x.tasks, ...events.flatMap((e) => e.tasks ?? [])], homes = new Set(x.spots.map((s) => s.id));
  const ids = new Set([
    ...game, ...tasks.map((t) => t.id), ...DEF_LISTS.flatMap((k) => (x.defs[k] as { id: string }[]).map((d) => d.id)), ...x.defs.lenders.flatMap((d) => d.things.map((t) => t.id)), ...homes,
    ...[...x.spots.map((s) => ({ ...s, at: s.id })), ...events.map((e) => ({ ...e, at: e.place }))].flatMap((s) => [...(s.people ?? []), ...(s.things ?? [])].map((p) => `${s.at}.${p.id}`)),
  ]);
  const known = new Set([...events.map((e) => e.id), ...x.living.rumours.map(saidId)]), out: string[] = [];
  /** Where an id of another thing stands, by its key. */
  const KEYS = new Set(['did', 'chose', 'used', 'knows', 'course', 'rung', 'depth', 'eye', 'lent', 'studied', 'won', 'supplied', 'stop', 'topic', 'to', 'at', 'place', 'of', 'ladder', 'maker', 'library', 'beast', 'ground', 'lender', 'contest', 'line', 'inn', 'pool', 'house', 'helps', 'opens', 'undone', 'unknown', 'offers', 'done', 'books', 'courses']);
  const walk = (at: string, v: unknown, key: string): void => {
    if (typeof v === 'string') { if (key === 'event' ? !known.has(v) : KEYS.has(key) && ID.test(v) && !ids.has(v)) out.push(`${at}: ${key} ${v}`); return; }
    if (Array.isArray(v)) { v.forEach((y) => walk(at, y, key)); return; }
    if (!v || typeof v !== 'object') return;
    const id = (v as { id?: unknown }).id, here = typeof id === 'string' ? (id.includes(':') ? id : `${at}.${id}`) : at;
    // An object that comes or goes stays on the list whatever it waits for: the client has to be told that it is not there (spots/types.ts, Changed).
    for (const [k, y] of Object.entries(v)) if (k !== 'changed' && k !== 'leaves') walk(here, y, k);
  };
  walk('', [x.spots, tasks, DEF_LISTS.map((k) => x.defs[k]), x.rooms, events], '');
  // What is told on the road leans on places and days (living/types.ts, Now).
  for (const r of x.living.rumours) walk(saidId(r), { opens: r.helps, when: r.when }, '');
  return [...new Set(out)];
}
/** What stands before them and never opens, whatever they do, or never shows at all. */
const shut = (x: Ship): string[] => new Reach(graphOf(x)).never().filter((v) => !/ changed\.|: (is an? eye|is a topic) /.test(v) || / that nobody /.test(v));
/** No keepsake leaves something for nobody, and no list is empty that was not. */
const idle = (x: Ship): string[] => {
  const on = new Set(x.spots.flatMap((s) => [...s.people, ...s.things].map((p) => `${s.id}.${p.id}`)));
  return [
    ...x.tasks.flatMap((t) => usesOf(t).flatMap(([, u]) => ((u.is === 'show' && !on.has(u.to)) || (u.is === 'opens' && !on.has(u.at)) ? [`${t.id} leaves something for nobody`] : []))),
    ...x.defs.makers.filter((d) => !d.makes.length).map((d) => `${d.id} makes nothing`), ...x.defs.libraries.filter((d) => !d.floors.length || d.floors.some((f) => !f.books.length && !f.shelves?.length)).map((d) => `${d.id} has an empty floor`),
    ...x.defs.supplies.filter((d) => !d.wants.length).map((d) => `${d.id} wants nothing`), ...x.defs.rides.filter((d) => !d.stops.length).map((d) => `${d.id} goes nowhere`), ...x.defs.grounds.filter((d) => !d.depths.length).map((d) => `${d.id} has no depth`),
    ...x.defs.inns.filter((d) => !d.rooms.length).map((d) => `${d.id} has no room`), ...x.defs.pools.filter((d) => !d.pools.length).map((d) => `${d.id} has no pool`), ...x.defs.beasts.filter((d) => !d.eats.length).map((d) => `${d.id} eats nothing`), ...x.defs.lenders.filter((d) => !d.things.length).map((d) => `${d.id} lends nothing`),
    ...x.spots.filter((s) => s.people.some((p) => !p.lines.length) || s.things.some((t) => !t.text.length)).map((s) => `${s.id} has somebody with nothing to say`),
  ];
};
/** What is wrong in the drafts themselves waits for no yes: lands.test.ts, more.test.ts and reach.test.ts tell of it. */
const broken = new Set(settle(all, everything(all), []).held.map((h) => h.id));
function whole(yes: Yes): void {
  const { ship, held } = settle(all, yes, []), missing = (u: string): boolean => (u.startsWith('houses: ') ? !yes.rooms.includes(u.slice(8)) : u.startsWith('day ') ? !yes.events.includes(u.slice(4)) : u.endsWith(' (second layer)') ? !yes.second.includes(u.slice(0, -15)) : !yes.places.includes(u));
  expect(loose(ship)).toEqual([]);
  expect(shut(ship)).toEqual([]);
  expect(idle(ship)).toEqual([]);
  expect(held.filter((h) => !broken.has(h.id) && !(h.from.length && h.from.every(missing))).map((h) => `${h.id} is held back for nobody: ${h.wants.join(', ')}`)).toEqual([]);
  // The piece alone, and never a place or a kind of house.
  const was = raw(all, yes);
  expect([ship.spots.map((s) => s.id), ship.rooms.map((k) => k.id), ship.rooms.map((k) => k.things.length)]).toEqual([was.spots.map((s) => s.id), was.rooms.map((k) => k.id), was.rooms.map((k) => k.things.length)]);
}

/** Dice that fall the same way every time. */
function dice(seed: number): () => number { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

describe('what ships is whole', () => {
  it.each(LANDS)('with %s and nothing else', (land) => { whole(landYes(all, [land])); });
  it.each(ROOM_KINDS.map((k) => k.id))('with every %s and nothing else', (kind) => { whole(house(kind)); });
  it('with one place alone, whichever it is', () => { for (const s of all.spots.filter((_, i) => i % 13 === 0)) whole({ ...NONE, places: [s.id], second: [s.id] }); }, 60_000);
  it.each(Array.from({ length: 12 }, (_, i) => i + 1))('with whatever they happen to have said yes to, throw %i', (seed) => {
    const roll = dice(seed), share = 0.05 + roll() * 0.8, pick = (ids: string[], p = share) => ids.filter(() => roll() < p), x = everything(all), places = pick(x.places);
    whole({ places, second: pick(places, 0.6), rooms: pick(x.rooms), events: pick(x.events), hearsay: pick(x.hearsay) });
  });
});

describe('what is held back', () => {
  it('is nothing at all once all of it has its yes, and what is wrong in the drafts is told by name', () => {
    const { ship, held } = settle(all, everything(all), []);
    if (!held.length) expect(ship).toEqual(raw(all, everything(all)));
    expect(held.map((h) => `${h.id} waits for ${h.wants.join(', ')}, and nothing brings it`)).toEqual([]);
  });
  it('comes by itself with the yes it waits for', () => {
    const yes = landYes(all, ['azureFoothills']), was = settle(all, yes, []).held.find((h) => h.id === 'task azureFoothills:blueBowlKiln.fourth')!;
    expect(was.from).toContain('emberWastes:pillTerraces');
    expect(settle(all, yes, []).ship.tasks.some((t) => `task ${t.id}` === was.id)).toBe(false);
    const then = settle(all, join(yes, landYes(all, ['emberWastes'])), []);
    expect([then.held.some((h) => h.id === was.id), then.ship.tasks.some((t) => `task ${t.id}` === was.id)]).toEqual([false, true]);
  });
  it('a book of the houses that teaches the topic of a land ships with that land', () => {
    const has = (yes: Yes) => settle(all, yes, []).ship.defs.writings.flatMap((d) => (d.study?.topic === 'kunlun:wellDiggersHouse.wells' && !d.place ? [d.id] : []));
    expect(has(house('library'))).toEqual([]);
    expect(has(join(house('library'), landYes(all, ['kunlun']))).length).toBeGreaterThan(0);
  });
  it('is told in words, for whom, and which yes would let most of it through', () => {
    const yes = join({ ...NONE, places: AS_READ }, landYes(all, ['kunlun'])), told = waitsFor(all, yes), best = freesMost(all, yes);
    expect(told.every((x) => / (is held back|is in the game and cannot be done yet)\. It waits for .+, (which would come with a yes to|and nothing in the drafts)/.test(x))).toBe(true);
    expect(told.length).toBeGreaterThan(20);
    expect(best.map((x) => x.frees)).toEqual([...best.map((x) => x.frees)].sort((a, b) => b - a));
    expect(best[0].frees).toBeGreaterThan(5);
  }, 60_000);
  it('what had shipped before stays word for word, and what waits in it is told', () => {
    const { ship, open } = settle(all, { ...NONE, places: AS_READ }), first = raw(all, { ...NONE, places: AS_READ });
    expect(JSON.stringify([ship.spots, ship.tasks, ship.tunes, ship.flute])).toBe(JSON.stringify([first.spots, first.tasks, first.tunes, first.flute]));
    expect(open.map((h) => h.id)).toContain('task willowmere:tipsyHeron.leaf');
    expect(AS_READ).toEqual(['willowmere:tipsyHeron', 'willowmere:gooseDroverAtNight']); // it is never made longer
  });
});

describe('words that code cannot judge', () => {
  it('a sentence that names a place, a person or a book which is not in the game is found, for whoever gives the yes', () => {
    const { ship } = settle(all, landYes(all, ['azureFoothills']), []), found = promises(all, ship);
    expect(found.map((x) => x.names)).toContain('Tipsy Heron');
    expect(found.every((x) => x.says.includes(x.names) && !x.from.startsWith('azureFoothills:'))).toBe(true);
    expect(promises(all, raw(all, everything(all)))).toEqual([]);
    expect(LIVING.rumours.length).toBeGreaterThan(300);
  });
});
