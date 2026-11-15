import { ARROW_TIERS, arrowMight } from '../../data/arrows';
import type { GameState } from '../state';
import { itemCount, removeItem } from './inventory';

// The bow's quiver (roadmap stage 41, data/arrows.ts): what is in it, and loosing from it.

/** Every arrow held, of any grade. */
export function arrowsHeld(state: GameState): number {
  return ARROW_TIERS.reduce((sum, a) => sum + itemCount(state, a.id), 0);
}

/** The arrow loosed next: the one made nearest your realm, so the strongest you hold. */
export function bestArrow(state: GameState): (typeof ARROW_TIERS)[number] | null {
  let best: (typeof ARROW_TIERS)[number] | null = null;
  for (const a of ARROW_TIERS) if (itemCount(state, a.id) > 0 && (!best || a.realm > best.realm)) best = a;
  return best;
}

/**
 * Loose `n` arrows, the best first, and say how hard they strike: their might as a multiplier on the
 * art, averaged over the arrows loosed. 1 when none could be loosed (the caller checks first).
 */
export function looseArrows(state: GameState, n: number): number {
  let left = n;
  let might = 0;
  while (left > 0) {
    const a = bestArrow(state);
    if (!a) break;
    const take = Math.min(left, itemCount(state, a.id));
    removeItem(state, a.id, take);
    might += take * arrowMight(a.realm, state.player.realm);
    left -= take;
  }
  const loosed = n - left;
  return loosed > 0 ? might / loosed : 1;
}
