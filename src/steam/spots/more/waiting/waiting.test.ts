// What waits for the owner's yes for the places (landsA.ts and its neighbours): it is whole once it is laid over its places, every
// activity in it can be done from start to end, and until then none of it is in what the places say.
//
//   npm test -- src/steam/spots/more/waiting/waiting.test.ts --maxWorkers=2
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain script, run by hand as `node scripts/check-world.mjs`
import { loadKnown, morePlaces } from '../../../../../scripts/check-world.mjs';
import { ITEMS } from '../../../../data/items';
import { PIECES } from '../../../../data/steamCrafts';
import { marketStock, SETTLEMENTS } from '../../../../data/settlements';
import { priceOf } from '../../../../engine/systems/world/commission';
import { EVENTS } from '../../../living/drafts/events';
import * as lamp from '../../../lore/lamp';
import * as orders from '../../../lore/orders';
import { ROOM_DEFS } from '../../../rooms/more';
import { DRAFTS } from '../../../tasks/drafts';
import { TASK_BY_ID, TASKS } from '../../../tasks/list';
import { playEveryWay, setClock } from '../../../tasks/playing';
import type { Mark, Task } from '../../../tasks/types';
import { addDefs, defsOf, emptyDefs } from '../../../works/defs';
import { DEF_LISTS, type More } from '../../../works/types';
import { check, type World } from '../../faults';
import { APPROVED_WAITING, loadDrafts, loadMore, mergeDrafts, placeOf } from '../../list';
import { SHIPPED_TASKS } from '../../shipped';
import { layOver, type Waiting } from './lay';

const FILES = import.meta.glob<{ WAITING?: Waiting[] }>(['./*.ts', '!./*.test.ts', '!./lay.ts'], { eager: true });
const waiting = Object.values(FILES).flatMap((f) => f.WAITING ?? []), names = waiting.map((w) => w.id), places = [...new Set(waiting.flatMap((w) => w.more.map((m) => m.id)))];
const json = (f: string) => JSON.parse(readFileSync(`shared/world/${f}`, 'utf8'));
const drafts = await loadDrafts(), files = await loadMore();
// A group with its yes is in what loadMore() reads already: it is laid over once, and still played below.
const still = waiting.filter((w) => !APPROVED_WAITING.includes(w.id));
const base = files.flatMap((f) => f.more), laid = layOver(base, still, names);
const worldOf = (more: More[]) => {
  const merged = mergeDrafts(drafts, [{ file: 'all', more, broken: [] }]), defs = emptyDefs(), copies = new Set<Task>(SHIPPED_TASKS);
  for (const from of [defsOf(more), ROOM_DEFS]) for (const k of DEF_LISTS) (defs[k] as unknown[]).push(...from[k]);
  const world: World = {
    places: [...json('places.json').places, ...(morePlaces() as World['places'])], words: json('places-words.json').words, looks: (loadKnown() as { looks: Set<string> }).looks,
    tasks: new Map<string, Task>([...TASKS.filter((t) => !copies.has(t)), ...DRAFTS.filter((t) => !drafts.some((d) => d.land === t.land)), ...EVENTS.flatMap((e) => e.tasks ?? [])].map((t) => [t.id, t])),
    errands: new Set([...JSON.stringify([lamp, orders]).matchAll(/"id":"((?:lamp|order)\.[\w.]+)"/g)].map((m) => m[1])), events: new Set(EVENTS.map((e) => e.id)), defs, more: new Map(more.map((m) => [m.id, m])),
  };
  return { merged, defs, world };
};
const { merged, defs, world } = worldOf(laid);
const tasks = waiting.flatMap((w) => w.more.flatMap((m) => m.tasks ?? []));

const was: [string, Task | undefined][] = [];
let undo = () => {};
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  undo = addDefs(defs);
  for (const t of merged.flatMap((d) => d.tasks)) { was.push([t.id, TASK_BY_ID.get(t.id)]); TASK_BY_ID.set(t.id, t); }
});
afterEach(() => { for (const [id, t] of was.splice(0).reverse()) if (t) TASK_BY_ID.set(id, t); else TASK_BY_ID.delete(id); undo(); vi.useRealTimers(); });

