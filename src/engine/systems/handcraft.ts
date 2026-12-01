import { FLAW_CAUGHT } from '../../data/soul';
import { focusHeld } from './soul';
import { SKILL_ACTIONS } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { isGraded } from '../../data/items';
import { isQualitySkill } from './crafting';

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
  // Sense the Flaw (a Craft Soul Manual, the Soul Road): a quarter of every slip is caught.
  if (focusHeld(g.state, 'craft')) score = score + (1 - score) * FLAW_CAUGHT;
  // Better quality where what it makes has grades; otherwise (paper, ink, flags) a chance of two.
  const graded = isQualitySkill(skill) && def.outputs.some((o) => o.chance === undefined && isGraded(o.itemId));
  const quality = graded ? handQuality(score) : 0;
  const double = graded ? 0 : handDouble(score);
  s.crafting.hand = { actionId: def.id, quality, double };
  g.log(
    quality > 0
      ? `You work the ${def.name} by hand: +${quality} quality when it comes out.`
      : double > 0
        ? `You work the ${def.name} by hand: a ${Math.round(double * 100)}% chance it comes out twice.`
        : `You work the ${def.name} by hand, but it gets away from you. It will come out as it would have.`,
    quality > 0 || double > 0 ? 'success' : 'info',
  );
  g.invalidate();
  return { quality, double };
}

/** What a batch worked by hand gets as it comes out, spent with it. Nothing for any other batch. */
export function takeHand(state: GameState, def: SkillActionDef): { quality: number; double: number; worked: boolean; pushed: boolean } {
  const hand = state.crafting.hand;
  if (!hand || hand.actionId !== def.id) return { quality: 0, double: 0, worked: false, pushed: false };
  state.crafting.hand = null;
  // Worked well enough to count (systems/fineCraft.ts): a hand that let it get away adds nothing.
  return { quality: hand.quality, double: hand.double ?? 0, worked: hand.quality > 0 || (hand.double ?? 0) > 0, pushed: !!hand.pushed };
}
