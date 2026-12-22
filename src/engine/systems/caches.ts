import { CACHES_PER_REGION, cacheReward, EXCHANGE_WEEK_DAYS, exchangeShelf, TALLY, type ExchangeEntry } from '../../data/caches';
import { DAY_REAL_SEC } from '../../data/time';
import { ITEMS } from '../../data/items';
import type { GameContext, GameState } from '../state';
import { addItem, itemCount, removeItem } from './inventory';
import { currentRegionId, isTravelling } from './map';

// Buried caches and the Tally Exchange (data/caches.ts): what has been dug today, digging one up,
// and spending the tallies. The caches' places are the walk's business (world3d/wilds.ts).

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** The Exchange's week, counted in in-game days. */
export function exchangeWeek(state: GameState): number {
  return Math.floor(today(state) / EXCHANGE_WEEK_DAYS);
}

/** In-game days until the Exchange changes its shelf. */
export function daysToNewShelf(state: GameState): number {
  return EXCHANGE_WEEK_DAYS - (today(state) % EXCHANGE_WEEK_DAYS);
}

const cacheId = (regionId: string, i: number) => `${regionId}:${i}`;

/** Whether a cache of today's has already been dug up. A new day buries a new set. */
export function isDug(state: GameState, regionId: string, i: number): boolean {
  return state.caches.day === today(state) && state.caches.dug.includes(cacheId(regionId, i));
}

/** How many of a land's caches are still in the ground today. */
export function cachesLeft(state: GameState, regionId: string): number {
  let left = 0;
  for (let i = 0; i < CACHES_PER_REGION; i++) if (!isDug(state, regionId, i)) left++;
  return left;
}

/** Dig up cache `i` of the land you are walking: what it held, or null if it is gone already. */
export function digCache(g: GameContext, regionId: string, i: number): { itemId: string; qty: number }[] | null {
  const s = g.state;
  // One of the land's own caches, dug where you stand (security audit, 2026-12-22).
  if (!Number.isInteger(i) || i < 0 || i >= CACHES_PER_REGION || isTravelling(s) || currentRegionId(s) !== regionId || isDug(s, regionId, i)) return null;
  const day = today(s);
  if (s.caches.day !== day) s.caches = { day, dug: [] };
  s.caches.dug.push(cacheId(regionId, i));
  const got = cacheReward(regionId, day, i, s.player.realm);
  for (const x of got) addItem(s, x.itemId, x.qty);
  g.log(`🀄 You dig up a buried cache: ${got.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`).join(', ')}.`, 'loot');
  g.invalidate();
  return got;
}

/** The Exchange's shelf this week, each with whether it is still to be had. */
export function exchangeOffer(state: GameState): (ExchangeEntry & { bought: boolean })[] {
  const week = exchangeWeek(state);
  const bought = state.exchange.week === week ? state.exchange.bought : [];
  return exchangeShelf(week, state.player.realm).map((e) => ({ ...e, bought: bought.includes(e.itemId) }));
}

/** Why something on the shelf cannot be had, or null. One of each, each week. */
export function exchangeBlocker(state: GameState, itemId: string): string | null {
  const e = exchangeOffer(state).find((x) => x.itemId === itemId);
  if (!e) return 'Not on the shelf this week.';
  if (e.bought) return 'Already taken this week.';
  if (itemCount(state, TALLY) < e.price) return `It takes ${e.price} Jade Tallies.`;
  return null;
}

export function buyFromExchange(g: GameContext, itemId: string): boolean {
  const s = g.state;
  if (exchangeBlocker(s, itemId)) return false;
  const e = exchangeOffer(s).find((x) => x.itemId === itemId)!;
  const week = exchangeWeek(s);
  if (s.exchange.week !== week) s.exchange = { week, bought: [] };
  removeItem(s, TALLY, e.price);
  addItem(s, itemId, 1);
  s.exchange.bought.push(itemId);
  g.log(`🀄 The Tally Exchange: ${ITEMS[itemId]?.name ?? itemId} for ${e.price} Jade Tallies.`, 'loot');
  g.invalidate();
  return true;
}
