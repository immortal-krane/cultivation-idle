import { ROOM_BY_ID } from '../../data/abode';
import { AGEING_BY_ID, AGEING_SLOTS, type AgeingStage } from '../../data/ageing';
import { forgedId, parseForged } from '../../data/gearAffixes';
import { gradedItemId, ITEMS } from '../../data/items';
import { addStat, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount, removeItem } from './inventory';
import { natalSpares } from './natal';

/**
 * Leave it and it changes (roadmap stage 58, Release 3, data/ageing.ts): three slots in the cave
 * abode. Something left there reaches each stage after so many hours; taken out, it gives the last
 * stage it reached, or itself back if it reached none.
 */

export type AgeingSlot = { id: string; itemId: string; qty: number; startSec: number } | null;

export function ageingSlots(state: GameState): AgeingSlot[] {
  const slots = state.abode.ageing ?? [];
  return Array.from({ length: AGEING_SLOTS }, (_, i) => slots[i] ?? null);
}

/** The hours that count so far: all of them, or for the blade only the nights. */
export function countedHours(state: GameState, slot: NonNullable<AgeingSlot>): number {
  const def = AGEING_BY_ID[slot.id];
  const hours = Math.max(0, state.time.worldSec - slot.startSec) / 3600;
  return def?.nightOnly ? hours / 2 : hours;
}

/** The last stage reached, or null; and the next, with the hours still to wait for it. */
export function ageingStage(state: GameState, slot: NonNullable<AgeingSlot>): { reached: AgeingStage | null; next: AgeingStage | null; waitHours: number } {
  const def = AGEING_BY_ID[slot.id];
  const h = countedHours(state, slot);
  const reached = [...def.stages].reverse().find((st) => h >= st.hours) ?? null;
  const next = def.stages.find((st) => h < st.hours) ?? null;
  return { reached, next, waitHours: next ? (next.hours - h) * (def.nightOnly ? 2 : 1) : 0 };
}

/** The weapons that can be left under the moon: held, not forged with a stat, and never the one copy a natal bond lives in. */
export function moonBlades(state: GameState): string[] {
  return Object.keys(state.bank).filter((id) => (state.bank[id] ?? 0) > 0 && ITEMS[id]?.equip?.slot === 'weapon' && !parseForged(id) && natalSpares(state, id) > 0);
}

/** Why this kind cannot be left now (in this slot, with this item for the blade), or null. */
export function ageingBlocker(state: GameState, slot: number, id: string, weaponId?: string): string | null {
  const def = AGEING_BY_ID[id];
  if (!def) return 'Nothing to leave.';
  if (ageingSlots(state)[slot]) return 'Something is already left there.';
  if (def.room && roomLevel(state, def.room) <= 0) return `It needs your ${ROOM_BY_ID[def.room].name}.`;
  if ('weapon' in def.input) return weaponId && moonBlades(state).includes(weaponId) ? null : 'Choose a weapon not yet forged with a stat.';
  if (itemCount(state, def.input.itemId) < def.input.qty) return `It takes ${def.input.qty} ${ITEMS[def.input.itemId].name}.`;
  return null;
}

/** Leaves something in a slot. */
export function leaveToAge(g: GameContext, slot: number, id: string, weaponId?: string): boolean {
  const s = g.state;
  if (ageingBlocker(s, slot, id, weaponId)) return false;
  const def = AGEING_BY_ID[id];
  const itemId = 'weapon' in def.input ? weaponId! : def.input.itemId;
  const qty = 'weapon' in def.input ? 1 : def.input.qty;
  removeItem(s, itemId, qty);
  s.abode.ageing = ageingSlots(s);
  s.abode.ageing[slot] = { id, itemId, qty, startSec: s.time.worldSec };
  g.log(`${def.icon} ${def.name}: left to change.`, 'info');
  g.invalidate();
  return true;
}

/** What a stage gives for a slot, as items and counts. */
function stageGives(slot: NonNullable<AgeingSlot>, st: AgeingStage): [string, number][] {
  if (st.gives) return st.gives;
  if (st.tier !== undefined) return [[gradedItemId(slot.itemId, st.tier), slot.qty]];
  if (st.band !== undefined) {
    const realm = ITEMS[slot.itemId]?.equip?.realmReq ?? 0;
    return [[forgedId({ base: slot.itemId, family: 'precise', band: st.band, matRealm: realm, merge: 0 }), 1]];
  }
  return [];
}

/** Takes a slot's thing out: the last stage it reached, or itself back. */
export function takeOut(g: GameContext, slot: number): boolean {
  const s = g.state;
  const held = ageingSlots(s)[slot];
  if (!held) return false;
  const def = AGEING_BY_ID[held.id];
  const { reached } = ageingStage(s, held);
  const gives = reached ? stageGives(held, reached) : [[held.itemId, held.qty] as [string, number]];
  for (const [itemId, qty] of gives) addItem(s, itemId, qty);
  s.abode.ageing = ageingSlots(s);
  s.abode.ageing[slot] = null;
  if (reached) addStat(s, 'ageingsTaken');
  g.log(reached ? `${def.icon} ${def.name}: it has become ${reached.words}.` : `${def.icon} ${def.name}: taken out before it changed.`, reached ? 'success' : 'info');
  g.invalidate();
  return true;
}
