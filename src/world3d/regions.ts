/**
 * What each region looks like to walk through (docs/SPEC.md (M19)).
 *
 * The land is generated, not modelled: every region is a seeded height function (terrain.ts) with
 * the palette and the landforms of its painting (art/regions). The foothills are green terraces
 * under a blue sky; the marsh is black water and dead trees; the wastes are basalt with lava where
 * water would be; and so on. Colours were picked off the paintings.
 */

export type TreeKind = 'pine' | 'snowpine' | 'dead' | 'broadleaf' | 'none';

export interface LandProfile {
  seed: number;
  /** Height of the hills, in metres. */
  amp: number;
  /** How wide a hill is: smaller is broader. */
  scale: number;
  /** Terrace step in metres, 0 for none: the foothills are farmed in steps. */
  terrace: number;
  /** Anything below this is water (or lava). */
  waterLevel: number;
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
    colours: { low: '#5f8c43', mid: '#8fb35a', high: '#8e9a8c', peak: '#dfe7ea', water: '#5fa7b8', fog: '#cfe0e6', skyTop: '#6fa7d8', sun: '#fff4dc' },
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
    colours: { low: '#cfd9df', mid: '#e8eef1', high: '#8d98a0', peak: '#ffffff', water: '#a8d4e6', fog: '#dfe8ee', skyTop: '#6f9fd6', sun: '#ffffff' },
    fogFar: 200,
    trees: { kind: 'snowpine', count: 160, colour: '#2f4a44' },
    rocks: { count: 140, colour: '#7d8890' },
  },
  leviathanCoast: {
    seed: 53, amp: 12, scale: 0.02, terrace: 0, waterLevel: 2.4,
    colours: { low: '#2f3134', mid: '#5d7a5a', high: '#55595c', peak: '#8a9194', water: '#2d6e8e', fog: '#aab8c0', skyTop: '#5c7d95', sun: '#eef3f5' },
    fogFar: 210,
    trees: { kind: 'pine', count: 120, colour: '#2a4a3a' },
    rocks: { count: 180, colour: '#3e4245', tall: true },
  },
  soulValley: {
    seed: 67, amp: 20, scale: 0.019, terrace: 0, waterLevel: 1.0,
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
};

/** A region without a profile of its own walks as the foothills rather than not at all. */
export function landFor(regionId: string): LandProfile {
  return LAND[regionId] ?? LAND.azureFoothills;
}
