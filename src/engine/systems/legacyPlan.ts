import { PERK_BY_ID, perkCost, TREE, TREE_BY_PERK } from '../../data/legacy';
import type { BonusLayer, ModifierKey } from '../../data/types';
import { LAYER_NAMES, LAYERED } from '../modifiers';
import type { GameState } from '../state';
import { REALMS, realmStageName } from '../../data/realms';
import { legacyModifierSources, lifeImprints, perkRank, type LegacyKind } from './legacy';

// Planning a legacy (roadmap stage 39; review topics 25 and 27): what the legacy's bonuses really
// come to, and the way to a node on the Imprint Tree with its real cost.

export interface LegacyTotal {
  key: ModifierKey;
  /** What the legacy's bonuses come to together, as the game applies them. */
  value: number;
  /** Each layer's own total, when more than one layer touches the key and they multiply. */
  layers: { layer: BonusLayer; name: string; pct: number }[];
}

/**
 * The legacy's bonuses together, as the game applies them (modifiers.ts, computeTotals): each layer
 * adds within itself and the layers multiply. The Imprint Tree's soul summed them, so +50% from past
 * lives and +4% from the wheel read +54% where the game gives ×1.50 × 1.04, +56% (review F30).
 */
export function legacyTotals(state: GameState, only?: (kind: LegacyKind) => boolean): LegacyTotal[] {
  const byKey = new Map<ModifierKey, Map<BonusLayer, number>>();
  for (const src of legacyModifierSources(state)) {
    if (only && !only(src.kind)) continue;
    for (const m of src.modifiers) {
      const layers = byKey.get(m.key) ?? new Map<BonusLayer, number>();
      layers.set(src.layer, (layers.get(src.layer) ?? 0) + m.value);
      byKey.set(m.key, layers);
    }
  }
  const out: LegacyTotal[] = [];
  for (const [key, layers] of byKey) {
    const parts = [...layers].filter(([, pct]) => pct !== 0).map(([layer, pct]) => ({ layer, name: LAYER_NAMES[layer], pct }));
    if (!parts.length) continue;
    // A key that layers multiplies its layers; any other key only adds, as it does in the game.
    const value = LAYERED.has(key) ? parts.reduce((m, p) => m * (1 + p.pct / 100), 1) * 100 - 100 : parts.reduce((sum, p) => sum + p.pct, 0);
    out.push({ key, value, layers: LAYERED.has(key) && parts.length > 1 ? parts : [] });
  }
  return out;
}

export interface RouteStep {
  perk: string;
  /** The rank this step engraves. */
  rank: number;
  cost: number;
}

/** Rank-0 nodes a node needs engraved (itself among them) by the cheapest parents, with their cost. */
function needs(state: GameState, perk: string, memo: Map<string, Set<string>>): Set<string> {
  const known = memo.get(perk);
  if (known) return known;
  const out = new Set<string>();
  if (perkRank(state, perk) === 0) {
    out.add(perk);
    const node = TREE_BY_PERK[perk];
    const from = node?.from ?? [];
    if (from.length && node?.needs === 'all') {
      // A keystone wants every node it grows from.
      for (const f of from) for (const p of needs(state, f, memo)) out.add(p);
    } else if (from.length) {
      // Any other node, one of them: the cheapest way through.
      let best: Set<string> | null = null;
      for (const f of from) {
        const route = needs(state, f, memo);
        if (!best || costOf(route) < costOf(best)) best = route;
      }
      for (const p of best!) out.add(p);
    }
  }
  memo.set(perk, out);
  return out;
}

const costOf = (perks: Set<string>) => [...perks].reduce((sum, p) => sum + perkCost(PERK_BY_ID[p], 0), 0);

/**
 * The way to the next rank of a node: each engraving it needs first, in an order the tree allows,
 * with what each costs, ending on the node itself. A plan, not a purchase. Null when it is mastered.
 */
export function imprintRoute(state: GameState, perk: string): { steps: RouteStep[]; cost: number } | null {
  const def = PERK_BY_ID[perk];
  if (!def) return null;
  const rank = perkRank(state, perk);
  if (rank >= def.maxRank) return null;
  if (rank > 0) {
    const cost = perkCost(def, rank);
    return { steps: [{ perk, rank: rank + 1, cost }], cost };
  }
  const set = needs(state, perk, new Map());
  // Nearer the soul first: every node grows only from nodes on an inner ring.
  const order = TREE.filter((n) => set.has(n.perk)).sort((a, b) => a.ring - b.ring);
  const steps = order.map((n) => ({ perk: n.perk, rank: 1, cost: perkCost(PERK_BY_ID[n.perk], 0) }));
  return { steps, cost: steps.reduce((sum, x) => sum + x.cost, 0) };
}

/** Every rank of a node still to engrave, priced: what mastering it costs from here. */
export function masteryCost(state: GameState, perk: string): number {
  const def = PERK_BY_ID[perk];
  let cost = 0;
  for (let r = perkRank(state, perk); r < def.maxRank; r++) cost += perkCost(def, r);
  return cost;
}

/**
 * What this life would pay if it climbed a little further (review topic 25, the next milestone): the
 * next stage and the start of the next realm, each as the game would count it, vow and all.
 */
export function nextMilestones(state: GameState): { label: string; imprints: number; more: number }[] {
  const p = state.player;
  const now = lifeImprints(state, 'voluntary');
  const at = (realm: number, stage: number) => lifeImprints({ ...state, player: { ...p, realm, stage } }, 'voluntary');
  const out: { label: string; imprints: number; more: number }[] = [];
  const stages = REALMS[p.realm]?.stageNames.length ?? 1;
  if (p.stage + 1 < stages) {
    const n = at(p.realm, p.stage + 1);
    out.push({ label: realmStageName(p.realm, p.stage + 1), imprints: n, more: n - now });
  }
  if (REALMS[p.realm + 1]) {
    const n = at(p.realm + 1, 0);
    out.push({ label: realmStageName(p.realm + 1, 0), imprints: n, more: n - now });
  }
  return out;
}
