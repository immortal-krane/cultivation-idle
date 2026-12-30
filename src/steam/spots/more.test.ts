// The second layer as its writers leave it (more/): what is wrong with it once it lies over its places, and whether every new
// activity can be done from its beginning to its end. One file alone:
//
//   npm test -- src/steam/spots/more.test.ts -t "redDust:" --maxWorkers=1
//
// (the name of the file and a colon). Notes are printed and fail nothing.
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain script, run by hand as `node scripts/check-world.mjs`
import { loadKnown, morePlaces } from '../../../scripts/check-world.mjs';
import { EVENTS } from '../living/drafts/events';
import * as lamp from '../lore/lamp';
import * as orders from '../lore/orders';
import { ROOM_DEFS } from '../rooms/more';
import { DRAFTS } from '../tasks/drafts';
import { TASK_BY_ID, TASKS } from '../tasks/list';
import { answer, before, hand, later, open, playEveryWay, ready, setClock, state } from '../tasks/playing';
import { HAND_LEAST } from '../tasks/run';
import type { Task } from '../tasks/types';
import { addDefs, defsOf, emptyDefs } from '../works/defs';
import { DEF_LISTS } from '../works/types';
import { check, type World } from './faults';
import { loadDrafts, loadMore, mergeDrafts, placeOf, withWaiting, type MoreDraft } from './list';
import { SHIPPED_TASKS } from './shipped';

const json = (f: string) => JSON.parse(readFileSync(`shared/world/${f}`, 'utf8'));
const errands = new Set([...JSON.stringify([lamp, orders]).matchAll(/"id":"((?:lamp|order)\.[\w.]+)"/g)].map((m) => m[1]));
const drafts = await loadDrafts(), files = await loadMore();
const merged = mergeDrafts(drafts, files), all = files.flatMap((f) => f.more);
const copies = new Set<Task>(SHIPPED_TASKS);
const defs = emptyDefs();
for (const from of [defsOf(all), ROOM_DEFS]) for (const k of DEF_LISTS) (defs[k] as unknown[]).push(...from[k]);
const world: World = {
  places: [...json('places.json').places, ...(morePlaces() as World['places'])], words: json('places-words.json').words, looks: (loadKnown() as { looks: Set<string> }).looks,
  tasks: new Map<string, Task>([...TASKS.filter((t) => !copies.has(t)), ...DRAFTS.filter((t) => !drafts.some((d) => d.land === t.land)), ...EVENTS.flatMap((e) => e.tasks ?? [])].map((t) => [t.id, t])), errands,
  events: new Set(EVENTS.map((e) => e.id)), defs, more: new Map(all.map((m) => [m.id, m])),
};
let told: ReturnType<typeof check> | null = null;
/** Every fault of every land, worked out once. Only those about a file's own places are its. */
const faultsOf = (ids: string[], what: 'faults' | 'notes'): string[] => {
  told ??= check(merged, world);
  return [...told.values()].flatMap((t) => t[what]).filter((f) => ids.some((id) => f.startsWith(id) && !/^\w/.test(f.slice(id.length))));
};

const added: [string, Task | undefined][] = [];
let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  undo = addDefs(defs);
  // As they are written, and not as they ship: a part of one that ships may wait for another land's yes (close.ts).
  for (const t of merged.flatMap((d) => d.tasks)) { added.push([t.id, TASK_BY_ID.get(t.id)]); TASK_BY_ID.set(t.id, t); }
});
afterEach(() => { for (const [id, was] of added.splice(0).reverse()) if (was) TASK_BY_ID.set(id, was); else TASK_BY_ID.delete(id); undo(); vi.useRealTimers(); });
afterAll(() => vi.useRealTimers());

