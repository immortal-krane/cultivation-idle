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
  // Measured on the owner's painting (art/world/world-map.png, repainted 2026-10-31 from the layout
  // guide at these same spots, and the same shape as this box, so a point here is (x / 10, y / 6.67)
  // per cent of the painting): each medallion sits on its painted town, or on open ground in front
  // of the land's landmark.
  frostpeak: { x: 500, y: 110 }, // the cliff below the bell tower's gatehouse
  soulValley: { x: 125, y: 137 }, // the violet path below the temple gate
  azureFoothills: { x: 270, y: 243 }, // the village under the waterfalls
  emberWastes: { x: 693, y: 290 }, // at the foot of the black spire fortress over the lava
  leviathanCoast: { x: 875, y: 213 }, // the harbour gate on the cliff
  blackwindMarsh: { x: 205, y: 430 }, // the house on stilts
  fallenBattlefield: { x: 400, y: 495 }, // the ponds in front of the fallen giant
  venomJungle: { x: 620, y: 583 }, // the clearing among the glowing fungus
  // The eight lands added to the painting's empty spots (2026-10-23), on their painted towns.
  willowmere: { x: 125, y: 287 }, // the village by the waterwheel
  redDust: { x: 400, y: 307 }, // the walled city with the market tower
  kunlun: { x: 600, y: 170 }, // the miners' camp under the ruined halls
  cloudpiercer: { x: 740, y: 80 }, // the monastery on the saddle
  mirageSands: { x: 640, y: 462 }, // the oasis pagoda
  thousandIsles: { x: 873, y: 385 }, // the harbour on the largest island
  ghostlightFens: { x: 160, y: 533 }, // the town on stilts
  southernWilds: { x: 770, y: 567 }, // the hunters' watchtowers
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
  willowmere: { tint: ELEMENT_COLOR.wood, land: 'Plains' },
  redDust: { tint: ELEMENT_COLOR.earth, land: 'Crossroads' },
  kunlun: { tint: ELEMENT_COLOR.metal, land: 'Highlands' },
  cloudpiercer: { tint: ELEMENT_COLOR.lightning, land: 'Peaks' },
  mirageSands: { tint: ELEMENT_COLOR.earth, land: 'Sands' },
  thousandIsles: { tint: ELEMENT_COLOR.wind, land: 'Isles' },
  ghostlightFens: { tint: RANK[5], land: 'Fens' },
  southernWilds: { tint: RANK[4], land: 'Wilds' },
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
  emberWastes: { sect: { x: -50, y: -44 }, align: 'centre' },
  leviathanCoast: { sect: { x: 0, y: -56 }, align: 'right' },
  // The Ghost Gate's road down is beside the marsh's town, so its name hangs the other way, east.
  blackwindMarsh: { sect: { x: -30, y: -50 }, align: 'left' },
  fallenBattlefield: { sect: { x: 26, y: -56 }, align: 'centre' },
  venomJungle: { sect: { x: 40, y: -45 }, align: 'centre' },
  // The isles' harbour is near the sea's edge: its name hangs toward the land.
  thousandIsles: { sect: { x: 0, y: -56 }, align: 'right' },
};

/**
 * Where each map's road to another ends, and its button stands: east of the Cloudpiercer Peaks on
 * the mortal map (below the map's corner buttons) for the road up, and on the Blackwind Marsh's
 * sinkhole for the road down; at the foot of the Upper Lands' stair beside the Sundered Monastery;
 * and in the roots beside the Ghost Gate at the top of the world below.
 */
