import { CRAFT_JOB_MAX } from '../../data/crafting';
import { MONSTERS, REGIONS } from '../../data/combat';
import { DUNGEON_BY_ID } from '../../data/dungeons';
import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { roomFor } from '../supporter';
import type { GameState, QueueJob, RestockRule, Routine, RoutineJob } from '../state';
import { jobName, queueRoom } from './activityQueue';
import { heldAfterQueue, planBatch } from './batchPlan';
import { haveForCost } from './inventory';
import { recipeUnknown, skillLevel } from './skills';
import { belowBlocker } from './worldBelow';
import { realmTitle } from '../../data/realms';

// Set a routine up once (the roadmap's stage 52, release 2): the queue kept under a name and loaded
// again later, the last thing you queued repeated, and low-stock suggestions. Loading never copies
// stale supplies: the gathering and crafts that only fed another job are worked out again from what
// you hold then, after the jobs already queued, so loading twice never counts the same stock twice.

/** How many routines a save keeps; the Supporter Pack doubles it, as for gear sets and the queue. */
export const ROUTINES_MAX = 5;
/** How many low-stock suggestions a save keeps (the owner's choice, 2026-11-22). */
export const RESTOCK_MAX = 10;

/** A queue job as a routine keeps it: its amounts, not its progress. */
export function toRoutineJob(job: QueueJob): RoutineJob {
  if (job.kind === 'craft') {
    return { kind: 'craft', actionId: job.actionId, qty: job.qty, ...(job.until !== undefined ? { until: job.until } : {}), ...(job.make !== undefined ? { make: job.make } : {}), ...(job.keep !== undefined ? { keep: job.keep } : {}) };
  }
  if (job.kind === 'fight') {
    return { kind: 'fight', regionId: job.regionId, monsterId: job.monsterId, qty: job.qty, ...(job.keepHeal !== undefined ? { keepHeal: job.keepHeal } : {}), ...(job.until ? { until: { ...job.until } } : {}), ...(job.make ? { make: { ...job.make } } : {}) };
  }
  if (job.kind === 'dungeon') {
    return { kind: 'dungeon', dungeonId: job.dungeonId, qty: job.qty, ...(job.chaos ? { chaos: true } : {}), ...(job.keepHeal !== undefined ? { keepHeal: job.keepHeal } : {}), ...(job.until ? { until: { ...job.until } } : {}) };
  }
  return { kind: 'timed', activity: job.activity, sec: job.sec, ...(job.daoId ? { daoId: job.daoId } : {}) };
}

const mainOut = (actionId: string) => SKILL_ACTIONS[actionId]?.outputs[0]?.itemId;

/**
 * The queue as a routine. A craft or gathering whose output a later craft in the queue uses is marked
 * a feeder: loading plans it again from what you hold then, rather than gathering a stale amount.
 */
export function routineFromQueue(jobs: QueueJob[]): RoutineJob[] {
  return jobs.map((job, i) => {
    const r = toRoutineJob(job);
    if (r.kind !== 'craft') return r;
    const out = mainOut(r.actionId);
    const feeds = !!out && jobs.slice(i + 1).some((later) => later.kind === 'craft' && SKILL_ACTIONS[later.actionId]?.inputs.some((inp) => inp.itemId === out));
    return feeds ? { ...r, feeder: true } : r;
  });
}

export function saveRoutine(state: GameState, name: string, index = state.routines.length): boolean {
  if (state.activityQueue.length === 0 || index < 0 || index > state.routines.length || index >= roomFor(ROUTINES_MAX)) return false;
  state.routines[index] = { name: name.trim().slice(0, 32) || `Routine ${index + 1}`, jobs: routineFromQueue(state.activityQueue) };
  return true;
}

export function deleteRoutine(state: GameState, index: number): void {
  if (index >= 0 && index < state.routines.length) state.routines.splice(index, 1);
}

/** Why a routine job cannot be queued now, or null. */
function blocker(state: GameState, job: RoutineJob): string | null {
  if (job.kind === 'craft') {
    const def = SKILL_ACTIONS[job.actionId];
    if (!def) return 'That recipe is gone';
    if (def.realmReq !== undefined && state.player.realm < def.realmReq) return `Requires ${realmTitle(def.realmReq)}`;
    if (skillLevel(state, def.skill) < def.level) return `Requires ${SKILLS[def.skill].name} level ${def.level}`;
    return recipeUnknown(state, def);
  }
  if (job.kind === 'fight') {
    const region = REGIONS.find((r) => r.id === job.regionId);
    if (!region || !MONSTERS[job.monsterId]) return 'That beast is not there';
    return belowBlocker(state, region);
  }
  if (job.kind === 'dungeon') return DUNGEON_BY_ID[job.dungeonId] ? null : 'That dungeon is gone';
  return null;
}

