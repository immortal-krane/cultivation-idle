import type { Modifier } from './types';

// Burning lifespan: years of this life spent for a burst of power (a player's ask). Lifespans
// were rescaled so this costs something (data/realms.ts): each realm gives about a hundred years,
// and you age a year for every real day, so a year burned is a real day of life gone.

export interface LifeBurnDef {
  id: string;
  name: string;
  /** Years of this life it spends, for good. */
  years: number;
  /** The effect it grants, and for how long (real seconds). */
  buff: { name: string; modifiers: Modifier[]; durationSec: number };
  description: string;
}

export const LIFE_BURNS: LifeBurnDef[] = [
  {
    id: 'burnQi',
    name: 'Burn for qi',
    years: 10,
    buff: { name: 'Life Fire', modifiers: [{ key: 'cultivationPct', value: 100 }], durationSec: 3600 },
    description: 'Years of life poured into the furnace of the dantian. An hour of cultivation at twice the pace.',
  },
  {
    id: 'burnStrength',
    name: 'Burn for strength',
    years: 10,
    buff: { name: 'Blood Burning', modifiers: [{ key: 'attackPct', value: 50 }, { key: 'maxHpPct', value: 30 }], durationSec: 1800 },
    description: 'The blood set alight. Half an hour of a strength the body cannot keep.',
  },
  {
    id: 'burnBreakthrough',
    name: 'Burn for a breakthrough',
    years: 25,
    buff: { name: 'Life Wagered', modifiers: [{ key: 'breakthroughChance', value: 15 }], durationSec: 7200 },
    description: 'Years staked on the next door. For two hours, every breakthrough is easier.',
  },
  {
    id: 'burnTribulation',
    name: 'Burn against heaven',
    years: 25,
    buff: { name: 'Defiant Life', modifiers: [{ key: 'tribulationResistPct', value: 30 }], durationSec: 7200 },
    description: 'A life thrown in heaven’s face. For two hours, its lightning finds less to break.',
  },
];

export const LIFE_BURN_BY_ID: Record<string, LifeBurnDef> = Object.fromEntries(LIFE_BURNS.map((b) => [b.id, b]));

/** You cannot burn your life closer to its end than this many years. */
export const BURN_FLOOR_YEARS = 10;
