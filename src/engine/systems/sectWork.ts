import { REALMS } from '../../data/realms';
import { ORDER_BY_KIND, ROLE_BY_ID, type ExpeditionRole, type OrderKind } from '../../data/sectWork';
import { ITEMS } from '../../data/items';
import type { GameContext, GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { natalSpares, partingBlocker } from './natal';
import { duelPower } from './power';
import { playerDuelStats } from './rivals';
import { skillCap, skillLevel } from './skills';

// A sect hall's shared work (data/sectWork.ts, supabase/migrations/020_sect_expeditions_and_orders.sql):
// what this cultivator brings to a place in an expedition party, and the pieces they can hand in to
// the week's order. The server keeps the party and the counts; the game sends what it knows.

/**
 * How many times a realm's own bare strength counts as a fighter at their best. A cultivator just
 * made stands at about 1.5 (0.3 as a fighter); the browser tests' mid-game save (realm 5) at
 * about 4.7 (0.95).
 */
export const FIGHTER_FULL_AT = 5;

/** The bare power of a realm: its own attack and vitality, no gear, arts or Daos. */
export function realmBarePower(realm: number): number {
  const st = REALMS[Math.max(0, Math.min(REALMS.length - 1, realm))].stats;
  return Math.sqrt((st.attack / 2.4) * st.hp);
}

/**
 * What this cultivator brings to a place in the party, 0 to 1: their profession's level against how
 * high it can climb at their realm, or for a fighter, their power against five times their realm's
 * bare strength. By their own realm, so a new member and an old one are both worth taking.
 */
export function roleStrength(ctx: GameContext, role: ExpeditionRole): number {
  const s = ctx.state;
  const skill = ROLE_BY_ID[role].skill;
  const v = skill
    ? skillLevel(s, skill) / Math.max(1, skillCap(s))
    : duelPower(playerDuelStats(ctx)).power / (FIGHTER_FULL_AT * realmBarePower(s.player.realm));
  return Math.round(Math.max(0, Math.min(1, v)) * 100) / 100;
}

/**
 * The pieces in storage that count toward an order, most held first. In a week of weapons and robes
 * the copy a natal bond lives in is not one of them; its spares are (systems/natal.ts, AD-0077).
 */
export function orderPieces(s: GameState, kind: OrderKind): { itemId: string; qty: number }[] {
  const cats = ORDER_BY_KIND[kind].categories;
  return Object.keys(s.bank)
    .filter((id) => cats.includes(ITEMS[id]?.category))
    .map((id) => ({ itemId: id, qty: natalSpares(s, id) }))
    .filter((p) => p.qty > 0)
    .sort((a, b) => b.qty - a.qty);
}

/** Why these pieces cannot be handed in, or null. */
export function handInBlocker(s: GameState, kind: OrderKind, itemId: string, qty: number): string | null {
  if (!ORDER_BY_KIND[kind].categories.includes(ITEMS[itemId]?.category)) return `This week the hall wants ${ORDER_BY_KIND[kind].name}.`;
  if (!Number.isInteger(qty) || qty < 1) return 'Choose how many.';
  if (itemCount(s, itemId) < qty) return `You hold only ${itemCount(s, itemId)}.`;
  return partingBlocker(s, itemId, qty);
}

/** Pieces the server has counted: out of storage. */
export function handIn(ctx: GameContext, itemId: string, qty: number): void {
  if (!removeItem(ctx.state, itemId, qty)) return;
  ctx.log(`You hand ${qty} ${ITEMS[itemId]?.name ?? itemId} to your sect hall's order.`, 'info');
  ctx.invalidate();
}
