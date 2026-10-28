import { ITEMS } from '../../data/items';
import { PATHS, TECHNIQUES } from '../../data/combat';
import type { EquipSlot } from '../../data/types';
import type { GameState } from '../state';
import { findBeast } from './beasts';
import { itemCount } from './inventory';
import { findTreasure } from './treasures';

// Gear and art sets, and goals: two of the roadmap's "getting around the game" (Max4 asked for
// presets). A set is the gear you wear, the arts on your belt, the beasts at your side and the
// treasures attuned (Max4 and Aprix, after), on one path, under a name you give it, changed into
// with one press. A goal is so many of an item, with how far you have got,
// kept in the sidebar where you can see it from any page.

export const GEAR_SETS_MAX = 4;
export const GOALS_MAX = 3;
export const GOAL_QTY_MAX = 1_000_000;

const SLOTS: EquipSlot[] = ['weapon', 'robe', 'treasure'];

/** Keep what you are wearing now and the belt you have on, as set `index` (a new one past the end). */
export function saveGearSet(state: GameState, index: number, name: string): boolean {
  const sets = state.gearSets;
  if (index < 0 || index > sets.length || index >= GEAR_SETS_MAX) return false;
  const p = state.player;
  sets[index] = {
    name: name.trim().slice(0, 24) || `Set ${index + 1}`,
    path: p.activePath,
    gear: { ...state.equipment },
    belt: [...p.loadout],
    beasts: [...state.beasts.companions],
    treasures: [...state.treasures.attuned],
  };
  return true;
}

export function deleteGearSet(state: GameState, index: number): void {
  if (index >= 0 && index < state.gearSets.length) state.gearSets.splice(index, 1);
}

/** What a set asks for that you no longer have: gear sold or broken, an art forgotten. */
export function gearSetMissing(state: GameState, index: number): string[] {
  const set = state.gearSets[index];
  if (!set) return [];
  const missing: string[] = [];
  for (const slot of SLOTS) {
    const id = set.gear[slot];
    if (id && state.equipment[slot] !== id && itemCount(state, id) <= 0) missing.push(ITEMS[id]?.name ?? id);
  }
  for (const id of set.belt) if (id && !state.player.learnedTechniques.includes(id)) missing.push(TECHNIQUES[id]?.name ?? id);
  // A beast released or a treasure devoured since is gone; the set names it as best it can.
  for (const uid of set.beasts ?? []) if (uid !== null && !findBeast(state, uid)) missing.push('a beast you released');
  for (const uid of set.treasures ?? []) if (uid !== null && !findTreasure(state, uid)?.subdued) missing.push('a treasure you no longer hold');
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