/** A course is run three ways: spoilt, slowly, and again better. */
function playCourse(t: Task): void {
  const p = t.parts[0], c = t.course!;
  if (p.is !== 'marks') return;
  open(t.land, before(t), t.when?.realm ?? 0);
  const run = (upTo: number, pause: number, last = '') => {
    const id = ready(t);
    if (hand()?.id !== t.id) answer(id, 'begin');
    expect(hand()?.id, t.id).toBe(t.id);
    p.marks.slice(0, upTo).forEach((m, i) => { if (i || m.after || least) later(Math.max(pause, least, (m.after ?? 0) + 1)); answer(m.hours ? `${t.id}@${m.hours[0]}` : id, `did:${m.id}`); });
    if (last) answer(id, `did:${last}`);
  };
  const least = c.hand ? HAND_LEAST[c.hand] + 0.1 : 0; // a round by hand takes as long as a hand takes, the first one too
  const spoil = Object.keys(p.spoilt ?? {})[0] ?? '', n = p.marks.length, had = () => state().kept.world.courses[t.id];
  if (c.by === 'marks') {
    run(1, 1, spoil);
    expect(had(), t.id).toMatchObject({ best: 1, runs: 1 });
    run(n, 1);
    expect(had(), t.id).toMatchObject({ best: n, runs: 2, tier: c.tiers.length });
  } else {
    const best = c.tiers.at(-1)!.within!;
    run(n, c.tiers[0].within!);
    expect(had(), t.id).toMatchObject({ runs: 1, tier: 0 });
    run(n, (best * 0.9) / Math.max(1, n - 1));
    expect(had()?.tier, `${t.id}: the last tier wants every mark ${(best / (n - 1)).toFixed(1)} seconds after the other`).toBe(c.tiers.length);
  }
  expect(hand(), t.id).toBeNull();
}

it('no place has two second layers, and none is for a place that nobody has written', () => {
  const ids = all.map((m) => m.id), spots = new Set(merged.flatMap((d) => d.spots.map((x) => x.id)));
  expect(files.flatMap((f) => f.broken)).toEqual([]);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  expect(ids.filter((id) => !spots.has(id))).toEqual([]);
  for (const k of DEF_LISTS) { const d = (defs[k] as { id: string }[]).map((x) => x.id); expect(d.filter((id, i) => d.indexOf(id) !== i), k).toEqual([]); }
});

describe.each(files.map((f) => [f.file, f] as const))('%s', (file, f) => {
  const ids = f.more.map((m) => m.id), tasks = f.more.flatMap((m) => m.tasks ?? []);
  it(`${file}: nothing is wrong as it is written`, () => {
    expect(f.broken).toEqual([]);
    const notes = faultsOf(ids, 'notes'), faults = faultsOf(ids, 'faults');
    console.log(`${file}: ${ids.length} places, ${tasks.length} new activities, ${DEF_LISTS.map((k) => [k, f.more.reduce((n, m) => n + (m[k]?.length ?? 0), 0)] as const).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(', ')}.${notes.length ? `\nTo look at:\n${notes.map((x) => `  ${x}`).join('\n')}` : ''}`);
    if (faults.length) expect.fail(`${faults.length} faults in ${file}:\n${faults.join('\n')}\n`);
  }, 120_000);
  if (tasks.length) it.each(tasks.map((t) => [t.id, t] as const))(`${file}: %s can be done from start to end`, (_, t) => {
    expect(placeOf(t.id)).toContain(t.land);
    if (t.course) playCourse(t); else playEveryWay(t);
  }, 30_000);
});

describe('new words for a place that is read already', () => {
  const file = (name: string, id: string): MoreDraft => ({ file: name, more: [{ id, things: { a: { text: [{ says: ['Old.'] }] } } }], broken: [] });
  const files = [file('one', 'redDust:one'), file('two', 'willowmere:two')];
  const groups = [{ id: 'both', more: [{ id: 'redDust:one', things: { a: { text: [{ says: ['New.'] }] } } }, { id: 'willowmere:two', things: { a: { text: [{ says: ['New too.'] }] } } }] }, { id: 'lost', more: [{ id: 'redDust:gone' }] }];
  it('wait without a yes, and with one each lies only on the file that has its place', () => {
    expect(withWaiting(files, groups, [])).toEqual(files);
    expect(withWaiting(files, groups, ['both']).map((f) => f.more.map((m) => [m.id, m.things!.a.text!.flatMap((x) => x.says)]))).toEqual([[['redDust:one', ['Old.', 'New.']]], [['willowmere:two', ['Old.', 'New too.']]]]);
  });
  it('are never lost in silence: a yes to a group nobody wrote, or to a place no file has', () => {
    expect(() => withWaiting(files, groups, ['typo'])).toThrow('typo');
    expect(() => withWaiting(files, groups, ['lost'])).toThrow('redDust:gone');
  });
});
