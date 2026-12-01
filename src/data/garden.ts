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
  { itemId: 'spring_silt', yieldPct: 25, suits: 'flower', suitedYieldPct: 100, rareMult: 2, what: 'flowers bear twice as much and their rare find comes twice as often; +25% on anything else' },
];
export const FERTILISER_BY_ID: Record<string, FertiliserDef> = Object.fromEntries(FERTILISERS.map((f) => [f.itemId, f]));

export const GARDEN_ITEMS: ItemDef[] = [
  { id: 'forge_ash', name: 'Forge Ash', category: 'material', icon: '🌫️', sellPrice: 2, description: 'Spirit-wood ash from the forge. Worked into a field, it makes it grow half again as fast.' },
  { id: 'beast_manure', name: 'Spirit Beast Manure', category: 'material', icon: '💩', sellPrice: 2, description: 'What the Beast Pen gives, one every two hours. Roots bear twice as much on it.' },
  { id: 'spring_silt', name: 'Spirit Spring Silt', category: 'material', icon: '🟫', sellPrice: 3, description: 'Silt from the Spirit Spring, one every two hours. Flowers bear twice as much on it, and their rare finds come twice as often.' },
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
];

/** Growth a harvest gives the tree: a tenth of the crop's minutes. */
export const TREE_GROWTH_PER_MIN = 0.1;
