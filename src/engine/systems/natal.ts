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
import { nameBonusPct } from './lifeMarks';
import { bondsOpen } from './trials';
import { TRIAL_BOND_REALMS } from '../../data/trials';
import { amount } from '../numText';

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

/** Every natal treasure this life can hold; the first is `state.natal`. */
export function bonds(state: GameState): GameState['natal'][] {
  return [state.natal, ...state.natalExtra].slice(0, bondsOpen(state));
}

/**
 * How many natal treasures are bound and how many this life can hold, and the realm trials still to
 * pass that each open one more (data/trials.ts). Players could not see it anywhere, and passing
 * other trials left them wondering why no second bond opened (CannonVulcan, 2026-11-20).
 */
export function bondsSummary(state: GameState): { bound: number; open: number; more: number[] } {
  const all = bonds(state);
  return { bound: all.filter((b) => b.itemId).length, open: all.length, more: TRIAL_BOND_REALMS.filter((r) => !state.trials.done.includes(r)) };
}

/** Which bond holds this item, or -1. */
export function bondIndex(state: GameState, itemId: string | null): number {
  return itemId ? bonds(state).findIndex((b) => b.itemId === itemId) : -1;
}

/** Whether this item is one of your natal treasures. */
export function isNatal(state: GameState, itemId: string | null): boolean {
  return bondIndex(state, itemId) >= 0;
}

/**
 * The bond a newly bound treasure goes to: the first empty one; else the one holding a piece for the
 * same slot, so a new robe takes the old robe's place; else the first. It was always the first once
 * every bond was full, so a player who bound a whole set could only ever swap the weapon, and the
 * old robe and charm stayed bound for good (flawzz, 2026-11-11).
 */
export function bondToFill(state: GameState, itemId?: string): number {
  const all = bonds(state);
  const empty = all.findIndex((b) => !b.itemId);
  if (empty >= 0) return empty;
  const slot = itemId ? ITEMS[itemId]?.equip?.slot : undefined;
  const same = slot ? all.findIndex((b) => b.itemId && ITEMS[b.itemId]?.equip?.slot === slot) : -1;
  return Math.max(0, same);
}

/** How much one of the natal treasure's bonuses is worth at the realm it has been tempered to. */
export function natalGrowth(state: GameState, itemId: string, key: string): number {
  const bond = bonds(state)[bondIndex(state, itemId)];
  if (!bond) return 1;
  const from = madeFor(itemId);
  const to = Math.max(from, Math.min(REALMS.length - 1, bond.realm));
  if (to <= from) return 1;
  // A chance is not an amount: crit chance stays what the treasure was made with (2026-12-04). Grown
  // by a share of itself every realm it had no ceiling, and carried crit to 100% early.
  if (key === 'critChancePct') return 1;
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
  // A weapon that has earned a name gives a little more of its own (systems/lifeMarks.ts).
  const named = 1 + nameBonusPct(state, itemId) / 100;
  return equip.modifiers.map((m) => ({ key: m.key, value: m.value * runes * named * natalGrowth(state, itemId, m.key) }));
}

/**
 * Copies of a natal treasure you hold beyond the one the bond lives in: the stack in your ring plus
 * the one you wear, less one. Players could not forge or merge a spare, because the whole stack read
 * as natal (LaughtererOP, 2026-11-21). For anything not natal, it is just what the ring holds.
 */
export function natalSpares(state: GameState, itemId: string): number {
  const ring = itemCount(state, itemId);
  if (!isNatal(state, itemId)) return ring;
  const worn = Object.values(state.equipment).includes(itemId) ? 1 : 0;
  return Math.max(0, ring + worn - 1);
}

// ── The bonded copy stays (AD-0077) ──
//
// The forge and merging never took the copy a bond lives in, but a market, the auction house, a gift
// and the junk sale all did: the piece went and the bond was left naming something you no longer
// held. Whatever takes an item out of your hands for good now asks natalSpares how many may go, so
// a spare can still be sold or given and the last copy cannot.

/** What a refused press is told, where the item is already named beside it. */
export const NATAL_KEPT = 'Bound as your natal treasure. Release the bond first, or keep a spare.';

/** The same for the chronicle, with the piece's name. */
export function natalKeptLine(itemId: string): string {
  return `${ITEMS[itemId]?.name ?? 'It'} is bound as your natal treasure. Release the bond first, or keep a spare.`;
}

/**
 * Whether the only copy of this you hold is the one a bond lives in: none of it may be sold,
 * consigned, given away or marked as junk.
 */
export function lastNatalCopy(state: GameState, itemId: string): boolean {
  return isNatal(state, itemId) && natalSpares(state, itemId) < 1;
}

/** Why this many of an item cannot leave your hands for good, or null: the bonded copy always stays. */
export function partingBlocker(state: GameState, itemId: string, qty: number): string | null {
  if (!isNatal(state, itemId)) return null;
  const spare = natalSpares(state, itemId);
  if (qty <= spare) return null;
  return spare < 1 ? NATAL_KEPT : `One of these is your natal treasure and stays. Only ${spare} can go.`;
}

/**
 * What to add where a count of these comes up short of what the ring shows, because the copy a bond
 * lives in is not counted (a friend's trade, a companion's wish): the ring's own note explains it,
 * and those did not. Null when no bonded copy lies in the ring among them.
 */
export function natalStaysNote(state: GameState, ids: string[]): string | null {
  let held = 0;
  let spare = 0;
  for (const id of ids) {
    held += itemCount(state, id);
    spare += natalSpares(state, id);
  }
  if (spare >= held) return null;
  return held === 1 ? 'The only one you hold is your natal treasure, and it stays.' : 'One you hold is your natal treasure, and it stays.';
}

