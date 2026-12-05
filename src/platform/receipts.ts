import type { GiftKind } from '../data/gifts';
import type { CalamityForm } from '../data/heavenBoss';
import type { ExpeditionPlace, OrderKind } from '../data/sectWork';
import type { Game } from '../engine/game';
import { receiptPaid, type Receipt } from '../engine/systems/receipts';
import { supabase } from './supabase';

/**
 * Rewards that can never go missing, on the server (supabase/migrations/019_reward_receipts.sql). A
 * claim returns a receipt; the game pays it into the save, writes the save, and only then settles it.
 * Receipts left unsettled are handed back when that cultivator next opens. Web only.
 *
 * Until the owner runs 019 these functions are missing, and every claim falls back to the old calls
 * (`Missing`), so the game works the same as before.
 */

/** The server does not have the receipts yet: claim the old way. */
export class ReceiptsMissing extends Error {}

/** A history line: something given, received or claimed. */
export interface HistoryEntry {
  what: 'sent' | 'gift' | 'sect_goal' | 'sect_war' | 'sect_gift' | 'expedition' | 'sect_order' | 'calamity';
  gift_kind?: GiftKind | null;
  /** The friend or sect hall it went to or came from. */
  name?: string | null;
  /** A gift sent: whether the friend has opened it. */
  opened?: boolean;
  /** A reward received: whether this save has it (settled). */
  settled?: boolean;
  outcome?: 'won' | 'draw' | 'lost' | null;
  week?: string | null;
  place?: ExpeditionPlace | null;
  score?: number | null;
  order_kind?: OrderKind | null;
  form?: CalamityForm | null;
  points?: number | null;
  at: string;
}

const SAID: Record<string, string> = {
  'goal not met': 'The week\'s goal is not met yet.',
  'already claimed': 'You have already claimed that.',
  'not a member': 'You are not in a sect hall.',
  'order not filled': 'The order is not filled yet.',
};

async function call<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!supabase) throw new Error('This needs a cloud account.');
  const { data, error } = await supabase.rpc(fn, args);
  if (error) {
    if (error.code === 'PGRST202' || /could not find the function/i.test(error.message)) throw new ReceiptsMissing(fn);
    throw new Error(Object.entries(SAID).find(([k]) => error.message.includes(k))?.[1] ?? 'The server could not be reached. Try again in a moment.');
  }
  return data as T;
}

export const claimGift = (giftId: number, slot: number) => call<Receipt | null>('claim_gift', { gift_id: giftId, for_slot: slot });
export const claimGoalShare = (slot: number) => call<Receipt>('claim_sect_goal_share', { for_slot: slot });
export const claimExpeditionShare = (slot: number) => call<Receipt | null>('claim_expedition_share', { for_slot: slot });
export const claimOrderShare = (slot: number) => call<Receipt>('claim_sect_order_share', { for_slot: slot });
export const claimWarShare = (slot: number) => call<Receipt | null>('claim_sect_war_share', { for_slot: slot });
export const openReceipts = (slot: number) => call<Receipt[]>('open_receipts', { for_slot: slot });
export const settleReceipts = (ids: number[]) => call<void>('settle_receipts', { ids });
/** The last 90 days, newest first; null until the owner runs 019. */
export async function onlineHistory(): Promise<HistoryEntry[] | null> {
  try {
    return await call<HistoryEntry[]>('online_history');
  } catch (e) {
    if (e instanceof ReceiptsMissing) return null;
    throw e;
  }
}

/**
 * Pay receipts into the save and settle them once the save is written. What each said. A save that
 * could not be written leaves them unsettled, to be handed back next time.
 */
export async function collect(game: Game, receipts: Receipt[]): Promise<string[]> {
  if (!receipts.length) return [];
  const { said, saved } = game.payReceipts(receipts);
  if (saved) {
    try {
      // Only what the save holds: a receipt this version could not pay (an errand from a newer
      // edition) stays with the server, handed back until a version that knows it pays it.
      const paid = receipts.filter((r) => receiptPaid(game.state, r.id)).map((r) => r.id);
      if (paid.length) await settleReceipts(paid);
    } catch {
      // Left unsettled: handed back next time, and the save already knows it paid them.
    }
  }
  return said;
}

/** When a cultivator opens: anything the server was still holding for them arrives now. */
export async function collectWaiting(game: Game, slot: number): Promise<void> {
  try {
    const waiting = await openReceipts(slot);
    const said = await collect(game, waiting);
    if (said.length) game.log(`🎁 ${said.length === 1 ? 'A reward' : `${said.length} rewards`} the server was keeping for you arrived.`, 'loot');
  } catch {
    // Not run yet, or offline: tried again the next time the game opens.
  }
}
