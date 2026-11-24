import { MONSTERS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import type { SkillActionDef } from '../../data/types';
import type { GameState } from '../state';
import { haveForCost } from './inventory';
import { skillLevel } from './skills';

// What the queue will leave you with, job by job (bug sprint 2026-11-24): the projection the batch
// planner, the queue rows, the outlook and the "queue done" reminder all count from. Kept apart from
// batchPlan.ts, which reaches the codex and through it the unlocks, so the queue itself can use it
// without an import cycle that left the unlocks list unset at load.

/**
 * Whether you can make this recipe now: its level, its realm, and a lost recipe found. The same gates
 * as making it by hand (skills.ts, canPerform), less the ingredients, which the plan works out.
 */
export function canMakeNow(state: GameState, a: SkillActionDef): boolean {
  return skillLevel(state, a.skill) >= a.level && (a.realmReq === undefined || state.player.realm >= a.realmReq) && !(a.lost && !state.roads.recipes.includes(a.id));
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
 * Walk the queue in order, as it will run: each craft's remaining runs (the one under way counts only
 * what it has still to make) spend their ingredients and add what they surely make. A craft that
 * cannot afford all its runs is counted only for the runs it can afford, keeping its own reserve, so
 * a plan never leans on output that will not come. Fights add nothing certain: their drops are
 * flagged, not counted.
 */
export function projectQueue(state: GameState, jobs = state.activityQueue): Projection {
  const pool = new Map<string, number>();
  const uncertain = new Set<string>();
  const get = (id: string) => {
    const k = keyOf(id);
    if (!pool.has(k)) pool.set(k, haveForCost(state, k));
    return pool.get(k)!;
  };
  for (const job of jobs) {
    if (job.kind === 'fight') {
      for (const d of MONSTERS[job.monsterId]?.loot ?? []) uncertain.add(keyOf(d.itemId));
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
    let left = Math.max(0, job.qty - job.made);
    if (job.until !== undefined && main) left = Math.min(left, Math.ceil(Math.max(0, job.until - get(main.itemId)) / Math.max(1, main.qty)));
    for (const i of def.inputs) left = Math.min(left, Math.floor(Math.max(0, get(i.itemId) - (job.keep ?? 0)) / i.qty));
    if (left <= 0) continue;
    for (const i of def.inputs) pool.set(keyOf(i.itemId), get(i.itemId) - i.qty * left);
    for (const o of def.outputs) {
      if (certain(o)) pool.set(keyOf(o.itemId), get(o.itemId) + o.qty * left);
      else uncertain.add(keyOf(o.itemId));
    }
  }
  return { pool, uncertain };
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
  const def = SKILL_ACTIONS[job.actionId];
  if (!def) return null;
  const { pool } = projectQueue(state, state.activityQueue.slice(0, index));
  const have = (id: string) => {
    const k = keyOf(id);
    return pool.has(k) ? pool.get(k)! : haveForCost(state, k);
  };
  const main = def.outputs[0];
  let left = Math.max(0, job.qty - job.made);
  if (job.until !== undefined && main) left = Math.min(left, Math.ceil(Math.max(0, job.until - have(main.itemId)) / Math.max(1, main.qty)));
  if (left <= 0) return { left: 0, affordable: 0, missing: [] };
  let affordable = left;
  for (const i of def.inputs) affordable = Math.min(affordable, Math.max(0, Math.floor((have(i.itemId) - (job.keep ?? 0)) / i.qty)));
  const missing = def.inputs.map((inp) => ({ itemId: inp.itemId, qty: inp.qty * left + (job.keep ?? 0) - have(inp.itemId) })).filter((m) => m.qty > 0);
  return { left, affordable, missing };
}

/** How many of an item you will hold once the queue has run: what it surely makes counted, chance not. */
export function heldAfterQueue(state: GameState, itemId: string): number {
  const k = keyOf(itemId);
  const { pool } = projectQueue(state);
  return pool.has(k) ? pool.get(k)! : haveForCost(state, k);
}