export const GATE_TAG: { mortal: MapPoint; mortalDown: MapPoint; upper: MapPoint; upperOn: MapPoint; below: MapPoint; beyond: MapPoint } = {
  mortal: { x: 925, y: 96 },
  mortalDown: { x: 115, y: 470 },
  upper: { x: 190, y: 628 },
  below: { x: 70, y: 60 },
  // Above the Origin's tree at the top of the Upper Lands painting (clear of the map's corner buttons), and
  // beside the Hall of Ruled Daos at the foot of the chart beyond the Dao (data/beyondMap.ts).
  upperOn: { x: 700, y: 28 },
  beyond: { x: 75, y: 505 },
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
  weepingHollow: { x: 205, y: 120 },
  emptyArmoury: { x: 60, y: 195 },
  wolfPass: { x: 390, y: 172 },
  wyrmShelf: { x: 590, y: 60 },
  scorpionFlats: { x: 450, y: 395 },
  salamanderVents: { x: 640, y: 325 },
  tideFlats: { x: 900, y: 290 },
  drowningReach: { x: 945, y: 160 },
  toadShallows: { x: 75, y: 455 },
  blackWater: { x: 110, y: 500 },
  revenantLines: { x: 300, y: 430 },
  generalsMound: { x: 420, y: 445 },
  frogPools: { x: 510, y: 628 },
  mothersNest: { x: 640, y: 648 },
  floodedPaddies: { x: 85, y: 380 },
  willowWeir: { x: 60, y: 245 },
  caravanRoad: { x: 480, y: 262 },
  tollFort: { x: 300, y: 380 },
  ramPastures: { x: 555, y: 158 },
  brokenHalls: { x: 655, y: 160 },
  glassDunes: { x: 700, y: 445 },
  buriedCourt: { x: 520, y: 520 },
  coralShallows: { x: 930, y: 440 },
  pirateCove: { x: 820, y: 465 },
  drownedShrines: { x: 95, y: 585 },
  bridesCauseway: { x: 240, y: 600 },
  cloudLedges: { x: 765, y: 145 },
  longStair: { x: 800, y: 80 },
  huntersTrails: { x: 840, y: 615 },
  giantsHollow: { x: 880, y: 650 },
};

/**
 * The land's own names, lettered on the painting (the owner's ask, 2026-10-23, after a genre map
 * where every peak, lake and ruin is named): the great features always, the small ones once you
 * look closer, and (until they came, 2026-10-23) the lands whose regions were still to come. Each
 * sits on what it names, clear of the towns, crests and hunting grounds.
 */
export interface MapLandmark {
  name: string;
  x: number;
  y: number;
  /** 'major' a range or a sea; 'region' a land still to come; 'minor' something you look closer for. */
  kind: 'major' | 'region' | 'minor';
}

export const MAP_LANDMARKS: MapLandmark[] = [
  { name: 'Snowveil Range', x: 350, y: 33, kind: 'major' },
  { name: 'The Weeping Peaks', x: 112, y: 28, kind: 'major' },
  { name: 'The Azure Sea', x: 915, y: 335, kind: 'major' },

  { name: 'Twin Falls', x: 312, y: 190, kind: 'minor' },
  { name: 'Willow Ferry', x: 220, y: 333, kind: 'minor' },
  { name: 'Thousand Terraces', x: 120, y: 350, kind: 'minor' },
  { name: 'Needle Spires', x: 850, y: 53, kind: 'minor' },
  { name: 'Lone Pine Cape', x: 862, y: 147, kind: 'minor' },
  { name: 'Gate of Dunes', x: 568, y: 420, kind: 'minor' },
  { name: 'Lantern Mere', x: 272, y: 575, kind: 'minor' },
  { name: 'Mistfall Cliff', x: 275, y: 507, kind: 'minor' },
  { name: 'Elder Banyans', x: 880, y: 495, kind: 'minor' },
  { name: 'Turtle Isle', x: 775, y: 398, kind: 'minor' },
];

/** The Upper Lands' own names, on the same terms: the clouds and the isles always, the rest closer. */
export const UPPER_LANDMARKS: MapLandmark[] = [
  { name: 'The Sea of Clouds', x: 420, y: 30, kind: 'major' },
  { name: 'Starfall Isles', x: 92, y: 40, kind: 'major' },

  { name: 'The Dragon’s Spine', x: 170, y: 282, kind: 'minor' },
  { name: 'The Golden Terraces', x: 785, y: 160, kind: 'minor' },
  { name: 'The Hanging Falls', x: 590, y: 560, kind: 'minor' },
  { name: 'The Turquoise Shallows', x: 950, y: 300, kind: 'minor' },
];

/** The default, for anything added later without a layout of its own. */
export const SECT_OFFSET: MapPoint = { x: 26, y: -56 };
