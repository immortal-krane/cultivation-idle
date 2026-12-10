import { YEAR_REAL_SEC } from '../../data/time';
import type { GameState, ModifierTotals } from '../state';
import { ageless } from './beyondPath';
import { lifeStatus } from './legacy';

/**
 * What years spent cost this life, in its own terms (the Foundations audit, 8 Dec 2026): a burn, a
 * draw of essence or a turn of the hourglass names how many years go, what is left before and after,
 * the share of what remains, and the real time those years are (you age a year for every real day,
 * online or not). Shown beside the confirm button at every detail level, because they never come back.
 */
export interface BurnStakes {
  years: number;
  /** Years before the lifespan runs out, now and afterwards (whole years, never below 0). */
  leftNow: number;
  leftAfter: number;
  /** The share of the years left that this spends (0 to 1). */
  shareOfLeft: number;
  /** The real time those years would have lasted: a year is a real day. */
  realSec: number;
  /** Real time left before the lifespan runs out, now and afterwards. */
  realLeftNow: number;
  realLeftAfter: number;
  /** After this, the life is in its last tenth (or past it). */
  lateAfter: boolean;
}

export function burnStakes(state: GameState, mods: ModifierTotals, years: number): BurnStakes | null {
  if (ageless(state) || years <= 0) return null;
  const life = lifeStatus(state, mods);
  const leftNowExact = Math.max(0, life.lifespan - life.age);
  const leftAfterExact = Math.max(0, leftNowExact - years);
  return {
    years,
    leftNow: Math.floor(leftNowExact),
    leftAfter: Math.floor(leftAfterExact),
    shareOfLeft: leftNowExact > 0 ? Math.min(1, years / leftNowExact) : 1,
    realSec: years * YEAR_REAL_SEC,
    realLeftNow: leftNowExact * YEAR_REAL_SEC,
    realLeftAfter: leftAfterExact * YEAR_REAL_SEC,
    lateAfter: leftAfterExact <= life.lifespan * 0.1,
  };
}
