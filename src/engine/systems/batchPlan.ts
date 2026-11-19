import { SKILL_ACTIONS } from '../../data/skills';
import { ITEMS } from '../../data/items';
import type { SkillActionDef } from '../../data/types';
import type { GameState } from '../state';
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

/**
 * The plan for making this recipe `runs` times. What you hold is counted once, however often it is
 * asked for, and `keep` of each item is left alone (the queue's "Keep at least"), as the queued jobs will.
 */
export function planBatch(state: GameState, actionId: string, runs: number, keep = 0): BatchPlan {
  const lines: PlanLine[] = [];
  const jobs: { actionId: string; qty: number }[] = [];
  const pool = new Map<string, number>();
  // What can be spent of each item: held less the reserve. Below the reserve it is negative, and the
  // gap is made up first: a craft keeping 10 with none held needs 13 gathered to spend 3, not 3 (a
  // review, 2026-11-18). The gap is counted once, the first time the item is asked for.
  const take = (itemId: string, need: number) => {
    if (!pool.has(itemId)) pool.set(itemId, haveForCost(state, itemId) - keep);
    const p = pool.get(itemId)!;
    const got = Math.max(0, Math.min(p, need));
    pool.set(itemId, Math.max(0, p - need));
    return { got, short: need - got + Math.max(0, -p) };
  };
  const walk = (def: SkillActionDef, times: number, depth: number, seen: Set<string>) => {
    for (const input of def.inputs) {
      const need = input.qty * times;
      const { got, short } = take(input.itemId, need);
      const line: PlanLine = { itemId: input.itemId, need, have: got, short, depth };
      lines.push(line);
      if (line.short <= 0) continue;
      const maker = depth < MAX_DEPTH ? chooseMaker(state, input.itemId, seen) : null;
      if (maker) {
        const per = maker.outputs.find((o) => (ITEMS[o.itemId]?.baseId ?? o.itemId) === (ITEMS[input.itemId]?.baseId ?? input.itemId))?.qty ?? 1;
        const n = Math.ceil(line.short / per);
        line.recipe = maker.id;
        line.runs = n;
        walk(maker, n, depth + 1, new Set([...seen, maker.id]));
        jobs.push({ actionId: maker.id, qty: n });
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

/** How many times to make a recipe to hold `hold` of what it makes. */
export function runsToHold(state: GameState, actionId: string, hold: number): number {
  const def = SKILL_ACTIONS[actionId];
  const out = def?.outputs[0];
  if (!out) return 0;
  return Math.max(0, Math.ceil((hold - haveForCost(state, out.itemId)) / out.qty));
}
