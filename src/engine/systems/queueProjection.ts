import { MONSTERS } from '../../data/combat';
import { dungeonDrops } from '../../data/dungeons';
import { isGraded, ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import type { SkillActionDef } from '../../data/types';
import type { GameState } from '../state';
import { costIds, haveForCost, itemCount } from './inventory';
import { QUALITY_SKILLS } from '../../data/crafting';
import { recipeUnknown, skillLevel } from './skills';
import { ruinChance } from './crafting';

// What the queue will leave you with, job by job (bug sprint 2026-11-24): the projection the batch
// planner, the queue rows, the outlook and the "queue done" reminder all count from. Kept apart from
// batchPlan.ts, which reaches the codex and through it the unlocks, so the queue itself can use it
// without an import cycle that left the unlocks list unset at load.

/**
 * Whether you can make this recipe now: its level, its realm, and the recipe known (lost or hidden,
 * skills.ts, recipeUnknown). The same gates as making it by hand (canPerform), less the ingredients,
 * which the plan works out.
 */
export function canMakeNow(state: GameState, a: SkillActionDef): boolean {
  return skillLevel(state, a.skill) >= a.level && (a.realmReq === undefined || state.player.realm >= a.realmReq) && !recipeUnknown(state, a);
}

/** The key an item is counted under: a pill of any grade counts as the pill (inventory.ts, costIds). */
export const keyOf = (itemId: string) => ITEMS[itemId]?.baseId ?? itemId;

/** Whether a recipe's output is certain: no chance, or a chance of one. */
export const certain = (o: { chance?: number }) => o.chance === undefined || o.chance >= 1;

/** What the jobs already queued will leave you with, when they have all run (a player, 2026-11-21). */
export interface Projection {
  /** Of each item (by `keyOf`): held now, less what queued crafts still spend, plus what they surely make. */
  pool: Map<string, number>;
  /** Items the queue may give but not surely (a chance on a craft, a beast's drops): not counted. */
  uncertain: Set<string>;
}

/**
 * The queue walked stack by stack, as the crafts will really take from your ring (stage 67, 2026-12-04).
 * A cost takes every grade it accepts, lowest first (inventory.ts, payCost); a recipe that names one
 * grade takes only that one. A craft stops while paying would leave less than its reserve, so it is
 * counted only for the runs it can afford keeping it. A pill the queue brews comes out at a grade
 * nobody knows yet: it answers a cost that takes any grade of it, never one that names a grade.
 */
interface Walk {
  /** Runs each job will make, in queue order (0 for a fight, or a craft that waits). */
  runs: number[];
  /** Runs each craft still wants: its count, or what reaching its "until" takes. */
  wants: number[];
  /** Of each stack the queue spends from, the fewest it is left holding as the queue runs. */
  low: Map<string, number>;
  /** How many of a cost you hold at the end: every grade it accepts, and brewed pills of unknown grade where it takes any. */
  have: (itemId: string) => number;
  /** What each craft is short of for all the runs it wants, when its turn comes. */
  missing: { itemId: string; qty: number }[][];
  pool: Map<string, number>;
  uncertain: Set<string>;
}

/** Whether a cost of this item takes every grade a brew could turn out. */
const takesAnyGrade = (itemId: string) => !!ITEMS[itemId]?.pill && costIds(itemId).length > 1;

function walk(state: GameState, jobs: GameState['activityQueue'], minus?: { id: string; n: number }): Walk {
  const stock = new Map<string, number>();
  /** Brewed pills of a grade not known yet, by the pill. */
  const brewed = new Map<string, number>();
  const low = new Map<string, number>();
  const at = (id: string) => {
    if (!stock.has(id)) stock.set(id, Math.max(0, itemCount(state, id) - (minus && minus.id === id ? minus.n : 0)));
    return stock.get(id)!;
  };
  const have = (itemId: string) => costIds(itemId).reduce((n, id) => n + at(id), 0) + (takesAnyGrade(itemId) ? (brewed.get(keyOf(itemId)) ?? 0) : 0);
  /** Held toward an "until": every grade of what it makes. */
  const held = (itemId: string) => have(keyOf(itemId));
  const take = (itemId: string, qty: number) => {
    let left = qty;
    const k = keyOf(itemId);
    // What the queue brewed was most likely made at the plain grade, and is spent first.
    if (takesAnyGrade(itemId) && (brewed.get(k) ?? 0) > 0) {
      const t = Math.min(left, brewed.get(k)!);
      brewed.set(k, brewed.get(k)! - t);
      left -= t;
    }
    for (const id of costIds(itemId)) {
      if (left <= 0) break;
      const t = Math.min(left, at(id));
      if (t <= 0) continue;
      stock.set(id, at(id) - t);
      low.set(id, Math.min(low.get(id) ?? Infinity, stock.get(id)!));
      left -= t;
    }
  };
  const uncertain = new Set<string>();
  const runs: number[] = [];
  const wants: number[] = [];
  const missing: { itemId: string; qty: number }[][] = [];
  for (const job of jobs) {
    runs.push(0);
    wants.push(0);
    missing.push([]);
    const j = runs.length - 1;
    if (job.kind === 'fight') {
      for (const d of MONSTERS[job.monsterId]?.loot ?? []) uncertain.add(keyOf(d.itemId));
      continue;
    }
    if (job.kind === 'dungeon') {
      for (const id of dungeonDrops(job.dungeonId)) uncertain.add(keyOf(id));
      continue;
    }
    if (job.kind !== 'craft') continue;
    const def = SKILL_ACTIONS[job.actionId];
    if (!def) continue;
    // A craft you cannot make now waits rather than runs: what it would make is not counted on.
    if (!canMakeNow(state, def)) {
      for (const o of def.outputs) uncertain.add(keyOf(o.itemId));
      continue;
    }
    const main = def.outputs[0];
    const keep = job.keep ?? 0;
    let left = Math.max(0, job.qty - job.made);
    if (job.until !== undefined && main) left = Math.min(left, Math.ceil(Math.max(0, job.until - held(main.itemId)) / Math.max(1, main.qty)));
    wants[j] = left;
    if (left <= 0) continue;
    missing[j] = def.inputs.map((i) => ({ itemId: i.itemId, qty: i.qty * left + keep - have(i.itemId) })).filter((m) => m.qty > 0);
    let can = left;
    for (const i of def.inputs) can = Math.min(can, Math.floor(Math.max(0, have(i.itemId) - keep) / i.qty));
    runs[j] = can;
    if (can <= 0) continue;
    for (const i of def.inputs) take(i.itemId, i.qty * can);
    // A batch that can be ruined (Fierce fire) still spends its ingredients on every run, but may make
    // nothing: its runs are attempts, and what they make is not counted on (the idle audit, 2026-12-06,
    // a queued Minor Healing Pill forecast two and made none).
    const risky = ruinChance(state, def) > 0;
    for (const o of def.outputs) {
      if (risky || !certain(o)) {
        uncertain.add(keyOf(o.itemId));
        continue;
      }
      const graded = def.skill in QUALITY_SKILLS && !!ITEMS[o.itemId]?.pill && isGraded(o.itemId);
      if (graded) brewed.set(keyOf(o.itemId), (brewed.get(keyOf(o.itemId)) ?? 0) + o.qty * can);
      else stock.set(o.itemId, at(o.itemId) + o.qty * can);
    }
  }
  const pool = new Map<string, number>();
  for (const id of [...stock.keys(), ...brewed.keys()]) pool.set(keyOf(id), held(id));
  return { runs, wants, low, have, missing, pool, uncertain };
}

/**
 * Walk the queue in order, as it will run: each craft's remaining runs (the one under way counts only
 * what it has still to make) spend their ingredients and add what they surely make. A craft that
 * cannot afford all its runs is counted only for the runs it can afford, keeping its own reserve, so
 * a plan never leans on output that will not come. Fights add nothing certain: their drops are
 * flagged, not counted.
 */
export function projectQueue(state: GameState, jobs = state.activityQueue): Projection {
  const { pool, uncertain } = walk(state, jobs);
  return { pool, uncertain };
}

/**
 * The queue read once, for a page that asks of many stacks (the market's sell list, the ring): what it
 * will make as things stand, and each stack's answer kept once worked out.
 */
export interface QueueReading {
  base: Walk;
  /** The stacks a craft could take from: only these can be short. */
  touched: Set<string>;
  spare: Map<string, number>;
}

export function readQueue(state: GameState): QueueReading {
  const base = walk(state, state.activityQueue);
  const touched = new Set<string>();
  for (const job of state.activityQueue) {
    if (job.kind !== 'craft') continue;
    const def = SKILL_ACTIONS[job.actionId];
    if (!def) continue;
    for (const i of def.inputs) for (const id of costIds(i.itemId)) touched.add(id);
    // Selling what an "until" craft counts toward makes it craft more, and spend more.
    if (job.until !== undefined && def.outputs[0]) for (const id of costIds(keyOf(def.outputs[0].itemId))) touched.add(id);
  }
  return { base, touched, spare: new Map() };
}

/** Whether every craft still makes as many runs as it would have. */
function undisturbed(state: GameState, r: QueueReading, id: string, n: number): boolean {
  const after = walk(state, state.activityQueue, { id, n });
  return after.runs.every((runs, j) => runs >= r.base.runs[j]);
}

/**
 * "How many will my queue use?": of this exact stack, how many the queue takes as it runs. What it
 * makes on the way and spends again is not counted, only what it takes from what you hold.
 */
export function queueUses(state: GameState, itemId: string, r: QueueReading = readQueue(state)): number {
  const lowest = r.base.low.get(itemId);
  if (lowest === undefined) return 0;
  return Math.max(0, itemCount(state, itemId) - Math.max(0, lowest));
}

/**
 * "How many can I take from this stack without holding the queue up?": sold or given, the rest still
 * pays every run each craft would make, reserves kept, with a stack of another grade standing in where
 * the recipe takes it. A craft already short stays as short as it was; only what a sale would add counts.
 */
export function safeToRemove(state: GameState, itemId: string, r: QueueReading = readQueue(state)): number {
  const held = itemCount(state, itemId);
  if (!r.touched.has(itemId)) return held;
  const cached = r.spare.get(itemId);
  if (cached !== undefined) return cached;
  // The most that can go: the queue's runs only fall as more is taken, so search for the edge.
  let lo = 0;
  let hi = held;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (undisturbed(state, r, itemId, mid)) lo = mid;
    else hi = mid - 1;
  }
  r.spare.set(itemId, lo);
  return lo;
}

