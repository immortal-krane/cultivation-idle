import { CRAFT_JOB_MAX } from '../../data/crafting';
import { SKILL_ACTIONS } from '../../data/skills';
import { ITEMS } from '../../data/items';
import type { SkillActionDef } from '../../data/types';
import type { GameState } from '../state';
import { queueCraft, queueRoom } from './activityQueue';
import { usableSources } from './codex';
import { haveForCost } from './inventory';
import { recipeUnknown, skillLevel } from './skills';
import { canMakeNow, certain, heldAfterQueue, keyOf, projectQueue } from './queueProjection';

// The projection lives in queueProjection.ts; these are its names as the planner has always offered them.
export { canMakeNow, heldAfterQueue, projectQueue, queueShortages, runsAt, type CraftRuns, type Projection } from './queueProjection';
import { realmTitle } from '../../data/realms';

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


/** What still stands between you and a recipe, in a few words: a level, a realm, a lost or hidden recipe. */
function makerNeeds(state: GameState, a: SkillActionDef): string {
  const needs: string[] = [];
  if (skillLevel(state, a.skill) < a.level) needs.push(`level ${a.level}`);
  if (a.realmReq !== undefined && state.player.realm < a.realmReq) needs.push(realmTitle(a.realmReq));
  const unknown = recipeUnknown(state, a);
  if (unknown) needs.push(unknown.startsWith('A lost') ? 'found its lost recipe' : 'found its hidden recipe');
  return needs.join(' and ');
}

/**
 * The recipe to make an item with: the best one you can make now. One you cannot make yet is never
 * planned as if it would run (it chose by level alone, and fell back to one above your level: bug
 * sprint 2026-11-24); it comes back as `later`, to name with what it needs.
 */
function chooseMaker(state: GameState, itemId: string, seen: Set<string>): { maker: SkillActionDef | null; later: SkillActionDef | null } {
  const all = makersOf(itemId).filter((a) => !seen.has(a.id));
  const open = all.filter((a) => canMakeNow(state, a)).sort((a, b) => b.level - a.level);
  if (open[0]) return { maker: open[0], later: null };
  return { maker: null, later: [...all].sort((a, b) => (a.realmReq ?? 0) - (b.realmReq ?? 0) || a.level - b.level)[0] ?? null };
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
      const choice = depth < MAX_DEPTH ? chooseMaker(state, input.itemId, seen) : { maker: null, later: null };
      const maker = choice.maker;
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
        // Found somewhere, or made later by a recipe you cannot use yet: said, never planned as made.
        // The same first place the Codex, a goal and a shortage would send you (codex.ts, usableSources).
        line.source = usableSources(state, input.itemId)[0]?.hint ?? (choice.later ? `${choice.later.name}, once you have ${makerNeeds(state, choice.later)}` : undefined);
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
  return { lines, jobs: merged.flatMap((j) => inJobs(j.actionId, j.qty)) };
}

/**
 * A craft of any size as queue jobs: one job holds at most CRAFT_JOB_MAX, so more is split into jobs
 * of that size, in order. 39,996 copper ore was one job the queue cut to 9,999 while the plan said it
 * was all there (bug sprint 2026-11-24); the plan's job list is now what is queued, count and all.
 */
export function inJobs(actionId: string, qty: number): { actionId: string; qty: number }[] {
  const out: { actionId: string; qty: number }[] = [];
  // Far more than any queue holds is refused as too long, without listing it all first.
  for (let left = Math.min(Math.floor(qty), CRAFT_JOB_MAX * 1000); left > 0; left -= CRAFT_JOB_MAX) out.push({ actionId, qty: Math.min(CRAFT_JOB_MAX, left) });
  return out;
}

/**
 * Every job queuing a plan adds, in order: what feeds the batch, then the batch itself (split like the
 * rest; a batch "until you hold" is one job). What the button counts, what the room is checked
 * against, and what goes in, are this one list.
 */
export function batchJobs(plan: BatchPlan, actionId: string, last: { qty: number; until?: number; make?: number }): { actionId: string; qty: number; until?: number; make?: number }[] {
  // Make (so many from the batch itself) is one job, as "until you hold" is.
  const tail = last.until !== undefined ? [{ actionId, qty: CRAFT_JOB_MAX, until: last.until }] : last.make !== undefined ? [{ actionId, qty: last.qty, make: last.make }] : inJobs(actionId, last.qty);
  return [...plan.jobs, ...tail];
}

/**
 * Queue a plan whole: the crafts that feed it, then the batch. Nothing is added unless every job fits,
 * so the queue never holds half a chain. Returns how many jobs were added (0 when it did not fit).
 */
export function queuePlan(state: GameState, actionId: string, plan: BatchPlan, last: { qty: number; until?: number; keep?: number; make?: number }): number {
  // Nothing to make (no runs, or a hold below one): refused before anything changes (bug sprint 2026-11-24).
  const until = last.until !== undefined && Number.isFinite(last.until) && last.until >= 1 ? Math.floor(last.until) : undefined;
  if (last.until !== undefined && until === undefined) return 0;
  if (until === undefined && !(Number.isFinite(last.qty) && last.qty >= 1)) return 0;
  const make = until === undefined && last.make !== undefined && Number.isFinite(last.make) && last.make >= 1 ? Math.floor(last.make) : undefined;
  const all = batchJobs(plan, actionId, { qty: last.qty, ...(until !== undefined ? { until } : {}), ...(make !== undefined ? { make } : {}) });
  if (queueRoom(state) < all.length || !SKILL_ACTIONS[actionId]) return 0;
  const reserve = last.keep && last.keep > 0 ? { keep: last.keep } : {};
  const before = state.activityQueue.length;
  for (const j of all) {
    if (!queueCraft(state, j.actionId, j.qty, { ...(j.until !== undefined ? { until: j.until } : {}), ...(j.make !== undefined ? { make: j.make } : {}), ...reserve })) {
      // One would not go in: none of it does, and the queue is as it was.
      state.activityQueue.length = before;
      return 0;
    }
  }
  return state.activityQueue.length - before;
}

/**
 * How many times to make a recipe to hold `hold` of what it makes, after the jobs in `state`'s queue
 * have run: what they surely make counts, and what they spend of it is taken off. It counted only the
 * ring as it is, so ten stones already queued were asked for again, and a target held now but spent by
 * an earlier craft was taken as met (bug sprint 2026-11-24). For a job in the middle, pass the queue
 * up to it (feedPlan).
 */
export function runsToHold(state: GameState, actionId: string, hold: number): number {
  const def = SKILL_ACTIONS[actionId];
  const out = def?.outputs[0];
  if (!out) return 0;
  return Math.max(0, Math.ceil((hold - heldAfterQueue(state, out.itemId)) / out.qty));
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
      .filter((a) => canMakeNow(state, a))
      .sort((a, b) => Number(affords(b)) - Number(affords(a)) || b.level - a.level)[0] ?? null
  );
}

