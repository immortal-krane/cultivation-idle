import { PERK_BY_ID } from '../../data/legacy';
import type { ModifierKey } from '../../data/types';
import { REALMS, stageRequirement } from '../../data/realms';
import { computeTotals } from '../modifiers';
import type { GameState } from '../state';
import { meditationRate } from './cultivation';
import { perkRank } from './legacy';
import { imprintRoute } from './legacyPlan';

/**
 * The imprint tree in this player's own numbers (the Foundations audit, 8 Dec 2026): what one more
 * rank of a node really changes, after every other bonus and layer, and what reaching a node costs
 * from where you stand. A read only: nothing here engraves or changes the save.
 */

export interface RankChange {
  key: ModifierKey;
  /** The total of this stat now, and with one more rank, as the game counts it (layers and all). */
  now: number;
  next: number;
}

export interface RankPreview {
  /** The rank it would be. */
  rank: number;
  changes: RankChange[];
  /**
   * For cultivation speed only: meditating time saved on the qi still to gather before the next realm,
   * at today's pace. Left out when there is no honest figure (no next realm, no pace).
   */
  sooner?: { seconds: number; realm: string };
}

/** The state as it would stand with one more rank of `perk`: a copy, the save untouched. */
function withNextRank(state: GameState, perk: string): GameState {
  const rank = perkRank(state, perk);
  return { ...state, legacy: { ...state.legacy, perks: { ...state.legacy.perks, [perk]: rank + 1 } } };
}

/** Qi still to gather before the next realm opens: the rest of this stage and every stage after it. */
export function qiToNextRealm(state: GameState): number | null {
  const p = state.player;
  const realm = REALMS[p.realm];
  if (!realm || !REALMS[p.realm + 1]) return null;
  let sum = 0;
  for (let s = p.stage; s < realm.stageNames.length; s++) sum += stageRequirement(p.realm, s);
  return Math.max(0, sum - Math.max(0, p.cultivation));
}

/** What the next rank of a node with stats per rank changes for this player (the Foundations audit, 8 Dec 2026). */
export function nextRankPreview(state: GameState, perk: string): RankPreview | null {
  const def = PERK_BY_ID[perk];
  if (!def?.perRank?.length) return null;
  const rank = perkRank(state, perk);
  if (rank >= def.maxRank) return null;
  const after = withNextRank(state, perk);
  const modsNow = computeTotals(state);
  const modsNext = computeTotals(after);
  const changes = def.perRank.map((m) => ({ key: m.key, now: modsNow[m.key], next: modsNext[m.key] }));
  const out: RankPreview = { rank: rank + 1, changes };
  if (def.perRank.some((m) => m.key === 'cultivationPct')) {
    const left = qiToNextRealm(state);
    const paceNow = meditationRate(state, modsNow).perSec;
    const paceNext = meditationRate(after, modsNext).perSec;
    if (left && paceNow > 0 && paceNext > paceNow) {
      out.sooner = { seconds: left / paceNow - left / paceNext, realm: REALMS[state.player.realm + 1].name };
    }
  }
  return out;
}

export interface PathCost {
  /** Nodes still to engrave, this one included. */
  nodes: number;
  imprints: number;
  held: number;
  /** Imprints still to earn; 0 when you hold enough. */
  short: number;
}

/** What reaching a node costs from here: its first rank and every node on the way not yet engraved (the Foundations audit, 8 Dec 2026). */
export function pathCost(state: GameState, perk: string): PathCost | null {
  if (perkRank(state, perk) > 0) return null;
  const route = imprintRoute(state, perk);
  if (!route) return null;
  const held = state.legacy.imprints;
  return { nodes: route.steps.length, imprints: route.cost, held, short: Math.max(0, route.cost - held) };
}
