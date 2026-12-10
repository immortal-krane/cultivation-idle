/**
 * What each region looks like to walk through (docs/SPEC.md (M19)).
 *
 * The land is generated, not modelled: every region is a seeded height function (terrain.ts) with
 * the palette and the landforms of its painting (art/regions). The foothills are green terraces
 * under a blue sky; the marsh is black water and dead trees; the wastes are basalt with lava where
 * water would be; and so on. Colours were picked off the paintings.
 */

export type TreeKind = 'pine' | 'snowpine' | 'dead' | 'broadleaf' | 'none';

/**
 * A shelf of raised land behind a cliff (docs/MORTAL-LANDS-FROM-THE-MAP-PLAN.md): the ground to the
 * north of a line drawn west to east stands at `top`, the cliff's face `face` metres wide along the
 * line, and the raised land easing back down over `taper` metres past each end of it.
 */
export interface Shelf {
  pts: { x: number; z: number }[];
  top: number;
  face: number;
  taper: number;
  /**
   * The height of the ground at the cliff's foot, and how far out from it (`apron`, in metres) the
   * land is pressed down to that before easing back to itself. Without it the cliff is only as tall
   * as the hills in front of it leave it: a hill against the shelf made a step of two metres.
   */
  foot?: number;
  apron?: number;
  /**
   * A shelf all the way round: its line is a loop (drawn round with the raised land on its left, as
   * a west-to-east line has it to the north), the land inside raised and nothing easing down past
   * ends it does not have: a saddle of rock, a spire.
   */
  closed?: boolean;
}

export interface LandProfile {
  seed: number;
  /** Raised land behind a cliff, where the region's map paints one. */
  shelves?: Shelf[];
  /** Height of the hills, in metres. */
  amp: number;
  /** How wide a hill is: smaller is broader. */
  scale: number;
  /** Terrace step in metres, 0 for none: the foothills are farmed in steps. */
  terrace: number;
  /** Anything below this is water (or lava). */
  waterLevel: number;
  /**
   * How far over the water the town's ground stands, where it is not the usual 1.2 m: Tidewatch
   * Harbour on its cliff top, the quay and the tide flats below it (docs/map-sheets/leviathan-coast.md).
   */
  clearing?: number;
  /** Lava rather than water: it glows, and it is not for wading. */
  lava?: boolean;
  colours: {
    low: string;
    mid: string;
    high: string;
    peak: string;
    water: string;
    fog: string;
    skyTop: string;
    /** Light from above and from the ground, for the sky's half of the lighting. */
    sun: string;
  };
  /** How thick the fog is: the distance at which it is total. */
  fogFar: number;
  /** Light, as a multiple of the usual: the darker lands need more of it to be seen at all. */
  light?: number;
  trees: { kind: TreeKind; count: number; colour: string };
  rocks: { count: number; colour: string; tall?: boolean };
}

/** The foothills' cliff, west to east: its edge, as traced from the world map. */
export const AZURE_CLIFF = [[-78, -40], [-50, -50], [-20, -53], [10, -51], [45, -49], [80, -44], [98, -39]].map(([x, z]) => ({ x, z }));

/** Frostpeak's cliff, west to east: the Heavenly Thunder seat's shelf behind it (docs/map-sheets/frostpeak.md). */
export const FROST_CLIFF = [[-185, -50], [-110, -56], [-40, -58], [20, -56], [55, -48], [100, -42], [185, -50]].map(([x, z]) => ({ x, z }));

/** The edge of the Kunlun plateau, west to east: the fallen sect's castle on it, 8 m over the meadow (docs/map-sheets/kunlun.md). */
/**
 * Leviathan Coast's cliff, south to north (so the land west of it is the high side): the town on its
 * top, the quay and the tide flats at its foot, the sea past them (docs/map-sheets/leviathan-coast.md).
 */
export const LEVIATHAN_CLIFF = [[40, 185], [40, 100], [37, 70], [35, 40], [36, 10], [46, -25], [58, -60], [76, -100], [90, -145], [98, -185]].map(([x, z]) => ({ x, z }));
/**
 * The Valley of Wailing Souls' mouth, west to east: a low cliff across the south, the river falling
 * over it, the Willowmere road passing down beside the falls (docs/map-sheets/soul-valley.md, 7).
 * It swings south round the farms either side, so they stand on the valley's floor.
 */
