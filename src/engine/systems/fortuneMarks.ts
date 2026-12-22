// The Hunter's List (Imprint Tree, the rework of 2026-12-06, docs from Ascendant_Dao_Imprint_Perk_Rework.md):
// a drop marked on a beast already defeated, made sure after enough dry kills. For this life only:
// carry.life ends with it. Child of Heaven's once-a-realm Heaven's Favour lived here too, until the node
// became a choice of root at birth (hentaiko, approved 2026-12-10; systems/character.ts, rollBirthRoot).

import { HUNT_DRY } from '../../data/carry';
import { MONSTERS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { lineCoreSpecies } from '../../data/lineCores';
import type { LootEntry, MonsterDef } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { carryOf } from './carryRecords';
import { addItem, itemCount } from './inventory';

export const HUNT_PERK = 'huntersList';

const owns = (state: GameState, perk: string) => (state.legacy.perks[perk] ?? 0) > 0;
const life = (state: GameState) => state.legacy.carry?.life;

/** Whether this beast has fallen to you in this life. */
export const defeated = (state: GameState, monsterId: string) => (state.stats[`kill_${monsterId}`] ?? 0) > 0;

/**
 * A drop either perk can name: one the beast's table can give but does not always give, and an
 * ordinary good. Spirit stones, keys, eggs and the line cores (rolled by a hash of their own) are not.
 */
export function markable(m: MonsterDef, entry: LootEntry): boolean {
  const item = ITEMS[entry.itemId];
  if (!item || entry.chance >= 1 || entry.chance <= 0) return false;
  if (item.category === 'currency' || item.category === 'egg') return false;
  return lineCoreSpecies(entry.itemId) === null && !/_key$|^key_/.test(entry.itemId) && m.loot.includes(entry);
}

// ── The Hunter's List ──────────────────────────────────────────────────────────────────────────

export function huntMark(state: GameState) {
  const h = life(state)?.hunt;
  return h && owns(state, HUNT_PERK) && MONSTERS[h.monsterId] && ITEMS[h.itemId] ? h : null;
}

/** Why this drop cannot be marked now, or null. */
export function huntBlocker(state: GameState, monsterId: string, itemId: string): string | null {
  if (!owns(state, HUNT_PERK)) return 'Engrave The Hunter’s List on the Imprint Tree.';
  const m = MONSTERS[monsterId];
  const entry = m?.loot.find((l) => l.itemId === itemId);
  if (!m || !entry || !markable(m, entry)) return 'Only an ordinary drop that does not always fall can be marked.';
  if (!defeated(state, monsterId)) return `Defeat the ${m.name} first.`;
  return null;
}

/** Mark a drop, or clear the mark (null). A new mark starts its count again. */
export function setHunt(g: GameContext, mark: { monsterId: string; itemId: string } | null): boolean {
  const s = g.state;
  if (!s.created) return false;
  if (mark === null) {
    if (!life(s)?.hunt) return false;
    delete carryOf(s).life.hunt;
  } else {
    if (huntBlocker(s, mark.monsterId, mark.itemId)) return false;
    const was = life(s)?.hunt;
    if (was && was.monsterId === mark.monsterId && was.itemId === mark.itemId) return false;
    carryOf(s).life.hunt = { monsterId: mark.monsterId, itemId: mark.itemId, dry: 0, pinned: true };
  }
  g.invalidate();
  return true;
}

/** Kills of the marked beast still to go before its drop is sure (0: the next one gives it). */
export function huntLeft(state: GameState): number | null {
  const h = huntMark(state);
  return h ? Math.max(0, HUNT_DRY - h.dry) : null;
}

// ── At a kill ───────────────────────────────────────────────────────────────────────────────────

/** Before a beast's loot is rolled: how many of the marked drop are held, so the kill can tell whether it fell. */
export function beforeSpoils(state: GameState, m: MonsterDef): number | null {
  const h = huntMark(state);
  return h && h.monsterId === m.id ? itemCount(state, h.itemId) : null;
}

/** The rarest ordinary drop of this beast you do not hold, that the Hunter's List could watch. */
export function rarestUnheld(state: GameState, m: MonsterDef): LootEntry | null {
  const open = m.loot.filter((l) => markable(m, l) && itemCount(state, l.itemId) === 0);
  return open.length ? open.reduce((a, b) => (b.chance < a.chance ? b : a)) : null;
}

/**
 * After a beast's loot is rolled: the Hunter's List counts the kill, or gives the drop on the sixth.
 * `held` is beforeSpoils' answer.
 */
export function afterSpoils(g: GameContext, m: MonsterDef, held: number | null): void {
  const s = g.state;
  // The Hunter's List watches by itself: unpinned, the rarest drop you lack of the beast you hunt now.
  if (owns(s, HUNT_PERK)) {
    const was = life(s)?.hunt;
    // A hunt you chose moves the watch to its beast: left on an older one, it waited there for good.
    const moved = !!was && was.monsterId !== m.id && s.action?.type === 'combat' && s.action.monsterId === m.id;
    if (!was || (!was.pinned && (moved || itemCount(s, was.itemId) > 0))) {
      const entry = rarestUnheld(s, m);
      if (entry) carryOf(s).life.hunt = { monsterId: m.id, itemId: entry.itemId, dry: 0 };
    }
  }
  const h = huntMark(s);
  if (h && h.monsterId === m.id && held !== null) {
    const fell = itemCount(s, h.itemId) > held;
    if (fell) h.dry = 0;
    else if (h.dry >= HUNT_DRY) {
      const entry = m.loot.find((l) => l.itemId === h.itemId)!;
      addItem(s, h.itemId, entry.min);
      h.dry = 0;
      g.log(`🎯 The Hunter’s List: the ${m.name} gives up its ${ITEMS[h.itemId].name}, as you knew it would.`, 'loot');
    } else h.dry++;
  }
}
