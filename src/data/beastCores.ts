/**
 * Beast cores by realm (roadmap stage 47, Fairer balance). A market's shelves stop at goods worth
 * 3,000 (data/settlements.ts), so from the fifth-tier core up nothing could be bought: past Void
 * Refinement a core came only from a kill or the odd auction lot. Now every market keeps the core one
 * tier below your realm's, dear enough to be a convenience and never the cheap way, and dungeon chests
 * and secret realm guardians give a core of their own realm now and then.
 */

/** The core a realm's ordinary beasts leave, by tier (beast_core_1 to beast_core_8), as their loot tables have it. */
const REALM_CORE_TIER = [1, 1, 2, 3, 3, 4, 4, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8];
export const CORE_TIERS = 8;

export function coreTierOf(realm: number): number {
  return realm < REALM_CORE_TIER.length ? REALM_CORE_TIER[Math.max(0, realm)] : CORE_TIERS;
}

export const coreId = (tier: number) => `beast_core_${tier}`;

/** The core one tier below your realm's, which every market keeps for you, or null below the second tier. */
export function coreBelow(realm: number): string | null {
  const tier = coreTierOf(realm) - 1;
  return tier >= 1 ? coreId(tier) : null;
}

/** A market's price for that core, times its worth: well above any market's usual mark-up. */
export const CORE_MARKUP = 3;

/** The chance a dungeon's chest holds a core of its lord's realm, and how many. */
export const CHEST_CORE_CHANCE = 0.4;
export const CHEST_CORE_QTY: [number, number] = [1, 2];

/** How many cores of its realm a secret realm's guardian leaves when it falls, besides its prize. */
export const GUARDIAN_CORE_QTY: [number, number] = [1, 3];
