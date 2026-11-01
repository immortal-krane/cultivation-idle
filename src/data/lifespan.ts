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
 * The years a burn costs at this realm. One that scales costs what it does at Qi Refining
 * (160 years of life) in the same proportion to the realm's lifespan, to the nearest five: 10 years
 * there, 80 at Nascent Soul, about 655,000 at Dao Ancestor.
 */
export function burnYears(def: LifeBurnDef, realm: number): number {
  if (!def.scales) return def.years;
  const share = Math.max(1, (REALMS[realm]?.lifespan ?? 160) / 160);
  return Math.max(def.years, Math.round((def.years * share) / 5) * 5);
}

/** You cannot burn your life closer to its end than this many years. */
export const BURN_FLOOR_YEARS = 10;