/**
 * Cloudpiercer's rock (docs/map-sheets/cloudpiercer.md, "Changed after your notes"): the saddle the
 * monastery stands on, and the west and east spires either side of it across their gorges, each a
 * closed loop with the cloud's low ground all round.
 */
export const CLOUD_SADDLE = [[-43, -34], [-43, 10], [-40, 60], [-8, 74], [20, 74], [52, 72], [74, 42], [100, 10], [100, -40], [72, -54], [40, -57], [24, -64], [-24, -64], [-40, -56]].map(([x, z]) => ({ x, z }));
export const WEST_SPIRE = [[-130, -90], [-74, -86], [-49, -44], [-49, 74], [-100, 72], [-140, 42], [-152, -28]].map(([x, z]) => ({ x, z }));
export const EAST_SPIRE = [[110, -34], [134, -44], [153, -18], [150, 22], [126, 34], [107, 22]].map(([x, z]) => ({ x, z }));
export const SOUL_MOUTH = [[-185, 130], [-110, 128], [-70, 126], [-45, 110], [-25, 104], [0, 102], [25, 104], [42, 112], [55, 128], [110, 130], [185, 132]].map(([x, z]) => ({ x, z }));
export const KUNLUN_EDGE = [[-185, -98], [-130, -96], [-96, -92], [-40, -82], [-8, -74], [16, -74], [50, -80], [64, -84], [82, -80], [100, -76], [140, -80], [185, -84]].map(([x, z]) => ({ x, z }));

