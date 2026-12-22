import { an } from '../numText';
import type { CropDef } from '../../data/farming';
import {
  BYPRODUCT_CAP, BYPRODUCT_SEC, CANOPY_PCT, CROP_KIND, DEEP_ROOTED_STAGE, FERTILISER_BY_ID, FERTILISERS, FULL_GARDEN, GARDEN_TOP_FROM, GARDEN_TOP_PCT, ROOT_HERB_HELD, ROOT_HERB_PER_EXPANSION,
  ROOT_HERB_SEC, SOULSHADE_STAGE, TREE_GROWTH_PER_MIN, TREE_STAGES, WORLDROOT_ESSENCE_MULT, WORLDROOT_RARE_MULT, WORLDROOT_SEED_BACK, WORLDROOT_STAGE, WORLDROOT_YIELD_PCT,
  type CanopyShade, type FertiliserDef, type WorldrootSpec,
} from '../../data/garden';
import { CROPS, CROP_BY_ID } from '../../data/farming';
import { DAY_REAL_SEC } from '../../data/time';
import { ITEMS } from '../../data/items';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState, PlotState } from '../state';
import { roomLevel } from './abode';
import { addItem, itemCount } from './inventory';
import { skillLevel } from './skills';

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
  if (after > before) g.log(`🌳 Your spirit tree grows into ${an(TREE_STAGES[after].name)}: ${TREE_STAGES[after].words}, for good.`, 'success');
}

// ── Past the Tree of Ages (the progression rework) ──

/** Whether the tree has reached a stage, while a Herb Garden holds it. */
const treeAt = (state: GameState, stage: number) => treePlanted(state) && roomLevel(state, 'herbGarden') > 0 && treeStage(state) >= stage;

/** The crop the roots grow: the one chosen, if you can grow it; else the most advanced you can. */
export function rootCrop(state: GameState): CropDef | null {
  const chosen = state.legacy.spiritTree?.rootCrop ? CROP_BY_ID[state.legacy.spiritTree.rootCrop] : undefined;
  if (chosen && rootCropOpen(state, chosen)) return chosen;
  return [...CROPS].filter((c) => rootCropOpen(state, c)).sort((a, b) => b.level - a.level)[0] ?? null;
}

/** The roots grow a crop your Spirit Farming could grow in a field. */
function rootCropOpen(state: GameState, crop: CropDef): boolean {
  return skillLevel(state, 'farming') >= crop.level && (crop.realmReq === undefined || state.player.realm >= crop.realmReq);
}

/** Why the roots give nothing now, or null. */
export function rootHerbBlocker(state: GameState): string | null {
  if (!treeAt(state, DEEP_ROOTED_STAGE)) return `Grows from the ${TREE_STAGES[DEEP_ROOTED_STAGE].name}.`;
  if ((state.abode.expansions ?? 0) < 1) return 'Its roots need room: widen your grounds once (Cave Abode).';
  if (!rootCrop(state)) return 'Nothing your Spirit Farming can grow yet.';
  return null;
}

/** One root harvest of the root crop: its smallest field harvest, a quarter more for each widening of the grounds, and the Worldroot's yield. */
export function rootHarvestQty(state: GameState): number {
  const crop = rootCrop(state);
  if (!crop) return 0;
  const yieldSpec = worldrootSpec(state) === 'yield' ? WORLDROOT_YIELD_PCT / 100 : 0;
  return Math.max(1, Math.round(crop.yield[0] * (1 + ROOT_HERB_PER_EXPANSION * (state.abode.expansions ?? 0)) * (1 + yieldSpec)));
}

/** The roots give their harvest every two hours, up to a day's worth while you are away. */
function tickRootHerb(g: GameContext): void {
  const s = g.state;
  const tree = s.legacy.spiritTree;
  if (!tree) return;
  const now = s.time.worldSec;
  if (rootHerbBlocker(s)) {
    tree.rootAt = now;
    return;
  }
  tree.rootAt ??= now;
  const n = Math.floor((now - tree.rootAt) / ROOT_HERB_SEC);
  if (n <= 0) return;
  tree.rootAt += n * ROOT_HERB_SEC;
  const crop = rootCrop(s)!;
  const given = Math.min(n, ROOT_HERB_HELD) * rootHarvestQty(s);
  addItem(s, crop.harvest, given);
}

