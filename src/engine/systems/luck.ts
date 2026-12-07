import { nextFloat, randInt, type RngState } from '../rng';
import type { Modifier } from '../../data/types';
import type { GameState, ModifierTotals } from '../state';
import { holds } from './disciplines';

/** Innate fortune: average of three d100 rolls, a bell curve centred on ~50. */
export function rollInnateLuck(rng: RngState): number {
  return Math.round((randInt(rng, 1, 100) + randInt(rng, 1, 100) + randInt(rng, 1, 100)) / 3);
}

export function effectiveLuck(state: GameState, mods: ModifierTotals): number {
  // The discipline of No Star (data/disciplines.ts): nothing raises it, not the day, gear or a Dao.
  if (holds(state, 'noStar')) return 0;
  return Math.max(0, Math.min(LUCK_CAP, state.player.luck + state.daily.fortune + mods.luckFlat));
}

/**
 * How many draws a luck is worth, smoothly: 50 luck is one, every 25 past it (or short of it) one more,
 * and every point between counts for its share. It went by whole steps (75, 100, 125, 150), so a
 * cultivator at 51-74 luck rolled exactly as one at 50, and most luck gained from gear or titles below
 * the next step bought nothing in a craft's grade or a gamble (the progression rework).
 */
export function luckDraws(luck: number): number {
  return 1 + Math.abs(luck - 50) / 25;
}

/**
 * A 0..1 roll biased by luck: above 50 the best of several draws, below 50 the worst; 75 → best of
 * 2, 100 → best of 3, 25 → worst of 2, and between the steps in proportion. The whole draws are taken
 * as before (so a seed spends the same numbers) and the result bent to the fractional count: the best
 * of n has the chance m^n of falling under m, and raising it to n/k gives exactly m^k.
 */
export function luckyRoll(rng: RngState, luck: number): number {
  const k = luckDraws(luck);
  const draws = Math.floor(k);
  let result = nextFloat(rng);
  for (let i = 1; i < draws; i++) {
    const r = nextFloat(rng);
    result = luck >= 50 ? Math.max(result, r) : Math.min(result, r);
  }
  if (k === draws) return result;
  return luck >= 50 ? Math.pow(result, draws / k) : 1 - Math.pow(1 - result, draws / k);
}

/** The middle of luckyRoll at this luck: half of all rolls land above it. */
export function luckyMedian(luck: number): number {
  const k = luckDraws(luck);
  // The best of k rolls lands above m with chance 1 - m^k; the worst of them, (1 - m)^k.
  return luck >= 50 ? Math.pow(0.5, 1 / k) : 1 - Math.pow(0.5, 1 / k);
}

/** The most luck counts for; what lies past it does nothing. */
export const LUCK_CAP = 150;

/** Luck you hold past the cap, which does nothing (0 when under it): for the pages to say so. */
export function luckOverCap(state: GameState, mods: ModifierTotals): number {
  if (holds(state, 'noStar')) return 0;
  return Math.max(0, state.player.luck + state.daily.fortune + mods.luckFlat - LUCK_CAP);
}

/** Multiplier for rare outcomes (rare drops, rare gathers, encounters). */
export function luckChanceMult(luck: number): number {
  return 0.5 + luck / 100;
}

export function luckBreakthroughBonus(luck: number): number {
  return (luck - 50) * 0.001;
}

/**
 * Hardened by misfortune (the owner, 2026-11-29, docs/PHASE3-PLAN-2026-11-29.md): every point of your
 * own luck under 50 is this % of cultivation speed. Low luck only took away (rare finds, breakthroughs,
 * the worst of two rolls), so an unlucky birth was a plain loss beside a lucky one. Now it is a life
 * that finds less and sits faster: +8% at 30, +16% at 10.
 *
 * Your own luck only: the roll at birth and what the story has made of it since. The day's fortune
 * and what gear lends are not counted, so nothing can be taken off to earn it.
 */
export const MISFORTUNE_PER_POINT = 0.4;

export function misfortuneBonus(luck: number): number {
  return Math.round(Math.max(0, 50 - luck) * MISFORTUNE_PER_POINT * 10) / 10;
}

export function misfortuneSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  // No Star does not pay it: measured, the bonus made a life without luck faster than one with it.
  const pct = holds(state, 'noStar') ? 0 : misfortuneBonus(state.player.luck);
  return pct > 0 ? [{ source: 'Hardened by misfortune', modifiers: [{ key: 'cultivationPct', value: pct }] }] : [];
}

export function luckLabel(luck: number): string {
  if (luck >= 90) return 'Heaven-Favoured';
  if (luck >= 70) return 'Fortunate';
  if (luck >= 40) return 'Ordinary';
  if (luck >= 20) return 'Ill-Starred';
  return 'Cursed by Heaven';
}
