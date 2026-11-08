import { setSupporter } from '../engine/supporter';
import { supabase } from './supabase';

// The Supporter Pack, from the account's side (supabase/migrations/012_supporters.sql). Whether an
// account has it is read from the server when the player signs in, and kept on this device so the room
// it opens is there before the server answers and while offline. The purchase itself is written only by
// the payment webhook (supabase/functions/supporter-webhook).

/** The pack's Stripe Payment Link, from the build's settings; no link, no button. */
export const SUPPORTER_CHECKOUT = (import.meta.env.VITE_SUPPORTER_CHECKOUT_URL as string | undefined) || null;

export interface SupporterRecord {
  showMark: boolean;
  listName: string | null;
  purchasedAt: string;
}

const KEPT = 'ascendant-dao:supporter:v1';

function keep(userId: string | null): void {
  try {
    if (userId) localStorage.setItem(KEPT, userId);
    else localStorage.removeItem(KEPT);
  } catch {
    // A blocked store only means the room waits for the server's answer.
  }
}

/** What this device last heard for this account, at once: the server's answer follows (refreshSupporter). */
export function restoreSupporter(userId: string): void {
  try {
    setSupporter(localStorage.getItem(KEPT) === userId);
  } catch {
    setSupporter(false);
  }
}

/** Signed out: the room closes, and the next account starts from the server's answer. */
export function forgetSupporter(): void {
  keep(null);
  setSupporter(false);
}

/** Ask the server whether this account has the pack. Null when it has not, or the table is not there yet. */
export async function refreshSupporter(userId: string): Promise<SupporterRecord | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('supporters')
    .select('show_mark, list_name, purchased_at, refunded')
    .eq('user_id', userId)
    .maybeSingle();
  // Not run yet (or offline): keep what this device knew rather than closing a supporter's room.
  if (error) return null;
  const row = data as { show_mark: boolean; list_name: string | null; purchased_at: string; refunded: boolean } | null;
  const has = !!row && !row.refunded;
  setSupporter(has);
  keep(has ? userId : null);
  return has ? { showMark: row!.show_mark, listName: row!.list_name, purchasedAt: row!.purchased_at } : null;
}

/** The checkout link for this account, which the webhook reads back to know who paid. */
export function checkoutUrl(userId: string): string | null {
  if (!SUPPORTER_CHECKOUT) return null;
  const url = new URL(SUPPORTER_CHECKOUT);
  // Stripe hands this back on the paid checkout, so the webhook knows whose pack it is.
  url.searchParams.set('client_reference_id', userId);
  return url.toString();
}

export const LIST_NAME_MAX = 24;

/** Change what this supporter shows: the mark on the ranking, and their name on the list (null for none). */
export async function updateSupporterShow(userId: string, change: { showMark?: boolean; listName?: string | null }): Promise<void> {
  if (!supabase) return;
  const row: { show_mark?: boolean; list_name?: string | null } = {};
  if (change.showMark !== undefined) row.show_mark = change.showMark;
  if (change.listName !== undefined) {
    const name = change.listName?.replace(/\s+/g, ' ').trim().slice(0, LIST_NAME_MAX) ?? '';
    row.list_name = name || null;
  }
  const { error } = await supabase.from('supporters').update(row).eq('user_id', userId);
  if (error) throw error;
}

/** The names supporters chose to put on the list, newest first. */
export async function fetchSupporterList(): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('supporter_list').select('list_name').order('purchased_at', { ascending: false }).limit(200);
  if (error) return [];
  return (data ?? []).map((r: { list_name: string }) => r.list_name);
}

const marks = new Map<string, boolean>();

/** Which of these accounts carry the supporter mark, asked once each and kept. */
export async function fetchSupporterMarks(userIds: string[]): Promise<Set<string>> {
  const ask = [...new Set(userIds)].filter((id) => !marks.has(id));
  if (supabase && ask.length) {
    const { data, error } = await supabase.from('supporter_marks').select('user_id').in('user_id', ask);
    if (!error) {
      const got = new Set((data ?? []).map((r: { user_id: string }) => r.user_id));
      for (const id of ask) marks.set(id, got.has(id));
    }
  }
  return new Set(userIds.filter((id) => marks.get(id)));
}
