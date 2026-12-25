// Everything that is written can come true for somebody (docs/world-plan/improve/ASKED.md, 12: prerequisites that can be had, places
// that wait for each other, people who are never there). The world is played as a graph (reach.ts), by land.
import { describe, expect, it } from 'vitest';
import { LIVING } from '../living/list';
import { saidId } from '../living/run';
import type { Spot } from '../spots/types';
import type { Task } from '../tasks/types';
import { emptyDefs } from '../works/defs';
import { Reach, type Graph } from './reach';
import { base, byLand, defs, GROUPS, rooms, spots, taskBy } from './world';

const world: Graph = { spots, tasks: taskBy, given: new Set(base.map((x) => x.id)), defs, rooms, events: LIVING.events, hearsay: new Set(LIVING.rumours.map(saidId)) };
const reach = new Reach(world);
const never = byLand(reach.never());

/** A world of one yard, to break one thing at a time. */
const YARD = 'redDust:yard';
const task = (id: string, more: Partial<Task> = {}): Task => ({ id: `${YARD}.${id}`, title: id, land: 'redDust', asks: ['.'], parts: [{ is: 'marks', says: '.', marks: [{ id: 'a' }] }], ...more });
function small(tasks: Task[], change: (x: Spot) => void = () => {}): string[] {
  const spot = { id: YARD, people: [{ id: 'wu', name: 'Wu', lines: [], offers: tasks.map((t) => t.id) }], things: [] } as unknown as Spot;
  change(spot);
  return new Reach({ spots: [spot], tasks: new Map(tasks.map((t) => [t.id, t])), given: new Set(), defs: emptyDefs(), rooms: [], events: [], hearsay: new Set() }).never();
}

describe('the one who plays it', () => {
  it('sees a circle, two answers to one question, a thing nothing gives, and hours that never meet', () => {
    expect(small([task('one'), task('two', { when: { done: [`${YARD}.one`] } })])).toEqual([]);
    expect(small([task('one', { when: { done: [`${YARD}.two`] } }), task('two', { when: { done: [`${YARD}.one`] } })])).toHaveLength(2);
    // A circle that goes round through a person and not through the task's own words.
    expect(small([task('one')], (x) => { x.people[0].seen = [{ did: `${YARD}.one` }]; }).length).toBeGreaterThan(0);
    const line = (when: Spot['people'][number]['lines'][number]) => (x: Spot) => { x.people[0].lines = [when]; };
    expect(small([task('one')], line({ says: '.', when: [{ chose: `${YARD}.one`, as: 'a' }] }))).toEqual([]);
    expect(small([task('one')], line({ says: '.', when: [{ chose: `${YARD}.one`, as: 'a' }, { chose: `${YARD}.one`, as: 'b' }] }))[0]).toMatch(/two answers/);
    expect(small([task('one')], line({ says: '.', when: [{ knows: `${YARD}.nothing` }] }))[0]).toMatch(/never comes/);
    expect(small([task('one', { parts: [{ is: 'give', says: '.', gives: [[{ itemId: 'no_such_thing', qty: 1 }]] }] })])[0]).toMatch(/nothing gives/);
    expect(small([task('one', { when: { hours: [8, 10] } })], (x) => { x.people[0].hours = [20, 2]; })[0]).toMatch(/nobody who offers it is there/);
    // Over midnight they do meet.
    expect(small([task('one', { when: { hours: [23, 1] } })], (x) => { x.people[0].hours = [20, 2]; })).toEqual([]);
    expect(small([task('one')], line({ says: '.', when: [{ season: 'winter' }, { season: 'summer' }] }))[0]).toMatch(/one day/);
    // Snow in a land without snow.
    expect(small([task('one', { when: { sky: ['snow'] } })])[0]).toMatch(/nobody who offers it is there/);
  });
  it('looks at a whole world, and not at an empty one', () => {
    expect(reach.entries().length).toBeGreaterThan(4000);
    expect(taskBy.size).toBeGreaterThan(1200);
    expect(new Reach({ ...world, defs: { ...defs, eyes: [] } }).never().length).toBeGreaterThan(50);
  });
});

describe('everything that is written comes true for somebody', () => {
  it.each(GROUPS)('%s', (land) => { expect(never.get(land)).toEqual([]); });
});

describe('every topic that is learned is of use somewhere', () => {
  const used = new Set<string>();
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (k === 'knows' && typeof v === 'string') used.add(v); walk(v); }
  };
  walk([spots, [...taskBy.values()], defs, rooms, LIVING.events]);
  const idle = byLand(defs.topics.filter((d) => !used.has(d.id)).map((d) => d.id));
  it.each(GROUPS)('%s', (land) => { expect(idle.get(land)).toEqual([]); });
});
