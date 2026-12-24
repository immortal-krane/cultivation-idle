// Supplying a house (data/steamWorks.ts, SupplyDef): one thing it wants each week, the same for everybody. It is paid as every
// delivery is, out of the three requests the land has in a week (orders.ts), and nothing is paid beside that. The house counts how
// often they came, and that is all their name there is made of.
import { SUPPLY_AT, type Goods } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { deliver, orderPay, orderWhy, type Order } from '../orders';
import { boardWeek } from '../wilds';
import { isKey, WORLD_MOST } from './state';

const kept = (s: GameState, key: string): { times: number; week: number } => (Object.hasOwn(s.kept.world.supply, key) ? s.kept.world.supply[key] : { times: 0, week: 0 });
export const timesSupplied = (s: GameState, key: string): number => kept(s, key).times;
/** How far their name has come at the house: 0 to 3. */
export const supplyRank = (times: number): number => SUPPLY_AT.filter((n) => times >= n).length;
export const suppliedNow = (s: GameState, key: string): boolean => timesSupplied(s, key) > 0 && kept(s, key).week === boardWeek(s);

/** Which of its wants a house has this week: one after the other, and every house begins at another. */
export function wantNow(s: GameState, key: string, wants: number): number {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return wants > 0 ? (h + boardWeek(s)) % wants : 0;
}
// The order's own name is only looked at, never kept, and a house's may be longer than it can be.
const orderOf = (land: string, goods: Goods): Order => ({ id: 'supply', land, wants: goods.map(([itemId, qty]) => ({ itemId, qty })) });
export const supplyPay = (land: string, goods: Goods): number => orderPay(orderOf(land, goods));

/** Why nothing can be brought to this house now, or null. `wants` is the house's whole list. */
export function supplyWhy(s: GameState, key: string, land: string, wants: Goods[]): string | null {
  if (s.legacy.seasonal) return RANKED;
  const goods = wants[wantNow(s, key, wants.length)], all = s.kept.world.supply;
  if (!isKey(key) || !goods?.length || (!Object.hasOwn(all, key) && Object.keys(all).length >= WORLD_MOST)) return 'They need nothing here.';
  if (suppliedNow(s, key)) return 'They have what they need for this week.';
  return orderWhy(s, orderOf(land, goods));
}
/** Hand over what is wanted this week. `rank` is their name there now, `up` whether it has just grown. Null when nothing was taken. */
export function supplyHouse(g: GameContext, key: string, land: string, wants: Goods[]): { paid: number; rank: number; up: boolean } | null {
  const s = g.state;
  if (supplyWhy(s, key, land, wants)) return null;
  const paid = deliver(g, orderOf(land, wants[wantNow(s, key, wants.length)]));
  if (!paid) return null;
  const was = timesSupplied(s, key), rank = supplyRank(was + 1);
  s.kept.world.supply[key] = { times: was + 1, week: boardWeek(s) };
  g.invalidate();
  return { paid, rank, up: rank > supplyRank(was) };
}
