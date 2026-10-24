import type { TreeBulk } from './clearView';

/**
 * Each region's own trees, as 3D models (art/models/trees/<kind>.glb, shipped by `npm run art`):
 * the foothills' flat-topped Huangshan pines among tall pines and plum blossom, the marsh's willows
 * and dead trees, Frostpeak's snow-laden firs, the jungle's banyans and bamboo, the battlefield's
 * charred trunks. Pure: which model each tree in a forest is, and how big; WalkScene draws them.
 *
 * Until its models have arrived, and in the lighter drawing, a region keeps the trees drawn from
 * shapes (regions.ts, `trees.kind`), so the walk never waits for them.
 */

export type TreeModel = 'huangshanPine' | 'plumBlossom' | 'tallPine' | 'willow' | 'deadTree' | 'snowFir' | 'banyan' | 'bamboo' | 'charredTrunk';

/** How tall each stands at a scatter scale of 1, in metres (the shapes' pine is 6.8). */
export const TREE_HEIGHT: Record<TreeModel, number> = {
  huangshanPine: 7.5,
  plumBlossom: 5.5,
  tallPine: 9.5,
  willow: 7,
  deadTree: 6.5,
  snowFir: 8,
  banyan: 9,
  bamboo: 8,
  charredTrunk: 4.5,
};

/**
 * A colour each model's paint is multiplied by, where it came out off: the Huangshan pine was
 * painted an icy blue-green that stood apart from every green round it, so it is warmed toward the
 * pines beside it (its bark stays brown).
 */
export const TREE_TINT: Partial<Record<TreeModel, string>> = {
  huangshanPine: '#c8f0a0',
};

/** Bare wood hides nothing worth taking out of the camera's way (clearView.ts). */
const BARE = new Set<TreeModel>(['deadTree', 'charredTrunk']);

/** Each region's mix: which models, and how much of the forest each is (summing to 1). */
export const GROVE: Record<string, { model: TreeModel; share: number }[]> = {
  ownSect: [
    { model: 'huangshanPine', share: 0.4 },
    { model: 'tallPine', share: 0.35 },
    { model: 'plumBlossom', share: 0.25 },
  ],
  azureFoothills: [
    { model: 'huangshanPine', share: 0.35 },
    { model: 'tallPine', share: 0.4 },
    { model: 'plumBlossom', share: 0.15 },
    { model: 'bamboo', share: 0.1 },
  ],
  blackwindMarsh: [
    { model: 'deadTree', share: 0.6 },
    { model: 'willow', share: 0.4 },
  ],
  emberWastes: [{ model: 'charredTrunk', share: 1 }],
  frostpeak: [{ model: 'snowFir', share: 1 }],
  leviathanCoast: [
    { model: 'huangshanPine', share: 0.55 },
    { model: 'tallPine', share: 0.45 },
  ],
  soulValley: [{ model: 'deadTree', share: 1 }],
  venomJungle: [
    { model: 'banyan', share: 0.6 },
    { model: 'bamboo', share: 0.4 },
  ],
  fallenBattlefield: [
    { model: 'charredTrunk', share: 0.6 },
    { model: 'deadTree', share: 0.4 },
  ],
  willowmere: [
    { model: 'willow', share: 0.6 },
    { model: 'plumBlossom', share: 0.25 },
    { model: 'bamboo', share: 0.15 },
  ],
  redDust: [
    { model: 'willow', share: 0.4 },
    { model: 'plumBlossom', share: 0.3 },
    { model: 'tallPine', share: 0.3 },
  ],
  kunlun: [
    { model: 'huangshanPine', share: 0.6 },
    { model: 'deadTree', share: 0.4 },
  ],
  mirageSands: [
    { model: 'charredTrunk', share: 0.5 },
    { model: 'deadTree', share: 0.5 },
  ],
  thousandIsles: [
    { model: 'banyan', share: 0.5 },
    { model: 'huangshanPine', share: 0.3 },
    { model: 'bamboo', share: 0.2 },
  ],
  ghostlightFens: [
    { model: 'deadTree', share: 0.5 },
    { model: 'willow', share: 0.5 },
  ],
  cloudpiercer: [
    { model: 'huangshanPine', share: 0.55 },
    { model: 'snowFir', share: 0.45 },
  ],
  southernWilds: [
    { model: 'banyan', share: 0.7 },
    { model: 'tallPine', share: 0.3 },
  ],
};

export function groveFor(regionId: string): { model: TreeModel; share: number }[] {
  return GROVE[regionId] ?? GROVE.azureFoothills;
}

/** A number from 0 to 1 fixed by where a tree stands, so it is the same kind every visit. */
function at(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/** Which model each tree is: by where it stands, in the grove's shares. */
export function sortGrove<T extends { x: number; z: number }>(grove: { model: TreeModel; share: number }[], trees: T[]): Map<TreeModel, T[]> {
  const out = new Map<TreeModel, T[]>(grove.map((g) => [g.model, []]));
  const total = grove.reduce((s, g) => s + g.share, 0);
  for (const t of trees) {
    let u = at(t.x, t.z) * total;
    const g = grove.find((k) => (u -= k.share) < 0) ?? grove[grove.length - 1];
    out.get(g.model)!.push(t);
  }
  return out;
}

/**
 * What hides the figure (clearView.ts), from the model's fitted size: a crown about the upper part,
 * three quarters as wide as its widest reach, on a trunk. Bare trees hide nothing.
 */
export function bulkOf(model: TreeModel, size: { width: number; depth: number; height: number }): TreeBulk | null {
  if (BARE.has(model)) return null;
  const reach = Math.max(size.width, size.depth) / 2;
  return { crownY: size.height * 0.62, crownR: Math.max(1, reach * 0.75), trunkR: 0.4 };
}

/** The tree models `npm run art` has shipped, by name. */
const MODELS = import.meta.glob('../assets/models/trees/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function treeModelUrl(model: TreeModel): string | null {
  const hit = Object.entries(MODELS).find(([path]) => path.endsWith(`/${model}.glb`));
  return hit ? hit[1] : null;
}

/**
 * How to stand a model up: lifted so its lowest point is on the ground, moved so the middle of its
 * foot (not of its crown, which a leaning pine throws to one side) is at the origin, and scaled to
 * its height. `position` is the model's corners, x y z in a row.
 */
export function standTree(position: ArrayLike<number>, height: number): { scale: number; offset: [number, number, number] } {
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 1; i < position.length; i += 3) {
    minY = Math.min(minY, position[i]);
    maxY = Math.max(maxY, position[i]);
  }
  const foot = minY + (maxY - minY) * 0.05;
  let sx = 0;
  let sz = 0;
  let n = 0;
  for (let i = 0; i < position.length; i += 3) {
    if (position[i + 1] > foot) continue;
    sx += position[i];
    sz += position[i + 2];
    n++;
  }
  const scale = height / Math.max(1e-6, maxY - minY);
  return { scale, offset: [-(sx / n) * scale, -minY * scale, -(sz / n) * scale] };
}
