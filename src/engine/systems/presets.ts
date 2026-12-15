import { roomFor } from '../supporter';
import { ITEMS } from '../../data/items';
import { PATHS, TECHNIQUES } from '../../data/combat';
import type { EquipSlot } from '../../data/types';
import type { GearSet, GearSetParts } from '../state';
import type { GameState } from '../state';
import { DAOS } from '../../data/daos';
import { findBeast } from './beasts';
import { abilitySlotCount } from './daoAbilities';
import { itemCount } from './inventory';
import { findTreasure } from './treasures';

// Gear and art sets, and goals: two of the roadmap's "getting around the game" (Max4 asked for
// presets). A set is the gear you wear, the arts on your belt, the beasts at your side, the
// treasures attuned (Max4 and Aprix, after), the title worn and the friends whose bonuses count
// (flawzz, Haru), on one path, under a name you give it, changed into with one press. Each set
// says which of those it changes, so one can be only a title and another only the gear. A goal is so many of an item, with how far you have got,
// kept in the sidebar where you can see it from any page.

export const GEAR_SETS_MAX = 4;
export const GOALS_MAX = 3;
export const GOAL_QTY_MAX = 1_000_000;

const SLOTS: EquipSlot[] = ['weapon', 'robe', 'treasure'];

/** Everything a set can change, all of it on: what a new set keeps unless you say otherwise. */
export const ALL_PARTS: GearSetParts = { gear: true, belt: true, beasts: true, treasures: true, title: true, friends: true, daos: true, formation: true };

/** What each part is called, in the order the page lists them. */
export const PART_NAMES: [keyof GearSetParts, string][] = [
  ['gear', 'Gear'],
  ['belt', 'Arts'],
  ['beasts', 'Beasts'],
  ['treasures', 'Treasures'],
  ['title', 'Title'],
  ['friends', 'Friends’ bonuses'],
  ['daos', 'Dao abilities'],
  ['formation', 'Formation'],
];

/**
 * Keep what you have on now as set `index` (a new one past the end): every part, though changing
 * into it changes only the parts it keeps (`parts`, the set's own unless given).
 */
export function saveGearSet(state: GameState, index: number, name: string, parts?: GearSetParts): boolean {
  const sets = state.gearSets;
  if (index < 0 || index > sets.length || index >= roomFor(GEAR_SETS_MAX)) return false;
  sets[index] = snapshotSet(state, name.trim().slice(0, 24) || `Set ${index + 1}`, parts ?? sets[index]?.parts ?? ALL_PARTS);
  return true;
}

/** What you have on now, as a set that changes `parts`: kept to put back after wearing a set for an activity. */
export function snapshotSet(state: GameState, name: string, parts: GearSetParts): GearSet {
  const p = state.player;
  return {
    name,
    path: p.activePath,
    gear: { ...state.equipment },
    belt: [...p.loadout],
    beasts: [...state.beasts.companions],
    treasures: [...state.treasures.attuned],
    title: p.title,
    friends: [...(state.companions.bonusPick ?? [])],
    daos: { combat: [...state.legacy.daoBuild.combat], utility: [...state.legacy.daoBuild.utility] },
    formation: [...state.formations.slots],
    parts: { ...parts },
  };
}

/** Turn one part of a set on or off: what changing into it will change. */
export function setGearSetPart(state: GameState, index: number, part: keyof GearSetParts, on: boolean): void {
  const set = state.gearSets[index];
  if (set) set.parts = { ...set.parts, [part]: on };
}

export function deleteGearSet(state: GameState, index: number): void {
  if (index >= 0 && index < state.gearSets.length) state.gearSets.splice(index, 1);
}

/** What a set asks for that you no longer have: gear sold or broken, an art forgotten. */
export function gearSetMissing(state: GameState, index: number): string[] {
  const set = state.gearSets[index];
  return set ? setMissing(state, set) : [];
}

/** What a set asks for that you no longer have. */
export function setMissing(state: GameState, set: GearSet): string[] {
  const missing: string[] = [];
  const parts = set.parts ?? ALL_PARTS;
  if (parts.gear) {
    for (const slot of SLOTS) {
      const id = set.gear[slot];
      if (id && state.equipment[slot] !== id && itemCount(state, id) <= 0) missing.push(ITEMS[id]?.name ?? id);
    }
  }
  if (parts.belt) for (const id of set.belt) if (id && !state.player.learnedTechniques.includes(id)) missing.push(TECHNIQUES[id]?.name ?? id);
  // A beast released or a treasure devoured since is gone; the set names it as best it can.
  if (parts.beasts) for (const uid of set.beasts ?? []) if (uid !== null && !findBeast(state, uid)) missing.push('a beast you released');
  if (parts.treasures) for (const uid of set.treasures ?? []) if (uid !== null && !findTreasure(state, uid)?.subdued) missing.push('a treasure you no longer hold');
  // A Dao saved in a slot your realm does not hold (a set copied from a later life, or a realm lost):
  // the rest of the set is worn and this one is named, not silently dropped.
  if (parts.daos && set.daos) {
    const held = abilitySlotCount(state);
    for (const slot of ['combat', 'utility'] as const) {
      for (const id of set.daos[slot].slice(held)) if (id) missing.push(`${DAOS[id]?.name ?? id} (no slot for it yet)`);
    }
  }
  return missing;
}

