import { MONSTERS } from '../../data/combat';
import { SKILL_ACTIONS } from '../../data/skills';
import { ITEMS } from '../../data/items';
import type { SkillActionDef } from '../../data/types';
import type { GameState } from '../state';
import { queueCraft, queueRoom } from './activityQueue';
import { itemSources } from './codex';
import { haveForCost } from './inventory';
import { skillLevel } from './skills';

// Plan a batch (the roadmap's stage 33, a review, 2026-11-10): ask for fifty pills and see every
// ingredient, what you hold of it, how much is missing, and how to make the rest, down through the
// recipes that feed it, or where it is found when nothing makes it. The crafts it would take can be
// queued in order, deepest first, ahead of the batch itself.

/** One ingredient of the plan, indented under the recipe that needs it. */
export interface PlanLine {
  itemId: string;
  need: number;
  have: number;
  short: number;
  depth: number;
  /** The recipe that makes what is short, and how many times. */
  recipe?: string;
  runs?: number;
  /** Where it is found, when nothing you can make gives it. */
  source?: string;
  /** A job already queued may give some of it, by chance: not counted. */
  uncertain?: boolean;
}

export interface BatchPlan {
  lines: PlanLine[];
  /** The crafts to queue first, in order: what feeds the batch, deepest first. */
  jobs: { actionId: string; qty: number }[];
}

const MAX_DEPTH = 4;

let makers: Record<string, SkillActionDef[]> | null = null;
/** Every recipe that gives an item, by the item's base id. */
function makersOf(itemId: string): SkillActionDef[] {
  if (!makers) {
    makers = {};
    for (const a of Object.values(SKILL_ACTIONS)) {
      for (const o of a.outputs) {
        if (o.chance !== undefined && o.chance < 1) continue;
        const base = ITEMS[o.itemId]?.baseId ?? o.itemId;
        (makers[base] ??= []).push(a);
      }
    }
  }
  return makers[ITEMS[itemId]?.baseId ?? itemId] ?? [];
}

/** The recipe to make an item with: the best one your level allows, or the easiest if none yet. */
function chooseMaker(state: GameState, itemId: string, seen: Set<string>): SkillActionDef | null {
  const all = makersOf(itemId).filter((a) => !seen.has(a.id));
  if (!all.length) return null;
  const open = all.filter((a) => skillLevel(state, a.skill) >= a.level).sort((a, b) => b.level - a.level);
  return open[0] ?? [...all].sort((a, b) => a.level - b.level)[0];
}

/** The key an item is counted under: a pill of any grade counts as the pill (inventory.ts, costIds). */
const keyOf = (itemId: string) => ITEMS[itemId]?.baseId ?? itemId;

/** Whether a recipe's output is certain: no chance, or a chance of one. */
const certain = (o: { chance?: number }) => o.chance === undefined || o.chance >= 1;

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
  const q = state.activityQueue;
  return q.map((job, i) => {
    if (job.kind !== 'craft') return [];
    const def = SKILL_ACTIONS[job.actionId];
    if (!def) return [];
    const { pool } = projectQueue(state, q.slice(0, i));
    const main = def.outputs[0];
    let left = Math.max(0, job.qty - job.made);
    if (job.until !== undefined && main) {
      const have = pool.get(keyOf(main.itemId)) ?? haveForCost(state, keyOf(main.itemId));
      left = Math.min(left, Math.ceil(Math.max(0, job.until - have) / Math.max(1, main.qty)));
    }
    return def.inputs
      .map((inp) => {
        const k = keyOf(inp.itemId);
        const have = pool.has(k) ? pool.get(k)! : haveForCost(state, k);
        return { itemId: inp.itemId, qty: inp.qty * left + (job.keep ?? 0) - have };
      })
      .filter((m) => m.qty > 0);
  });
}

/**
 * The plan for making this recipe `runs` times, appended to the end of the queue. What you will hold
 * when its turn comes is counted once, however often it is asked for: what you hold now, less what the
 * jobs before it spend, plus what they surely make (`projectQueue`). `keep` of each item is left alone
 * (the queue's "Keep at least"), as the queued jobs will. What a craft in the plan makes beyond what
 * was short is there for the next ingredient that asks for it.
 */
