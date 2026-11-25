import { junkForSale, PEDLAR_SHARE } from '../engine/systems/settlement';
import type { GameState } from '../engine/state';

/** The list a junk sale is asked and made from (JunkSale.tsx): it sells exactly what it listed. */

export interface JunkLine {
  itemId: string;
  qty: number;
  paid: number;
}

/** Junk as it stands, for the question: each kind with what it fetches here. */
export function junkSnapshot(state: GameState, who: 'market' | 'pedlar'): JunkLine[] {
  return junkForSale(state).map((j) => ({ itemId: j.itemId, qty: j.qty, paid: who === 'pedlar' ? Math.floor(j.paid * PEDLAR_SHARE) : j.paid }));
}

/** Whether two lists of junk are the same goods in the same amounts. */
export function sameJunk(a: readonly { itemId: string; qty: number }[], b: readonly { itemId: string; qty: number }[]): boolean {
  if (a.length !== b.length) return false;
  const m = new Map(a.map((j) => [j.itemId, j.qty]));
  return b.every((j) => m.get(j.itemId) === j.qty);
}

/**
 * What to sell, one kind at a time, so that no more than was listed goes: each listed kind at the
 * lesser of what was listed and what is junk for sale now (a goal may keep more back since).
 */
export function sellOnlyListed(listed: readonly JunkLine[], now: readonly { itemId: string; qty: number }[]): { itemId: string; qty: number }[] {
  const have = new Map(now.map((j) => [j.itemId, j.qty]));
  return listed.map((j) => ({ itemId: j.itemId, qty: Math.min(j.qty, have.get(j.itemId) ?? 0) })).filter((j) => j.qty > 0);
}