/** Whether you hold this piece anywhere: in your ring, or worn. */
function holds(state: GameState, itemId: string): boolean {
  return itemCount(state, itemId) > 0 || Object.values(state.equipment).includes(itemId);
}

/**
 * Bonds whose piece you no longer hold anywhere. Before the last copy was kept back (above), it
 * could be sold, consigned or given away, and saves carry bonds left like this. The bond is kept as
 * it is: come by the same piece again and it is your natal treasure as before, with all it had
 * grown. The Storage Ring lists these so that one can be released instead (releaseNatal).
 */
export function lostBonds(state: GameState): { bond: number; itemId: string; realm: number }[] {
  return bonds(state).flatMap((b, bond) => (b.itemId && !holds(state, b.itemId) ? [{ bond, itemId: b.itemId, realm: b.realm }] : []));
}

/**
 * Let a natal treasure go: the bond is empty again and what it had grown is lost. With every bond
 * full, binding a new piece kept swapping between the two newest, and there was no way to free one
 * (LaughtererOP, 2026-11-21).
 */
export function releaseNatal(ctx: GameContext, bond: number): boolean {
  const s = ctx.state;
  const b = bonds(s)[bond];
  if (!b?.itemId) return false;
  const name = ITEMS[b.itemId]?.name ?? 'The treasure';
  const empty = { itemId: null, realm: 0 };
  if (bond === 0) s.natal = empty;
  else s.natalExtra[bond - 1] = empty;
  ctx.log(`🗡️ You loosen ${name} from your soul. It is only gear again.`, 'info');
  ctx.invalidate();
  return true;
}

/** Why this item cannot be bound now, or null. */
export function bindBlocker(state: GameState, itemId: string): string | null {
  if (!ITEMS[itemId]?.equip) return 'Only gear can be bound.';
  if (isNatal(state, itemId)) return 'It is already your natal treasure.';
  if (!holds(state, itemId)) return 'You do not have it.';
  return null;
}

/** Bind a piece of gear as your natal treasure. Another bound before it loses what it had grown. */
export function bindNatal(ctx: GameContext, itemId: string): boolean {
  const s = ctx.state;
  if (bindBlocker(s, itemId)) return false;
  const bound = { itemId, realm: madeFor(itemId) };
  const i = bondToFill(s, itemId);
  if (i === 0) s.natal = bound;
  else s.natalExtra[i - 1] = bound;
  ctx.log(`🗡️ You bind ${ITEMS[itemId].name} to your soul. It will grow as far as you feed it.`, 'success');
  ctx.invalidate();
  return true;
}

/** What tempering it to the next realm costs. */
export function temperCost(state: GameState, bond = 0): { stones: number; refiningStones: number; realm: number } {
  const realm = bonds(state)[bond].realm + 1;
  return { stones: Math.round(wagerFor(realm) * TEMPER_STONE_SHARE), refiningStones: TEMPER_REFINING_BASE + TEMPER_REFINING_PER_REALM * realm, realm };
}

/**
 * Whether the natal treasure is tempered to the last realm. The button offered a temper past Dao
 * Ancestor, and the realm after the last wrapped round to "Grade 1, Body Tempering" (El).
 */
export function fullyTempered(state: GameState, bond = 0): boolean {
  return bonds(state)[bond].realm >= REALMS.length - 1;
}

/** Why it cannot be tempered now, or null. */
export function temperBlocker(state: GameState, bond = 0): string | null {
  const held = bonds(state)[bond];
  if (!held?.itemId) return 'Bind a natal treasure first.';
  if (fullyTempered(state, bond)) return 'Tempered to the last realm there is.';
  if (held.realm >= state.player.realm) return 'It has followed you as far as you have come. Reach the next realm first.';
  const cost = temperCost(state, bond);
  if (itemCount(state, REFINING_STONE) < cost.refiningStones) return `Needs ${cost.refiningStones} Refining Stones.`;
  if (state.spiritStones < cost.stones) return `Needs ${amount(cost.stones)} spirit stones.`;
  return null;
}

/** Temper the natal treasure one realm nearer your own. */
export function temperNatal(ctx: GameContext, bond = 0): boolean {
  const s = ctx.state;
  if (temperBlocker(s, bond)) return false;
  const cost = temperCost(s, bond);
  spendStones(s, cost.stones, 'Natal treasure');
  removeItem(s, REFINING_STONE, cost.refiningStones);
  const held = bonds(s)[bond];
  held.realm = cost.realm;
  ctx.log(`🗡️ Your natal treasure, ${ITEMS[held.itemId!].name}, is tempered to ${realmTitle(cost.realm)}.`, 'success');
  ctx.invalidate();
  return true;
}

/**
 * Whether the weapon in your hand was made (or, a natal treasure, last tempered) two realms or more
 * below yours, and so hits like a weapon of then (Kit, 2026-12-06: "an early weapon I turned into a
 * natal treasure and I've just been using it since. I feel like I should have a better weapon by
 * now"). Forged gear is made to last about two realms (data/highCrafting.ts), so one realm behind is
 * not yet behind. Null when nothing is held or it keeps up.
 */
export function weaponBehind(state: GameState): { itemId: string; realm: number; natal: boolean } | null {
  const itemId = state.equipment.weapon;
  if (!itemId || !ITEMS[itemId]?.equip) return null;
  const bond = bonds(state).find((b) => b.itemId === itemId);
  const realm = bond ? Math.max(bond.realm, madeFor(itemId)) : madeFor(itemId);
  return realm <= state.player.realm - 2 ? { itemId, realm, natal: !!bond } : null;
}
