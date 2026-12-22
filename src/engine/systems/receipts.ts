import type { GiftKind } from '../../data/gifts';
import { hallGoalReward, hallWarReward, type WarOutcome } from '../../data/sectHalls';
import { expeditionReward, expeditionScoreText, ORDER_BY_KIND, orderReward, PLACE_BY_ID, type ExpeditionPlace, type OrderKind } from '../../data/sectWork';
import { CALAMITY_BY_ID, calamityReward, type CalamityForm } from '../../data/heavenBoss';
import { ITEMS } from '../../data/items';
import { COMMISSIONS } from '../../data/commissions';
import { earnStones, type GameContext, type GameState } from '../state';
import { addItem } from './inventory';
import { receiveGift } from './gifts';
import { earnHallReward } from './sectHall';
import { amount, an } from '../numText';
import { realmForWeek, sectWeekOf } from './weekRealm';

// Rewards that can never go missing (supabase/migrations/019_reward_receipts.sql). The server hands a
// receipt for every gift opened and every sect share claimed. The reward goes into the save, the save
// is written, and only then is the receipt settled. A receipt the server hands back again (the tab
// closed, the save failed, the connection dropped) is paid if this save has not paid it yet, and
// settled either way: never lost, never paid twice.

export interface Receipt {
  id: number;
  kind: 'gift' | 'sect_goal' | 'sect_war' | 'expedition' | 'sect_order' | 'calamity' | 'commission';
  gift_kind: GiftKind | null;
  gift_line: number | null;
  from_name: string | null;
  outcome: WarOutcome | null;
  week: string | null;
  /** An expedition's share (migration 020): where it went, for how long, and how well it did (0 to 1). */
  place?: ExpeditionPlace | null;
  hours?: number | null;
  score?: number | null;
  /** A weekly order's share: what it asked for. */
  order_kind?: OrderKind | null;
  /** Heaven's Calamity (migration 021): the week's form and the points you dealt; `outcome` won when it fell. */
  form?: CalamityForm | null;
  points?: number | null;
  /** An errand done in the Steam edition (migration 034): which one (data/commissions.ts). */
  commission?: string | null;
  at: string;
}

/** How many paid receipts a save remembers: far more than could ever wait unsettled at once. */
export const RECEIPTS_KEPT = 200;

export const receiptPaid = (s: GameState, id: number) => s.online.receipts.includes(id);

/**
 * Pay a receipt into the save, once. What it said, or null when this save had paid it already (the
 * receipt only needs settling). Gifts follow the receiver's realm, as they always have, and a gift
 * handed back counts toward today's opened gifts like any other.
 */
export function payReceipt(ctx: GameContext, r: Receipt, now: number): string | null {
  const s = ctx.state;
  if (receiptPaid(s, r.id)) return null;
  let said: string;
  // Shares are worth the realm held the week they were earned, never more than now (audit F8). Gifts
  // follow the receiver's realm, as they always have.
  const at = Date.parse(r.at);
  const earnedAt = realmForWeek(s, r.week ?? (Number.isFinite(at) ? sectWeekOf(at) : null));
  switch (r.kind) {
    case 'gift':
      said = receiveGift(ctx, r.gift_kind ?? 'envelope', r.gift_line ?? 0, r.from_name ?? 'A friend', now);
      break;
    case 'sect_goal': {
      const stones = hallGoalReward(earnedAt);
      earnHallReward(ctx, stones);
      said = `Your share of the sect's weekly goal: ${amount(stones)} spirit stones.`;
      break;
    }
    case 'sect_war': {
      const outcome = r.outcome ?? 'lost';
      const stones = hallWarReward(earnedAt, outcome);
      earnHallReward(ctx, stones);
      said = `Last week's sect war (${outcome === 'won' ? 'won' : outcome === 'draw' ? 'a draw' : 'lost'}): ${amount(stones)} spirit stones.`;
      break;
    }
    case 'expedition': {
      const place = r.place ? PLACE_BY_ID[r.place] : null;
      const hours = r.hours ?? place?.hours ?? 4;
      const stones = expeditionReward(earnedAt, hours, r.score ?? 0);
      earnHallReward(ctx, stones);
      said = `Back from ${place?.name ?? 'an expedition'} (${expeditionScoreText(r.score ?? 0)}): ${amount(stones)} spirit stones.`;
      break;
    }
    case 'sect_order': {
      const stones = orderReward(earnedAt);
      earnHallReward(ctx, stones);
      said = `Your share of the week's order${r.order_kind ? ` of ${ORDER_BY_KIND[r.order_kind].name}` : ''}: ${amount(stones)} spirit stones.`;
      break;
    }
    case 'commission': {
      // An errand done in the Steam edition (data/commissions.ts). Paid by this engine, on whichever
      // edition opens the cultivator first, and never twice (receiptPaid above).
      const def = r.commission ? COMMISSIONS[r.commission] : undefined;
      if (!def) {
        said = 'An errand from another edition of the game that this version does not know yet. It waits for an update.';
        // Not marked paid: a later version pays it.
        return said;
      }
      const stones = def.stones(s.player.realm);
      earnStones(s, stones, 'Commission');
      if (def.item) addItem(s, def.item.id, def.item.qty);
      said = `${def.said}: ${amount(stones)} spirit stones${def.item ? ` and ${def.item.qty} ${ITEMS[def.item.id].name}` : ''}.`;
      break;
    }
    case 'calamity': {
      const fell = r.outcome === 'won';
      const { stones, itemId } = calamityReward(earnedAt, r.points ?? 0, fell);
      earnHallReward(ctx, stones);
      if (itemId) addItem(s, itemId, 1);
      const foe = r.form ? CALAMITY_BY_ID[r.form].name : 'Heaven’s Calamity';
      said = `${foe} ${fell ? 'fell' : 'withstood the week'}. Your share: ${amount(stones)} spirit stones${itemId ? ` and ${an(ITEMS[itemId].name)}` : ''}.`;
      break;
    }
  }
  s.online.receipts.push(r.id);
  if (s.online.receipts.length > RECEIPTS_KEPT) s.online.receipts.splice(0, s.online.receipts.length - RECEIPTS_KEPT);
  ctx.invalidate();
  return said;
}
