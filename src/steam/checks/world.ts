// The whole Steam world as its writers leave it, for the tests of this folder: every land's places with their second layer, their days
// and what is asked there, every activity, and every definition of places and houses. No part of the game reads this folder.
import { LIVING } from '../living/list';
import { withEvents } from '../living/run';
import { ROOM_DEFS } from '../rooms/more';
import { ROOM_KINDS } from '../rooms/uses';
import { landOf } from '../spots/run';
import { SHIPPED_TASKS } from '../spots/shipped';
import { loadDrafts, loadMore, mergeDrafts } from '../spots/list';
import type { Ask, Spot } from '../spots/types';
import { DRAFTS } from '../tasks/drafts';
import { TASKS } from '../tasks/list';
import type { Task } from '../tasks/types';
import { defsOf, emptyDefs } from '../works/defs';
import { DEF_LISTS, type Defs, type More } from '../works/types';

export const drafts = await loadDrafts();
export const files = await loadMore();
export const more: More[] = files.flatMap((f) => f.more);
const merged = mergeDrafts(drafts, files);
/** Every place once, its days and what can be asked there since it was heard of on the road with it. */
export const spots: Spot[] = withEvents(merged.flatMap((d) => d.spots), LIVING.events, LIVING.rumours);
export const spotBy = new Map(spots.map((x) => [x.id, x]));

const copies = new Set<Task>(SHIPPED_TASKS);
/** What was in the game before any draft: nobody of these places has to offer it. */
export const base: Task[] = TASKS.filter((t) => !copies.has(t));
export const taskBy = new Map<string, Task>();
for (const t of [...base, ...merged.flatMap((d) => d.tasks), ...DRAFTS, ...LIVING.events.flatMap((e) => e.tasks ?? [])]) if (!taskBy.has(t.id)) taskBy.set(t.id, t);
export const tasks: Task[] = [...taskBy.values()];

export const defs: Defs = emptyDefs();
for (const from of [defsOf(more), ROOM_DEFS]) for (const k of DEF_LISTS) (defs[k] as unknown[]).push(...from[k]);
export const rooms = ROOM_KINDS;

/** The sixteen lands. What belongs to no land is the houses'. */
export const LANDS = [...new Set(spots.map(landOf))].sort();
export const HOUSES = 'houses';
export const landIn = (id: string): string => { const l = id.slice(0, Math.max(0, id.indexOf(':'))); return LANDS.includes(l) ? l : HOUSES; };
export const GROUPS = [...LANDS, HOUSES];

export const has = <K extends string>(a: Ask, k: K): a is Extract<Ask, Record<K, unknown>> => k in a;
/** Said by land, so that one land's fault hides none of another's. */
export function byLand(all: string[]): Map<string, string[]> {
  const out = new Map<string, string[]>(GROUPS.map((l) => [l, []]));
  for (const x of all) out.get(landIn(x))!.push(x);
  return out;
}
