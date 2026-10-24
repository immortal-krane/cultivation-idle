/**
 * What grows and lies under the trees: bushes, ferns, flowers, mushrooms and stones, each region its
 * own mix (2026-10-24). The land between the trees was grass and bare ground; a wood has more in it
 * than that. The models are CC0, from Quaternius's Stylized Nature MegaKit
 * (art/models/nature/LICENSE.txt), and drawn in the walk's own light and ink like everything else.
 *
 * Only in the fuller drawing: the lighter one leaves them out, so a slow machine walks as it did.
 */

export type GroundModel =
  | 'bush' | 'bushFlowers' | 'fern' | 'plant' | 'plantBroad' | 'flowers' | 'flowersTall'
  | 'mushrooms' | 'shelfFungus' | 'clover' | 'rock1' | 'rock2' | 'rock3' | 'pebbles';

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
};

/** What lies on the ground and never moves: stones, kept off steep slopes like the rest. */
export const STONES = new Set<GroundModel>(['rock1', 'rock2', 'rock3', 'pebbles']);

type Mix = [GroundModel, number][];

const STONY: Mix = [['rock1', 18], ['rock2', 18], ['rock3', 12], ['pebbles', 20]];
const WOODLAND: Mix = [['bush', 40], ['fern', 40], ['plant', 30], ['mushrooms', 18], ['pebbles', 14]];

/** Each region's undergrowth: what, and how many of each across the land. */
export const UNDERGROWTH: Record<string, Mix> = {
  ownSect: [['bushFlowers', 30], ['fern', 30], ['flowers', 40], ['pebbles', 16]],
  azureFoothills: [['bush', 40], ['bushFlowers', 25], ['fern', 35], ['flowers', 45], ['clover', 30], ['pebbles', 16]],
  blackwindMarsh: [['fern', 40], ['plantBroad', 30], ['mushrooms', 30], ['shelfFungus', 18]],
  emberWastes: STONY,
  frostpeak: [['rock1', 16], ['rock3', 14], ['pebbles', 18]],
  leviathanCoast: [['bush', 30], ['plant', 30], ['rock1', 16], ['rock2', 14], ['pebbles', 20]],
  soulValley: [['fern', 24], ['mushrooms', 30], ['shelfFungus', 24], ['rock2', 12], ['pebbles', 14]],
  venomJungle: [['plantBroad', 60], ['fern', 60], ['plant', 40], ['mushrooms', 30], ['shelfFungus', 24]],
  fallenBattlefield: [['bush', 20], ['rock1', 16], ['rock2', 16], ['pebbles', 22]],
  willowmere: [['bushFlowers', 35], ['flowers', 60], ['flowersTall', 30], ['clover', 40], ['plant', 20]],
  redDust: [['bush', 30], ['flowers', 20], ['rock2', 16], ['pebbles', 24]],
  kunlun: [['rock1', 22], ['rock2', 20], ['rock3', 16], ['flowersTall', 30], ['pebbles', 24]],
  mirageSands: [['rock2', 16], ['rock3', 12], ['pebbles', 26]],
  thousandIsles: [['bush', 30], ['bushFlowers', 24], ['plantBroad', 30], ['rock1', 14], ['pebbles', 20]],
  ghostlightFens: [['fern', 40], ['mushrooms', 36], ['shelfFungus', 30], ['plantBroad', 20]],
  cloudpiercer: [['rock1', 18], ['rock3', 16], ['bush', 14], ['pebbles', 20]],
  southernWilds: [...WOODLAND, ['plantBroad', 50], ['shelfFungus', 30]],
};

export function undergrowthFor(regionId: string): Mix {
  return UNDERGROWTH[regionId] ?? UNDERGROWTH.azureFoothills;
}

/** The ground models `npm run art` has shipped, by name. */
const MODELS = import.meta.glob('../assets/models/nature/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function groundModelUrl(model: GroundModel): string | null {
  const hit = Object.entries(MODELS).find(([path]) => path.endsWith(`/${model}.glb`));
  return hit ? hit[1] : null;
}
