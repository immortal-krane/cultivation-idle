import { GLYPH_KINDS, GLYPH_SOCKETS, THIRD_SOCKET_LEVEL } from '../../data/enchanting';
import { ITEMS } from '../../data/items';
import type { EquipSlot, Modifier } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { skillLevel } from './skills';

// Enchanting's sockets (data/enchanting.ts). A glyph set in a slot stays there, whatever you wear in
// the slot, until another is set over it; the one it replaces is lost.

export const EQUIP_SLOTS: EquipSlot[] = ['weapon', 'robe', 'treasure'];

/** How many sockets each slot has: two, and a third for a master enchanter. */
export function socketCount(state: GameState): number {
  return GLYPH_SOCKETS + (skillLevel(state, 'enchanting') >= THIRD_SOCKET_LEVEL ? 1 : 0);
}

/** The glyphs set in a slot, socket by socket (null for an empty one), as many as it has sockets. */
export function slotGlyphs(state: GameState, slot: EquipSlot): (string | null)[] {
  const set = state.enchantments[slot] ?? [];
  return Array.from({ length: socketCount(state) }, (_, i) => set[i] ?? null);
}

/** Why this glyph cannot go in this socket now, or null. */
export function inscribeBlocker(state: GameState, slot: EquipSlot, socket: number, itemId: string): string | null {
  const glyph = ITEMS[itemId]?.glyph;
  if (!glyph) return 'That is not a glyph.';
  if (glyph.slot !== slot) return `A Glyph of ${GLYPH_KINDS.find((k) => k.id === glyph.kind)?.name} belongs on your ${glyph.slot}.`;
  if (socket < 0 || socket >= socketCount(state)) return 'That socket is not open yet.';
  if (itemCount(state, itemId) <= 0) return 'You have none.';
  // One of each kind to a slot: the sockets ask for a choice.
  const set = slotGlyphs(state, slot);
  const clash = set.findIndex((id, i) => i !== socket && id && ITEMS[id]?.glyph?.kind === glyph.kind);
  if (clash >= 0) return `This slot already holds a ${ITEMS[set[clash]!].name}. Set this one over it instead.`;
  if (set[socket] === itemId) return 'That socket already holds it.';
  return null;
}

/** Set a glyph into a socket, over whatever was there. */
export function inscribeGlyph(g: GameContext, slot: EquipSlot, socket: number, itemId: string): boolean {
  const s = g.state;
  if (inscribeBlocker(s, slot, socket, itemId)) return false;
  const set = slotGlyphs(s, slot);
  const old = set[socket];
  removeItem(s, itemId, 1);
  set[socket] = itemId;
  s.enchantments[slot] = set;
  addStat(s, 'glyphsSet');
  g.log(old ? `The ${ITEMS[old].name} fades as the ${ITEMS[itemId].name} takes its place.` : `The ${ITEMS[itemId].name} settles into your ${slot}.`, 'success');
  g.invalidate();
  return true;
}

/** What every slot's glyphs give, for the bonus list (modifiers.ts). */
export function enchantmentSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const slot of EQUIP_SLOTS) {
    for (const id of slotGlyphs(state, slot)) {
      const glyph = id ? ITEMS[id]?.glyph : undefined;
      if (glyph) out.push({ source: `${ITEMS[id!].name} (${slot})`, modifiers: glyph.modifiers });
    }
  }
  return out;
}
