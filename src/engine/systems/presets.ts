import { roomFor } from '../supporter';
import { ITEMS } from '../../data/items';
import { PATHS, TECHNIQUES } from '../../data/combat';
import type { EquipSlot } from '../../data/types';
import type { GearSetParts } from '../state';
import type { GameState } from '../state';
import { findBeast } from './beasts';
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
  const p = state.player;
  sets[index] = {
    name: name.trim().slice(0, 24) || `Set ${index + 1}`,
    path: p.activePath,
    gear: { ...state.equipment },
    belt: [...p.loadout],
    beasts: [...state.beasts.companions],
    treasures: [...state.treasures.attuned],
    title: p.title,
    friends: [...(state.companions.bonusPick ?? [])],
    daos: { combat: [...state.legacy.daoBuild.combat], utility: [...state.legacy.daoBuild.utility] },
    formation: [...state.formations.slots],
    parts: { ...(parts ?? sets[index]?.parts ?? ALL_PARTS) },
  };
  return true;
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
  if (!set) return [];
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
  return missing;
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

/** How many you hold toward a goal: every grade of the item counts. */
export function goalHave(state: GameState, itemId: string): number {
  return Object.keys(state.bank)
    .filter((id) => id === itemId || ITEMS[id]?.baseId === itemId)
    .reduce((sum, id) => sum + itemCount(state, id), 0);
}
