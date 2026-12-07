import { REALMS } from './realms';
import type { Modifier } from './types';

// Burning lifespan: years of this life spent for a burst of power (a player's ask). Lifespans double
// with every realm (data/realms.ts) and you age a year for every real day, so every burn costs the
// same share of a life at every realm: ten years at Qi Refining are a real ten days, and the same
// share of a Dao Ancestor's ten million years is as many again of theirs.

export interface LifeBurnDef {
  id: string;
  name: string;
  /** Years of this life it spends, for good: at Qi Refining and below, for one that `scales`. */
  years: number;
  /**
   * Costs the same share of a life at every realm (burnYears): its years grow with the realm's
   * lifespan, as its doubling grows with everything else you have.
   */
  scales?: boolean;
  /** The effect it grants, and for how long (real seconds). */
  buff: { name: string; modifiers: Modifier[]; durationSec: number };
  description: string;
}

export const LIFE_BURNS: LifeBurnDef[] = [
  {
    id: 'burnQi',
    name: 'Burn for qi',
    years: 10,
    scales: true,
    buff: { name: 'Life Fire', modifiers: [{ key: 'cultivationMorePct', value: 100 }], durationSec: 3600 },
    description: 'Years of life poured into the furnace of the dantian. An hour of cultivation at twice the pace, whatever else you have. A longer life burns more years.',
  },
  {
    id: 'burnStrength',
    name: 'Burn for strength',
    years: 10,
    scales: true,
    buff: { name: 'Blood Burning', modifiers: [{ key: 'attackMorePct', value: 50 }, { key: 'maxHpMorePct', value: 30 }], durationSec: 1800 },
    description: 'The blood set alight. Half an hour of a strength the body cannot keep, on top of everything else you have. A longer life burns more years.',
  },
  {
    // mrityunjay's ask: years for the hands, not only the dantian.
    id: 'burnCraft',
    name: 'Burn for the hands',
    years: 10,
    scales: true,
    buff: { name: 'Hands of a Hundred Years', modifiers: [{ key: 'skillSpeedMorePct', value: 100 }], durationSec: 3600 },
    description: 'A century of craft pressed into one hour. Every profession you work goes at twice the pace, whatever else you have. A longer life burns more years.',
  },
  {
    id: 'burnBreakthrough',
    name: 'Burn for a breakthrough',
    years: 25,
    scales: true,
    buff: { name: 'Life Wagered', modifiers: [{ key: 'breakthroughChance', value: 15 }], durationSec: 7200 },
    description: 'Years staked on the next door. For two hours, every breakthrough is easier. A longer life burns more years.',
  },
  {
    id: 'burnTribulation',
    name: 'Burn against heaven',
    years: 25,
    scales: true,
    buff: { name: 'Defiant Life', modifiers: [{ key: 'tribulationResistPct', value: 30 }], durationSec: 7200 },
    description: 'A life thrown in heaven’s face. For two hours, its lightning finds less to break. A longer life burns more years.',
  },
];

export const LIFE_BURN_BY_ID: Record<string, LifeBurnDef> = Object.fromEntries(LIFE_BURNS.map((b) => [b.id, b]));

/**
 * How much longer a realm's life is than Qi Refining's 160 years: what a burn's price is scaled by
 * (burnYears), and what a longevity pill's years are scaled by too (systems/legacy.ts, longevityPillYears).
 */
export function longevityScale(realm: number): number {
  return Math.max(1, (REALMS[realm]?.lifespan ?? 160) / 160);
}

/**
 * The years a burn costs at this realm. One that scales costs what it does at Qi Refining
 * (160 years of life) in the same proportion to the realm's lifespan, to the nearest five: 10 years
 * there, 80 at Nascent Soul, about 655,000 at Dao Ancestor.
 */
export function burnYears(def: LifeBurnDef, realm: number, burned = 0): number {
  const dearer = burnDearer(burned);
  if (!def.scales) return Math.round(def.years * dearer);
  const share = Math.max(1, (REALMS[realm]?.lifespan ?? 160) / 160);
  return Math.max(def.years, Math.round((def.years * share * dearer) / 5) * 5);
}

