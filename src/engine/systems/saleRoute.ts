// Where an item sells, and what it costs to get there (the Foundations audit, 8 Dec 2026).
//
// The storage ring said what a thing was worth, and "sell at a market", and left the player to work
// out which market and how far. This answers it from what the player already knows: the market
// here if one is open to them, the pedlar who comes to the ring anywhere, and the nearest market
// in a land they have been to, with the road there in time and supplies. It never sells from afar
// and never guesses at an auction: an auction's price is the bidding's to decide.

import { ITEMS } from '../../data/items';
import { REGION_MAP_BY_ID } from '../../data/map';
import { marketPays, SETTLEMENTS } from '../../data/settlements';
import { DAY_REAL_SEC } from '../../data/time';
import type { GameState } from '../state';
import { wallClock } from '../clock';
import { abilityValue } from './daoAbilities';
import { planRoute } from './map';
import { currentRegionId, isTravelling } from './place';
import { BARRED_VENUES, INFAMY_TIERS } from '../../data/renown';
import { renownIn } from './renown';
import { isLocked, PEDLAR_SHARE, tradeBlocker } from './settlement';

export interface SaleRoute {
  /** What a market counter pays for one, the same at every market (To Unmake counted for gear). */
  each: number;
  /** The market where you stand is open to you. */
  hereOpen: boolean;
  /** What a pedlar pays for one from the ring, here and now, once it is marked as junk. Null when none would take it. */
  pedlarEach: number | null;
  /** The nearest market you know and can reach by road, or null. Only when none is open here. */
  nearest: { town: string; regionId: string; days: number; seconds: number; supplies: number } | null;
  /** Whether a town here has an auction hall open to you (its price is never predicted). */
  auctionHere: boolean;
  /** You are on the road: nothing is open until you arrive. */
  onRoad: boolean;
}

/** What a market counter pays for one of these, as sellToMarket pays it (systems/settlement.ts). */
export function marketPaysYou(state: GameState, itemId: string): number {
  const base = marketPays(itemId);
  return ITEMS[itemId]?.equip ? Math.round(base * (1 + abilityValue(state, 'destruction') / 100)) : base;
}

/** Whether a known town's market would serve you today: not fallen to invaders, not barred by your name there. */
function marketOpenTo(state: GameState, townId: string, regionId: string): boolean {
  if ((state.invasion?.fallen[townId] ?? 0) > wallClock()) return false;
  const r = renownIn(state, regionId);
  const barred = (BARRED_VENUES as readonly string[]).includes('market') && r.infamy >= INFAMY_TIERS[1].from && r.fame < r.infamy;
  return !barred;
}

/** Where this item sells best that you know of, and the cost of the road there. Null for what no market buys. */
export function saleRoute(state: GameState, itemId: string): SaleRoute | null {
  const each = marketPaysYou(state, itemId);
  if (!ITEMS[itemId] || each <= 0) return null;
  const onRoad = isTravelling(state);
  const hereOpen = !onRoad && tradeBlocker(state, 'market') === null;
  const auctionHere = !onRoad && tradeBlocker(state, 'auction') === null;
  const pedlarEach = !isLocked(state, itemId) ? Math.floor(marketPays(itemId) * PEDLAR_SHARE) : null;

  let nearest: SaleRoute['nearest'] = null;
  if (!hereOpen && !onRoad) {
    const from = currentRegionId(state);
    for (const town of SETTLEMENTS) {
      if (!town.venues.includes('market') || town.regionId === from) continue;
      // Only places the player has been: a market they have never seen is not theirs to plan for.
      if (!state.map.visited.includes(town.regionId)) continue;
      if (!marketOpenTo(state, town.id, town.regionId)) continue;
      const to = REGION_MAP_BY_ID[town.regionId];
      if (!to || state.player.realm < to.realmReq) continue;
      const route = planRoute(state, town.regionId, from);
      if (!route) continue;
      if (!nearest || route.days < nearest.days) {
        nearest = { town: town.name, regionId: town.regionId, days: route.days, seconds: Math.round(route.days * DAY_REAL_SEC), supplies: route.supplies };
      }
    }
  }
  return { each, hereOpen, pedlarEach: pedlarEach && pedlarEach > 0 ? pedlarEach : null, nearest, auctionHere, onRoad };
}
