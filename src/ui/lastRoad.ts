import type { GameState } from '../engine/state';
import { isUnlocked } from '../engine/systems/tutorial';

/** The three roads' pages: Qi is the Cultivation page, Body is Physique, Soul is Soul. */
export type RoadPage = 'cultivation' | 'physique' | 'soul';

/** Kept on this device only, like a remembered tab: which road the Cultivation entry opens. */
const KEY = 'ascendant-dao:last-road';

export const isRoadPage = (id: string): id is RoadPage => id === 'cultivation' || id === 'physique' || id === 'soul';

/** The road you stood on last, remembered for the sidebar's Cultivation entry. */
export function rememberRoad(page: RoadPage): void {
  try {
    localStorage.setItem(KEY, page);
  } catch {
    // Private windows and blocked storage: the entry opens Qi, which is the default anyway.
  }
}

/**
 * Where the sidebar's Cultivation entry goes: the road you used last on this device, or Qi when
 * there is none, or when that road has not opened for the character you are playing now.
 */
export function roadToOpen(s: GameState): RoadPage {
  let last: string | null = null;
  try {
    last = localStorage.getItem(KEY);
  } catch {
    last = null;
  }
  return (last === 'physique' || last === 'soul') && isUnlocked(s, last) ? last : 'cultivation';
}
