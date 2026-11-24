import type { GameState } from '../engine/state';
import { goalHave } from '../engine/systems/presets';
import { haveForCost } from '../engine/systems/inventory';
import { ITEMS } from '../data/items';
import { useReturnTrip, type ReturnTrip } from './returnTrip';

// What a goal or a plan still wants of an item (the roadmap's stage 52), apart from AmountPicker so
// that file holds only components.

/**
 * How many more of an item you are after, and for what: a tracked goal, or the plan you left to fetch
 * it (ui/returnTrip.ts). Null when neither wants any.
 */
export function stillNeeded(state: GameState, itemId: string, trip: ReturnTrip | null): { n: number; why: string } | null {
  const base = ITEMS[itemId]?.baseId ?? itemId;
  if (trip && (ITEMS[trip.itemId]?.baseId ?? trip.itemId) === base) {
    // Any grade of a pill counts, as the plan that sent you counted it (batchPlan.ts).
    const n = trip.need - haveForCost(state, trip.itemId);
    if (n > 0) return { n, why: 'for your plan' };
  }
  const goal = state.goals.find((g) => g.itemId === base);
  if (goal) {
    const n = goal.qty - goalHave(state, base);
    if (n > 0) return { n, why: 'for your goal' };
  }
  return null;
}

export function useStillNeeded(state: GameState, itemId: string): { n: number; why: string } | null {
  return stillNeeded(state, itemId, useReturnTrip());
}
