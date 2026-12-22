import { an } from '../numText';
import { GLYPH_KINDS, GLYPH_SOCKETS, THIRD_SOCKET_LEVEL } from '../../data/enchanting';
import { GATHER_TOOL_KINDS, GATHER_TOOLS, type GatherToolKind } from '../../data/gatheringTools';
import { ITEMS } from '../../data/items';
import type { EquipSlot, Modifier, SkillId } from '../../data/types';
import { addStat, type GameContext, type GameState, type GlyphHolder } from '../state';
import { itemCount, removeItem } from './inventory';
import { skillLevel } from './skills';

// Enchanting's sockets (data/enchanting.ts). A glyph set in a gear slot or a gathering tool stays
// there, whatever you wear in the slot or hold in the rack, until another is set over it; the one it
// replaces is lost.

export const EQUIP_SLOTS: EquipSlot[] = ['weapon', 'robe', 'treasure'];
export const GLYPH_HOLDERS: GlyphHolder[] = [...EQUIP_SLOTS, ...GATHER_TOOL_KINDS];
const isTool = (h: GlyphHolder): h is GatherToolKind => (GATHER_TOOL_KINDS as string[]).includes(h);

/** How many sockets each holder has: two, and a third for a master enchanter. */
export function socketCount(state: GameState): number {
  return GLYPH_SOCKETS + (skillLevel(state, 'enchanting') >= THIRD_SOCKET_LEVEL ? 1 : 0);
}

/** The glyphs set in a holder, socket by socket (null for an empty one), as many as it has sockets. */
export function slotGlyphs(state: GameState, holder: GlyphHolder): (string | null)[] {
  const set = state.enchantments[holder] ?? [];
  return Array.from({ length: socketCount(state) }, (_, i) => set[i] ?? null);
}

/** Why this glyph cannot go in this socket now, or null. */
export function inscribeBlocker(state: GameState, holder: GlyphHolder, socket: number, itemId: string): string | null {
  const glyph = ITEMS[itemId]?.glyph;
  if (!glyph) return 'That is not a glyph.';
  const name = GLYPH_KINDS.find((k) => k.id === glyph.kind)?.name;
  if (glyph.slot === 'tool' ? !isTool(holder) : glyph.slot !== holder) {
    return `A Glyph of ${name} belongs on ${glyph.slot === 'tool' ? 'a tool: an axe, a pickaxe, a sickle, a leash, a divining board, a spirit hoe, a stylus or a fishing rod' : `your ${glyph.slot}`}.`;
  }
  if (socket < 0 || socket >= socketCount(state)) return 'That socket is not open yet.';
  if (itemCount(state, itemId) <= 0) return 'You have none.';
  // One of each kind to a holder: the sockets ask for a choice.
  const set = slotGlyphs(state, holder);
  const clash = set.findIndex((id, i) => i !== socket && id && ITEMS[id]?.glyph?.kind === glyph.kind);
  if (clash >= 0) return `It already holds ${an(ITEMS[set[clash]!].name)}. Set this one over it instead.`;
  if (set[socket] === itemId) return 'That socket already holds it.';
  return null;
}

/** Set a glyph into a socket, over whatever was there. */
export function inscribeGlyph(g: GameContext, holder: GlyphHolder, socket: number, itemId: string): boolean {
  const s = g.state;
  if (inscribeBlocker(s, holder, socket, itemId)) return false;
  const set = slotGlyphs(s, holder);
  const old = set[socket];
  removeItem(s, itemId, 1);
  set[socket] = itemId;
  s.enchantments[holder] = set;
  addStat(s, 'glyphsSet');
  g.log(old ? `The ${ITEMS[old].name} fades as the ${ITEMS[itemId].name} takes its place.` : `The ${ITEMS[itemId].name} settles into your ${holder}.`, 'success');
  g.invalidate();
  return true;
}

/** What the gear slots' glyphs give, for the bonus list (modifiers.ts). A tool's glyphs help only its own work. */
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

/** What the tool in a gathering craft's rack, and the glyphs set in it, add to that craft (systems/skills.ts). */
export function gatherToolBonus(state: GameState, skill: SkillId): { speedPct: number; yieldPct: number } {
  // Asked every tick: no lists built here. gatherToolParts says the same, piece by piece, for the page.
  const kind = GATHER_TOOLS[skill];
  if (!kind) return { speedPct: 0, yieldPct: 0 };
  const held = state.crafting[kind];
  const tool = held ? ITEMS[held]?.tool?.gather : undefined;
  let speedPct = tool?.speedPct ?? 0;
  let yieldPct = tool?.yieldPct ?? 0;
  const set = state.enchantments[kind];
  const sockets = set ? socketCount(state) : 0;
  for (let i = 0; i < sockets; i++) {
    const id = set![i];
    for (const m of (id && ITEMS[id]?.glyph?.modifiers) || []) {
      if (m.key === 'skillSpeedPct') speedPct += m.value;
      if (m.key === 'gatherYieldPct') yieldPct += m.value;
    }
  }
  return { speedPct, yieldPct };
}

/**
 * The same bonus, piece by piece: the tool's own share and each glyph's, named, so a player can tell
 * which piece made the change (the connections audit, 2026-11-30). Only pieces that add something.
 */
export function gatherToolParts(state: GameState, skill: SkillId): { label: string; itemId: string; speedPct: number; yieldPct: number }[] {
  const kind = GATHER_TOOLS[skill];
  if (!kind) return [];
  const held = state.crafting[kind];
  const tool = held ? ITEMS[held]?.tool?.gather : undefined;
  const parts: { label: string; itemId: string; speedPct: number; yieldPct: number }[] = [];
  if (held && tool) parts.push({ label: ITEMS[held].name, itemId: held, speedPct: tool.speedPct, yieldPct: tool.yieldPct });
  for (const id of slotGlyphs(state, kind)) {
    if (!id) continue;
    let speedPct = 0;
    let yieldPct = 0;
    for (const m of ITEMS[id]?.glyph?.modifiers ?? []) {
      if (m.key === 'skillSpeedPct') speedPct += m.value;
      if (m.key === 'gatherYieldPct') yieldPct += m.value;
    }
    if (speedPct || yieldPct) parts.push({ label: ITEMS[id].name, itemId: id, speedPct, yieldPct });
  }
  return parts;
}