/** Slot lists match when they agree slot by slot, empty slots at the end counting for nothing. */
const sameSlots = (a: readonly (string | null)[], b: readonly (string | null)[]) => {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) if ((a[i] ?? null) !== (b[i] ?? null)) return false;
  return true;
};

const same = <T>(a: readonly T[] | null | undefined, b: readonly T[]) => !a || (a.length === b.length && a.every((x, i) => x === b[i]));

/**
 * Whether you are wearing set `index` now (roadmap stage 40, Haru: "sets should highlight the set
 * currently in use"): every part it changes matches what you have on. Read from what you wear, so
 * changing one piece by hand unmarks it, and two sets that change the same things can both be worn.
 */
export function gearSetWorn(state: GameState, index: number): boolean {
  const set = state.gearSets[index];
  return set ? setWorn(state, set) : false;
}

/** Whether every part a set changes matches what you have on now. */
export function setWorn(state: GameState, set: GearSet): boolean {
  const on = set.parts ?? ALL_PARTS;
  const p = state.player;
  if ((on.gear || on.belt) && set.path !== p.activePath) return false;
  if (on.gear && SLOTS.some((slot) => (set.gear[slot] ?? null) !== (state.equipment[slot] ?? null))) return false;
  if (on.belt && !same(set.belt, p.loadout)) return false;
  if (on.beasts && !same(set.beasts, state.beasts.companions)) return false;
  if (on.treasures && !same(set.treasures, state.treasures.attuned)) return false;
  if (on.title && (set.title ?? null) !== (p.title ?? null)) return false;
  if (on.friends && !same([...set.friends].sort(), [...(state.companions.bonusPick ?? [])].sort())) return false;
  // Only the slots your realm holds count: a Dao saved past them cannot be worn, and setMissing names it.
  if (on.daos && set.daos) {
    const held = abilitySlotCount(state);
    const build = state.legacy.daoBuild;
    if (!(sameSlots(set.daos.combat.slice(0, held), build.combat.slice(0, held)) && sameSlots(set.daos.utility.slice(0, held), build.utility.slice(0, held)))) return false;
  }
  if (on.formation && !same(set.formation, state.formations.slots)) return false;
  return Object.values(on).some(Boolean);
}

/** The path a set is for, in words. */
export function gearSetPath(state: GameState, index: number): string {
  const set = state.gearSets[index];
  return set ? PATHS[set.path].name : '';
}

/** Add a goal: so many of an item. Returns false when it cannot be added. */
export function addGoal(state: GameState, itemId: string, qty: number): boolean {
  const base = ITEMS[itemId]?.baseId ?? itemId;
  const n = Math.min(GOAL_QTY_MAX, Math.floor(qty));
  if (!ITEMS[base] || !(n >= 1)) return false;
  const existing = state.goals.find((g) => g.itemId === base);
  if (existing) {
    existing.qty = n;
    return true;
  }
  if (state.goals.length >= GOALS_MAX) return false;
  state.goals.push({ itemId: base, qty: n });
  return true;
}

export function removeGoal(state: GameState, index: number): void {
  if (index >= 0 && index < state.goals.length) state.goals.splice(index, 1);
}

/** What each item is a grade of, itself when it is plain. An id never changes what it is made from. */
const BASE_OF = new Map<string, string>();
function baseOf(id: string): string {
  let base = BASE_OF.get(id);
  if (base === undefined) BASE_OF.set(id, (base = ITEMS[id]?.baseId ?? id));
  return base;
}

/**
 * How many you hold toward a goal: every grade of the item counts. Every recipe card asks on every
 * refresh, over a ring that can hold thousands of kinds, so it goes through the ring once and lightly.
 */
export function goalHave(state: GameState, itemId: string): number {
  let sum = 0;
  for (const id in state.bank) if (id === itemId || baseOf(id) === itemId) sum += itemCount(state, id);
  return sum;
}

// ── Favourites (roadmap stage 40, Haru: "favoriting item so it stay on top") ─────────────────────

/** The most a save keeps, so a list of stars never grows without end. */
export const FAVOURITES_MAX = 300;

export function isFavourite(state: GameState, key: string): boolean {
  return (state.favourites ?? []).includes(key);
}

/**
 * Whether an item is starred, in any grade. The pages put an item's star on its plain id
 * (`item:<base id>`), so every grade and every forged copy of it is starred with it, as a lock holds
 * every grade (systems/settlement.ts, isLocked). Asking for the exact id alone missed them, and a
 * starred pill held in a grade was given away (audit finding AD-0069).
 */
export function isStarredItem(state: GameState, itemId: string): boolean {
  return isFavourite(state, `item:${itemId}`) || isFavourite(state, `item:${ITEMS[itemId]?.baseId ?? itemId}`);
}

/** Mark or unmark a favourite. Returns whether it is one now. */
export function toggleFavourite(state: GameState, key: string): boolean {
  const list = (state.favourites ??= []);
  const at = list.indexOf(key);
  if (at >= 0) {
    list.splice(at, 1);
    return false;
  }
  if (list.length >= FAVOURITES_MAX) list.shift();
  list.push(key);
  return true;
}

/** A list with its favourites first, each part in the order it had. */
export function favouritesFirst<T>(state: GameState, list: readonly T[], keyOf: (x: T) => string): T[] {
  const fav = new Set(state.favourites ?? []);
  return [...list.filter((x) => fav.has(keyOf(x))), ...list.filter((x) => !fav.has(keyOf(x)))];
}
