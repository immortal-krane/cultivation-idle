/**
 * What grows and lies under the trees: bushes, ferns, flowers, mushrooms and stones, each region its
 * own mix (2026-10-24). The land between the trees was grass and bare ground; a wood has more in it
 * than that. The models are CC0, from Quaternius's Stylized Nature MegaKit
 * (art/models/nature/LICENSE.txt), and drawn in the walk's own light and ink like everything else.
 *
 * Only in the fuller drawing: the lighter one leaves them out, so a slow machine walks as it did.
 */

import type { PlaceRule } from './placement';

export type GroundModel =
  | 'bush' | 'bushFlowers' | 'fern' | 'plant' | 'plantBroad' | 'flowers' | 'flowersTall'
  | 'mushrooms' | 'shelfFungus' | 'clover' | 'rock1' | 'rock2' | 'rock3' | 'pebbles'
  // Made with Meshy from the owner's reference pictures (art/model-refs/nature), 2026-12-07.
  | 'reedClump' | 'lotusPatch' | 'mossyBoulder' | 'rootTangle';

/** How tall each stands at a scatter scale of 1, in metres. */
export const GROUND_HEIGHT: Record<GroundModel, number> = {
  bush: 1.3,
  bushFlowers: 1.2,
  fern: 0.9,
  plant: 0.8,
  plantBroad: 1.1,
  flowers: 0.55,
  flowersTall: 0.8,
  mushrooms: 0.35,
  shelfFungus: 0.5,
  clover: 0.25,
  rock1: 1.1,
  rock2: 0.9,
  rock3: 1.4,
  pebbles: 0.3,
  reedClump: 1.6,
  lotusPatch: 0.45,
  mossyBoulder: 1.3,
  rootTangle: 1.1,
};

/** What lies on the ground and never moves: stones, kept off steep slopes like the rest. */
export const STONES = new Set<GroundModel>(['rock1', 'rock2', 'rock3', 'pebbles', 'mossyBoulder']);

type Mix = [GroundModel, number][];

const STONY: Mix = [['rock1', 18], ['rock2', 18], ['rock3', 12], ['pebbles', 20]];
const WOODLAND: Mix = [['bush', 40], ['fern', 40], ['plant', 30], ['mushrooms', 18], ['pebbles', 14]];

/** Each region's undergrowth: what, and how many of each across the land. */
export const UNDERGROWTH: Record<string, Mix> = {
  ownSect: [['bushFlowers', 30], ['fern', 30], ['flowers', 40], ['pebbles', 16]],
  azureFoothills: [['bush', 40], ['bushFlowers', 25], ['fern', 35], ['flowers', 45], ['clover', 30], ['pebbles', 16], ['mossyBoulder', 8], ['lotusPatch', 6]],
  blackwindMarsh: [['fern', 40], ['plantBroad', 30], ['mushrooms', 30], ['shelfFungus', 18], ['reedClump', 30], ['lotusPatch', 12]],
  emberWastes: STONY,
  frostpeak: [['rock1', 16], ['rock3', 14], ['pebbles', 18]],
  leviathanCoast: [['bush', 30], ['plant', 30], ['rock1', 16], ['rock2', 14], ['pebbles', 20]],
  soulValley: [['fern', 24], ['mushrooms', 30], ['shelfFungus', 24], ['rock2', 12], ['pebbles', 14], ['mossyBoulder', 10]],
  venomJungle: [['plantBroad', 60], ['fern', 60], ['plant', 40], ['mushrooms', 30], ['shelfFungus', 24], ['rootTangle', 24], ['mossyBoulder', 10]],
  fallenBattlefield: [['bush', 20], ['rock1', 16], ['rock2', 16], ['pebbles', 22]],
  willowmere: [['bushFlowers', 35], ['flowers', 60], ['flowersTall', 30], ['clover', 40], ['plant', 20], ['reedClump', 18], ['lotusPatch', 16]],
  redDust: [['bush', 30], ['flowers', 20], ['rock2', 16], ['pebbles', 24]],
  kunlun: [['rock1', 22], ['rock2', 20], ['rock3', 16], ['flowersTall', 30], ['pebbles', 24]],
  mirageSands: [['rock2', 16], ['rock3', 12], ['pebbles', 26]],
  thousandIsles: [['bush', 30], ['bushFlowers', 24], ['plantBroad', 30], ['rock1', 14], ['pebbles', 20], ['reedClump', 12]],
  ghostlightFens: [['fern', 40], ['mushrooms', 36], ['shelfFungus', 30], ['plantBroad', 20], ['reedClump', 30], ['rootTangle', 14], ['lotusPatch', 10]],
  cloudpiercer: [['rock1', 18], ['rock3', 16], ['bush', 14], ['pebbles', 20]],
  southernWilds: [...WOODLAND, ['plantBroad', 50], ['shelfFungus', 30], ['rootTangle', 12], ['mossyBoulder', 10]],
};