export interface RoutinePlan {
  /** The jobs that would be added, in order, the supplies worked out afresh included. */
  jobs: QueueJob[];
  /** Jobs left out, and why: a level or realm not reached, or already held. */
  skipped: { name: string; why: string }[];
  /** Whether all of it fits in the queue now. Nothing is added unless it does. */
  fits: boolean;
}

/**
 * What loading these jobs would add now: each craft planned against the queue as it is plus what this
 * load has added before it, its feeders worked out again; jobs you cannot do now named and left out.
 */
export function planRoutine(state: GameState, jobs: RoutineJob[]): RoutinePlan {
  const added: QueueJob[] = [];
  const skipped: RoutinePlan['skipped'] = [];
  const view = () => ({ ...state, activityQueue: [...state.activityQueue, ...added] }) as GameState;
  for (const r of jobs) {
    if (r.kind === 'craft' && r.feeder) continue;
    const why = blocker(state, r);
    const name = jobName({ ...r, made: 0, done: 0, spent: 0 } as unknown as QueueJob);
    if (why) {
      skipped.push({ name, why });
      continue;
    }
    if (r.kind === 'craft') {
      const def = SKILL_ACTIONS[r.actionId];
      const out = def.outputs[0];
      // Make: the runs it expects for the whole amount again, not what was left when it was kept.
      let runs = r.make !== undefined ? Math.ceil(r.make / Math.max(1, out?.qty ?? 1)) : r.qty;
      if (r.until !== undefined && out) {
        const after = heldAfterQueue(view(), out.itemId);
        runs = Math.max(0, Math.ceil((r.until - after) / Math.max(1, out.qty)));
        if (runs === 0) {
          skipped.push({ name, why: `You will hold ${r.until.toLocaleString()} already` });
          continue;
        }
      }
      const plan = planBatch(view(), r.actionId, Math.min(runs, CRAFT_JOB_MAX), r.keep ?? 0);
      const reserve = r.keep ? { keep: r.keep } : {};
      for (const j of plan.jobs) added.push({ kind: 'craft', actionId: j.actionId, qty: j.qty, made: 0, ...reserve });
      added.push({ kind: 'craft', actionId: r.actionId, qty: r.until !== undefined ? CRAFT_JOB_MAX : runs, made: 0, ...(r.until !== undefined ? { until: r.until } : {}), ...(r.make !== undefined ? { make: r.make, produced: 0 } : {}), ...reserve });
    } else if (r.kind === 'fight' || r.kind === 'dungeon') {
      if (r.until && haveForCost(state, r.until.itemId) >= r.until.qty) {
        skipped.push({ name, why: `You hold ${r.until.qty.toLocaleString()} ${ITEMS[r.until.itemId]?.name ?? ''} already` });
        continue;
      }
      added.push(r.kind === 'fight' && r.make ? { ...r, make: { ...r.make }, done: 0, got: 0 } : { ...r, done: 0 });
    } else {
      added.push({ ...r, spent: 0 });
    }
  }
  return { jobs: added, skipped, fits: added.length > 0 && added.length <= queueRoom(state) };
}

/** Add a planned routine to the end of the queue, whole or not at all. Returns how many jobs went in. */
export function loadPlanned(state: GameState, plan: RoutinePlan): number {
  if (!plan.fits) return 0;
  state.activityQueue.push(...plan.jobs.map((j) => ({ ...j })));
  return plan.jobs.length;
}

/** Remember what you just queued, for Again and the repeat key. */
export function rememberJob(state: GameState, job: QueueJob): void {
  const r = toRoutineJob(job);
  if (r.kind === 'craft') state.lastJobs.craft = r;
  else if (r.kind === 'fight') state.lastJobs.fight = r;
  else return;
  state.lastJobs.last = r.kind;
}

// ── Low-stock suggestions ──

export function setRestock(state: GameState, itemId: string, below: number, to: number): boolean {
  const base = ITEMS[itemId]?.baseId ?? itemId;
  if (!ITEMS[base] || !Number.isInteger(below) || !Number.isInteger(to) || below < 1 || to <= below) return false;
  const rule: RestockRule = { itemId: base, below, to };
  const at = state.restock.findIndex((r) => r.itemId === base);
  if (at >= 0) state.restock[at] = rule;
  else if (state.restock.length >= RESTOCK_MAX) return false;
  else state.restock.push(rule);
  return true;
}

export function removeRestock(state: GameState, itemId: string): void {
  state.restock = state.restock.filter((r) => r.itemId !== (ITEMS[itemId]?.baseId ?? itemId));
}

/** The rules whose item has fallen below its mark and that the queue will not already bring back. */
export function restockDue(state: GameState): (RestockRule & { have: number })[] {
  return state.restock
    .map((r) => ({ ...r, have: haveForCost(state, r.itemId) }))
    .filter((r) => r.have < r.below && heldAfterQueue(state, r.itemId) < r.below);
}

export type { Routine };