/** Whether taking `n` from this stack makes a queued craft wait that would have run. */
export function removalHoldsUp(state: GameState, itemId: string, n: number, r: QueueReading = readQueue(state)): boolean {
  return n > safeToRemove(state, itemId, r);
}

/**
 * Whether a craft that takes from this stack is short already, before anything is sold or given: the
 * queue will wait on it whatever you do here. Said apart from a shortage a sale would make.
 */
export function queueShortOf(state: GameState, itemId: string, r: QueueReading = readQueue(state)): boolean {
  return r.base.missing.some((m) => m.some((x) => costIds(x.itemId).includes(itemId)));
}

/**
 * What each craft in the queue will be short of when its turn comes: what you hold, less what the jobs
 * before it spend, plus what they surely make. A reorder that puts a craft ahead of the gathering
 * that feeds it shows here at once.
 */
export function queueShortages(state: GameState): { itemId: string; qty: number }[][] {
  return state.activityQueue.map((_, i) => runsAt(state, i)?.missing ?? []);
}

/** A craft in the queue as it will be when its turn comes (runsAt). */
export interface CraftRuns {
  /** Runs it still has to make: its count, or what reaching its "until" takes then. 0 when already met. */
  left: number;
  /** Of those, how many the ingredients it will have then pay for, keeping its reserve. */
  affordable: number;
  /** What it will be short of for all `left` runs. Nothing for a job that has nothing left to make. */
  missing: { itemId: string; qty: number }[];
}

/**
 * The craft at `index` counted against what you will hold when its turn comes: now, less what the jobs
 * before it spend, plus what they surely make. The one count behind the queue's rows, its shortages,
 * the outlook and the "queue done" reminder, so they agree (bug sprint 2026-11-24: a job already holding
 * its target asked for copper it would never spend, and the reminder looked at each job against the
 * ring as it is now). Null for a job that is not a craft.
 */
export function runsAt(state: GameState, index: number): CraftRuns | null {
  const job = state.activityQueue[index];
  if (job?.kind !== 'craft') return null;
  if (!SKILL_ACTIONS[job.actionId]) return null;
  const w = walk(state, state.activityQueue.slice(0, index + 1));
  const left = w.wants[index];
  if (left <= 0) return { left: 0, affordable: 0, missing: [] };
  return { left, affordable: w.runs[index], missing: w.missing[index] };
}

/** How many of an item you will hold once the queue has run: what it surely makes counted, chance not. */
export function heldAfterQueue(state: GameState, itemId: string): number {
  const k = keyOf(itemId);
  const { pool } = walk(state, state.activityQueue);
  return pool.has(k) ? pool.get(k)! : haveForCost(state, k);
}
