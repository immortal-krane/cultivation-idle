import { spendStones } from '../state';
import { REFINING_STONE } from '../../data/crafting';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import { wagerFor } from '../../data/stele';
import type { EquipSlot, Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { forgeMult } from './beyond';
import { refinementMult } from './refinement';

// The natal treasure (本命法宝; El's ask, approved 2026-10-29): gear that grows with you. Bind one
// piece you own, and at every realm you reach, temper it to follow you there. Its flat numbers grow
// as if it had been forged for the realm it is tempered to, and its shares a little; so a sword you
// have carried since Qi Refining can still be in your hand at Nascent Soul, if you keep feeding it.

/** The flat bonuses that follow a realm's own numbers, and the stat each follows. */
const FOLLOWS: Record<string, keyof (typeof REALMS)[number]['stats']> = {
  attackFlat: 'attack',
  maxHpFlat: 'hp',
  maxQiFlat: 'maxQi',
  hpRegenFlat: 'hp',
  qiShieldFlat: 'defense',
  physiqueFlat: 'defense',
  soulDefenseFlat: 'defense',
  evasionFlat: 'evasion',
  accuracyFlat: 'accuracy',
};

/** A share bonus grows by this much of itself for every realm the treasure is tempered past its own. */
export const NATAL_SHARE_PER_REALM = 0.08;
/** Refining Stones a tempering takes, beside the stones: more for each realm. */
const TEMPER_REFINING_BASE = 4;
const TEMPER_REFINING_PER_REALM = 2;
/** Spirit stones a tempering takes: a share of the realm's stone wager. */
const TEMPER_STONE_SHARE = 0.5;

/** The realm an item was made for. */
function madeFor(itemId: string): number {
  return ITEMS[itemId]?.equip?.realmReq ?? 0;
}

/** Whether this item is your natal treasure. */
export function isNatal(state: GameState, itemId: string | null): boolean {
  return !!itemId && state.natal.itemId === itemId;
}

/** How much one of the natal treasure's bonuses is worth at the realm it has been tempered to. */
export function natalGrowth(state: GameState, itemId: string, key: string): number {
  if (!isNatal(state, itemId)) return 1;
  const from = madeFor(itemId);
  const to = Math.max(from, Math.min(REALMS.length - 1, state.natal.realm));
  if (to <= from) return 1;
  const stat = FOLLOWS[key];
  if (stat) {
    const own = REALMS[from].stats[stat];
    return own > 0 ? REALMS[to].stats[stat] / own : 1;
  }
  return 1 + NATAL_SHARE_PER_REALM * (to - from);
}

/** What an equipped piece gives, with its slot's runes and, if it is your natal treasure, its growth. */
export function gearModifiers(state: GameState, slot: EquipSlot, itemId: string): Modifier[] {
  const equip = ITEMS[itemId]?.equip;
  if (!equip) return [];
  // Refining runes, and from Primordial Monarch the tempering in primordial qi (systems/beyond.ts).
  const runes = refinementMult(state, slot) * forgeMult(state, slot);
  return equip.modifiers.map((m) => ({ key: m.key, value: m.value * runes * natalGrowth(state, itemId, m.key) }));
}

/** Why this item cannot be bound now, or null. */
export function bindBlocker(state: GameState, itemId: string): string | null {
  if (!ITEMS[itemId]?.equip) return 'Only gear can be bound.';
  if (isNatal(state, itemId)) return 'It is already your natal treasure.';
  const held = itemCount(state, itemId) > 0 || Object.values(state.equipment).includes(itemId);
  if (!held) return 'You do not have it.';
  return null;
}

/** Bind a piece of gear as your natal treasure. Another bound before it loses what it had grown. */
export function bindNatal(ctx: GameContext, itemId: string): boolean {
  const s = ctx.state;
  if (bindBlocker(s, itemId)) return false;
  s.natal = { itemId, realm: madeFor(itemId) };
  ctx.log(`🗡️ You bind ${ITEMS[itemId].name} to your soul. It will grow as far as you feed it.`, 'success');
  ctx.invalidate();
  return true;
}

/** What tempering it to the next realm costs. */
export function temperCost(state: GameState): { stones: number; refiningStones: number; realm: number } {
  const realm = state.natal.realm + 1;
  return { stones: Math.round(wagerFor(realm) * TEMPER_STONE_SHARE), refiningStones: TEMPER_REFINING_BASE + TEMPER_REFINING_PER_REALM * realm, realm };
}

/**
 * Whether the natal treasure is tempered to the last realm. The button offered a temper past Dao
 * Ancestor, and the realm after the last wrapped round to "Grade 1, Body Tempering" (El).
 */
export function fullyTempered(state: GameState): boolean {
  return state.natal.realm >= REALMS.length - 1;
}

/** Why it cannot be tempered now, or null. */
export function temperBlocker(state: GameState): string | null {
  if (!state.natal.itemId) return 'Bind a natal treasure first.';
  if (fullyTempered(state)) return 'Tempered to the last realm there is.';
  if (state.natal.realm >= state.player.realm) return 'It has followed you as far as you have come. Reach the next realm first.';
  const cost = temperCost(state);
  if (itemCount(state, REFINING_STONE) < cost.refiningStones) return `Needs ${cost.refiningStones} Refining Stones.`;
  if (state.spiritStones < cost.stones) return `Needs ${cost.stones.toLocaleString()} spirit stones.`;
  return null;
}

/** Temper the natal treasure one realm nearer your own. */
export function temperNatal(ctx: GameContext): boolean {
  const s = ctx.state;
  if (temperBlocker(s)) return false;
  const cost = temperCost(s);
  spendStones(s, cost.stones, 'Natal treasure');
  removeItem(s, REFINING_STONE, cost.refiningStones);
  s.natal.realm = cost.realm;
  ctx.log(`🗡️ Your natal treasure, ${ITEMS[s.natal.itemId!].name}, is tempered to ${realmTitle(cost.realm)}.`, 'success');
  ctx.invalidate();
  return true;
}
