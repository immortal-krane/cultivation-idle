// The owner says yes land by land and house by house (spots/list.ts). Whatever has a yes has to be whole without the rest: with any
// one land in the game and no other, or any one kind of house, nothing that is seen there may want what is not in the game.
//
// What merely never shows (a line, a question, a hidden thing for somebody who knows a topic of another land) harms nobody and is
// not counted. Counted is what stands before them and stays shut: a task, a step of standing, a floor, a depth, a pool, a stop, an
// order or a house's want whose goods nothing gives, a book that cannot be mended, a topic that is taught and belongs to nobody.
import { describe, expect, it } from 'vitest';
import type { Gain } from '../../engine/systems/knownGain';
import { approvedLiving, LIVING } from '../living/list';
import { saidId, withEvents } from '../living/run';
import { approvedDefs, approvedOf, defsFor } from '../spots/list';
import { landOf } from '../spots/run';
import { usesOf } from '../tasks/keeps';
import type { Task } from '../tasks/types';
import type { Defs } from '../works/types';
import { Reach, type Graph } from './reach';
import { base, defs, drafts, LANDS, more, rooms, taskBy } from './world';

const plain = { spots: drafts.flatMap((d) => d.spots), tasks: drafts.flatMap((d) => d.tasks), more };
const given = new Set(base.map((t) => t.id));
/** The world with these lands in it and no other, by the lists that ship it. */
function only(lands: string[]): Graph {
  const ids = plain.spots.map((x) => x.id).filter((id) => lands.includes(id.slice(0, id.indexOf(':'))));
  const got = approvedOf(plain, ids, ids), living = approvedLiving(LIVING, ids, LIVING.events.map((e) => e.id), lands);
  return {
    spots: withEvents(got.spots, living.events, living.rumours), tasks: new Map([...base, ...got.tasks, ...living.events.flatMap((e) => e.tasks ?? [])].map((t): [string, Task] => [t.id, t])),
    given, defs: approvedDefs(more, ids, ids), rooms: [], events: living.events, hearsay: new Set(living.rumours.map(saidId)),
  };
}
/** The topics that something here teaches. */
function taught(g: Graph): string[] {
  const all: (Gain | undefined)[] = [...[...g.tasks.values()].flatMap((t) => [t.gives, ...Object.values(t.givesBy ?? {}), ...(t.course?.tiers.map((x) => x.gives) ?? [])]), ...g.defs.eyes.flatMap((d) => d.gives ?? []), ...g.defs.contests.map((d) => d.gives), ...g.defs.beasts.flatMap((d) => d.gives?.map((x) => x.gain) ?? []), ...g.defs.ladders.flatMap((d) => d.rungs.map((r) => r.gives)), ...g.defs.writings.map((d) => d.study?.gives)];
  return [...all.map((x) => x?.topic), ...g.defs.writings.map((d) => d.study?.topic), ...g.defs.grounds.flatMap((d) => d.depths.map((x) => x.topic))].filter((x): x is string => !!x);
}
const SHUT = / standing\[| floors\[| depths\[| pools\.| stops\[| rooms\.|, which nothing gives$/;
/** What stands before them and never opens. */
function wants(g: Graph): string[] {
  const homes = new Set(g.spots.map((x) => x.id)), topics = new Set(g.defs.topics.map((d) => d.id)), books = new Set(g.defs.writings.map((d) => d.id));
  const inDefs = (all: Defs): string[] => all.libraries.flatMap((d) => d.floors.flatMap((f) => f.books.filter((b) => !books.has(b)).map((b) => `${d.id}: has "${b}" on its shelf, which is not in the game`)));
  return [
    ...new Reach(g).never().filter((x) => {
      const at = x.slice(0, x.indexOf(': '));
      // Whoever is not there offers nothing, and one of several foods or presents that cannot be had leaves the others.
      if (/: (nobody who can be met offers it|likes |eats )/.test(x)) return false;
      return SHUT.test(at) || g.tasks.has(at) || /: (is an? |makes |wants |can never be mended|lends )/.test(x);
    }),
    ...taught(g).filter((t) => !topics.has(t)).map((t) => `${t}: is taught, and is nothing here`),
    ...[...g.tasks.values()].flatMap((t) => usesOf(t).map(([, u]) => (u.is === 'show' ? u.to : u.is === 'opens' ? u.at : u.is === 'map' ? `${u.place}.` : '')).filter((to) => to && !homes.has(to.slice(0, to.lastIndexOf('.')))).map((to) => `${t.id}: leaves something for ${to}, which is not in the game`)),
    ...inDefs(g.defs),
  ].sort();
}

describe('the whole of it', () => {
  it('wants nothing that is not there', () => { expect(wants({ ...only(LANDS), rooms, defs: { ...defs } })).toEqual([]); });
  it('and one land is all of its places, with their second layer', () => {
    const g = only([LANDS[0]]);
    expect(g.spots.every((x) => landOf(x) === LANDS[0])).toBe(true);
    expect(g.spots.length).toBeGreaterThan(10);
    expect(g.tasks.size).toBeLessThan(taskBy.size);
    expect(g.defs.eyes.length).toBeGreaterThan(0);
  });
});
describe('with one land in the game and no other, nothing there waits for the rest', () => {
  it.each(LANDS)('%s', (land) => { expect(wants(only([land]))).toEqual([]); });
});
describe('with one kind of house in the game and nothing else, nothing in it waits for the rest', () => {
  it.each(rooms.map((k) => [k.id, k] as const))('%s', (_, k) => {
    expect(wants({ spots: [], tasks: new Map(base.map((t) => [t.id, t])), given, defs: defsFor([k]), rooms: [k], events: [], hearsay: new Set() })).toEqual([]);
  });
});
