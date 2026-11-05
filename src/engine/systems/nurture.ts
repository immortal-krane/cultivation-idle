import { ITEMS } from '../../data/items';
import type { GameState } from '../state';
import { isLocked } from './settlement';

/**
 * Giving a child or a disciple something to help them on (Aprix: Dao Seeds, pills and scrolls could
 * have a better use than the one; O_foR_LiL_olD: something to speed a child's growing). One gift a
 * real day to each person, and the item is gone. What it is worth goes by what it would sell for
 * against what a cultivator of their realm is used to, between a small step and a quarter of a realm.
 */

/** Closeness from a gift to a child, and loyalty from one to a disciple. */
export const GIFT_WARMTH = 5;
/** Years of growing a gift gives a child not yet grown. */
export const CHILD_GIFT_YEARS = 1;
const STEP_MIN = 0.03;
const STEP_MAX = 0.25;

/** Whether this can be given: a pill with qi or a breakthrough in it, a Dao catalyst, or a scroll. */
export function isNurturing(itemId: string): boolean {
  const def = ITEMS[itemId];
  if (!def) return false;
  return !!def.pill?.cultivation || !!def.pill?.breakthroughBonus || !!def.daoCatalyst || !!def.teaches;
}

/** What you hold that could be given, the dearest first. */
export function nurtureItems(state: GameState): string[] {
  return Object.keys(state.bank)
    .filter((id) => state.bank[id] > 0 && isNurturing(id) && !isLocked(state, id))
    .sort((a, b) => ITEMS[b].sellPrice - ITEMS[a].sellPrice);
}

/** The share of a realm this gift is worth to someone of this realm. */
export function nurtureStep(itemId: string, realm: number): number {
  const worth = (ITEMS[itemId]?.sellPrice ?? 0) / (600 * Math.pow(3, realm));
  return Math.max(STEP_MIN, Math.min(STEP_MAX, worth));
}