/**
 * Where each kind grows (placement.ts), unless its region says otherwise: flowers and clover on the
 * level ground of a terrace or a meadow, bushes on banks and slopes off the path, ferns and
 * mushrooms in a tree's shade, shelf fungus on the trunks themselves, stones on the steeper ground.
 */
export const GROW: Record<GroundModel, PlaceRule & { onTrunk?: boolean }> = {
  bush: { aboveWater: [0.3, 60], slope: [0.08, 0.75], roadGap: 1.5 },
  bushFlowers: { aboveWater: [0.3, 60], slope: [0.05, 0.6], roadGap: 1.5 },
  fern: { aboveWater: [0, 60], slope: [0, 0.8], nearTrunk: 5 },
  plant: { aboveWater: [0.1, 60], slope: [0, 0.7], roadGap: 0.8 },
  plantBroad: { aboveWater: [0, 60], slope: [0, 0.6], roadGap: 0.8 },
  flowers: { aboveWater: [0.4, 60], slope: [0, 0.3], roadGap: 0.6 },
  flowersTall: { aboveWater: [0.4, 60], slope: [0, 0.35], roadGap: 0.6 },
  mushrooms: { aboveWater: [0.1, 60], slope: [0, 0.7], nearTrunk: 3 },
  shelfFungus: { aboveWater: [-0.4, 60], onTrunk: true },
  clover: { aboveWater: [0.3, 60], slope: [0, 0.25], roadGap: 0.5 },
  rock1: { slope: [0.15, 1.6] },
  rock2: { slope: [0.1, 1.6] },
  rock3: { slope: [0.3, 1.6], roadGap: 2 },
  pebbles: { slope: [0, 1.6] },
  // Reeds stand where the water meets the land, in the shallows and on the bank.
  reedClump: { aboveWater: [-0.3, 0.5], slope: [0, 0.5] },
  // Lotus only in still shallows: its pads float just over the water there.
  lotusPatch: { aboveWater: [-0.3, -0.08], slope: [0, 0.2] },
  mossyBoulder: { aboveWater: [0.2, 60], slope: [0, 1.2], roadGap: 2 },
  // Roots spread from the foot of a tree.
  rootTangle: { aboveWater: [0, 60], slope: [0, 0.8], nearTrunk: 2.5 },
};

/** A region's own rule for a kind, where its painting asks something different. */
const GROW_IN: Record<string, Partial<Record<GroundModel, PlaceRule & { onTrunk?: boolean }>>> = {
  // The marsh: broad leaves at the water's edge and in the shallows, never out in open water.
  blackwindMarsh: { plantBroad: { aboveWater: [-0.15, 0.9] }, fern: { aboveWater: [0, 3], nearTrunk: 6 } },
  ghostlightFens: { plantBroad: { aboveWater: [-0.15, 0.9] } },
  // Willowmere and the isles: flowers along the water.
  willowmere: { flowersTall: { aboveWater: [0.1, 1.8], slope: [0, 0.4] } },
};

export function growRule(regionId: string, model: GroundModel): PlaceRule & { onTrunk?: boolean } {
  return GROW_IN[regionId]?.[model] ?? GROW[model];
}

export function undergrowthFor(regionId: string): Mix {
  return UNDERGROWTH[regionId] ?? UNDERGROWTH.azureFoothills;
}

/** The ground models `npm run art` has shipped, by name. */
const MODELS = import.meta.glob('../assets/models/nature/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function groundModelUrl(model: GroundModel): string | null {
  const hit = Object.entries(MODELS).find(([path]) => path.endsWith(`/${model}.glb`));
  return hit?.[1] ?? null;
}
