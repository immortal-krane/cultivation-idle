import type { ItemDef, Modifier, SkillActionDef } from './types';

// A spirit garden worth tending (roadmap stage 58, Release 4, engine/systems/garden.ts).

/** What kind each crop is, for the fertiliser that suits it. */
export type CropKind = 'grain' | 'root' | 'flower' | 'leaf';

export const CROP_KIND: Record<string, CropKind> = {
  spiritRice: 'grain',
  spiritGrass: 'leaf',
  dewLotus: 'flower',
  bloodvine: 'leaf',
  jadeGinseng: 'root',
  flameLily: 'flower',
  frostOrchid: 'flower',
  earthMarrow: 'root',
  emberGinseng: 'root',
  snowLotus: 'flower',
  dragonBlood: 'leaf',
  soulOrchid: 'flower',
  moonshadowGrass: 'leaf',
  purpleLingzhi: 'root',
  nineLeafClover: 'leaf',
  sunfireChrysanthemum: 'flower',
  coilingDragonRoot: 'root',
  bodhiLeaf: 'leaf',
  starlightDewGrass: 'leaf',
  bloodJadeGinseng: 'root',
  tribulationLotus: 'flower',
  cloudseaLingzhi: 'root',
  heavenDaoGrass: 'leaf',
  nineTurnLotus: 'flower',
  primordialGinseng: 'root',
};

export const KIND_NAMES: Record<CropKind, string> = { grain: 'grains', root: 'roots', flower: 'flowers', leaf: 'leaves and grasses' };

export interface FertiliserDef {
  itemId: string;
  /** Harvest added on any crop, and on the kind it suits. */
  yieldPct: number;
  suits?: CropKind;
  suitedYieldPct?: number;
  /** How much faster the field grows. */
  speedPct?: number;
  /** A rare find on the crop this many times as often. */
  rareMult?: number;
  what: string;
}

export const FERTILISERS: FertiliserDef[] = [
  { itemId: 'pill_dregs', yieldPct: 50, what: '+50% harvest on any crop' },
  { itemId: 'forge_ash', yieldPct: 0, speedPct: 50, what: 'the field grows half again as fast' },
  { itemId: 'beast_manure', yieldPct: 25, suits: 'root', suitedYieldPct: 100, what: 'roots bear twice as much; +25% on anything else' },
  { itemId: 'spring_silt', yieldPct: 25, suits: 'flower', suitedYieldPct: 100, rareMult: 2, what: 'flowers bear twice as much; +25% on anything else; a crop’s rare find comes twice as often, where it has one' },
];
export const FERTILISER_BY_ID: Record<string, FertiliserDef> = Object.fromEntries(FERTILISERS.map((f) => [f.itemId, f]));

export const GARDEN_ITEMS: ItemDef[] = [
  { id: 'forge_ash', name: 'Forge Ash', category: 'material', icon: '🌫️', sellPrice: 2, description: 'Spirit-wood ash from the forge. Worked into a field, it makes it grow half again as fast.' },
  { id: 'beast_manure', name: 'Spirit Beast Manure', category: 'material', icon: '💩', sellPrice: 2, description: 'What the Beast Pen gives, one every two hours. Roots bear twice as much on it.' },
  { id: 'spring_silt', name: 'Spirit Spring Silt', category: 'material', icon: '🟫', sellPrice: 3, description: 'Silt from the Spirit Spring, one every two hours. Flowers bear twice as much on it, and any crop with a rare find gives it twice as often.' },
];

export const gardenActions = (): SkillActionDef[] => [
  {
    id: 'forge_ash_from_wood',
    skill: 'forging',
    name: 'Forge Ash',
    icon: '🌫️',
    level: 2,
    intervalSec: 4,
    xp: 4,
    inputs: [{ itemId: 'spirit_wood', qty: 2 }],
    outputs: [{ itemId: 'forge_ash', qty: 3 }],
    description: 'Burn spirit wood down to ash for the fields.',
  },
];

/** How often the Beast Pen and the Spirit Spring give their fertiliser, and how much they keep. */
export const BYPRODUCT_SEC = 2 * 3600;
export const BYPRODUCT_CAP = 30;

/** The Herb Garden's top levels: each from this one adds this much more harvest. */
export const GARDEN_TOP_FROM = 8;
export const GARDEN_TOP_PCT = 10;