/** Choose the crop the roots grow. */
export function setRootCrop(g: GameContext, cropId: string): boolean {
  const tree = g.state.legacy.spiritTree;
  const crop = CROP_BY_ID[cropId];
  if (!tree || !crop || !rootCropOpen(g.state, crop)) return false;
  tree.rootCrop = cropId;
  g.invalidate();
  return true;
}

/** Where the Soulshade Canopy's shade is turned: to the fields unless chosen otherwise. */
export function canopyShade(state: GameState): CanopyShade | null {
  return treeAt(state, SOULSHADE_STAGE) ? (state.legacy.spiritTree?.canopy ?? 'fields') : null;
}

export function setCanopy(g: GameContext, shade: CanopyShade): boolean {
  const tree = g.state.legacy.spiritTree;
  if (!tree || !treeAt(g.state, SOULSHADE_STAGE)) return false;
  tree.canopy = shade;
  g.invalidate();
  return true;
}

const dayOf = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

/** The Worldroot's specialty, once it has one. */
export function worldrootSpec(state: GameState): WorldrootSpec | null {
  return treeAt(state, WORLDROOT_STAGE) ? (state.legacy.spiritTree?.worldroot ?? null) : null;
}

/** Why the Worldroot cannot change its specialty now, or null. */
export function worldrootBlocker(state: GameState): string | null {
  if (!treeAt(state, WORLDROOT_STAGE)) return `Grows from the ${TREE_STAGES[WORLDROOT_STAGE].name}.`;
  const last = state.legacy.spiritTree?.worldrootDay;
  if (last !== undefined && last === dayOf(state)) return 'It turned once today. Again tomorrow.';
  return null;
}

export function setWorldroot(g: GameContext, spec: WorldrootSpec): boolean {
  const tree = g.state.legacy.spiritTree;
  if (!tree || worldrootBlocker(g.state) || tree.worldroot === spec) return false;
  tree.worldroot = spec;
  tree.worldrootDay = dayOf(g.state);
  g.invalidate();
  return true;
}

/** How much more often a harvest's rare find comes (Worldroot, rare propagation). */
export const treeRareMult = (state: GameState) => (worldrootSpec(state) === 'propagation' ? WORLDROOT_RARE_MULT : 1);
/** The chance a harvest gives its seed back (Worldroot, rare propagation). */
export const treeSeedBack = (state: GameState) => (worldrootSpec(state) === 'propagation' ? WORLDROOT_SEED_BACK : 0);
/** What Deep Contemplation's Essence costs, as a share (Worldroot, soul training). */
export const treeEssenceMult = (state: GameState) => (worldrootSpec(state) === 'soul' ? WORLDROOT_ESSENCE_MULT : 1);

/** The tree's gifts and a full garden's, as modifier sources (engine/modifiers.ts). */
export function gardenSources(state: GameState, plots: number): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const stage = treeStage(state);
  if (treePlanted(state) && stage > 0) {
    out.push({ source: `Spirit tree (${TREE_STAGES[stage].name})`, modifiers: TREE_STAGES.slice(1, stage + 1).map((st) => st.gift) });
  }
  // The canopy's shade, where it is turned; toward the chamber only while there is a chamber to shade.
  const shade = canopyShade(state);
  if (shade === 'fields') out.push({ source: 'Soulshade Canopy, over the fields', modifiers: [{ key: 'farmingSpeedPct', value: CANOPY_PCT }] });
  if (shade === 'chamber' && roomLevel(state, 'meditation') > 0) out.push({ source: 'Soulshade Canopy, over the Meditation Chamber', modifiers: [{ key: 'soulPacePct', value: CANOPY_PCT }] });
  if (worldrootSpec(state) === 'yield') out.push({ source: 'Worldroot: medicinal yield', modifiers: [{ key: 'farmingYieldPct', value: WORLDROOT_YIELD_PCT }] });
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
  tickRootHerb(g);
}

/** A fertiliser's name, for the field card. */
export const fertiliserName = (itemId: string) => ITEMS[itemId]?.name ?? itemId;
