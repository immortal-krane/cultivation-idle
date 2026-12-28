// A thing of their own left at a house of pledges, for half of what a shop would give, and fetched back for more than that. The house
// keeps it as long as this life lasts: it is never sold on, and the next life has no ticket for it.
//
// It stands among the orders of the save (state.ts), under a maker that is no maker: a thing of theirs that waits for them somewhere.
// So the save keeps its shape, and orders and pledges share one limit.
import { ITEMS } from '../../../data/items';
import { ORDERS_MOST } from '../../../data/steamWorks';
import { spendStones, type GameContext, type GameState } from '../../state';
import { RANKED } from '../blessing';
import { itemCount, removeItem, returnToRing } from '../inventory';
import { natalSpares } from '../natal';
import { isLocked, tradeBlocker } from '../settlement';
import { isKey, PLEDGED } from './state';

/** The house lends this share of what a shop pays, and wants a quarter more back. */
export const LENDS = 0.5, KEEPING = 0.25;
export const pledgePays = (id: string): number => Math.floor((ITEMS[id]?.sellPrice ?? 0) * LENDS);
/** Always more than was paid for it. */
export const redeemCosts = (id: string): number => { const n = pledgePays(id); return n + Math.max(1, Math.ceil(n * KEEPING)); };
export const pledged = (s: GameState): string[] => s.kept.world.orders.filter((o) => o.maker === PLEDGED && Object.hasOwn(ITEMS, o.what)).map((o) => o.what);

/** Why this cannot be left there now, or null. What may not be sold may not be pledged. */
export function pledgeWhy(s: GameState, id: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  const def = Object.hasOwn(ITEMS, id) ? ITEMS[id] : undefined;
  if (!def || !isKey(id) || def.category === 'currency' || pledgePays(id) < 1) return 'They do not lend anything for that.';
  if (itemCount(s, id) < 1) return 'You do not have one with you.';
  if (isLocked(s, id)) return `${def.name} is locked in your ring. Unlock it there first.`;
  if (natalSpares(s, id) < 1) return 'It is bound to your soul, and does not stay with strangers.';
  if (s.kept.world.orders.length >= ORDERS_MOST) return `You have ${ORDERS_MOST} things waiting for you with others already. Fetch one of them first.`;
  return tradeBlocker(s, 'market');
}
export function pledge(g: GameContext, id: string): string | null {
  const s = g.state, why = pledgeWhy(s, id);
  if (why) return why;
  removeItem(s, id, 1);
  // Lent and nothing earned: it comes off what was spent, and the price to have it back is the spending.
  spendStones(s, -pledgePays(id), 'Pledges');
  s.kept.world.orders.push({ maker: PLEDGED, what: id, n: 1, since: s.time.worldSec, hours: 1, fine: false });
  g.invalidate();
  return null;
}

export function redeemWhy(s: GameState, id: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!pledged(s).includes(id)) return 'They have nothing of that kind of yours.';
  const cost = redeemCosts(id);
  return s.spiritStones < cost ? `It costs ${cost.toLocaleString('en-US')} spirit stones, and you have not got them.` : null;
}
export function redeem(g: GameContext, id: string): string | null {
  const s = g.state, why = redeemWhy(s, id);
  if (why) return why;
  s.kept.world.orders.splice(s.kept.world.orders.findIndex((o) => o.maker === PLEDGED && o.what === id), 1);
  spendStones(s, redeemCosts(id), 'Pledges');
  returnToRing(s, id, 1);
  g.invalidate();
  return null;
}
