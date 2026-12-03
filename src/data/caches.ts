import { GATHER_BY_REGION } from './explore';
import { SKILL_ACTIONS } from './skills';

// Buried caches (Aprix: "make the most of your 3D maps with a treasure hunt"): a few hidden in every
// land each day, found by walking (world3d/wilds.ts places them, systems/caches.ts digs them up).
// Each holds Jade Tallies and a little of what the land grows; the tallies buy from the Tally
// Exchange, whose shelf changes every week, so something worth walking for is always on it.

/** Caches buried in each land, each day. */
export const CACHES_PER_REGION = 3;
/** In-game days the Tally Exchange keeps the same shelf. */
export const EXCHANGE_WEEK_DAYS = 7;
/** Things on the Exchange's shelf at once. */
export const EXCHANGE_SHELF = 4;

/** The currency the caches hold (items.ts), and the only thing the Exchange takes. */
export const TALLY = 'jade_tally';

/** Small, stable hashing, so a day's caches and a week's shelf are the same for everyone who looks. */
export function cacheHash(a: number, b: number): number {
  let h = Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 1597334677);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function regionSeed(regionId: string): number {
  return [...regionId].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
}

/**
 * What one cache holds: three to six tallies, and a handful of something the land grows, from the
 * plainer end of its list for a newcomer and further along it as the realms climb.
 */
export function cacheReward(regionId: string, day: number, i: number, realm: number): { itemId: string; qty: number }[] {
  const seed = regionSeed(regionId) ^ day;
  const tallies = 3 + Math.floor(cacheHash(seed, i * 3) * 4);
  const list = GATHER_BY_REGION[regionId] ?? [];
  const reach = Math.min(list.length, 2 + Math.floor(realm / 2));
  const action = reach ? SKILL_ACTIONS[list[Math.floor(cacheHash(seed, i * 3 + 1) * reach)]] : undefined;
  const found = action?.outputs[0];
  const out = [{ itemId: TALLY, qty: tallies }];
  if (found) out.push({ itemId: found.itemId, qty: 2 + Math.floor(cacheHash(seed, i * 3 + 2) * 4) });
  return out;
}

export interface ExchangeEntry {
  itemId: string;
  /** Jade Tallies for one. */
  price: number;
  minRealm: number;
  maxRealm: number;
}

/** What the Exchange may put on its shelf, by the realm it serves. */
export const EXCHANGE_POOL: ExchangeEntry[] = [
  { itemId: 'dao_enlightenment_tea', price: 6, minRealm: 0, maxRealm: 6 },
  { itemId: 'stele_rubbing', price: 8, minRealm: 1, maxRealm: 8 },
  { itemId: 'refining_stone', price: 4, minRealm: 2, maxRealm: 17 },
  { itemId: 'tech_sword_crescent', price: 20, minRealm: 1, maxRealm: 6 },
  { itemId: 'tech_flowing_water', price: 24, minRealm: 2, maxRealm: 7 },
  { itemId: 'tech_bronze_skin', price: 20, minRealm: 1, maxRealm: 6 },
  { itemId: 'tech_blood_surge', price: 24, minRealm: 2, maxRealm: 7 },
  { itemId: 'tech_vajra', price: 40, minRealm: 4, maxRealm: 10 },
  { itemId: 'tech_ten_thousand', price: 45, minRealm: 5, maxRealm: 11 },
  { itemId: 'dao_fruit_lesser', price: 30, minRealm: 3, maxRealm: 7 },
  { itemId: 'dao_fruit_greater', price: 60, minRealm: 6, maxRealm: 13 },
  { itemId: 'dao_fruit_heavenly', price: 120, minRealm: 12, maxRealm: 17 },
  { itemId: 'heaven_defying_fruit', price: 90, minRealm: 4, maxRealm: 17 },
  { itemId: 'hg_4_charm', price: 50, minRealm: 4, maxRealm: 6 },
  { itemId: 'hg_6_charm', price: 70, minRealm: 6, maxRealm: 8 },
  { itemId: 'hg_9_charm', price: 110, minRealm: 9, maxRealm: 11 },
  { itemId: 'hg_13_charm', price: 160, minRealm: 13, maxRealm: 15 },
];

/** The highest realm the Exchange stocks for: past it, it keeps that shelf. */
export const EXCHANGE_TOP_REALM = Math.max(...EXCHANGE_POOL.map((e) => e.maxRealm));

/** The Exchange's shelf for a week, for a cultivator at `realm`: EXCHANGE_SHELF things, the same all week. */
export function exchangeShelf(week: number, realm: number): ExchangeEntry[] {
  // Past the last realm it stocks for, the Exchange keeps its top shelf, as the travelling merchants
  // do (mrityunjay, 2026-12-03): the same goods at the same tallies, never anything above it.
  const shelf = Math.min(realm, EXCHANGE_TOP_REALM);
  const open = EXCHANGE_POOL.filter((e) => shelf >= e.minRealm && shelf <= e.maxRealm);
  return open
    .map((e, i) => ({ e, k: cacheHash(week + 7919, i + regionSeed(e.itemId)) }))
    .sort((a, b) => a.k - b.k)
    .slice(0, EXCHANGE_SHELF)
    .map((x) => x.e);
}
