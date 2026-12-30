import type { Modifier } from './types';
import { wagerFor } from './stele';

/**
 * Sect halls' levels, perks and prices. The numbers the server decides are in
 * supabase/migrations/015_sect_hall_levels_and_wars.sql: change both together.
 */
export const HALL_GIFTS_A_DAY = 3;
export const HALL_MAX_LEVEL = 10;

/** Level from a hall's experience: 100 for level 2, 400 for 3, 900 for 4, and on to 8,100 for 10. */
export const hallLevel = (xp: number) => Math.min(HALL_MAX_LEVEL, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1);
export const xpForHallLevel = (level: number) => 100 * (level - 1) ** 2;

export interface HallPerk {
  level: number;
  says: string;
  modifiers: Modifier[];
}

/** What every member gains from their hall's level. Small on purpose: a hall is company, not a requirement. */
export const HALL_PERKS: HallPerk[] = [
  { level: 2, says: '+2% skill XP', modifiers: [{ key: 'skillXpPct', value: 2 }] },
  { level: 3, says: '+2% cultivation', modifiers: [{ key: 'cultivationPct', value: 2 }] },
  { level: 4, says: '+3% loot', modifiers: [{ key: 'lootChancePct', value: 3 }] },
  { level: 5, says: '+3% Dao insight', modifiers: [{ key: 'insightPct', value: 3 }] },
  { level: 6, says: '+2% skill speed', modifiers: [{ key: 'skillSpeedPct', value: 2 }] },
  { level: 7, says: '+2% cultivation', modifiers: [{ key: 'cultivationPct', value: 2 }] },
  { level: 8, says: '+2% attack and health', modifiers: [{ key: 'attackPct', value: 2 }, { key: 'maxHpPct', value: 2 }] },
  { level: 9, says: '+3% skill XP', modifiers: [{ key: 'skillXpPct', value: 3 }] },
  { level: 10, says: '+3% cultivation', modifiers: [{ key: 'cultivationPct', value: 3 }] },
];

/** A donation costs the same at every realm. */
export const hallGiftCost = (_realm: number) => 200;
/** Payouts still follow the difficulty of the work. */
export const hallRewardUnit = (realm: number) => Math.round(wagerFor(realm) * 0.1);
/** What meeting the week's goal pays each member who claims it. */
export const hallGoalReward = (realm: number) => hallRewardUnit(realm) * 10;

export type WarOutcome = 'won' | 'draw' | 'lost';
/** What a week's war pays each member who claims it. */
export const hallWarReward = (realm: number, outcome: WarOutcome) => hallRewardUnit(realm) * { won: 20, draw: 10, lost: 5 }[outcome];
