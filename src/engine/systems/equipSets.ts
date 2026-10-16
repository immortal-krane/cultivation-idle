import { EQUIP_SETS, SET_OF_ITEM, type EquipSetDef } from '../../data/equipSets';
import { ITEMS } from '../../data/items';
import type { EquipSlot, Modifier, ModifierKey } from '../../data/types';
import type { GameState } from '../state';
import type { ModifierSource } from '../modifiers';
import { refinementMult } from './refinement';

// Equipment sets (data/equipSets.ts), and what changing a piece would do.

type Worn = Record<EquipSlot, string | null>;

/** The set an item (of any grade) belongs to. */
export function setOf(itemId: string | null): EquipSetDef | null {
  if (!itemId) return null;
  const base = ITEMS[itemId]?.baseId ?? itemId;
  return SET_OF_ITEM[base] ?? null;
}

/** How many pieces of each set are worn. */
export function setCounts(worn: Worn): Map<EquipSetDef, number> {
  const out = new Map<EquipSetDef, number>();
  for (const id of Object.values(worn)) {
    const set = setOf(id);
    if (set) out.set(set, (out.get(set) ?? 0) + 1);
  }
  return out;
}

/** What a set gives with this many pieces worn. */
export function setBonus(set: EquipSetDef, pieces: number): Modifier[] {
  return pieces >= 3 ? [...set.two, ...set.three] : pieces >= 2 ? set.two : [];
}

/** The bonus of every set worn with at least two pieces, for the modifier sources. */
export function setModifierSources(state: GameState): ModifierSource[] {
  const out: ModifierSource[] = [];
  for (const [set, n] of setCounts(state.equipment)) {
    if (n >= 2) out.push({ source: `${set.name} set (${Math.min(n, 3)} of 3)`, modifiers: setBonus(set, n) });
  }
  return out;
}

/** Everything the worn gear gives: the pieces with their slot's runes, and the sets. */
function gearTotals(state: GameState, worn: Worn): Map<ModifierKey, number> {
  const out = new Map<ModifierKey, number>();
  const add = (key: ModifierKey, value: number) => out.set(key, (out.get(key) ?? 0) + value);
  for (const [slot, id] of Object.entries(worn) as [EquipSlot, string | null][]) {
    const equip = id ? ITEMS[id]?.equip : undefined;
    if (!equip) continue;
    const mult = refinementMult(state, slot);
    for (const mod of equip.modifiers) add(mod.key, mod.value * mult);
  }
  for (const [set, n] of setCounts(worn)) for (const mod of setBonus(set, n)) add(mod.key, mod.value);
  return out;
}

export interface EquipComparison {
  /** What changes, gains and losses, in the order of the modifiers. */
  changes: Modifier[];
  /** A set this would complete or add a piece to, with the pieces it would leave worn. */
  joins: { set: EquipSetDef; pieces: number } | null;
  /** A set this would break, with the pieces it would leave worn. */
  breaks: { set: EquipSetDef; pieces: number } | null;
}

/** What wearing this item in place of what is in its slot would change. */
export function compareEquip(state: GameState, itemId: string): EquipComparison | null {
  const equip = ITEMS[itemId]?.equip;
  if (!equip) return null;
  const now = state.equipment;
  const next: Worn = { ...now, [equip.slot]: itemId };
  const before = gearTotals(state, now);
  const after = gearTotals(state, next);
  const keys = [...new Set([...before.keys(), ...after.keys()])];
  const changes = keys
    .map((key) => ({ key, value: Math.round(((after.get(key) ?? 0) - (before.get(key) ?? 0)) * 1000) / 1000 }))
    .filter((c) => Math.abs(c.value) > 1e-9);
  const newSet = setOf(itemId);
  const oldSet = setOf(now[equip.slot]);
  const nextCounts = setCounts(next);
  return {
    changes,
    joins: newSet && newSet !== oldSet ? { set: newSet, pieces: nextCounts.get(newSet) ?? 0 } : null,
    breaks: oldSet && oldSet !== newSet ? { set: oldSet, pieces: nextCounts.get(oldSet) ?? 0 } : null,
  };
}

export { EQUIP_SETS };
