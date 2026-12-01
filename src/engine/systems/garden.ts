import type { CropDef } from '../../data/farming';
import {
  BYPRODUCT_CAP, BYPRODUCT_SEC, CROP_KIND, FERTILISER_BY_ID, FERTILISERS, FULL_GARDEN, GARDEN_TOP_FROM, GARDEN_TOP_PCT, TREE_GROWTH_PER_MIN, TREE_STAGES, type FertiliserDef,
} from '../../data/garden';
import { ITEMS } from '../../data/items';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState, PlotState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount } from './inventory';

/**
 * A spirit garden worth tending (roadmap stage 58, Release 4, data/garden.ts): the Herb Garden's top
 * levels, fertilisers that suit a kind of crop, a full garden that feeds the abode, and the spirit
 * tree that grows across lives.
 */

/** The fertiliser on a field: the one named, or Pill Dregs on a field fertilised before there were others. */
export function fertiliserOn(plot: PlotState): FertiliserDef | null {
  if (!plot.fertilized) return null;
  return FERTILISER_BY_ID[plot.fertilizer ?? 'pill_dregs'] ?? FERTILISER_BY_ID.pill_dregs;
}

/** The harvest a fertiliser adds to a crop, as a share. */
export function fertiliserYield(f: FertiliserDef | null, crop: CropDef): number {
  if (!f) return 0;
  return (f.suits && CROP_KIND[crop.id] === f.suits ? (f.suitedYieldPct ?? f.yieldPct) : f.yieldPct) / 100;
}

/** The fertiliser held that does the most for a crop, for auto-replanting: one that suits it, then the rest. */
export function bestFertiliser(state: GameState, crop: CropDef): string | null {
  const held = FERTILISERS.filter((f) => itemCount(state, f.itemId) > 0);
  held.sort((a, b) => fertiliserYield(b, crop) + (b.speedPct ?? 0) / 200 - (fertiliserYield(a, crop) + (a.speedPct ?? 0) / 200));
  return held[0]?.itemId ?? null;
}

/** What the Herb Garden's top levels add to every harvest, as a share. */
export function gardenTopYield(state: GameState): number {
  return (Math.max(0, roomLevel(state, 'herbGarden') - GARDEN_TOP_FROM + 1) * GARDEN_TOP_PCT) / 100;
}

/** Whether every open field is growing something. */
export function gardenFull(state: GameState, plots: number): boolean {
  return plots > 0 && state.farming.plots.slice(0, plots).every((p) => !!p.crop);
}

// ── The spirit tree ──

export const treeGrowth = (state: GameState) => state.legacy.spiritTree?.growth ?? 0;
export const treePlanted = (state: GameState) => !!state.legacy.spiritTree;

/** The stage the tree has reached (0, a seedling, to 7). */
export function treeStage(state: GameState): number {
  const g = treeGrowth(state);
  let at = 0;
  TREE_STAGES.forEach((st, i) => {
    if (g >= st.growth) at = i;
  });
  return at;
}

/** Plants the tree, once, in a Herb Garden. */
export function plantTree(g: GameContext): boolean {
  const s = g.state;
  if (treePlanted(s) || roomLevel(s, 'herbGarden') <= 0) return false;
  s.legacy.spiritTree = { growth: 0 };
  g.log('🌱 You plant a spirit tree in the Herb Garden. It will be here in every life you live.', 'success');
  g.invalidate();
  return true;
}

/** A harvest feeds the tree, while there is a Herb Garden for it to stand in. */
export function feedTree(g: GameContext, crop: CropDef): void {
  const s = g.state;
  const tree = s.legacy.spiritTree;
  if (!tree || roomLevel(s, 'herbGarden') <= 0) return;
  const before = treeStage(s);
  tree.growth += crop.growthMin * TREE_GROWTH_PER_MIN;
  const after = treeStage(s);
  if (after > before) g.log(`🌳 Your spirit tree grows into a ${TREE_STAGES[after].name}: ${TREE_STAGES[after].words}, for good.`, 'success');
}

/** The tree's gifts and a full garden's, as modifier sources (engine/modifiers.ts). */
export function gardenSources(state: GameState, plots: number): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const stage = treeStage(state);
  if (treePlanted(state) && stage > 0) {
    out.push({ source: `Spirit tree (${TREE_STAGES[stage].name})`, modifiers: TREE_STAGES.slice(1, stage + 1).map((st) => st.gift) });
  }
  if (roomLevel(state, 'herbGarden') > 0 && gardenFull(state, plots)) out.push({ source: 'A full garden', modifiers: FULL_GARDEN });
  return out;
}

// ── What the Beast Pen and the Spirit Spring give ──

/** Every two hours the Beast Pen gives manure and the Spirit Spring silt, while each is built, up to a store. */
export function tickGarden(g: GameContext): void {
  const s = g.state;
  const now = s.time.worldSec;
  const by = (s.farming.byproduct ??= { manureAt: now, siltAt: now });
  const give = (room: 'beastPen' | 'spiritSpring', itemId: string, key: 'manureAt' | 'siltAt') => {
    if (roomLevel(s, room) <= 0) {
      by[key] = now;
      return;
    }
    const n = Math.floor((now - by[key]) / BYPRODUCT_SEC);
    if (n <= 0) return;
    by[key] += n * BYPRODUCT_SEC;
    const room_ = Math.max(0, BYPRODUCT_CAP - itemCount(s, itemId));
    if (room_ > 0) addItem(s, itemId, Math.min(n, room_));
  };
  give('beastPen', 'beast_manure', 'manureAt');
  give('spiritSpring', 'spring_silt', 'siltAt');
}

/** A fertiliser's name, for the field card. */
export const fertiliserName = (itemId: string) => ITEMS[itemId]?.name ?? itemId;
