import { BEAST_SPECIES } from '../../data/beasts';
import { MONSTERS, TECHNIQUE_LIST } from '../../data/combat';
import { ITEM_LIST } from '../../data/items';
import type { GameState } from '../state';

// Cultivation Codex. See docs/SPEC.md (M7) §4.

/** Base items only, grade variants count toward their base. */
export const CODEX_ITEMS = ITEM_LIST.filter((i) => !i.baseId);

export function knownTechniques(state: GameState): Set<string> {
  return new Set([...Object.keys(state.codex.techniques), ...state.player.learnedTechniques]);
}

export function codexCompletion(state: GameState) {
  const techniques = knownTechniques(state);
  const parts = {
    items: { found: CODEX_ITEMS.filter((i) => state.codex.items[i.id]).length, total: CODEX_ITEMS.length },
    monsters: { found: Object.keys(MONSTERS).filter((id) => (state.stats[`kill_${id}`] ?? 0) > 0).length, total: Object.keys(MONSTERS).length },
    techniques: { found: TECHNIQUE_LIST.filter((t) => techniques.has(t.id)).length, total: TECHNIQUE_LIST.length },
    beasts: { found: BEAST_SPECIES.filter((b) => state.codex.beasts[b.id]).length, total: BEAST_SPECIES.length },
  };
  const found = Object.values(parts).reduce((sum, p) => sum + p.found, 0);
  const total = Object.values(parts).reduce((sum, p) => sum + p.total, 0);
  return { ...parts, overall: total ? found / total : 0 };
}
