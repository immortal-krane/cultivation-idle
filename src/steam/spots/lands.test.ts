// Every land's places as their writers leave them (lands/, ../tasks/lands/): what is wrong, with the place and the field, and
// whether every activity can be done from its beginning to its end. One land alone:
//
//   npm test -- src/steam/spots/lands.test.ts -t redDust --maxWorkers=2
//
// What faults.ts calls a note, and the places that nobody has written yet, are printed and fail nothing.
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain script, run by hand as `node scripts/check-world.mjs`
import { loadKnown, morePlaces } from '../../../scripts/check-world.mjs';
import * as lamp from '../lore/lamp';
import * as orders from '../lore/orders';
import { DRAFTS } from '../tasks/drafts';
import { TASK_BY_ID, TASKS } from '../tasks/list';
import { playEveryWay, setClock } from '../tasks/playing';
import type { Task } from '../tasks/types';
import { FLUTE, TUNES } from '../tunes';
import { check, checkTunes, type World } from './faults';
import { loadDrafts, placeOf } from './list';
import { SHIPPED_TASKS } from './shipped';

const json = (f: string) => JSON.parse(readFileSync(`shared/world/${f}`, 'utf8'));
const errands = new Set([...JSON.stringify([lamp, orders]).matchAll(/"id":"((?:lamp|order)\.[\w.]+)"/g)].map((m) => m[1]));
const drafts = await loadDrafts();
/** What ships is a copy of an approved draft (gate.test.ts holds the two alike), and is not that draft written a second time. */
const copies = new Set<Task>(SHIPPED_TASKS);
const world = (): World => ({
  places: [...json('places.json').places, ...(morePlaces() as World['places'])], words: json('places-words.json').words, looks: (loadKnown() as { looks: Set<string> }).looks,
  tasks: new Map<string, Task>([...TASKS.filter((t) => !copies.has(t)), ...DRAFTS.filter((t) => !drafts.some((d) => d.land === t.land))].map((t) => [t.id, t])), errands,
});
let w: World;
beforeAll(() => { w = world(); });

/** A task that ships already keeps its place in the map when the drafts are taken out again. */
const added: string[] = [];
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of [...DRAFTS, ...drafts.flatMap((d) => d.tasks)]) if (!TASK_BY_ID.has(t.id)) { TASK_BY_ID.set(t.id, t); added.push(t.id); }
});
afterEach(() => { for (const id of added.splice(0)) TASK_BY_ID.delete(id); vi.useRealTimers(); });
afterAll(() => vi.useRealTimers());

it('there are lands to read, or none is written yet', () => {
  // A file of many lands (towns.ts) has only places that are somewhere.
  expect(drafts.every((d) => w.places.some((p) => p.land === d.land || d.spots.some((x) => x.id === p.id))), drafts.map((d) => d.land).join()).toBe(true);
});

it('the tunes for the flute have no fault', () => {
  const told = checkTunes(TUNES, FLUTE, drafts, w);
  if (told.notes.length) console.log(`To look at:\n${told.notes.map((x) => `  ${x}`).join('\n')}`);
  expect(told.faults).toEqual([]);
});

describe.each(drafts.map((d) => [d.land, d] as const))('%s', (land, d) => {
  it(`${land}: nothing is wrong as it is written`, () => {
    const told = check(drafts, w, land).get(land)!;
    const say = (head: string, all: string[]) => (all.length ? `\n${head} (${all.length}):\n${all.map((x) => `  ${x}`).join('\n')}` : '');
    console.log(`${land}: ${d.spots.length} places, ${d.spots.reduce((n, x) => n + x.people.length, 0)} people, ${d.spots.reduce((n, x) => n + x.things.length, 0)} things, ${d.tasks.length} activities.${say('To look at', told.notes)}${say('Kept, and good for nothing yet (tasks/types.ts, `use`)', told.idle)}${say('Not written yet', told.missing)}`);
    if (told.faults.length) expect.fail(`${told.faults.length} faults in ${land}:\n${told.faults.join('\n')}\n`);
  });
  if (d.tasks.length) {
    it.each(d.tasks.map((t) => [t.id, t] as const))(`${land}: %s can be done from start to end, every way`, (_, t) => {
      expect(placeOf(t.id)).toContain(t.land);
      playEveryWay(t);
    }, 30_000);
  }
});