export function planBatch(state: GameState, actionId: string, runs: number, keep = 0): BatchPlan {
  const lines: PlanLine[] = [];
  const jobs: { actionId: string; qty: number }[] = [];
  const { pool: ahead, uncertain } = projectQueue(state);
  const pool = new Map<string, number>();
  // What can be spent of each item: what you will hold less the reserve. Below the reserve it is
  // negative, and the gap is made up first: a craft keeping 10 with none held needs 13 gathered to
  // spend 3, not 3 (a review, 2026-11-18). The gap is counted once, the first time the item is asked for.
  const start = (k: string) => (ahead.has(k) ? ahead.get(k)! : haveForCost(state, k));
  const take = (itemId: string, need: number) => {
    const k = keyOf(itemId);
    if (!pool.has(k)) pool.set(k, start(k) - keep);
    const p = pool.get(k)!;
    const got = Math.max(0, Math.min(p, need));
    pool.set(k, Math.max(0, p - need));
    return { got, short: need - got + Math.max(0, -p) };
  };
  const walk = (def: SkillActionDef, times: number, depth: number, seen: Set<string>) => {
    for (const input of def.inputs) {
      const need = input.qty * times;
      const { got, short } = take(input.itemId, need);
      const line: PlanLine = { itemId: input.itemId, need, have: got, short, depth };
      if (short > 0 && uncertain.has(keyOf(input.itemId))) line.uncertain = true;
      lines.push(line);
      if (line.short <= 0) continue;
      const maker = depth < MAX_DEPTH ? chooseMaker(state, input.itemId, seen) : null;
      if (maker) {
        const per = maker.outputs.find((o) => certain(o) && keyOf(o.itemId) === keyOf(input.itemId))?.qty ?? 1;
        const n = Math.ceil(line.short / per);
        line.recipe = maker.id;
        line.runs = n;
        walk(maker, n, depth + 1, new Set([...seen, maker.id]));
        jobs.push({ actionId: maker.id, qty: n });
        // The rest of what it makes, and anything else it surely gives, is there for the next to ask.
        for (const o of maker.outputs) {
          if (!certain(o)) continue;
          const k = keyOf(o.itemId);
          const made = o.qty * n - (k === keyOf(input.itemId) ? line.short : 0);
          if (made > 0) {
            if (!pool.has(k)) pool.set(k, start(k) - keep);
            pool.set(k, pool.get(k)! + made);
          }
        }
      } else {
        line.source = itemSources(input.itemId)[0]?.hint;
      }
    }
  };
  const def = SKILL_ACTIONS[actionId];
  if (def && runs > 0) walk(def, Math.floor(runs), 0, new Set([def.id]));
  // The same craft asked for twice, by two branches, is one job of both counts, at its first place.
  const merged: { actionId: string; qty: number }[] = [];
  for (const j of jobs) {
    const there = merged.find((m) => m.actionId === j.actionId);
    if (there) there.qty += j.qty;
    else merged.push({ ...j });
  }
  return { lines, jobs: merged };
}

/**
 * Queue a plan whole: the crafts that feed it, then the batch. Nothing is added unless every job fits,
 * so the queue never holds half a chain. Returns how many jobs were added (0 when it did not fit).
 */
export function queuePlan(state: GameState, actionId: string, plan: BatchPlan, last: { qty: number; until?: number; keep?: number }): number {
  const total = plan.jobs.length + 1;
  if (queueRoom(state) < total || !SKILL_ACTIONS[actionId]) return 0;
  const reserve = last.keep && last.keep > 0 ? { keep: last.keep } : {};
  for (const j of plan.jobs) queueCraft(state, j.actionId, j.qty, reserve);
  queueCraft(state, actionId, last.qty, { ...(last.until !== undefined ? { until: last.until } : {}), ...reserve });
  return total;
}

/** How many times to make a recipe to hold `hold` of what it makes. */
export function runsToHold(state: GameState, actionId: string, hold: number): number {
  const def = SKILL_ACTIONS[actionId];
  const out = def?.outputs[0];
  if (!out) return 0;
  return Math.max(0, Math.ceil((hold - haveForCost(state, out.itemId)) / out.qty));
}

/**
 * What would feed a stuck craft in the queue (the roadmap's stage 52): the crafts and gathering for
 * what it still has to make, counted after the jobs ahead of it. Null for a job that is not a craft or
 * has nothing left to make.
 */
export function feedPlan(state: GameState, index: number): BatchPlan | null {
  const job = state.activityQueue[index];
  if (job?.kind !== 'craft' || !SKILL_ACTIONS[job.actionId]) return null;
  const ahead = { ...state, activityQueue: state.activityQueue.slice(0, index) } as GameState;
  let runs = Math.max(0, job.qty - job.made);
  if (job.until !== undefined) runs = Math.min(runs, runsToHold(ahead, job.actionId, job.until));
  if (runs <= 0) return null;
  return planBatch(ahead, job.actionId, runs, job.keep ?? 0);
}

/**
 * Queue what feeds a stuck craft just before it, so it does not wait behind everything else (the
 * owner's choice, 2026-11-22). All or nothing, keeping the job's reserve as a batch plan does. Returns
 * how many jobs were added.
 */
export function queueFeeders(state: GameState, index: number): number {
  const job = state.activityQueue[index];
  const plan = feedPlan(state, index);
  if (!plan || plan.jobs.length === 0 || queueRoom(state) < plan.jobs.length || job.kind !== 'craft') return 0;
  const reserve = job.keep && job.keep > 0 ? { keep: job.keep } : {};
  const before = state.activityQueue.length;
  for (const j of plan.jobs) queueCraft(state, j.actionId, j.qty, reserve);
  const added = state.activityQueue.splice(before);
  state.activityQueue.splice(index, 0, ...added);
  return added.length;
}

/**
 * The recipe to reach a goal with, among the ones your level and realm allow now (the roadmap's stage
 * 52: a tracked goal you can act on): one whose ingredients you already hold for `left` more first,
 * then the highest level. Null when nothing you can make now gives it.
 */
export function goalMaker(state: GameState, itemId: string, left = 1): SkillActionDef | null {
  const affords = (a: SkillActionDef) => {
    const out = a.outputs.find((o) => keyOf(o.itemId) === keyOf(itemId));
    const runs = Math.ceil(Math.max(1, left) / Math.max(1, out?.qty ?? 1));
    return a.inputs.every((i) => haveForCost(state, i.itemId) >= i.qty * runs);
  };
  return (
    makersOf(itemId)
      .filter((a) => skillLevel(state, a.skill) >= a.level && (a.realmReq === undefined || state.player.realm >= a.realmReq) && !(a.lost && !state.roads.recipes.includes(a.id)))
      .sort((a, b) => Number(affords(b)) - Number(affords(a)) || b.level - a.level)[0] ?? null
  );
}

/** How many of an item you will hold once the queue has run: what it surely makes counted, chance not. */
export function heldAfterQueue(state: GameState, itemId: string): number {
  const k = keyOf(itemId);
  const { pool } = projectQueue(state);
  return pool.has(k) ? pool.get(k)! : haveForCost(state, k);
}
