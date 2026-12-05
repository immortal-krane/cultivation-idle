import { REGIONS } from '../../data/combat';
import { HOME_REGION, REGION_MAP_BY_ID, type RegionMapDef } from '../../data/map';
import { settlementOf, type SettlementDef, type VenueKind } from '../../data/settlements';
import type { GameState } from '../state';
import { wallClock } from '../clock';

/**
 * Where you are standing, and what is open there.
 *
 * This is deliberately a leaf: it imports data and the shape of the state, and nothing else in the
 * engine. Every other answer to "can I do business here" — the market, the kitchen, the teahouse,
 * the auction hall, and now selling out of your own storage ring — has to go through it, and the
 * ring is reached from `inventory`, which half the engine already depends on. Putting the locator
 * anywhere less basic makes that a cycle.
 */

export function currentRegionId(state: GameState): string {
  return state.map.regionId || HOME_REGION;
}

export function currentRegion(state: GameState): RegionMapDef {
  return REGION_MAP_BY_ID[currentRegionId(state)] ?? REGION_MAP_BY_ID[HOME_REGION];
}

export function regionName(id: string): string {
  return REGIONS.find((r) => r.id === id)?.name ?? id;
}

export function isTravelling(state: GameState): boolean {
  return state.map.travellingTo !== null;
}

/** The settlement where you are standing, or null in the wild or on the road. */
export function here(state: GameState): SettlementDef | null {
  if (isTravelling(state)) return null;
  return settlementOf(currentRegionId(state));
}

export const VENUE_NAMES: Record<VenueKind, string> = {
  market: 'market',
  auction: 'auction hall',
  restaurant: 'restaurant',
  teahouse: 'teahouse',
};

/**
 * Why you cannot do business, or null if you can.
 *
 * All four venues fail for the same three reasons — you are on the road, nobody lives where you are
 * standing, or this particular place has no such building — so the reasons are written once. A
 * venue added later cannot forget one of them.
 */
export function tradeBlocker(state: GameState, venue: VenueKind): string | null {
  if (isTravelling(state)) return 'You are on the road. Nothing is open out here.';
  const town = here(state);
  if (!town) return `Nobody lives in ${regionName(currentRegionId(state))}. The nearest market is a journey away.`;
  if (!town.venues.includes(venue)) return `${town.name} has no ${VENUE_NAMES[venue]}.`;
  // A town taken by invaders (systems/invasion.ts) is shut until it is retaken, on its own, and the
  // message says when: "until it is retaken" alone sent a player looking for a way to retake it (Durendal).
  const fallenUntil = state.invasion?.fallen[town.id] ?? 0;
  if (fallenUntil > wallClock()) {
    const hours = Math.max(1, Math.ceil((fallenUntil - wallClock()) / 3_600_000));
    return `${town.name} has fallen to invaders. Its people retake it on their own in about ${hours === 1 ? 'an hour' : `${hours} hours`}; until then its doors are shut.`;
  }
  return null;
}
