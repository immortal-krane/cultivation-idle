import { an } from '../numText';
import { FLAW_CAUGHT } from '../../data/soul';
import { focusHeld } from './soul';
import { SEASON_HAND } from '../../data/rankedStart';
import { SKILL_ACTIONS } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { isGraded } from '../../data/items';
import { isQualitySkill } from './crafting';
import { canPerform, completeAction, effectiveInterval, madeTwoAtATime } from './skills';

/**
 * Crafting by hand (the roadmap's hands-on crafting): at a station in the cave abode's rooms you
 * step up to the batch you are making and work it yourself, a short game of a few seconds
 * (world3d/handGames.ts). How well you did adds quality to that batch when it comes out; a batch
 * with no grades to raise (talisman paper, ink, array flags) gets a chance of coming out twice
 * instead. It never makes a batch faster, and a poor hand is no worse than leaving
 * it be: idle crafting stays as it is, and tending only ever helps the batch in front of you.
 */

/** The most quality a perfect hand adds to a batch: most of a grade (data/crafting.ts, QUALITY_THRESHOLDS). */
export const HAND_QUALITY_MAX = 15;
/** For a craft with no grades, the best chance a perfect hand gives of the batch coming out twice. */
export const HAND_DOUBLE_MAX = 0.75;
/** Below this share of the game done well, the hand adds nothing. */
const HAND_FLOOR = 0.25;

/** How well it went past the floor, from 0 to 1. */
const past = (score: number) => {
  const s = Math.max(0, Math.min(1, score));
  return s < HAND_FLOOR ? 0 : (s - HAND_FLOOR) / (1 - HAND_FLOOR);
};

/** What a score from 0 (all wrong) to 1 (perfect) adds to the batch's quality. */
export function handQuality(score: number): number {
  return Math.round(HAND_QUALITY_MAX * past(score));
}

/** For a craft with no grades: the chance, from the score, that the batch comes out twice. */
export function handDouble(score: number): number {
  return Math.round(HAND_DOUBLE_MAX * past(score) * 100) / 100;
}

/** The recipe of `skill` you are making now, if you are. */
export function batchInHand(state: GameState, skill: SkillId): SkillActionDef | null {
  const a = state.action;
  if (a?.type !== 'skill') return null;
  const def = SKILL_ACTIONS[a.actionId];
  return def?.skill === skill ? def : null;
}

/** Why you cannot work the batch of `skill` by hand now, or null. */
export function handBlocker(state: GameState, skill: SkillId): string | null {
  const def = batchInHand(state, skill);
  if (!def) return 'Nothing of yours is being made here. Start a recipe first.';
  if (state.crafting.hand?.actionId === def.id) return 'You have tended this batch already. It is still cooking.';
  return null;
}

/**
 * Works the batch in progress by hand, with how well it went (0 to 1). Returns what it adds (quality,
 * or for a craft with no grades the chance of coming out twice), or null if it cannot be worked.
 */
export function tendByHand(g: GameContext, skill: SkillId, score: number): { quality: number; double: number } | null {
  const s = g.state;
  if (handBlocker(s, skill)) return null;
  const def = batchInHand(s, skill)!;
  const { quality, double } = handResult(g, def, score);
  s.crafting.hand = { actionId: def.id, quality, double };
  sayHand(g, def, quality, double);
  g.invalidate();
  return { quality, double };
}

/** What a hand of `score` adds to a batch of `def`: quality where it has grades, else a chance of two. */
function handResult(g: GameContext, def: SkillActionDef, score: number): { quality: number; double: number } {
  // In a season every hand is a good one, whatever the page says of it (data/rankedStart.ts).
  if (g.state.legacy.seasonal) score = SEASON_HAND;
  // Sense the Flaw (a Craft Soul Manual, the Soul Road): a quarter of every slip is caught.
  if (focusHeld(g.state, 'craft')) score = score + (1 - score) * FLAW_CAUGHT;
  // Better quality where what it makes has grades; otherwise (paper, ink, flags) a chance of two.
  const graded = isQualitySkill(def.skill) && def.outputs.some((o) => o.chance === undefined && isGraded(o.itemId));
  return { quality: graded ? handQuality(score) : 0, double: graded ? 0 : handDouble(score) };
}

function sayHand(g: GameContext, def: SkillActionDef, quality: number, double: number): void {
  g.log(
    quality > 0
      ? `You work the ${def.name} by hand: +${quality} quality when it comes out.`
      : double > 0
        ? `You work the ${def.name} by hand: ${an(`${Math.round(double * 100)}%`)} chance it comes out twice.`
        : `You work the ${def.name} by hand, but it gets away from you. It will come out as it would have.`,
    quality > 0 || double > 0 ? 'success' : 'info',
  );
}

// ── A batch by hand, beside your main work (JOLicorice) ─────────────────────────────────────────
// Started at its station by working it, it is made once, in its own place: meditation, gathering or a
// fight goes on meanwhile. Only the same craft's own work waits for it, since a cauldron holds one batch.
// It takes the recipe's usual time and pays its inputs as it comes out, as any batch does.