/**
 * A life that has been burned burns dearer (the December 2026 audit). Lifespans double with every
 * realm and a realm takes a small part of one, so years were never short: 102 burns for qi fitted
 * into a climb to True Immortal, and a burn against heaven before every storm left two thirds of the
 * life standing (docs/LIFESPAN_BURN_REPORT.md). A burn cost nothing anyone could feel.
 *
 * Now the share of this life already burned is kept (player.lifeBurned), it is never won back by
 * breaking through, and every burn costs this much more for each whole life's worth burned: at
 * BURN_DEARER 2, a burn costs half as much again once a quarter of the life is gone, and double at
 * half. The first burn costs what it always did, so one in an emergency is as good as it was; a
 * life holds about nine burns for qi, or three against heaven, and each is weighed against the next.
 */
export const BURN_DEARER = 2;
export function burnDearer(burned: number): number {
  return 1 + BURN_DEARER * Math.max(0, Math.min(1, burned));
}

/** You cannot burn your life closer to its end than this many years. */
export const BURN_FLOOR_YEARS = 10;

// The Hourglass of Borrowed Years: a rare find, turned by hand, that spends years for a long boost to
// cultivation and grows with use. It is not on the Treasure Ranking and takes no attunement slot: it
// sits in the pack and does nothing until you turn it. Lost at reincarnation like everything carried.
//
// Numbers (a year is a real day). A turn costs 12 years up to a 160-year life, scaling with the realm's
// lifespan as the burns do (so 7.5% of a 160-year life, and the same share later). It gives
// cultivation more for two hours. Level 1 gives +30%, each turn adds 10, the fifth turn onward +70%:
//   level 1: 0.6 hours of extra cultivation for 12 years (0.05 an hour per year; Burn for qi is 0.10)
//   level 5: 1.4 hours for 12 years (0.117 an hour per year, a sixth better than Burn for qi at 10)
// It starts half as good as the plain burn and needs five turns (60 years at that size) to pass it,
// so it is a reason to keep a life long and keep turning it, not a shortcut. It refreshes rather than
// stacks, and it multiplies with whatever else you have, as the burns do.
export const HOURGLASS_ITEM = 'hourglass_borrowed_years';
export const HOURGLASS_MAX_LEVEL = 5;
export const HOURGLASS_BASE_YEARS = 12;
export const HOURGLASS_DURATION_SEC = 7200;
/** Cultivation more, in percent, for a hourglass that has been turned this many times (0 turns: the first gives level 1). */
export function hourglassPct(level: number): number {
  return 30 + 10 * (Math.min(HOURGLASS_MAX_LEVEL, Math.max(1, level)) - 1);
}
/** Years a turn costs at this realm. */
export function hourglassYears(realm: number, burned = 0): number {
  const share = Math.max(1, (REALMS[realm]?.lifespan ?? 160) / 160);
  return Math.max(HOURGLASS_BASE_YEARS, Math.round((HOURGLASS_BASE_YEARS * share * burnDearer(burned)) / 5) * 5);
}
/** It never takes more than leaves this share of the lifespan, or BURN_FLOOR_YEARS, whichever is more. */
export const HOURGLASS_SAFE_SHARE = 0.1;

/**
 * Drawing life essence (docs/LIFESPAN-CURRENCY-PLAN.md): years, priced as a burn that scales, turned
 * into Life Essence, an alchemy ingredient that keeps. Per year it buys more than a burn, once the
 * herbs, the recipe and the furnace's time are paid too.
 */
export const ESSENCE_DRAW: LifeBurnDef = {
  id: 'drawEssence',
  name: 'Draw life essence',
  years: 10,
  scales: true,
  buff: { name: 'Life Essence', modifiers: [], durationSec: 0 },
  description: 'Years drawn out of the body and pressed into essence that keeps: the furnace makes heaven-defying pills of it.',
};
export const ESSENCE_ITEM = 'life_essence';
export const ESSENCE_PER_DRAW = 3;
