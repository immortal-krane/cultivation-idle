import type { RegionDef } from '../../data/types';
import { realmTitle } from '../../data/realms';
import { BELOW_GATE_REGION, BELOW_OPENS } from '../../data/worldBelow';
import type { GameState } from '../state';

// The way down (data/worldBelow.ts): the Ghost Gate under the Blackwind Marsh.

/** Whether you have found the Ghost Gate: you have stood in the Blackwind Marsh. */
export function foundTheGate(state: GameState): boolean {
  return state.map.visited.includes(BELOW_GATE_REGION);
}

/** Why you cannot hunt a region of the world below now, or null (and null for any region above). */
export function belowBlocker(state: GameState, region: RegionDef): string | null {
  if (!region.below) return null;
  if (state.player.realm < BELOW_OPENS) return `The Ghost Gate opens only to ${realmTitle(BELOW_OPENS)} and above.`;
  if (!foundTheGate(state)) return 'The way down is the Ghost Gate, under the Blackwind Marsh. Travel to the marsh once to find it.';
  return null;
}
