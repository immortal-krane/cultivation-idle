import { ITEMS } from '../../data/items';
import { ORDER_GATHER_SHARE, ORDER_MARKUP, ORDER_MONTH_DAYS, ORDER_REALM } from '../../data/merchants';
import { SKILL_ACTIONS } from '../../data/skills';
import { DAY_REAL_SEC } from '../../data/time';
import type { SkillActionDef } from '../../data/types';
import { type GameContext, type GameState, spendStones } from '../state';
import { addItem } from './inventory';
import { amount } from '../numText';

// The merchants' standing order for an immortal material (stage 66; data/merchants.ts, ORDER_*).
//
// Paid a world month ahead, delivered a world day at a time. Both are counted by day number, kept in
// the save, so the order is settled the same whether you watch it, close the game for a week, or
// reload on the very second a month turns: each day is brought once and each month charged once.
// Away for longer than you have paid for, the next month is charged when its first day comes, as
// long as you can pay; a month you cannot pay lapses the order, said in the Chronicle, and nothing
// more comes until you take it up again.

const GATHERING = new Set(['herbGathering', 'mining', 'woodcutting']);

/** The immortal materials an order can bring: what is gathered from Earth Immortal on, up to your realm. */
export function orderMaterials(state: GameState): SkillActionDef[] {
  return Object.values(SKILL_ACTIONS).filter(
    (a) => GATHERING.has(a.skill) && !a.inputs.length && (a.realmReq ?? 0) >= ORDER_REALM && (a.realmReq ?? 0) <= state.player.realm && a.outputs.length === 1,
  );
}

function sourceOf(itemId: string): SkillActionDef | undefined {
  return Object.values(SKILL_ACTIONS).find((a) => GATHERING.has(a.skill) && !a.inputs.length && a.outputs[0]?.itemId === itemId && (a.realmReq ?? 0) >= ORDER_REALM);
}

/** What a world day brings: a real hour of days comes to a third of an hour's gathering. */
export function orderPerDay(itemId: string): number {
  const a = sourceOf(itemId);
  if (!a) return 0;
  const perHour = (3600 / a.intervalSec) * a.outputs[0].qty;
  const daysAnHour = 3600 / DAY_REAL_SEC;
  return Math.max(1, Math.floor((perHour * ORDER_GATHER_SHARE) / daysAnHour));
}

/** A month's fee: what the month brings, at three times its worth. */
export function orderFee(itemId: string): number {
  return Math.round(orderPerDay(itemId) * ORDER_MONTH_DAYS * (ITEMS[itemId]?.sellPrice ?? 0) * ORDER_MARKUP);
}

export const today = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

export function orderBlocker(state: GameState, itemId: string): string | null {
  if (state.player.realm < ORDER_REALM) return 'The merchants take standing orders from Earth Immortal.';
  if (!orderMaterials(state).some((a) => a.outputs[0].itemId === itemId)) return 'Not a material they can bring you yet.';
  if (state.spiritStones < orderFee(itemId)) return `The first month is paid now: ${amount(orderFee(itemId))} spirit stones.`;
  return null;
}

/** Place an order (or change it): the first month is paid now, and the first delivery comes tomorrow. */
export function placeOrder(g: GameContext, itemId: string): boolean {
  const s = g.state;
  if (orderBlocker(s, itemId)) return false;
  const fee = orderFee(itemId);
  spendStones(s, fee, 'merchants');
  const day = today(s);
  s.standingOrder = { itemId, paidTo: day + 1 + ORDER_MONTH_DAYS, deliveredTo: day + 1 };
  g.log(`📦 A standing order: ${orderPerDay(itemId)} ${ITEMS[itemId].name} each day, ${amount(fee)} spirit stones a month. The first comes tomorrow.`, 'info');
  g.invalidate();
  return true;
}

/** Stop the charges: the days already paid for still come, then the order ends. */
export function cancelOrder(g: GameContext): void {
  const o = g.state.standingOrder;
  if (!o) return;
  if (o.lapsed) delete g.state.standingOrder;
  else o.ends = true;
  g.invalidate();
}

/** Settle every day that has turned since the order was last looked at. */
export function tickStandingOrder(g: GameContext): void {
  const s = g.state;
  const o = s.standingOrder;
  if (!o || o.lapsed) return;
  const now = today(s);
  // At most a few years of days in one go, however long the game was closed.
  let guard = 2000;
  if (o.deliveredTo > now) return;
  while (o.deliveredTo <= now && guard-- > 0) {
    if (o.deliveredTo >= o.paidTo) {
      if (o.ends) {
        delete s.standingOrder;
        g.log('📦 Your standing order has run its course.', 'info');
        g.invalidate();
        return;
      }
      const fee = orderFee(o.itemId);
      if (s.spiritStones < fee) {
        o.lapsed = true;
        g.log(`📦 The merchants came for a month's fee (${amount(fee)} spirit stones) and you could not pay. Your standing order has lapsed.`, 'warning');
        g.invalidate();
        return;
      }
      spendStones(s, fee, 'merchants');
      o.paidTo += ORDER_MONTH_DAYS;
    }
    addItem(s, o.itemId, orderPerDay(o.itemId));
    o.deliveredTo++;
  }
  g.invalidate();
}

/** Take a lapsed order up again: a month paid now, deliveries from tomorrow. */
export function resumeOrder(g: GameContext): boolean {
  const o = g.state.standingOrder;
  if (!o?.lapsed) return false;
  const item = o.itemId;
  delete g.state.standingOrder;
  return placeOrder(g, item);
}