/** The crafts with a station to work at by hand (world3d/handStations.ts). */
export const HAND_CRAFTS: readonly SkillId[] = ['alchemy', 'forging', 'talismans', 'cuisine', 'formations', 'puppetry', 'enchanting'];

/** The batch being made by hand (of `skill`, when named), if there is one. */
export function byHandBatch(state: GameState, skill?: SkillId): SkillActionDef | null {
  const m = state.crafting.byHand;
  const def = m ? SKILL_ACTIONS[m.actionId] : undefined;
  return def && (!skill || def.skill === skill) ? def : null;
}

/** Whether your main work waits for the batch by hand: it is the same craft, and its station holds one batch. */
export function mainWaitsForHand(state: GameState): boolean {
  const a = state.action;
  if (a?.type !== 'skill') return false;
  const main = SKILL_ACTIONS[a.actionId];
  return !!main && !!byHandBatch(state, main.skill);
}

/** Why `actionId` cannot be started by hand now, or null. */
export function byHandBlocker(state: GameState, actionId: string): string | null {
  const def = SKILL_ACTIONS[actionId];
  if (!def || !HAND_CRAFTS.includes(def.skill)) return 'That is not made at a station.';
  const check = canPerform(state, def);
  return check.ok ? null : `${check.reason}.`;
}

/**
 * Starts `actionId` by hand, worked with how well it went (0 to 1). A batch already by hand is set
 * down for it (nothing of it was spent yet). Your main work is not touched.
 */
export function startByHand(g: GameContext, actionId: string, score: number): { quality: number; double: number } | null {
  const s = g.state;
  const why = byHandBlocker(s, actionId);
  if (why) {
    g.log(`Cannot start it by hand: ${why}`, 'warning');
    return null;
  }
  const def = SKILL_ACTIONS[actionId];
  const before = byHandBatch(s);
  if (before) g.log(`You set the ${before.name} down. Nothing in it was spent.`, 'info');
  const { quality, double } = handResult(g, def, score);
  s.crafting.byHand = { actionId, progressSec: 0, quality, double };
  sayHand(g, def, quality, double);
  g.invalidate();
  return { quality, double };
}

/** Sets the batch by hand down: nothing in it was spent, and nothing comes of it. */
export function stopByHand(g: GameContext): boolean {
  const def = byHandBatch(g.state);
  if (!g.state.crafting.byHand) return false;
  g.state.crafting.byHand = null;
  g.log(`You set the ${def?.name ?? 'batch'} down. Nothing in it was spent.`, 'info');
  g.invalidate();
  return true;
}

/** How far the batch by hand is, from 0 to 1. */
export function byHandProgress(g: GameContext): number {
  const m = g.state.crafting.byHand;
  const def = byHandBatch(g.state);
  return m && def ? Math.min(1, m.progressSec / effectiveInterval(g, def)) : 0;
}

/** The batch by hand cooks beside your main work, and comes out once, with its hand. */
export function tickByHand(g: GameContext, dt: number): void {
  const s = g.state;
  const m = s.crafting.byHand;
  if (!m) return;
  const def = SKILL_ACTIONS[m.actionId];
  if (!def) {
    s.crafting.byHand = null;
    return;
  }
  m.progressSec += dt;
  if (m.progressSec < effectiveInterval(g, def)) return;
  s.crafting.byHand = null;
  // Its own hand, for this batch alone: the main work's tended batch (if any) keeps its own.
  const main = s.crafting.hand ?? null;
  s.crafting.hand = { actionId: def.id, quality: m.quality, double: m.double, pushed: m.pushed };
  const made = completeAction(g, def);
  // A mastered recipe comes out two at a time, as it does at the main work, when there is enough for two.
  if (made && madeTwoAtATime(s, def) && canPerform(s, def).ok) completeAction(g, def);
  s.crafting.hand = main;
  if (made) g.log(`Your ${def.name}, worked by hand, is done.`, 'success');
  g.invalidate();
}

/** The batch of `skill` a hand is on: the one by hand, else the main work's once tended, with that hand. */
export function handAt(state: GameState, skill: SkillId): { def: SkillActionDef; hand: { quality: number; pushed?: boolean } } | null {
  const by = byHandBatch(state, skill);
  if (by) return { def: by, hand: state.crafting.byHand! };
  const def = batchInHand(state, skill);
  const hand = state.crafting.hand;
  return def && hand?.actionId === def.id ? { def, hand } : null;
}

/** What a batch worked by hand gets as it comes out, spent with it. Nothing for any other batch. */
export function takeHand(state: GameState, def: SkillActionDef): { quality: number; double: number; worked: boolean; pushed: boolean } {
  const hand = state.crafting.hand;
  if (!hand || hand.actionId !== def.id) return { quality: 0, double: 0, worked: false, pushed: false };
  state.crafting.hand = null;
  // Worked well enough to count (systems/fineCraft.ts): a hand that let it get away adds nothing.
  return { quality: hand.quality, double: hand.double ?? 0, worked: hand.quality > 0 || (hand.double ?? 0) > 0, pushed: !!hand.pushed };
}
