import { ELEMENT_COLOR, RANK, VALENCE } from './palette';

/**
 * Where everything sits on the painted world map.
 *
 * The regions already had roads (`neighbours` in map.ts) but no geography: the map was a list. This
 * gives each region a place on a 1000 × 640 canvas, so the world can be drawn and clicked the way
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
export const MAP_HEIGHT = 640;

/** Each region's centre. */
export const REGION_POS: Record<string, MapPoint> = {
  // Moved onto the painting (art/world/world-map.png) once it existed: each dot now sits on the
  // land it names — the valley on its violet mist, the foothills on the terraces, the marsh on its
  // black water. The second painting was made from a prompt that gave these same spots, and was
  // checked against them with an overlay: every dot still lands on its own land, so none moved. The painting is 1536 × 1024 and fills this box edge to edge, trimming a sliver
  // off the top and bottom, so a point here is (x × 1.536, (y + 13.5) × 1.536) on the painting.
  frostpeak: { x: 500, y: 96 },
  soulValley: { x: 225, y: 118 },
  azureFoothills: { x: 168, y: 282 },
  emberWastes: { x: 660, y: 252 },
  leviathanCoast: { x: 845, y: 330 },
  blackwindMarsh: { x: 150, y: 470 },
  fallenBattlefield: { x: 420, y: 462 },
  venomJungle: { x: 715, y: 518 },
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
  // Every gate sits ABOVE its town's dot and every name BELOW it, so the two can never meet. The
  // first layout put gates beside the dot, and on a phone the gate landed on the name. Raised ten
  // when the pennants became crests, which are larger and touched the medallions below them.
  frostpeak: { sect: { x: 42, y: -44 }, align: 'centre' },
  soulValley: { sect: { x: -26, y: -56 }, align: 'centre' },
  // On the sect's own halls, painted on the terrace above and to the left of the town.
  azureFoothills: { sect: { x: -46, y: -50 }, align: 'centre' },
  emberWastes: { sect: { x: 26, y: -60 }, align: 'centre' },
  leviathanCoast: { sect: { x: 0, y: -56 }, align: 'right' },
  blackwindMarsh: { sect: { x: -26, y: -56 }, align: 'centre' },
  fallenBattlefield: { sect: { x: 26, y: -56 }, align: 'centre' },
  venomJungle: { sect: { x: 26, y: -56 }, align: 'centre' },
};

/** The default, for anything added later without a layout of its own. */
export const SECT_OFFSET: MapPoint = { x: 26, y: -56 };
