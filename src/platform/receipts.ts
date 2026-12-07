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

// Exactly once (fair-play audit F3, docs/LOOPHOLE-AUDIT-2026-12-07.md). The server handed back every
// unsettled receipt, a settle took the first 100, and a save remembers the last RECEIPTS_KEPT (200) it
// paid: with more than 300 waiting, the ones it had forgotten were paid again. So they come a hundred
// at a time, and the next hundred is asked for only once the last is settled. And a receipt was
// settled as soon as this device's save was written: a cloud copy written before the payment, opened
// on another device or restored, never had the reward and could not get it back. So a cloud
// cultivator's receipts are settled only once a write to the account that set out after the payment
// has landed (followCloud, receiptsRidingWrite, called by platform/session.ts).

/** The most receipts paid and settled at once: what one settle takes (migration 019), and fewer than RECEIPTS_KEPT. */
export const RECEIPT_BATCH = 100;
/** A stop for a server that keeps answering, whatever it says. */
const MAX_ROUNDS = 50;

type Riding = { ids: number[]; done: (settled: boolean) => void };
/** Asks the session to write the open cultivator to the account; null when it is not a cloud cultivator. */
let requestWrite: (() => void) | null = null;
/** Paid into the save, waiting for a write to the account to carry them before they are settled. */
let queued: Riding[] = [];
/** Which cultivator's writes these are: a write that fails after the player moved on hands nothing to the next one's. */
let generation = 0;

async function settleNow(ids: number[]): Promise<boolean> {
  try {
    await settleReceipts(ids);
    return true;
  } catch {
    // Left unsettled: handed back next time, and the save already knows it paid them.
    return false;
  }
}

/**
 * The session's open cultivator is written to the account (`request` asks for a write), or not (null).
 * Rewards still waiting for a write are left unsettled when it closes: the server hands them back,
 * and the save that paid them knows it did.
 */
export function followCloud(request: (() => void) | null): void {
  requestWrite = request;
  generation++;
  if (request) return;
  const left = queued;
  queued = [];
  for (const r of left) r.done(false);
}

/**
 * A write to the account is setting out, with the save as it is now: the rewards already paid ride in
 * it. Call what this returns with whether it landed; landed, they are settled, and a write that failed
 * leaves them for the next.
 */
export function receiptsRidingWrite(): (landed: boolean) => void {
  const riding = queued;
  const of = generation;
  queued = [];
  return (landed) => {
    for (const r of riding) {
      if (landed) void settleNow(r.ids).then(r.done);
      else if (requestWrite && of === generation) queued.push(r);
      else r.done(false);
    }
  };
}

/** Pay receipts into the save: what each said, and whether they end settled (once the save is safe). */
function pay(game: Game, receipts: Receipt[]): { said: string[]; settled: Promise<boolean> } {
  const { said, saved } = game.payReceipts(receipts);
  // A save that could not be written leaves them unsettled, to be handed back next time.
  if (!saved) return { said, settled: Promise.resolve(false) };
  // Only what the save holds: a receipt this version could not pay (an errand from a newer edition)
  // stays with the server, handed back until a version that knows it pays it.
  const ids = receipts.filter((r) => receiptPaid(game.state, r.id)).map((r) => r.id);
  if (!ids.length) return { said, settled: Promise.resolve(false) };
  if (!requestWrite) return { said, settled: settleNow(ids) };
  const settled = new Promise<boolean>((done) => queued.push({ ids, done }));
  requestWrite();
  return { said, settled };
}

/**
 * Pay a claim's receipts into the save. What each said. Settled once the save is written, or for a
 * cloud cultivator once the account has it; the page does not wait for that.
 */
export async function collect(game: Game, receipts: Receipt[]): Promise<string[]> {
  if (!receipts.length) return [];
  const { said, settled } = pay(game, receipts.slice(0, RECEIPT_BATCH));
  if (!requestWrite) await settled;
  return said;
}

/** When a cultivator opens: anything the server was still holding for them arrives now, a hundred at a time. */
export async function collectWaiting(game: Game, slot: number): Promise<void> {
  try {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      // A server from before migration 042 hands back every one: the first hundred, oldest first.
      const batch = (await openReceipts(slot)).slice(0, RECEIPT_BATCH);
      if (!batch.length) return;
      const { said, settled } = pay(game, batch);
      if (said.length) game.log(`🎁 ${said.length === 1 ? 'A reward' : `${said.length} rewards`} the server was keeping for you arrived.`, 'loot');
      // Not settled (no save, no write, no answer): the rest wait for the next time the game opens.
      if (!(await settled)) return;
    }
  } catch {
    // Not run yet, or offline: tried again the next time the game opens.
  }
}