describe('what waits for the places', () => {
  it('is in no place without its yes, and each group has its words in the list to read', () => {
    const now = JSON.stringify(base), dir = 'docs/world-plan/finish', read = readdirSync(dir).filter((f) => /^WORDS.*\.md$/.test(f)).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n').replaceAll('\r\n', '\n');
    expect(layOver(base, still, [])).toEqual(base);
    for (const t of still.flatMap((w) => w.more.flatMap((m) => m.tasks ?? []))) expect(now).not.toContain(`"${t.id}"`);
    for (const id of names) expect(read, id).toContain(`## ${id}\n`);
    expect(names.filter((id, i) => names.indexOf(id) !== i)).toEqual([]);
  });
  it('nothing is wrong once it lies over its places', () => {
    const told = [...check(merged, world).values()].flatMap((t) => t.faults).filter((f) => places.some((id) => f.startsWith(id) && !/^\w/.test(f.slice(id.length))));
    if (told.length) expect.fail(`${told.length} faults:\n${told.join('\n')}`);
  }, 120_000);
  it('no order among them makes stones from nothing', () => {
    // The least anybody can pay for a thing as often as they like, as checks/economy.test.ts works it out for what has its yes.
    const cost = new Map<string, number>(), least = (id: string) => cost.get(id) ?? Infinity;
    const put = (id: string, each: number) => { if (each < least(id) - 1e-9) { cost.set(id, each); return true; } return false; };
    const of = (uses: [string, number][]) => uses.reduce((n, [id, qty]) => n + least(id) * qty, 0);
    for (const town of SETTLEMENTS) for (const x of marketStock(town)) put(x.itemId, x.price);
    for (let grew = true, round = 0; grew && round < 30; round++) {
      grew = false;
      for (const p of PIECES) if (p.makes && p.uses && put(p.makes[0], of(p.uses) / p.makes[1])) grew = true;
      for (const m of defs.makers.flatMap((d) => d.makes)) if (put(m.what, (priceOf(m) + of(m.uses)) / (m.n + 1))) grew = true;
    }
    const makes = waiting.flatMap((w) => w.more.flatMap((m) => m.makers ?? [])).flatMap((d) => d.makes);
    expect(makes.filter((m) => ITEMS[m.what].sellPrice > least(m.what) + 1e-9).map((m) => m.what)).toEqual([]);
  });
  it('nothing that asks for a mount has its yes before the words for whoever has none', () => {
    const asks = (more: More[]) => JSON.stringify(more).includes('"mount":true');
    expect(waiting.filter((w) => asks(w.more)).map((w) => w.id)).toContain('nightInTheStable');
    if (asks(base)) expect(APPROVED_WAITING).toContain('riders');
  });
  it('whoever is given something new keeps all that they had', () => {
    for (const id of places) {
      const [a, b] = [mergeDrafts(drafts, files), merged].map((all) => all.flatMap((d) => d.spots).find((s) => s.id === id)!);
      for (const k of ['people', 'things'] as const) {
        expect(b[k].map((x) => x.id), id).toEqual(expect.arrayContaining(a[k].map((x) => x.id)));
        for (const x of a[k]) for (const o of x.offers ?? []) expect(b[k].find((y) => y.id === x.id)!.offers, `${id}.${x.id}`).toContain(o);
      }
    }
  });
  it('every spot that is walked to has its place in the layout', () => {
    for (const t of tasks) {
      const id = placeOf(t.id), [land, place] = id.split(':'), marks = json(`spots/${land}.json`).places[place].run.marks as Record<string, unknown>;
      for (const p of t.parts) if (p.is === 'marks') expect(Object.keys(marks), t.id).toEqual(expect.arrayContaining(p.marks.map((m: Mark) => m.id)));
    }
  });
  it.each(tasks.map((t) => [t.id, t] as const))('%s can be done from start to end', (_, t) => { playEveryWay(t); }, 30_000);
});