/** A full garden: what it gives, and how much it takes off your arrays' upkeep. */
export const FULL_GARDEN: Modifier[] = [{ key: 'cultivationPct', value: 3 }];
export const FULL_GARDEN_UPKEEP = 0.8;

// ── The spirit tree, across lives ──

export interface TreeStage {
  name: string;
  /** Growth needed to reach it, counted from the planting. */
  growth: number;
  gift: Modifier;
  words: string;
}

export const TREE_STAGES: TreeStage[] = [
  { name: 'Seedling', growth: 0, gift: { key: 'farmingYieldPct', value: 0 }, words: 'nothing yet' },
  { name: 'Sapling', growth: 50, gift: { key: 'farmingYieldPct', value: 5 }, words: '+5% harvest' },
  { name: 'Young Tree', growth: 200, gift: { key: 'farmingSpeedPct', value: 5 }, words: 'fields grow 5% faster' },
  { name: 'Shade Tree', growth: 600, gift: { key: 'qiRegenPct', value: 3 }, words: '+3% qi recovery' },
  { name: 'Flowering Tree', growth: 1500, gift: { key: 'luckFlat', value: 1 }, words: '+1 luck' },
  { name: 'Fruiting Tree', growth: 3500, gift: { key: 'lifespanFlat', value: 5 }, words: '+5 years of life' },
  { name: 'Ancient Tree', growth: 8000, gift: { key: 'cultivationPct', value: 3 }, words: '+3% cultivation' },
  { name: 'Spirit Tree of Ages', growth: 18000, gift: { key: 'insightPct', value: 5 }, words: '+5% Dao insight' },
  // Past the Tree of Ages (the progression rework, docs/PROGRESSION_REWORK.md): each stage changes
  // what you can do in the field or the cave, not only a number. A tree that stopped at 18,000 had
  // nothing left to grow toward. Six fields at the base pace feed it 36 a farmed hour, so these are
  // two to six more weeks of farming, kept across lives with the tree.
  { name: 'Deep-Rooted Spirit Tree', growth: 28000, gift: { key: 'farmingYieldPct', value: 5 }, words: '+5% harvest, and a medicinal crop grown in its roots' },
  { name: 'Soulshade Canopy', growth: 42000, gift: { key: 'soulPacePct', value: 5 }, words: '+5% Soul cultivation speed, and a canopy to turn over the fields or the chamber' },
  { name: 'Worldroot', growth: 60000, gift: { key: 'cultivationPct', value: 3 }, words: '+3% cultivation, and a specialty of your choosing' },
];

/** The stages that open something to do (the indices into TREE_STAGES). */
export const DEEP_ROOTED_STAGE = 8;
export const SOULSHADE_STAGE = 9;
export const WORLDROOT_STAGE = 10;
/** The Tree of Ages, the old top, which Beneath the Same Boughs still asks for. */
export const TREE_OF_AGES_STAGE = 7;

/** Deep-Rooted: a harvest of the root crop every two hours, a day's worth kept while you are away. */
export const ROOT_HERB_SEC = 2 * 3600;
export const ROOT_HERB_HELD = 12;
/** Each widening of the grounds (data/abode.ts, expansions) adds this share to a root harvest. */
export const ROOT_HERB_PER_EXPANSION = 0.25;

/** Soulshade Canopy: what the shade gives where it is turned. */
export type CanopyShade = 'fields' | 'chamber';
export const CANOPY_PCT = 20;

/** Worldroot: one specialty, changed at most once a day. */
export type WorldrootSpec = 'yield' | 'propagation' | 'soul';
export const WORLDROOT_SPECS: { id: WorldrootSpec; name: string; says: string }[] = [
  { id: 'yield', name: 'Medicinal yield', says: '+25% to every harvest, the root crop too' },
  { id: 'propagation', name: 'Rare propagation', says: 'rare finds in a harvest twice as often, and one harvest in five gives its seed back' },
  { id: 'soul', name: 'Soul training', says: 'Deep Contemplation spends a quarter less Soul Essence' },
];
export const WORLDROOT_YIELD_PCT = 25;
export const WORLDROOT_RARE_MULT = 2;
export const WORLDROOT_SEED_BACK = 0.2;
export const WORLDROOT_ESSENCE_MULT = 0.75;

/** Growth a harvest gives the tree: a tenth of the crop's minutes. */
export const TREE_GROWTH_PER_MIN = 0.1;
