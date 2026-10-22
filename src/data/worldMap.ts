import { ELEMENT_COLOR, RANK, VALENCE } from './palette';

/**
 * Where everything sits on the painted world map.
 *
 * The regions already had roads (`neighbours` in map.ts) but no geography: the map was a list. This
 * gives each region a place on a 1000 × 667 canvas, so the world can be drawn and clicked the way
 * Tale of Immortal draws its world — towns you can see, sects on their mountains, roads between.
 *
 * The positions were searched for, not guessed. The road graph cannot be drawn without at least
 * one crossing (it is not planar — a random search over 300,000 layouts never found zero), so the
 * layout is the one with exactly one crossing that also keeps each region roughly where its name
 * says it should be: the frost peaks to the north, the coast to the east, the jungle and the marsh
 * to the south. `worldMap.test.ts` holds it to that one crossing.
 */

export interface MapPoint {
  x: number;
  y: number;
}

export const MAP_WIDTH = 1000;
/** 3 : 2, the painting's own shape, so it fills the box with nothing trimmed. */
export const MAP_HEIGHT = 667;

/** Each region's town (its medallion's centre), or where its land is when nobody lives there. */
export const REGION_POS: Record<string, MapPoint> = {
  // Measured on the big painting (art/world/world-map.png, 2026-10-22, 6144 x 4096 and the same
  // shape as this box, so a point here is (x / 10, y / 6.67) per cent of the painting): each
  // medallion sits on its painted town, or on open ground in front of the land's landmark.
  frostpeak: { x: 500, y: 110 }, // the cliff below the bell tower's gatehouse
  soulValley: { x: 125, y: 137 }, // the violet path below the temple gate
  azureFoothills: { x: 270, y: 243 }, // the village under the waterfalls
  emberWastes: { x: 625, y: 340 }, // the black spire fortress over the lava
  leviathanCoast: { x: 875, y: 213 }, // the harbour gate on the cliff
  blackwindMarsh: { x: 205, y: 430 }, // the house on stilts
  fallenBattlefield: { x: 400, y: 495 }, // the ponds in front of the fallen giant
  venomJungle: { x: 620, y: 583 }, // the clearing among the glowing fungus
};

/**
 * What each region looks like from above, as a wash of colour and a short name for the land.
 *
 * Colours are drawn from the same families the rest of the interface uses (see palette.ts) and
 * stay low in opacity on the map, so a region reads as a tint on the parchment rather than a
 * block of paint.
 */
export const REGION_LOOK: Record<string, { tint: string; land: string }> = {
  frostpeak: { tint: ELEMENT_COLOR.ice, land: 'Peaks' },
  soulValley: { tint: RANK[5], land: 'Valley' },
  azureFoothills: { tint: RANK[2], land: 'Foothills' },
  emberWastes: { tint: ELEMENT_COLOR.fire, land: 'Wastes' },
  leviathanCoast: { tint: ELEMENT_COLOR.water, land: 'Coast' },
  blackwindMarsh: { tint: RANK[1], land: 'Marsh' },
  fallenBattlefield: { tint: VALENCE.neutral, land: 'Battlefield' },
  venomJungle: { tint: RANK[4], land: 'Jungle' },
};

/**
 * Where a sect's gate stands relative to its town, and which way the town's name hangs off its dot.
 *
 * Set per region rather than once, because a single rule put the Valley's gate on top of
 * Frostmarch's name and ran Tidewatch's name off the right-hand edge. `align` is where the label
 * sits relative to the dot: centred under it, or hanging towards the middle of the map when the
 * dot is near an edge.
 */
export const PLACE_LAYOUT: Record<string, { sect: MapPoint; align: 'centre' | 'left' | 'right' }> = {
  // Every gate sits ABOVE its town's dot and every name BELOW it, so the two can never meet; each
  // crest on its sect's own painted halls where the painting has them (the Azure Cloud's on the
  // ridge, the Heavenly Thunder's on the bell tower, the Nine Star's on the temple gate).
  frostpeak: { sect: { x: -18, y: -60 }, align: 'centre' },
  soulValley: { sect: { x: 0, y: -56 }, align: 'centre' },
  azureFoothills: { sect: { x: 25, y: -116 }, align: 'centre' },
  emberWastes: { sect: { x: -65, y: -40 }, align: 'centre' },
  leviathanCoast: { sect: { x: 0, y: -56 }, align: 'right' },
  blackwindMarsh: { sect: { x: -30, y: -50 }, align: 'centre' },
  fallenBattlefield: { sect: { x: 26, y: -56 }, align: 'centre' },
  venomJungle: { sect: { x: 40, y: -45 }, align: 'centre' },
};

/**
 * Where each map's road to the other ends, and its button stands: under the Fallen Battlefield's
 * name on the mortal map, and at the foot of the upper one beside the Sundered Monastery.
 */
export const GATE_TAG: { mortal: MapPoint; upper: MapPoint } = {
  mortal: { x: 350, y: 620 },
  upper: { x: 270, y: 625 },
};

/**
 * Each hunting ground's name tag, shown close up (ui/pages/useMapZoom.ts MAP_DETAIL_ZOOM): on the
 * land it is named for (the Wolf Pass on the snowy cliffs, the Drowning Reach out at sea, the
 * General's Mound on the fallen giant), and clear of every town's name and sect's crest at that
 * zoom. A ground without one is laid out from its walk bearing instead.
 */
export const GROUND_POS: Record<string, MapPoint> = {
  lowerTerraces: { x: 365, y: 230 },
  moonshadowRidge: { x: 240, y: 187 },
  weepingHollow: { x: 225, y: 140 },
  emptyArmoury: { x: 50, y: 110 },
  wolfPass: { x: 420, y: 150 },
  wyrmShelf: { x: 590, y: 60 },
  scorpionFlats: { x: 500, y: 365 },
  salamanderVents: { x: 690, y: 300 },
  tideFlats: { x: 900, y: 290 },
  drowningReach: { x: 945, y: 160 },
  toadShallows: { x: 75, y: 455 },
  blackWater: { x: 150, y: 490 },
  revenantLines: { x: 300, y: 430 },
  generalsMound: { x: 420, y: 445 },
  frogPools: { x: 530, y: 605 },
  mothersNest: { x: 715, y: 600 },
};

/** The default, for anything added later without a layout of its own. */
export const SECT_OFFSET: MapPoint = { x: 26, y: -56 };
