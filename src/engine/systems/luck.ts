import { nextFloat, randInt, type RngState } from '../rng';
import type { GameState, ModifierTotals } from '../state';

/** Innate fortune: average of three d100 rolls, a bell curve centred on ~50. */
export function rollInnateLuck(rng: RngState): number {
  return Math.round((randInt(rng, 1, 100) + randInt(rng, 1, 100) + randInt(rng, 1, 100)) / 3);
}

export function effectiveLuck(state: GameState, mods: ModifierTotals): number {
  return Math.max(0, Math.min(150, state.player.luck + state.daily.fortune + mods.luckFlat));
}

/**
 * A 0..1 roll biased by luck: above 50 take the best of several draws, below 50 the worst.
 * 50 luck → 1 draw, 75 → best of 2, 100 → best of 3; 25 → worst of 2, 0 → worst of 3.
 */
export function luckyRoll(rng: RngState, luck: number): number {
  const draws = 1 + Math.floor(Math.abs(luck - 50) / 25);
  let result = nextFloat(rng);
  for (let i = 1; i < draws; i++) {
    const r = nextFloat(rng);
    result = luck >= 50 ? Math.max(result, r) : Math.min(result, r);
  }
  return result;
}

/** The middle of luckyRoll at this luck: half of all rolls land above it. */
export function luckyMedian(luck: number): number {
  const draws = 1 + Math.floor(Math.abs(luck - 50) / 25);
  // The best of `draws` rolls lands above m with chance 1 - m^draws; the worst of them, (1 - m)^draws.
  return luck >= 50 ? Math.pow(0.5, 1 / draws) : 1 - Math.pow(0.5, 1 / draws);
}

/** Multiplier for rare outcomes (rare drops, rare gathers, encounters). */
export function luckChanceMult(luck: number): number {
  return 0.5 + luck / 100;
}

export function luckBreakthroughBonus(luck: number): number {
  return (luck - 50) * 0.001;
}

export function luckLabel(luck: number): string {
  if (luck >= 90) return 'Heaven-Favoured';
  if (luck >= 70) return 'Fortunate';
  if (luck >= 40) return 'Ordinary';
  if (luck >= 20) return 'Ill-Starred';
  return 'Cursed by Heaven';
}
