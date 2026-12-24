// Orders and deliveries between places (docs/world-plan/TWO-LANDS-PLAN.md, S13). They are requests of that land's town board under
// another name: each takes one of the three the board has in a week (systems/wilds.ts), so that no week is paid twice.
import { ITEMS } from '../../data/items';
import { REGION_MAP_BY_ID } from '../../data/map';
import { settlementOf } from '../../data/settlements';
import { ORDER_GOODS_MULT, ORDER_KILLS, ORDER_WORTH_MOST } from '../../data/steamCrafts';
import { BOARD_SIZE } from '../../data/wilds';
import { earnStones, type GameContext, type GameState } from '../state';
import { payAnyGrade } from './inventory';
import { isSpot } from './kept';
import { cannotPart, type Given } from './knownGive';
import { boardWeek, landKillWorth, wilds } from './wilds';

export interface Order {
  id: string;
  /** The land whose board it hangs on. */
  land: string;
  /** What is handed over. Without it, only the carrying is paid. */
  wants?: Given[];
}

const worth = (o: Order): number => (o.wants ?? []).reduce((sum, x) => sum + ITEMS[x.itemId].sellPrice * x.qty, 0);
/** Whether such an order may be written at all, for the tests of whoever writes one. */
export function fairOrder(o: Order): boolean {
  if (!isSpot(o.id) || !Object.hasOwn(REGION_MAP_BY_ID, o.land)) return false;
  return !o.wants || (o.wants.length > 0 && new Set(o.wants.map((x) => x.itemId)).size === o.wants.length
    && o.wants.every((x) => Object.hasOwn(ITEMS, x.itemId) && !ITEMS[x.itemId].baseId && Number.isInteger(x.qty) && x.qty > 0) && worth(o) <= ORDER_WORTH_MOST);
}
export const orderPay = (o: Order): number => (fairOrder(o) ? Math.max(1, Math.round(landKillWorth(o.land) * ORDER_KILLS + worth(o) * ORDER_GOODS_MULT)) : 0);

/** The requests of this land's board that nobody has taken this week, by their ids. A land with no town has a week of its own. */
function openSlots(s: GameState, land: string): string[] {
  const board = settlementOf(land)?.id ?? land;
  const { boardDone } = wilds(s);
  return Array.from({ length: BOARD_SIZE }, (_, i) => `${board}:${boardWeek(s)}:${i}`).filter((id) => !boardDone.includes(id));
}
export const ordersLeft = (s: GameState, land: string): number => openSlots(s, land).length;

export function orderWhy(s: GameState, o: Order): string | null {
  if (!fairOrder(o)) return 'There is no such order.';
  if (!ordersLeft(s, o.land)) return 'There is no more work of this kind here this week.';
  return o.wants ? cannotPart(s, o.wants) : null;
}
/** It has arrived: the stones paid for it, 0 when nothing is. */
export function deliver(g: GameContext, o: Order): number {
  const s = g.state;
  if (orderWhy(s, o)) return 0;
  const w = wilds(s);
  w.boardDone.push(openSlots(s, o.land)[0]);
  // Only this and last week's can still be on a board, as in takeRequest.
  w.boardDone = w.boardDone.filter((x) => Number(x.split(':')[1]) >= boardWeek(s) - 1);
  for (const { itemId, qty } of o.wants ?? []) payAnyGrade(s, itemId, qty);
  const paid = orderPay(o);
  earnStones(s, paid, 'Requests and bounties');
  g.log(`You are paid ${paid} spirit stones for the delivery.`, 'loot');
  g.invalidate();
  return paid;
}
