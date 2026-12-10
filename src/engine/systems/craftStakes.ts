import { AGEING_BY_ID } from '../../data/ageing';
import { QUALITY_THRESHOLDS, RUINED_OUTPUT } from '../../data/crafting';
import { isGraded, ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { runsToHold } from './batchPlan';
import { cappedTier, qualityTierRange, ruinChance } from './crafting';
import { handAt } from './handcraft';
import { marginQty } from './imprintCraft';
import { itemCount } from './inventory';
import { workedIn } from './refined';
import { effectiveInterval, madeTwoAtATime, overflowChance, preserveChances, rareOutputChance } from './skills';
import { APART_SEC, STUDY_SEC, type StudyMode } from './study';

/**
 * What a choice commits you to, said before you make it (the Foundations audit, 8 Dec 2026). A batch
 * of crafts: what it surely spends, kept apart from what may come out of it (the yield, the chance of
 * a ruined batch, the grades the rolls can reach). The hands-on work: which batch it changes. The
 * study desk, the experiment and the ageing places: whether what goes in comes back, and how long it
 * takes. Read-only: nothing here rolls, spends or reveals a recipe not yet found.
 */

export type StakeMode = 'times' | 'make' | 'until';

export interface CraftStakes {
  /** The batches the amount chosen comes to. */
  runs: number;
  /** Spent for certain by those batches: a ruined batch spends its share too. */
  spends: { itemId: string; qty: number }[];
  /** The refined material worked in, one a batch while any is held (systems/refined.ts). */
  workedIn: { itemId: string; qty: number } | null;
  /** The chance a queued batch keeps its ingredients: it can only spend less, never more. */
  keepChance: number;
  /** False for Make and Until: a ruined batch is made again, so the count of batches can grow. */
  exact: boolean;
  /** Seconds of work at the pace you have now. */
  sec: number;
  /** What comes out if no batch is ruined. */
  outputs: { itemId: string; qty: number }[];
  /** A chance at something more, a batch at a time. */
  rare: { itemId: string; chance: number }[];
  /** The chance any one batch is ruined, and what a ruined batch leaves (or null: nothing). */
  ruin: number;
  ruinLeaves: string | null;
  /** The lowest and highest grade the rolls can reach, under your cap; null where nothing is graded. */
  grades: [number, number] | null;
  /** Past the preserve cap, a chance of one more batch, from your own hands. */
  extraChance: number;
}

/** The batches an amount comes to, counted as the batch plan counts them (ui/BatchPlan.tsx). */
export function stakeRuns(state: GameState, actionId: string, mode: StakeMode, qty: number): number {
  const def = SKILL_ACTIONS[actionId];
  if (!def) return 0;
  const n = Math.max(0, Math.floor(qty || 0));
  if (mode === 'until') return runsToHold(state, actionId, n);
  if (mode === 'make') return Math.ceil(n / Math.max(1, def.outputs[0]?.qty ?? 1));
  return n;
}

/** What so many batches of a recipe surely spend, and apart from it, what may come out of them. */
export function craftStakes(g: GameContext, actionId: string, mode: StakeMode, qty: number): CraftStakes | null {
  const s = g.state;
  const def = SKILL_ACTIONS[actionId];
  if (!def) return null;
  const runs = stakeRuns(s, actionId, mode, qty);
  const worked = workedIn(s, def);
  const ruin = ruinChance(s, def);
  const graded = def.outputs.some((o) => o.chance === undefined && isGraded(o.itemId));
  let grades: [number, number] | null = null;
  if (graded) {
    const [lo, hi] = qualityTierRange(g, def);
    grades = [cappedTier(s, def.skill, Math.min(QUALITY_THRESHOLDS.length, lo)), cappedTier(s, def.skill, Math.min(QUALITY_THRESHOLDS.length, hi))];
  }
  const interval = effectiveInterval(g, def);
  return {
    runs,
    spends: def.inputs.map((i) => ({ itemId: i.itemId, qty: marginQty(s, def, i) * runs })),
    workedIn: worked ? { itemId: worked.id, qty: Math.min(runs, itemCount(s, worked.id)) } : null,
    keepChance: preserveChances(g, def).queued,
    exact: mode === 'times',
    // A mastered recipe makes two in the time of one, when there is enough for two.
    sec: (runs * interval) / (madeTwoAtATime(s, def) ? 2 : 1),
    outputs: def.fishing ? [] : def.outputs.filter((o) => o.chance === undefined).map((o) => ({ itemId: o.itemId, qty: o.qty * runs })),
    rare: def.outputs.filter((o) => o.chance !== undefined).map((o) => ({ itemId: o.itemId, chance: rareOutputChance(g, def, o) })),
    ruin,
    ruinLeaves: ruin > 0 && (def.skill === 'alchemy' || def.skill === 'forging') ? RUINED_OUTPUT : null,
    grades,
    extraChance: def.inputs.length ? overflowChance(g, def) : 0,
  };
}

/**
 * The batch a push or a hand at this station changes (systems/fineCraft.ts, handcraft.ts): the one
 * made by hand if there is one, else your main work's batch once tended. Its name, or null.
 */
export function handTarget(state: GameState, skill: SkillId): string | null {
  return handAt(state, skill)?.def.name ?? null;
}

/** The batch of this craft under way that the chosen refined material goes into now, or null. */
export function workedInNow(state: GameState, skill: SkillId): { batch: string; material: string } | null {
  const a = state.action;
  const def = a?.type === 'skill' ? SKILL_ACTIONS[a.actionId] : undefined;
  if (!def || def.skill !== skill) return null;
  const r = workedIn(state, def);
  return r ? { batch: def.name, material: r.name } : null;
}

/** What committing something costs: what goes in, whether it comes back, and how long it is held. */
export interface CommitStakes {
  itemId: string;
  qty: number;
  /** 'spent': gone, whatever comes of it. 'returned': given back when done. 'changed': comes back as whatever it became. */
  fate: 'spent' | 'returned' | 'changed';
  /** World seconds it takes; 0 for at once. */
  sec: number;
  /** Taken back early: whether it is given back as it was. */
  earlyBack: boolean;
}

/** An experiment at the cauldron or wok: one of it goes in, at once, and is not given back. Never says whether it opens anything. */
export function experimentStakes(itemId: string): CommitStakes {
  return { itemId, qty: 1, fate: 'spent', sec: 0, earlyBack: false };
}

/** The study desk: studying gives it back, taking it apart spends it; put away early, only a study comes back. */
export function studyStakes(itemId: string, mode: StudyMode): CommitStakes {
  return mode === 'study'
    ? { itemId, qty: 1, fate: 'returned', sec: STUDY_SEC, earlyBack: true }
    : { itemId, qty: 1, fate: 'spent', sec: APART_SEC, earlyBack: false };
}

/**
 * Leaving something to change in the abode (systems/ageing.ts): what goes in, and the wait for its
 * first change. Taken out before that it comes back as it was; after, as the last change it reached.
 */
export function ageingStakes(id: string, weaponId?: string): CommitStakes | null {
  const def = AGEING_BY_ID[id];
  if (!def) return null;
  const itemId = 'weapon' in def.input ? weaponId : def.input.itemId;
  if (!itemId || !ITEMS[itemId]) return null;
  const qty = 'weapon' in def.input ? 1 : def.input.qty;
  const first = def.stages[0]?.hours ?? 0;
  // Night hours count half of every day, so the blade waits twice as long by the clock.
  return { itemId, qty, fate: 'changed', sec: first * 3600 * (def.nightOnly ? 2 : 1), earlyBack: true };
}