export const LAND: Record<string, LandProfile> = {
  // The mountain you founded your sect on (Roadmap stage 3; site.ts, ownSectSite): high, green, misted.
  ownSect: {
    seed: 71, amp: 24, scale: 0.016, terrace: 0, waterLevel: 0.6,
    colours: { low: '#56804a', mid: '#7fa565', high: '#93a196', peak: '#e4ebee', water: '#5fa7b8', fog: '#d6e3e8', skyTop: '#73a9d6', sun: '#fff4dc' },
    fogFar: 210,
    trees: { kind: 'pine', count: 380, colour: '#2c5638' },
    rocks: { count: 140, colour: '#8a918c', tall: true },
  },
  azureFoothills: {
    seed: 11, amp: 18, scale: 0.018, terrace: 1.6, waterLevel: 1.2,
    // The cliff between Cloudrest and the sect, as the world map paints it (docs/map-sheets/azure-foothills.md):
    // the sect's plateau behind it, 13 m over the village, Twin Falls coming off it.
    shelves: [{ pts: AZURE_CLIFF, top: 15.4, face: 3.2, taper: 30, foot: 4.2, apron: 14 }],
    colours: { low: '#66843f', mid: '#97a95c', high: '#8e9a8c', peak: '#dfe7ea', water: '#5fa7b8', fog: '#cfe0e6', skyTop: '#6fa7d8', sun: '#fff4dc' },
    fogFar: 230,
    trees: { kind: 'pine', count: 420, colour: '#2f5a3a' },
    rocks: { count: 120, colour: '#8a918c' },
  },
  blackwindMarsh: {
    seed: 23, amp: 7, scale: 0.022, terrace: 0, waterLevel: 1.6,
    colours: { low: '#3b4637', mid: '#4d5842', high: '#646a5c', peak: '#7a7d72', water: '#27352f', fog: '#6b726c', skyTop: '#4f5754', sun: '#c9cfc4' },
    fogFar: 130,
    light: 1.25,
    trees: { kind: 'dead', count: 260, colour: '#2b2621' },
    rocks: { count: 60, colour: '#4c5048' },
  },
  emberWastes: {
    seed: 37, amp: 16, scale: 0.02, terrace: 0, waterLevel: 2.2, lava: true,
    colours: { low: '#3a2c25', mid: '#4a3a31', high: '#6b5646', peak: '#7d6655', water: '#ff6a1a', fog: '#5a3a30', skyTop: '#6e4234', sun: '#ffb27a' },
    fogFar: 170,
    light: 1.5,
    // A few burnt trunks (trees.ts), never in the lava.
    trees: { kind: 'dead', count: 60, colour: '#1e1a18' },
    rocks: { count: 260, colour: '#2a2320', tall: true },
  },
  frostpeak: {
    seed: 41, amp: 28, scale: 0.016, terrace: 0, waterLevel: 0.6,
    // The heights the monastery stands on, 13 m over Frostmarch Hold, three falls coming off them
    // (docs/map-sheets/frostpeak.md).
    shelves: [{ pts: FROST_CLIFF, top: 14.8, face: 5, taper: 30, foot: 1.8, apron: 14 }],
    colours: { low: '#cfd9df', mid: '#e8eef1', high: '#8d98a0', peak: '#ffffff', water: '#a8d4e6', fog: '#dfe8ee', skyTop: '#6f9fd6', sun: '#ffffff' },
    fogFar: 200,
    trees: { kind: 'snowpine', count: 160, colour: '#2f4a44' },
    rocks: { count: 140, colour: '#7d8890' },
  },
  leviathanCoast: {
    seed: 53, amp: 12, scale: 0.02, terrace: 0, waterLevel: 2.4,
    clearing: 13,
    shelves: [{ pts: LEVIATHAN_CLIFF, top: 15.4, face: 5, taper: 30, foot: 2.9, apron: 60 }],
    colours: { low: '#2f3134', mid: '#5d7a5a', high: '#55595c', peak: '#8a9194', water: '#2d6e8e', fog: '#aab8c0', skyTop: '#5c7d95', sun: '#eef3f5' },
    fogFar: 210,
    trees: { kind: 'pine', count: 120, colour: '#2a4a3a' },
    rocks: { count: 180, colour: '#3e4245', tall: true },
  },
  soulValley: {
    seed: 67, amp: 20, scale: 0.019, terrace: 0, waterLevel: 1.0,
    clearing: 6,
    shelves: [{ pts: SOUL_MOUTH, top: 7, face: 4, taper: 30, foot: 2, apron: 14 }],
    colours: { low: '#453c55', mid: '#5b4d6e', high: '#6f6680', peak: '#9d93b0', water: '#8a6fc0', fog: '#7b6a99', skyTop: '#4e3f6e', sun: '#e3d6ff' },
    fogFar: 150,
    light: 1.25,
    trees: { kind: 'dead', count: 180, colour: '#2a2433' },
    rocks: { count: 160, colour: '#5a526a', tall: true },
  },
  venomJungle: {
    seed: 79, amp: 14, scale: 0.021, terrace: 0, waterLevel: 1.4,
    colours: { low: '#2d5530', mid: '#3f6e36', high: '#566450', peak: '#7a8a70', water: '#3f6e5a', fog: '#6f8a70', skyTop: '#577a60', sun: '#f0ffe0' },
    fogFar: 140,
    light: 1.15,
    trees: { kind: 'broadleaf', count: 520, colour: '#24502a' },
    rocks: { count: 80, colour: '#4d5648' },
  },
  fallenBattlefield: {
    seed: 97, amp: 9, scale: 0.017, terrace: 0, waterLevel: 0.5,
    colours: { low: '#8a7a42', mid: '#b09a55', high: '#7a6a52', peak: '#9a8a70', water: '#5d6f70', fog: '#c9b58a', skyTop: '#c98f5a', sun: '#ffd9a0' },
    fogFar: 220,
    trees: { kind: 'dead', count: 70, colour: '#3a2f25' },
    rocks: { count: 220, colour: '#5f5446' },
  },
  // The eight lands painted onto the big map (2026-10-23), in the colours of their painting.
  willowmere: {
    seed: 113, amp: 6, scale: 0.02, terrace: 0.9, waterLevel: 1.5,
    colours: { low: '#6f9a4a', mid: '#9dbb62', high: '#a7a586', peak: '#d9d5c0', water: '#6aa8b8', fog: '#d8e4dc', skyTop: '#79aedb', sun: '#fff6de' },
    fogFar: 240,
    trees: { kind: 'broadleaf', count: 220, colour: '#4a7a3a' },
    rocks: { count: 50, colour: '#9a968a' },
  },
  redDust: {
    seed: 127, amp: 10, scale: 0.018, terrace: 0, waterLevel: 0.8,
    colours: { low: '#a8834f', mid: '#c49a5e', high: '#9a7a5a', peak: '#c8b090', water: '#6a9aa8', fog: '#d8c4a0', skyTop: '#8ab0d0', sun: '#ffe8c0' },
    fogFar: 220,
    trees: { kind: 'broadleaf', count: 90, colour: '#5a6a34' },
    rocks: { count: 120, colour: '#8a6a4a' },
  },
  kunlun: {
    seed: 131, amp: 15, scale: 0.014, terrace: 0, waterLevel: 0.7,
    // The plateau the fallen sect's castle stands on, its edge a cliff, the falls off it in the east.
    shelves: [{ pts: KUNLUN_EDGE, top: 9.9, face: 4, taper: 30, foot: 1.9, apron: 12 }],
    colours: { low: '#a09a62', mid: '#c2b77a', high: '#6f7478', peak: '#b4b8b8', water: '#7aa0b0', fog: '#d4d4c4', skyTop: '#6f9cc8', sun: '#fff4dc' },
    fogFar: 260,
    trees: { kind: 'pine', count: 80, colour: '#3a5440' },
    rocks: { count: 200, colour: '#6a6c6a', tall: true },
  },
  mirageSands: {
    seed: 149, amp: 13, scale: 0.012, terrace: 0, waterLevel: 0.6,
    colours: { low: '#d0a45e', mid: '#e2bc76', high: '#c08a4a', peak: '#e8cf9a', water: '#4fa6a0', fog: '#ecd6a8', skyTop: '#8ab8dc', sun: '#ffe6b0' },
    fogFar: 250,
    light: 1.05,
    trees: { kind: 'broadleaf', count: 30, colour: '#4f7a3a' },
    rocks: { count: 90, colour: '#a87a4a', tall: true },
  },
  thousandIsles: {
    seed: 157, amp: 11, scale: 0.024, terrace: 0, waterLevel: 3.2,
    colours: { low: '#d8cc9a', mid: '#5f9a52', high: '#5a7a5a', peak: '#8a9a88', water: '#2fa6b0', fog: '#c4e2e4', skyTop: '#5fa6dc', sun: '#fff8e4' },
    fogFar: 240,
    trees: { kind: 'broadleaf', count: 200, colour: '#2f6a3a' },
    rocks: { count: 120, colour: '#7a7a6e' },
  },
  ghostlightFens: {
    seed: 163, amp: 6, scale: 0.022, terrace: 0, waterLevel: 1.7,
    colours: { low: '#5a6a62', mid: '#6f7f74', high: '#7f8a86', peak: '#a4aeaa', water: '#4a6a7a', fog: '#a8b8c0', skyTop: '#5a6a7e', sun: '#dce8f0' },
    fogFar: 120,
    light: 1.3,
    trees: { kind: 'dead', count: 220, colour: '#3a403e' },
    rocks: { count: 60, colour: '#5f6662' },
  },
  cloudpiercer: {
    // The sea of cloud is low misty ground you can walk; the saddle and the spires stand 14 m over it,
    // the gorges between them their cliffs' feet.
    // Its water lies under the lowest of the cloud's ground: there is none to wade, only cloud.
    seed: 173, amp: 9, scale: 0.015, terrace: 0, waterLevel: -0.6,
    clearing: 14.6,
    shelves: [CLOUD_SADDLE, WEST_SPIRE, EAST_SPIRE].map((pts) => ({ pts, top: 14, face: 5, taper: 30, foot: 2.4, apron: 24, closed: true })),
    colours: { low: '#8a948c', mid: '#a8b0ac', high: '#7a8088', peak: '#f4f6f8', water: '#a8d0e4', fog: '#eef2f4', skyTop: '#5f94d0', sun: '#fff8e8' },
    fogFar: 220,
    trees: { kind: 'snowpine', count: 130, colour: '#2f4a44' },
    rocks: { count: 180, colour: '#7a8088', tall: true },
  },
  southernWilds: {
    seed: 181, amp: 12, scale: 0.019, terrace: 0, waterLevel: 1.2,
    colours: { low: '#2f4a26', mid: '#3f5f30', high: '#5a5a42', peak: '#7a7a60', water: '#3f6a5a', fog: '#6a7f60', skyTop: '#5a8060', sun: '#f4ffe0' },
    fogFar: 130,
    light: 1.2,
    trees: { kind: 'broadleaf', count: 560, colour: '#1f4a22' },
    rocks: { count: 90, colour: '#4d5244' },
  },
};

/** A region without a profile of its own walks as the foothills rather than not at all. */
export function landFor(regionId: string): LandProfile {
  return LAND[regionId] ?? LAND.azureFoothills;
}
