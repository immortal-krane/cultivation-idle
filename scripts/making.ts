// The time to make what the idle-pacing bot was handed (the idle audit, phase 1): projected, not played.
// Each item is made down its whole recipe tree at base speed (no skill speed, tools or comprehension, no
// double hauls), and each profession the tree asks for is levelled from nothing on its own best work,
// inputs gathered too, with the realm's insight (a craft 40 levels under the realm's cap learns twice as
// fast). What no recipe makes (beast cores, spirit shards) is counted apart: it is hunted or bought.
import { REALMS } from '../src/data/realms';
import { SKILL_ACTIONS } from '../src/data/skills';
import type { SkillActionDef, SkillId } from '../src/data/types';
import { realmInsightMult, recipeFor } from '../src/engine/systems/skills';
import { xpForLevel } from '../src/engine/xp';

export interface Making {
  /** Seconds of work to make the items, every input gathered or made. */
  makeSec: number;
  /** Items no recipe makes, by id: hunted or bought. */
  found: Record<string, number>;
  /** The level each profession has to reach. */
  levels: Partial<Record<SkillId, number>>;
}

const usable = (a: SkillActionDef) => !a.hidden && !a.lost && !a.fishing;

function walk(itemId: string, qty: number, out: Making, depth = 0): number {
  const a = recipeFor(itemId);
  if (!a || !usable(a) || depth > 8) {
    out.found[itemId] = (out.found[itemId] ?? 0) + qty;
    return 0;
  }
  const per = a.outputs.find((o) => o.itemId === itemId)?.qty ?? 1;
  const runs = qty / per;
  out.levels[a.skill] = Math.max(out.levels[a.skill] ?? 1, a.level);
  let sec = runs * a.intervalSec;
  for (const i of a.inputs) sec += walk(i.itemId, runs * i.qty, out, depth + 1);
  return sec;
}

/** Work to make these items, and what it asks of the professions. */
export function making(items: Record<string, number>): Making {
  const out: Making = { makeSec: 0, found: {}, levels: {} };
  for (const [id, n] of Object.entries(items)) out.makeSec += walk(id, n, out);
  return out;
}

/** Seconds of one run of an action, its inputs gathered or made at base speed (beast drops left out). */
function runSec(a: SkillActionDef): number {
  const scratch: Making = { makeSec: 0, found: {}, levels: {} };
  return a.intervalSec + a.inputs.reduce((n, i) => n + walk(i.itemId, i.qty, scratch), 0);
}

/**
 * Seconds to raise a profession from nothing to `level` at `realm`, each level on the action of that
 * profession open at the level with the most experience a second (inputs' own time included).
 */
export function levellingSec(skill: SkillId, level: number, realm: number): number {
  const cap = REALMS[realm].skillCap;
  const actions = Object.values(SKILL_ACTIONS).filter((a) => a.skill === skill && usable(a) && a.xp > 0);
  let sec = 0;
  for (let l = 1; l < level; l++) {
    const best = actions.filter((a) => a.level <= l).map((a) => a.xp / runSec(a)).sort((x, y) => y - x)[0];
    if (!best) return Infinity;
    sec += (xpForLevel(l + 1) - xpForLevel(l)) / (best * realmInsightMult(l, cap));
  }
  return sec;
}
