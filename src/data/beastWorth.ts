import type { Modifier, ModifierKey } from './types';

/**
 * What a beast is worth per level, on one scale (roadmap stage 56, "a pass over every pet, moth
 * against fox first"). Every beast grows to the same level cap, so a beast that takes a higher Beast
 * Taming level and a longer hatch has to give more per level, or the cloud fox at taming 8 is as good
 * as anything after it. One point is about one per cent of a main stat (attack, health, the body).
 *
 * The weights are a judgement, kept here so they can be argued with: luck counts as two and a half
 * points because five luck sits beside ten per cent insight in a companion's Soul Resonance; flat
 * stats count little because they stop mattering after Core Formation (data/flatShares.ts).
 */
export const BEAST_WORTH: Partial<Record<ModifierKey, number>> = {
  attackPct: 1,
  maxHpPct: 1,
  physiquePct: 1,
  physiqueFlat: 0.1,
  soulDefensePct: 0.6,
  soulDefenseFlat: 0.1,
  qiRegenPct: 0.6,
  qiRegenFlat: 1,
  cultivationPct: 1.5,
  insightPct: 1.2,
  lootChancePct: 0.8,
  gatherYieldPct: 1,
  farmingSpeedPct: 0.4,
  luckFlat: 2.5,
  critChancePct: 2,
  attackSpeedPct: 1.5,
  skillSpeedPct: 1.2,
  lifestealPct: 4,
  tribulationResistPct: 2.5,
  heartDemonResist: 1.5,
  craftQualityFlat: 4,
  bloodQiGainPct: 0.4,
};

/** Points a beast's per-level bonuses are worth. A key with no weight counts as one point. */
export function beastWorth(perLevel: Modifier[]): number {
  return perLevel.reduce((sum, m) => sum + m.value * (BEAST_WORTH[m.key] ?? 1), 0);
}

/** What a beast of this Beast Taming level should be worth per level: 0.6 at taming 1, 1 at 99. */
export function beastWorthTarget(tamingLevel: number): number {
  return 0.6 + 0.004 * tamingLevel;
}

/** No beast may fall further under its target than this (beastWorth.test.ts). */
export const BEAST_WORTH_FLOOR = 0.85;
