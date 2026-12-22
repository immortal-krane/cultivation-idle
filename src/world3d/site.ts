import { REGIONS } from '../data/combat';
import { REGION_MAP_BY_ID } from '../data/map';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_REGION, type SettlementDef, type VenueKind } from '../data/settlements';
import { HALLS } from '../data/ownSect';
import type { Solid } from './controller';
import { landFor, type LandProfile, type Shelf } from './regions';
import { alongSegment, baseHeight, CLEARING, clearingHeight, heightAt, onShelf, slopeAt, WALK_RADIUS, wetness, type Lake, type Pad, type River, type Road, type Shaped } from './terrain';
import { bridgeRoads, layLake, layLavaFlow, layRiver, roadKeep } from './water';
import { FOOTBRIDGE_RISE, fieldCrossings, footbridges, inChannel, layChannels } from './channels';
import { courtyard, GALLERY, STAIR_RUN, UNIT, type PartKind } from './sets';
import { GROUND_RADIUS } from '../data/hunt';
import { anchorAt, laneTo, OUTSKIRTS, plotOf, rad, TOWN_PLANS, BUILT, type DryWay, type Edition, type TownPlan } from './townPlan';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { fallFor, groundsOf, groundSpot, LANDMARK_SIZE, landmarksOf, landmarkSpot, placeSecrets, placeSpots, roadAlong, roadOut, WAYSTONE_RADIUS, wayBearings, type Fall, type GatherSpot, type GroundSpot, type Keep, type LandmarkSpot, type SecretSpot, type Waystone } from './wilds';

/**
 * What stands in each region, and where (docs/SPEC.md (M19), M19.2).
 *
 * A pure layout, like the land: the renderer (SiteScene.tsx) draws what this says, the walking
 * rules bump into what this says is solid, and the tests walk it. Every region is laid out the
 * same way, so they can be compared and trusted:
 *
 * - **The town** at the centre, on levelled ground, its main street running north from the south
 *   entrance where you arrive. Its size is its tier: a village of huts, a town with gates at both
 *   ends, a city behind walls with gatehouses and a cross street. Each venue it has is a building
 *   of its own, with its signboard, facing the street or the square.
 * - **The sect** that holds the region, on a plateau to the north, above the town. Its halls are in
 *   its own colours, and its courtyard holds the thing it is known for: the sword, the bell, the
 *   cauldron, the star array, the coiled serpent, the blood moon. A road climbs to its gate.
 * - **What only that region has:** the harbour's pier and boats, the marsh's houses on stilts, the
 *   wastes' forge chimneys, the battlefield's fallen god, the valley's shrine.
 * - **The wilds** (M19.5, wilds.ts): roads out to a waystone for each neighbouring region, the
 *   region's landmarks, its gathering spots and its secrets.
 *
 * The town is always on a north-south line through the centre, and nothing solid ever stands on it,
 * so you can always walk from where you arrive to the sect's courtyard.
 */

export type PieceKind =
  | 'house' | 'hut' | 'hall' | 'teahouse' | 'restaurant' | 'auction' | 'stall' | 'pagoda'
  | 'gate' | 'arch' | 'wall' | 'gatehouse' | 'lantern' | 'pier' | 'boat' | 'chimney' | 'shrine'
  | 'sword' | 'bell' | 'cauldron' | 'array' | 'serpent' | 'moon' | 'ribs' | 'skull' | 'blade' | 'banner'
  /** A town's well under its small pavilion, and a watchtower (docs/NEW-BUILDINGS-PLACEMENT.md). */
  | 'well' | 'tower'
  /** A prop (docs/PROPS-PLACEMENT.md): barrels, a notice board, a stack of firewood. Scenery: its `model` draws it. */
  | 'prop'
  /** A stone memorial arch over a city's street: three openings between four pillars. */
  | 'paifang'
  /** Stone paving laid over level ground (a square, a landing), and a low kerb along its edge. */
  | 'paving' | 'kerb'
  /** The wilds (M19.5): a waystone at the end of a road out, and the landmarks. */
  | 'waystone' | 'stele' | 'splitStone' | 'oldTree' | 'deadTree' | 'ruin' | 'statue' | 'stones' | 'pool' | 'crater'
  | 'swords' | 'jaw' | 'tideBell' | 'furnace' | 'tallBanner'
  /** A stone bridge carrying a road over a river (water.ts). */
  | 'bridge'
  /** A mill's great waterwheel in its frame over the millrace (townPlan.ts, extras): the frame is drawn here, the wheel turns (MillWheel.tsx). */
  | 'millWheel'
  /** A small arched footbridge carrying a road over a terrace's channel (channels.ts). */
  | 'footbridge'
  /** The building sets (sets.ts): the covered gallery's parts and the stone terrace's. */
  | PartKind
  /** The stairs up to a sect's gate. */
  | 'stairs'
  /** Solid but not drawn: the feet of a gate's pillars, a gatehouse's towers, drawn by their gate. */
  | 'post';

export interface Style {
  roof: string;
  wall: string;
  pillar: string;
  base: string;
  /** Thatch and leaves rather than tiles: a village's roofs. */
  thatch?: boolean;
}

export interface Piece {
  kind: PieceKind;
  x: number;
  z: number;
  /** Lies as it fell or as it grew, half sunk in sand, slope or water, rather than on ground levelled for it: a leviathan's bones, a sea stack, a rock spire. */
  sunk?: boolean;
  /** The ground under it, filled in once the land is shaped. */
  y: number;
  /** Which way its front faces: 0 faces +z (south), PI faces north. */
  rot: number;
  /** Its footprint: width along its front, depth front to back. */
  w: number;
  d: number;
  storeys?: number;
  style: Style;
  /** A venue you will be able to walk into (M19.3). */
  venue?: VenueKind;
  /** Written on its signboard. */
  label?: string;
  /** For a sect's gate: whose emblem hangs on it. */
  sect?: string;
  /** Houses on posts over the marsh. */
  stilts?: boolean;
  /**
   * The model that draws it in place of its kind's own (buildingModels.ts): a house that is an
   * apothecary. It is still a house to everything else: you bump into it and walk round it the same.
   */
  model?: string;
  /** The landmark it is (data/explore.ts), where one kind is drawn differently for each. */
  mark?: string;
  /** A bridge's deck height, which the land under it does not decide. */
  top?: number;
  /** A plank walk long past mending: drawn board by board, some broken and some gone (architecture.ts, wornPier). What you walk on is whole. */
  worn?: boolean;
  /** A humped bridge: how much higher its deck is in the middle than at its ends. */
  rise?: number;
  /** A footbridge's water, under its arch (channels.ts): the channel's own, not the region's. */
  water?: number;
  /** A gallery's end bay (sets.ts): which of its ends its gable closes. */
  gable?: 'in' | 'out';
  /** Stairs: the height at their foot (the end towards +z) and at their head. */
  steps?: { from: number; to: number };
  /** How far the ground falls away under it, at its lowest: a stone foundation is drawn that deep. */
  foot?: number;
  /** A wall running up a hillside: how much higher each length of it stands than its middle, from its -x end. */
  climb?: number[];
  /** Its id in its town's plan (townPlan.ts), where it has one: the same in the Steam game. */
  id?: string;
  /** Too low or too thin to hide you: the camera does not come in for it (controller.ts, Solid). */
  slim?: boolean;
  solid: boolean;
}

/** A named spot: what the heads-up display tells you you are standing by. */
export interface Place {
  name: string;
  x: number;
  z: number;
  /** How close counts as "by it". */
  r: number;
  venue?: VenueKind;
}

/**
 * Where you go in (M19.3): stand within `r` of it and the prompt offers the way in. In front of a
 * venue's building, the middle of the market square, the foot of a sect's main hall.
 */
export interface Door {
  x: number;
  z: number;
  r: number;
  /** What is through it: a venue of the town, or the sect's hall. */
  venue?: VenueKind;
  sect?: string;
  /** The teleportation array: what is through it is everywhere else you have been. */
  teleport?: boolean;
  /** The main hall of the sect you founded: through it is the sect's own page. */
  home?: boolean;
  /** How the prompt names it: "the Auction House". */
  name: string;
  /** The building it is the door of, by its id in the town's plan. */
  of?: string;
  /** Where its keeper stands, where the building's model says (townPlan.ts, anchors). */
  keeper?: { x: number; z: number };
}

/** A walkable surface above the ground, like a pier's deck over the water. */
export interface Deck {
  x: number;
  z: number;
  hw: number;
  hd: number;
  rot: number;
  /** The height of its top. */
  h: number;
  /** A humped deck (a footbridge, channels.ts): this much higher in the middle, easing to `h` at each end. */
  rise?: number;
  /** Stone underfoot (a ruin's platform), where every other deck is planks. */
  stone?: boolean;
}

/** A deck's height at `lz` along it (from its middle): its top, raised by its hump. */
export function deckHeight(d: Deck, lz: number): number {
  const k = Math.min(1, Math.abs(lz) / d.hd);
  return d.h + (d.rise ?? 0) * (1 - k * k);
}

/**
 * Where the people of a seat laid out from the map stand (people.ts), in the region's own metres:
 * each [x, z, the way they face]. A sect on the plan every sect shared has none, and people.ts
 * stands them where that plan has always had them.
 */
export interface SeatStand {
  rivals: number[][];
  head: number[][];
  elder: number[][];
  drill: number[][];
}

export interface Site {
  regionId: string;
  decks: Deck[];
  doors: Door[];
  land: LandProfile & Shaped;
  town: SettlementDef | null;
  sect: { id: string; x: number; z: number; y: number; stand?: SeatStand } | null;
  pieces: Piece[];
  solids: Solid[];
  places: Place[];
  spawn: { x: number; z: number; facing: number };
  /** The way from where you arrive to the sect's courtyard, for the tests to walk. */
  route: { x: number; z: number }[];
  /** How far north the townsfolk walk the main street, where something stands at its head (CITY_PLAN). */
  streetNorth?: number;
  /** And how far south, where the street ends at a wall (CITY_PLAN). */
  streetSouth?: number;
  /** The wilds (M19.5): roads out, landmarks, gathering spots, secrets. */
  waystones: Waystone[];
  landmarks: LandmarkSpot[];
  spots: GatherSpot[];
  secrets: SecretSpot[];
  /** Where the region's monsters roam (M19.6). */
  grounds: GroundSpot[];
  /** A waterfall down the rim, where the land has one (M19.7). */
  fall: Fall | null;
  /** Falls off a cliff inside the land, where the region's map paints them (the foothills' Twin Falls). */
  falls: Fall[];
  /** Trees planted where the region's map paints them (GROVES): which model, where, how big. */
  planted: { model: string; x: number; z: number; scale: number }[];
}

/**
 * How much bigger the buildings are drawn than the layouts below give them (the owner asked for
 * bigger buildings, 2026-10-09). The whole town or sect grows with them, so a street keeps its width
 * and nothing crowds its neighbour; the gates grow by `GATE_SCALE` again.
 */
export const BUILD_SCALE = 1.15;
const GATE_SCALE = 1.35;
/** Half the size of the levelled ground a town stands on, by tier, as laid out and as built. */
const TOWN_BASE = { village: 20, town: 30, city: 42 } as const;
export const TOWN_RADIUS = { village: TOWN_BASE.village * BUILD_SCALE, town: TOWN_BASE.town * BUILD_SCALE, city: TOWN_BASE.city * BUILD_SCALE } as const;
/** How far past its square's ground a planned town's building stands on the land's own height rather than the square's. */
const OWN_GROUND = 45;
const SECT_BASE = 24;
const SECT_RADIUS = SECT_BASE * BUILD_SCALE;
/** How much higher the sect's plateau stands than the town: high enough to look up to. */
const SECT_RISE = 13;
/** Between the town's edge and the sect's gate: the road out, then the stairs up. */
const SECT_GAP = 34;
/** The stairs at the end of the road, up the last of the rise to the sect's gate. */
const STAIR_LENGTH = 18;
const STAIR_SHARE = 0.72;

/** A piece of a town or sect's layout, grown to the size it is built at. */
function grow(p: Piece): Piece {
  return { ...p, x: p.x * BUILD_SCALE, z: p.z * BUILD_SCALE, w: p.w * BUILD_SCALE, d: p.d * BUILD_SCALE };
}

const FACE_EAST = Math.PI / 2;
const FACE_WEST = -Math.PI / 2;
const FACE_NORTH = Math.PI;

/** The region's building style: grey tiles in the foothills, thatch in the marsh, snow at Frostmarch. */
export const TOWN_STYLE: Record<string, Style> = {
  azureFoothills: { roof: '#3b4550', wall: '#ece5d3', pillar: '#8f2b22', base: '#8d8a80' },
  blackwindMarsh: { roof: '#6f6140', wall: '#8a7a5a', pillar: '#4a3a2a', base: '#4a4a40', thatch: true },
  // Cinderforge's black stone, as its map paints the fortress (docs/map-sheets/ember-wastes.md).
  emberWastes: { roof: '#2a2527', wall: '#6a605a', pillar: '#7a2418', base: '#3e3836' },
  frostpeak: { roof: '#dfe7ec', wall: '#d8cfbd', pillar: '#6f2a22', base: '#8d98a0' },
  leviathanCoast: { roof: '#2f4656', wall: '#d9d2c0', pillar: '#7a3a2a', base: '#5a5e62' },
  venomJungle: { roof: '#5e6b3a', wall: '#a08a5c', pillar: '#4a3a22', base: '#4d5648', thatch: true },
  soulValley: { roof: '#2e2a3a', wall: '#cfc8d8', pillar: '#4a3a5a', base: '#5a526a' },
  fallenBattlefield: { roof: '#4a3f33', wall: '#b09a70', pillar: '#6a3a22', base: '#6f6150' },
  willowmere: { roof: '#8a7a4a', wall: '#e6dcc0', pillar: '#7a4a2a', base: '#8a8270', thatch: true },
  redDust: { roof: '#9a3a2a', wall: '#e2c9a0', pillar: '#7a2a1e', base: '#a08a6a' },
  kunlun: { roof: '#5a5f66', wall: '#b8ad98', pillar: '#6a3a2a', base: '#77736a' },
  mirageSands: { roof: '#b0743a', wall: '#ead2a2', pillar: '#8a4a22', base: '#b8996a' },
  thousandIsles: { roof: '#2f6a6a', wall: '#f0e8d4', pillar: '#a04a2a', base: '#8a8a7a' },
  ghostlightFens: { roof: '#3e4a52', wall: '#c4ccc8', pillar: '#3a4a4a', base: '#56605e', thatch: true },
  cloudpiercer: { roof: '#e8ecee', wall: '#e6dccb', pillar: '#a8822a', base: '#9aa0a4' },
  southernWilds: { roof: '#4a3a24', wall: '#9a7a52', pillar: '#5a3a1e', base: '#5a5440', thatch: true },
};

/** The harbour towns, each with a pier out to deep water and boats tied up beside it, by its pier's name. */
const HARBOUR: Record<string, string> = { leviathanCoast: 'Tidewatch Pier', thousandIsles: 'Pearl Quay' };

/**
 * A harbour below its town's cliff (docs/map-sheets/leviathan-coast.md): the bearing its pier was
 * laid on and where it ends, kept as it was before the cliff was raised, and how far out (metres from
 * the town's middle) the stair cut into the face runs: two flights and a landing, down to the pier.
 */
const HARBOUR_CLIFF: Record<string, { a: number; reach: number; flights: [number, number, number, number]; hut: [number, number] }> = {
  leviathanCoast: { a: (10 * Math.PI) / 36, reach: 61.5, flights: [32.5, 42.3, 44.3, 54], hut: [49, 13] },
};

/** Each sect in its own colours. */
export const SECT_STYLE: Record<string, Style> = {
  azureCloud: { roof: '#2f5d8f', wall: '#ece9e1', pillar: '#3a5f86', base: '#a7aaa8' },
  bloodMoon: { roof: '#1d1a1c', wall: '#5b1d1f', pillar: '#8f1f22', base: '#3a3033' },
  hundredPills: { roof: '#3f6f4f', wall: '#e3d6b8', pillar: '#8a5a2b', base: '#8d8266' },
  heavenlyThunder: { roof: '#b8912f', wall: '#e8dcc4', pillar: '#8f2b22', base: '#9a948a' },
  nineStar: { roof: '#22304f', wall: '#d8d4e6', pillar: '#3b3f6b', base: '#6f6c80' },
  myriadBeast: { roof: '#2f5a3a', wall: '#cdbf9a', pillar: '#5a3b22', base: '#6f6a58' },
};

/** What each sect's courtyard holds. */
const SECT_SIGN: Record<string, PieceKind> = {
  azureCloud: 'sword',
  bloodMoon: 'moon',
  hundredPills: 'cauldron',
  heavenlyThunder: 'bell',
  nineStar: 'array',
  myriadBeast: 'serpent',
};

const VENUE_NAME: Record<VenueKind, string> = {
  market: 'Market',
  auction: 'Auction House',
  restaurant: 'Restaurant',
  teahouse: 'Teahouse',
};

/** The kind of building a venue is. The market is a square of stalls, not a building. */
const VENUE_KIND: Record<Exclude<VenueKind, 'market'>, PieceKind> = {
  auction: 'auction',
  restaurant: 'restaurant',
  teahouse: 'teahouse',
};

export function piece(kind: PieceKind, x: number, z: number, rot: number, w: number, d: number, style: Style, extra: Partial<Piece> = {}): Piece {
  return { kind, x, z, y: 0, rot, w, d, style, solid: true, ...extra };
}

/** A straight wall from one point to another, as one solid piece. */
function wall(x1: number, z1: number, x2: number, z2: number, style: Style, low = false): Piece {
  const len = Math.hypot(x2 - x1, z2 - z1);
  // `storeys: 1` marks a low garden wall (a sect's), rather than a city's rampart.
  return piece('wall', (x1 + x2) / 2, (z1 + z2) / 2, Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2, len, 1.2, style, low ? { storeys: 1 } : {});
}

/**
 * The buildings a town has in place of plain houses, and its well (docs/NEW-BUILDINGS-PLACEMENT.md).
 * `houses` is by plot, counting the plain houses along the street in the order they are laid (from
 * the south gate, west side first): the model that draws that house. A town not listed is all houses.
 */
interface TownLook {
  houses?: Record<number, string>;
  /** A well pavilion: on a town's square beside the shrine, beside a village's lane. */
  well?: boolean;
  /** The model that draws a town's hall, on the square's east side. */
  hall?: string;
  /** A village's granary, behind its huts. */
  granary?: boolean;
  /** A watchtower by a village's arch. */
  tower?: boolean;
  /**
   * A city's second row of houses, behind the first, by plot (counted from the south wall, west
   * side first): the model that draws that house.
   */
  back?: Record<number, string>;
  /** A stone memorial arch over a city's main street, just inside its south gate. */
  arch?: boolean;
}
/** Every one of a city's eight back-row plots as one model. */
const allBack = (model: string): Record<number, string> => Object.fromEntries([...Array(8).keys()].map((i) => [i, model]));
const TOWN_LOOK: Record<string, TownLook> = {
  // An apothecary south-east of the square, a pair of shophouses north-west of it, the well by the shrine.
  azureFoothills: { houses: { 1: 'apothecary', 2: 'shophouse' }, well: true },
  // The towns of other climates.
  frostpeak: { houses: { 0: 'snowLodge', 1: 'smithy', 3: 'snowLodge', 4: 'snowLodge' } },
  leviathanCoast: { houses: { 1: 'wineShop', 5: 'inn' } },
  mirageSands: { houses: { 0: 'earthHouse', 2: 'earthHouse', 3: 'earthHouse', 5: 'earthHouse' }, well: true },
  thousandIsles: { houses: { 2: 'shophouse' } },
  cloudpiercer: { houses: { 0: 'snowLodge', 5: 'snowLodge' }, hall: 'mountainTemple' },
  // The villages: their huts are counted the same way, from the arch, west side first. These homes
  // are deeper than a hut (a lodge's steps, a stilt house's ladder, a cottage's porch), and the two
  // middle plots stand right beside the market's stalls, so they take the plots at the ends of the lane.
  blackwindMarsh: { houses: { 4: 'fisherHut' } },
  venomJungle: { houses: { 0: 'bambooHouse', 3: 'bambooHouse', 4: 'bambooHouse' } },
  willowmere: { houses: { 0: 'thatchCottage', 3: 'thatchCottage', 4: 'thatchCottage' }, granary: true },
  kunlun: { houses: { 0: 'snowLodge', 3: 'snowLodge', 4: 'snowLodge' } },
  ghostlightFens: { houses: { 0: 'thatchCottage', 3: 'thatchCottage' }, well: true },
  southernWilds: { houses: { 0: 'bambooHouse', 3: 'bambooHouse', 4: 'bambooHouse' }, tower: true },
  // A hunting town: an inn by the south gate, a smithy off the square, a watchtower at the north gate.
  kingsHunt: { houses: { 0: 'inn', 3: 'smithy', 6: 'watchtower' } },
  // The cities. An inn is too wide for a plot beside a gatehouse's towers, so it takes one a row in.
  // The forge city: a smithy either side of the square, a watchtower in the corner inside the south wall.
  emberWastes: { houses: { 1: 'inn', 2: 'smithy', 5: 'smithy' }, back: { 1: 'watchtower' } },
  // Rammed-earth houses behind the street's tiled ones.
  redDust: { houses: { 0: 'inn', 3: 'wineShop' }, back: allBack('earthHouse'), arch: true },
  // A watchtower inside the wall by each gate.
  ascensionGate: { houses: { 1: 'inn', 2: 'apothecary' }, back: { 1: 'watchtower', 6: 'watchtower' }, arch: true },
  // A bazaar: rows of shophouses down both sides of the street, south and north of the square.
  jadeCourt: { houses: { 1: 'shophouse', 2: 'shophouse', 3: 'wineShop', 6: 'apothecary', 7: 'shophouse', 8: 'shophouse' }, arch: true },
};

/**
 * A model whose plot is not a house's: its width and depth where they differ, and for one narrow
 * enough to stand two to a plot, wall to wall along the street, how far each one's middle stands
 * from the plot's. An inn is wider than a house, and takes a plot with room either side of it; a
 * temple is deeper than a hall, steps and all; a watchtower stands on a small square of its own, and
 * is a tower, not a house, to everything else.
 */
const PLOT_OF: Record<string, { w?: number; d?: number; aside?: number; kind?: PieceKind }> = {
  shophouse: { w: 3.5, aside: 1.95 },
  inn: { w: 10 },
  mountainTemple: { d: 11.5 },
  watchtower: { w: 4.4, d: 4.4, kind: 'tower' },
};

/**
 * A walled city laid out from its place on the world map (docs/map-sheets/red-dust.md), in place of
 * the rule's square: its wall and gates, the great buildings the map paints over its roofs, its
 * venues and shops, and blocks of houses between its streets. Metres as built, the square at the
 * origin, +z south. You still arrive outside the south gate and walk up the main street into the
 * square, where the market's stalls stand as every city's do.
 */
interface CityPlan {
  /** The wall's west, north, east and south lines (round its outline, where it has one). */
  wall: [number, number, number, number];
  /** A wall that follows the rock it stands on, corner to corner, in place of the square: no house stands outside it. */
  outline?: [number, number][];
  /** How much higher than the land round it the city stands, on its own rock (Cinderforge's). */
  rise?: number;
  /** Where you arrive, when it is not outside the south gate, the way you face, and the way you walk to the square from there. */
  spawn?: { x: number; z: number; facing: number; via: [number, number][] };
  /** More ground at the city's height outside its wall: a landing before a gate, a bridgehead. x, z and radius. */
  landings?: [number, number, number][];
  /** A bridge over the city's lava, from `a` (by the gate) to `b`, laid in spans of its model. */
  bridge?: { a: [number, number]; b: [number, number]; width: number; model: string; span: number; name: string };
  /** The lava the map paints, in place of the region's own flow: rivers (points and half-width) and round pools. */
  lava?: { rivers: { points: [number, number][]; hw: number }[]; pools: [number, number, number][] };
  /** The models the houses are drawn by, in turn (the rule's mix where not given). */
  houses?: string[];
  /** Forge chimneys among the houses, glowing at the top: x, z and the way each faces. */
  chimneys?: [number, number, number][];
  /** Each gate: where it stands in the wall, the way its arch runs, its footprint, its model, and the half-width of the way through. */
  gates: { x: number; z: number; rot: number; w: number; d: number; way: number; model?: string }[];
  /** The towers along the wall, facing out. */
  towers: [number, number, number][];
  /** Each tower on level ground of its own, where the land round a square wall rises. */
  towerPads?: boolean;
  /** What draws the towers (Red Dust's wall tower where not given). */
  towerModel?: string;
  /** Where its notice board stands, as built [x, z, rot], when not outside a south gate. */
  board?: [number, number, number];
  /** What stands over the roofs: pagodas, a tower over the market. */
  great: { kind: PieceKind; model?: string; x: number; z: number; rot: number; w: number; d: number; storeys: number }[];
  /** Where each venue stands and which way its door faces. */
  venues: Partial<Record<Exclude<VenueKind, 'market'>, [number, number, number]>>;
  /** Shops on the main street, each drawn by its model. */
  shops: { model: string; x: number; z: number; rot: number; w: number; d: number }[];
  /** The streets, each a line and a width: drawn on the ground, and kept clear of houses. */
  streets: { points: [number, number][]; width: number }[];
  /** Ground no house is built on: the square. */
  open: [number, number, number, number][];
  /** A walled court round a great building, west, north, east and south lines, open in its south wall at `gate`. */
  courts?: { x0: number; z0: number; x1: number; z1: number; gate: number }[];
  /** The rows of houses between the streets: how far south each stands, and which way it faces. */
  rows: [number, number][];
  /** Where a house may stand along a row, west to east, and the gap between two. */
  cols: { from: number; to: number; step: number };
  /** Lanterns hung over the streets. */
  lanterns: [number, number, number][];
  /** The roads out, by the region each leads to: from its gate to where the plain road begins. */
  ways: Record<string, [number, number][]>;
  /** Tracks that lead nowhere else. */
  paths: { points: [number, number][]; width: number }[];
  /** Ponds and pools the map paints: where, and how wide. */
  lakes: [number, number, number][];
  /** The way the tests walk, after the square: along the streets and out of a gate. */
  route: [number, number][];
  /** How far north of the square the townsfolk walk the main street, short of what stands at its head. */
  north: number;
  /** How far south they walk it, where its south end is a wall, not a gate (Cinderforge). */
  south?: number;
}

const CITY_PLAN: Record<string, CityPlan> = {
  // Red Dust City (docs/map-sheets/red-dust.md): wider than it is deep, its south gate a little west
  // of the wall's middle as painted, the two pagodas behind the Market Tower at the square's head.
  redDust: {
    wall: [-70, -44, 96, 42],
    gates: [
      { x: 0, z: 42, rot: 0, w: 20, d: 10, way: 2.4, model: 'cityGate' },
      { x: 40, z: -44, rot: FACE_NORTH, w: 15.5, d: 6.2, way: 2.8 },
      { x: -70, z: 0, rot: FACE_WEST, w: 15.5, d: 6.2, way: 2.8 },
      { x: 96, z: 0, rot: FACE_EAST, w: 15.5, d: 6.2, way: 2.8 },
    ],
    towers: [
      [-70, -44, FACE_NORTH], [96, -44, FACE_NORTH], [-70, 42, 0], [96, 42, 0],
      [-36, -44, FACE_NORTH], [70, -44, FACE_NORTH], [-36, 42, 0], [70, 42, 0],
      [-70, -24, FACE_WEST], [-70, 22, FACE_WEST], [96, -24, FACE_EAST], [96, 22, FACE_EAST],
    ],
    great: [
      { kind: 'pagoda', model: 'cityPagoda', x: 17, z: -31, rot: 0, w: 18, d: 18, storeys: 5 },
      { kind: 'pagoda', model: 'cityPagodaWest', x: -15, z: -32, rot: 0, w: 14, d: 14, storeys: 4 },
      { kind: 'hall', model: 'marketTower', x: 0, z: -15.5, rot: 0, w: 10, d: 10, storeys: 3 },
    ],
    // (The auction house a metre south of where it was, clear of the lane along the courts' fronts.)
    venues: { auction: [31, -11.3, 0], restaurant: [-25, 10.6, FACE_NORTH], teahouse: [25, 10.6, FACE_NORTH] },
    shops: [
      { model: 'inn', x: -12.4, z: 29.6, rot: FACE_EAST, w: 11.8, d: 8.2 },
      { model: 'wineShop', x: 11.4, z: 29.6, rot: FACE_WEST, w: 7.5, d: 5.4 },
    ],
    // (docs/map-sheets/BUILT-REGIONS-FIXES.md, Red Dust 1-4.) The main street from the south gate to
    // the square is 16 m wide. Lanes run either side of the Market Tower to the lane along the
    // pagoda courts' fronts, which carries the old back lane past them: east and west of the
    // courts it keeps its line.
    streets: [
      { points: [[-66, 0], [92, 0]], width: 12 },
      { points: [[0, 40], [0, -8]], width: 16 },
      { points: [[40, -40], [40, 38]], width: 8 },
      { points: [[-36, -40], [-36, 38]], width: 8 },
      { points: [[70, -40], [70, 38]], width: 6 },
      { points: [[-7.5, -8], [-7.5, -23]], width: 4 },
      { points: [[7.5, -8], [7.5, -19.5]], width: 4 },
      { points: [[-66, -23], [-7.5, -23]], width: 4 },
      { points: [[7.5, -19.5], [30, -19.5], [32, -23], [92, -23]], width: 4 },
      { points: [[-66, 22], [92, 22]], width: 6 },
    ],
    // The square; each pagoda's own walled court, and the yard behind the tower between them.
    open: [[-17, -10, 17, 14], [-22.7, -44, -6, -25], [7, -44, 26.4, -21], [-6, -44, 7, -21]],
    courts: [
      { x0: -22.7, z0: -43.5, x1: -6, z1: -25.4, gate: -15 },
      { x0: 7, z0: -43.5, x1: 26.4, z1: -21.4, gate: 17 },
    ],
    rows: [[-38.8, FACE_NORTH], [-30.4, 0], [-17.6, FACE_NORTH], [-10, 0], [9.2, FACE_NORTH], [15.8, 0], [28.2, FACE_NORTH], [36, 0]],
    cols: { from: -68, to: 94, step: 1.4 },
    lanterns: [[-5.6, 37, FACE_EAST], [5.6, 37, FACE_WEST], [-5.6, 24, FACE_EAST], [5.6, 24, FACE_WEST], [-5.6, 17, FACE_EAST], [5.6, 17, FACE_WEST],
      [-30, -3.9, 0], [-50, -3.9, 0], [30, 3.9, FACE_NORTH], [52, 3.9, FACE_NORTH], [76, -3.9, 0],
      [-18.5, -24.6, 0], [-11.5, -24.6, 0], [13.5, -20.6, 0], [20.5, -20.6, 0]],
    ways: {
      fallenBattlefield: [[0, 50], [-5, 58], [8, 72], [14, 88], [3, 100]],
      blackwindMarsh: [[-5, 58], [-40, 60], [-72, 58]],
      azureFoothills: [[-78, 0], [-86, -12], [-92, -30]],
      frostpeak: [[40, -50], [42, -72]],
      emberWastes: [[102, 0]],
      kunlun: [[102, -2], [106, -24]],
    },
    paths: [{ points: [[104, 6], [116, 38], [114, 66]], width: 5 }],
    lakes: [[-100, 98, 10], [89, -103, 9]],
    route: [[0, 1], [40, 1], [40, -52]],
    north: -7,
  },
  // Cinderforge City (docs/map-sheets/ember-wastes.md): a black fortress on a rock in the lava, the
  // Black Keep at its back (the Hundred Pills seat, SEAT_PLAN), its gate in the south-east opening
  // onto the Ember Bridge, which you cross from the bridgehead where you arrive. A small west gate
  // lets the Red Dust and Kunlun roads in.
  emberWastes: {
    wall: [-64, -70, 56, 36],
    outline: [[-55, -62], [-15, -70], [30, -64], [52, -40], [56, 0], [48, 30], [10, 36], [-30, 34], [-58, 20], [-64, -20]],
    rise: 4,
    gates: [
      { x: 30, z: 32.84, rot: Math.atan2(6, 38), w: 16, d: 9, way: 2.4, model: 'fortressGate' },
      { x: -59.5, z: 10, rot: Math.atan2(-40, 6), w: 14, d: 6, way: 2.6 },
    ],
    towers: [[-55, -62, FACE_NORTH], [30, -64, FACE_NORTH], [56, 0, FACE_EAST], [48, 30, 0], [-30, 34, 0], [-64, -20, FACE_WEST]],
    towerModel: 'emberTower',
    // The bridgehead tower at the bridge's far end, beside where you arrive.
    great: [{ kind: 'tower', model: 'emberTower', x: 101, z: 72, rot: Math.atan2(-57, -13), w: 9, d: 9, storeys: 3 }],
    venues: { auction: [32, -12.5, 0], restaurant: [-24, 12.5, FACE_NORTH], teahouse: [16, 12.5, FACE_NORTH] },
    shops: [
      { model: 'inn', x: -34, z: -12.6, rot: 0, w: 11.8, d: 8.2 },
      { model: 'smithy', x: -44, z: 16, rot: FACE_NORTH, w: 8.4, d: 6.8 },
      { model: 'smithy', x: 42, z: -26, rot: FACE_WEST, w: 8.4, d: 6.8 },
    ],
    streets: [
      { points: [[-58, 0], [54, 0]], width: 10 },
      { points: [[0, 34], [0, -23]], width: 10 },
      { points: [[30, 30], [30, 0]], width: 8 },
    ],
    // The square, and the Black Keep's court behind its inner wall (SEAT_PLAN).
    open: [[-14, -10, 14, 10], [-35, -70, 27, -22]],
    // Back to back in pairs, a lane between each pair's fronts.
    rows: [[-9.6, 0], [-16.6, FACE_NORTH], [-26.6, 0], [-33.6, FACE_NORTH], [-43.6, 0], [-50.6, FACE_NORTH], [9.6, FACE_NORTH], [16.6, 0], [26.6, FACE_NORTH]],
    // The notice board on the landing before the Fortress Gate, beside the way in from the bridge.
    board: [28.5, 44, FACE_EAST],
    cols: { from: -62, to: 54, step: 1.4 },
    houses: ['house', 'house', 'apothecary', 'house', 'house', 'house', 'apothecary', 'house'],
    chimneys: [[-50, 16, 0], [42, -33, FACE_WEST], [22, -20, 0], [-12, 22, FACE_NORTH]],
    lanterns: [[-3.9, 30, FACE_EAST], [3.9, 30, FACE_WEST], [-3.9, 18, FACE_EAST], [3.9, 18, FACE_WEST], [-3.9, -18, FACE_EAST], [3.9, -18, FACE_WEST],
      [26.1, 20, FACE_EAST], [33.9, 10, FACE_WEST], [-30, -3.9, 0], [-48, 3.9, FACE_NORTH], [30, -3.9, 0], [46, 3.9, FACE_NORTH]],
    // At the bridge's foot, past the tower: beside it, its black wall filled a third of the first sight.
    spawn: { x: 96, z: 60.6, facing: Math.atan2(-7, -2), via: [[94, 60], [38, 49], [31, 39.5], [30, 28], [30, 1]] },
    landings: [[33, 45, 6.5], [100, 62, 10], [101, 72, 6.5]],
    bridge: { a: [38, 49], b: [94, 60], width: 7, model: 'emberBridge', span: 15, name: 'The Ember Bridge' },
    lava: {
      rivers: [
        // The moat under the south wall.
        { points: [[-67, 27], [-50, 42], [-28, 50], [-4, 52], [12, 52]], hw: 3.5 },
        // The west crack, down towards the region's own flow in the south-west.
        { points: [[-64, 26], [-61, 45], [-57, 60]], hw: 3.5 },
        // Cracks between the spires to the south.
        // (It starts south of the moat, so the gathering spot in the pocket between the moat, the
        // west crack and this one can still be walked to.)
        { points: [[-29, 62], [-33, 70], [-46, 82]], hw: 2.5 },
        { points: [[-40, 120], [-20, 132], [10, 150]], hw: 3 },
        // Under the bridge, channels braided round tongues of dark rock (docs/map-sheets/
        // BUILT-REGIONS-FIXES.md, Ember 3): one runs along the south, three branch north from it
        // under the spans, and the bridge's piers stand on the rock between them. None closes a
        // loop, so every tongue of rock is still joined to the land to the north.
        { points: [[49, 65], [59, 66], [73, 67], [82, 65]], hw: 3 },
        { points: [[49, 65], [46.5, 58], [48, 49], [50, 42]], hw: 2.5 },
        { points: [[59, 66], [59, 60], [60, 52], [62, 44]], hw: 2.5 },
        { points: [[73, 67], [73, 62], [74, 54], [76, 47]], hw: 2.5 },
        { points: [[82, 65], [86, 60], [87, 54], [86, 48]], hw: 2.5 },
      ],
      pools: [],
    },
    ways: {
      redDust: [[-66, 10], [-80, 4], [-96, 0]],
      kunlun: [[-80, 4], [-84, -30], [-76, -62]],
      // Past the Furnace of the First Pill on the low side, so the road's own grade leaves its
      // ground level (it stands where players know it).
      mirageSands: [[94, 66], [86, 80], [56, 80], [44, 90], [14, 94], [-2, 96], [-18, 100]],
    },
    paths: [
      // North from the bridgehead past the Ash Colossus to the obsidian quarry under the cliff.
      { points: [[98, 53], [87, 24], [88, -12], [80, -60], [86, -94]], width: 5 },
    ],
    lakes: [],
    route: [[0, -1], [0, -22]],
    north: -22,
    south: 28,
  },
  // Frostmarch Hold (docs/map-sheets/frostpeak.md): a fortress town walled all round with six towers
  // and a roofed one on its south wall, its south gate where you arrive, a small west gate to the
  // Soul Valley road, a small north gate to the Thunder Stair, and the tall east gatehouse where the
  // Kunlun and Cloudpiercer roads leave. The great lodge on its green in the north-east.
  frostpeak: {
    wall: [-44, -38, 44, 34],
    gates: [
      { x: 0, z: 34, rot: 0, w: 12, d: 5, way: 2.4 },
      { x: -44, z: 8, rot: FACE_WEST, w: 12, d: 5, way: 2.4 },
      { x: 14, z: -38, rot: FACE_NORTH, w: 12, d: 5, way: 2.4 },
      { x: 44, z: 8, rot: FACE_EAST, w: 16, d: 8, way: 2.4, model: 'holdGate' },
    ],
    towers: [[-44, -38, FACE_NORTH], [44, -38, FACE_NORTH], [-44, 34, 0], [44, 34, 0], [22, 34, 0], [-44, -10, FACE_WEST]],
    towerModel: 'holdTower',
    towerPads: true,
    great: [
      { kind: 'tower', model: 'holdTowerRoofed', x: -22, z: 34, rot: 0, w: 8, d: 8, storeys: 3 },
      { kind: 'hall', model: 'greatLodge', x: 27, z: -22, rot: 0, w: 18, d: 12, storeys: 2 },
      { kind: 'shrine', x: -17, z: -3, rot: FACE_EAST, w: 4.4, d: 4.4, storeys: 1 },
    ],
    venues: { restaurant: [-11.5, 24, FACE_EAST], teahouse: [11.5, 24, FACE_WEST] },
    shops: [{ model: 'smithy', x: 31, z: 21, rot: FACE_WEST, w: 8.4, d: 6.8 }],
    houses: ['snowLodge', 'house', 'snowLodge', 'house', 'house'],
    streets: [
      { points: [[0, 32], [0, -10], [14, -36]], width: 8 },
      { points: [[-42, 8], [42, 8]], width: 8 },
    ],
    // The square, and the lodge's green before it with its banners.
    open: [[-10, -10, 10, 12], [14, -14, 40, 2]],
    rows: [[-31, 0], [-21, FACE_NORTH], [20, FACE_NORTH], [28.5, 0]],
    cols: { from: -42, to: 42, step: 1.4 },
    lanterns: [[-3.9, 28, FACE_EAST], [3.9, 28, FACE_WEST], [-3.9, 18, FACE_EAST], [3.9, 18, FACE_WEST], [-20, 4.1, 0], [20, 11.9, FACE_NORTH], [-34, 4.1, 0], [34, 11.9, FACE_NORTH]],
    ways: {
      // (West of the farm homes south of the Hold, which stand where they were.)
      redDust: [[0, 40], [0, 52], [-26, 66], [-44, 88]],
      soulValley: [[-50, 8], [-72, 6], [-90, 6]],
      kunlun: [[52, 8], [66, 20], [86, 36]],
      cloudpiercer: [[66, 20], [80, 2], [96, -10]],
    },
    paths: [],
    lakes: [],
    route: [[0, -1], [0, -10], [14, -34]],
    north: -8,
  },
};

/**
 * The lanes of a town laid out from the map, in metres as built: `main` is the lane through its
 * square, and each other one runs from the square to where the road out to that region begins
 * (wilds.ts lays the roads; a walled town's start at its gates). Each keeps clear of every wall,
 * door and keeper, and of the well.
 */
export const TOWN_LANES: Record<string, Record<string, [number, number][]>> = {
  azureFoothills: {
    main: [[0, 37.5], [0, -36.5]],
    // East between the stalls, then south-east between the apothecary and the tea house.
    redDust: [[3.5, 0.5], [12.5, 1.5], [17, 8], [23.5, 12.3], [30.5, 13.8]],
    // Off the lane's south end.
    blackwindMarsh: [[0, 30], [-6.5, 35]],
    // South-west between the shophouses and the restaurant, then out between the last two houses.
    willowmere: [[-3.5, 7], [-11.5, 13], [-26, 16.2], [-36.5, 16.4]],
  },
};

/** A city laid from its plan (CITY_PLAN), in the town's own frame like every town. */
function layCity(town: SettlementDef, style: Style, regionId: string, c: CityPlan): { pieces: Piece[]; places: Place[] } {
  const pieces: Piece[] = [];
  const places: Place[] = [];
  const look = TOWN_LOOK[regionId];
  const own = (v: number) => v / BUILD_SCALE;
  // A piece written in metres as built, laid in the town's frame (grownTown grows it back).
  const add = (kind: PieceKind, x: number, z: number, rot: number, w: number, d: number, extra: Partial<Piece> = {}) => {
    const p = piece(kind, own(x), own(z), rot, own(w), own(d), style, extra);
    pieces.push(p);
    return p;
  };
  // The market, as every city's: stalls either side of the street through the square.
  if (town.venues.includes('market')) {
    for (const sx of [-6, 6]) for (const sz of [-4, 4]) pieces.push(piece('stall', sx, sz, sx < 0 ? FACE_EAST : FACE_WEST, 3, 2, style, { venue: 'market' }));
    places.push({ name: `${town.name} Market`, x: 0, z: 0, r: 9, venue: 'market' });
  }
  // The wall, open where each gate stands in it.
  const [x0, z0, x1, z1] = c.wall;
  const side = (ax: number, az: number, bx: number, bz: number) => {
    const along = ax === bx ? 'z' : 'x';
    const lo = along === 'x' ? Math.min(ax, bx) : Math.min(az, bz);
    const hi = along === 'x' ? Math.max(ax, bx) : Math.max(az, bz);
    const gaps = c.gates
      .filter((g) => (along === 'x' ? Math.abs(g.z - az) < 0.5 : Math.abs(g.x - ax) < 0.5))
      .map((g) => [(along === 'x' ? g.x : g.z) - g.w / 2 + 0.5, (along === 'x' ? g.x : g.z) + g.w / 2 - 0.5] as const)
      .sort((a, b) => a[0] - b[0]);
    let from = lo;
    for (const [g0, g1] of [...gaps, [hi, hi] as const]) {
      if (g0 > from) pieces.push(along === 'x' ? wall(own(from), own(az), own(g0), own(az), style) : wall(own(ax), own(from), own(ax), own(g0), style));
      from = g1;
    }
  };
  // A wall round the rock: corner to corner, open where a gate stands on a stretch of it.
  const ring = c.outline;
  if (ring) {
    ring.forEach(([ax, az], i) => {
      const [bx, bz] = ring[(i + 1) % ring.length];
      const len = Math.hypot(bx - ax, bz - az);
      const ux = (bx - ax) / len;
      const uz = (bz - az) / len;
      const gaps = c.gates
        .map((g) => ({ g, t: (g.x - ax) * ux + (g.z - az) * uz, off: Math.abs((g.x - ax) * uz - (g.z - az) * ux) }))
        .filter((q) => q.off < 0.5 && q.t > 0 && q.t < len)
        .map((q) => [q.t - q.g.w / 2 + 0.5, q.t + q.g.w / 2 - 0.5] as const)
        .sort((a, b) => a[0] - b[0]);
      let from = 0;
      for (const [g0, g1] of [...gaps, [len, len] as const]) {
        if (g0 > from) pieces.push(wall(own(ax + ux * from), own(az + uz * from), own(ax + ux * g0), own(az + uz * g0), style));
        from = g1;
      }
    });
  } else {
    side(x0, z1, x1, z1);
    side(x0, z0, x1, z0);
    side(x0, z0, x0, z1);
    side(x1, z0, x1, z1);
  }
  // The gatehouses, and the solid stone either side of each one's way through.
  for (const g of c.gates) {
    add('gatehouse', g.x, g.z, g.rot, g.w, g.d, { solid: false, model: g.model });
    const pw = g.w / 2 - g.way;
    for (const s of [-1, 1]) {
      const at = local(g.x, g.z, g.rot, s * (g.way + pw / 2), 0);
      add('post', at.x, at.z, g.rot, pw, g.d);
    }
  }
  for (const [x, z, rot] of c.towers) add('tower', x, z, rot, 8, 8, { model: c.towerModel ?? 'wallTower' });
  for (const g of c.great) add(g.kind, g.x, g.z, g.rot, g.w, g.d, { ...(g.model ? { model: g.model } : {}), storeys: g.storeys });
  for (const [v, at] of Object.entries(c.venues) as [Exclude<VenueKind, 'market'>, [number, number, number]][]) {
    if (!town.venues.includes(v)) continue;
    const [w, d] = v === 'auction' ? [13.8, 10.35] : [8.05, 8.05];
    add(VENUE_KIND[v], at[0], at[1], at[2], w, d, { venue: v, label: VENUE_NAME[v], storeys: v === 'restaurant' ? 1 : 2 });
    places.push({ name: `${town.name} ${VENUE_NAME[v]}`, x: own(at[0]), z: own(at[1]), r: v === 'auction' ? 9 : 7, venue: v });
  }
  for (const s of c.shops) add('house', s.x, s.z, s.rot, s.w, s.d, { model: s.model });
  for (const [x, z, rot] of c.chimneys ?? []) add('chimney', x, z, rot, 2.2 * BUILD_SCALE, 2.2 * BUILD_SCALE);
  // The memorial arch over the main street, inside the south gate, as the rule's cities have it:
  // as much wider than the rule's as its main street is.
  if (look?.arch) {
    const az = 28.4;
    const mainSt = c.streets.find((st) => st.points.every(([x]) => x === 0));
    const k = (mainSt?.width ?? 12) / 12;
    pieces.push(piece('paifang', 0, az, 0, 9 * k, 1.2, style, { solid: false }));
    for (const x of [-4.78, -2.49, 2.49, 4.78]) pieces.push(piece('post', x * k, az, 0, 1.05, 1.05, style));
  }
  // Each court's low wall: its sides and its front, open at its gate. The city's wall is its back.
  for (const ct of c.courts ?? []) {
    // Thinner than a sect's garden wall: a court is squeezed in between the houses and its pagoda.
    const low = (ax: number, az: number, bx: number, bz: number) => pieces.push({ ...wall(own(ax), own(az), own(bx), own(bz), style, true), d: own(0.7) });
    low(ct.x0, ct.z0, ct.x0, ct.z1);
    low(ct.x1, ct.z0, ct.x1, ct.z1);
    low(ct.x0, ct.z1, ct.gate - 3, ct.z1);
    low(ct.gate + 3, ct.z1, ct.x1, ct.z1);
  }
  // The houses: along each row, wherever the plot is clear of the streets, the square and everything
  // already standing, the wall's inside face and its towers included.
  const HW = 8.05;
  const HD = 6.2;
  const taken = pieces.filter((p) => p.kind !== 'lantern').map((p) => {
    const c2 = Math.abs(Math.cos(p.rot));
    const s2 = Math.abs(Math.sin(p.rot));
    const w = p.w * BUILD_SCALE;
    const d = p.d * BUILD_SCALE;
    return { x: p.x * BUILD_SCALE, z: p.z * BUILD_SCALE, hw: (w * c2 + d * s2) / 2, hd: (w * s2 + d * c2) / 2 };
  });
  // Inside a wall round the rock, and far enough in that nothing leans on it.
  const within = (x: number, z: number, hw: number, hd: number) =>
    !ring ||
    [[x - hw, z - hd], [x + hw, z - hd], [x - hw, z + hd], [x + hw, z + hd]].every(([px, pz]) => {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, zi] = ring[i];
        const [xj, zj] = ring[j];
        if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside;
        if (alongSegment(px, pz, { x: xi, z: zi }, { x: xj, z: zj }).d < 3) return false;
      }
      return inside;
    });
  const clearOf = (x: number, z: number, hw: number, hd: number) =>
    within(x, z, hw, hd) &&
    taken.every((t) => Math.abs(x - t.x) >= hw + t.hw + 0.4 || Math.abs(z - t.z) >= hd + t.hd + 0.4) &&
    c.open.every(([ax, az, bx, bz]) => x + hw <= ax || x - hw >= bx || z + hd <= az || z - hd >= bz) &&
    c.streets.every((st) => {
      for (let i = 0; i < st.points.length - 1; i++) {
        const [ax, az] = st.points[i];
        const [bx, bz] = st.points[i + 1];
        const minX = Math.min(ax, bx) - st.width / 2;
        const maxX = Math.max(ax, bx) + st.width / 2;
        const minZ = Math.min(az, bz) - st.width / 2;
        const maxZ = Math.max(az, bz) + st.width / 2;
        if (!(x + hw <= minX || x - hw >= maxX || z + hd <= minZ || z - hd >= maxZ)) return false;
      }
      return true;
    });
  const MODELS = c.houses ?? ['house', 'earthHouse', 'earthHouse', 'house', 'earthHouse', 'apothecary', 'house', 'earthHouse'];
  let n = 0;
  // Packed along each row from its west end: a house wherever one fits, a stride's gap to the next.
  for (const [z, rot] of c.rows) {
    for (let x = Math.max(c.cols.from, x0 + 1.5 + HW / 2); x + HW / 2 <= Math.min(c.cols.to, x1 - 1.5);) {
      if (!clearOf(x, z, HW / 2, HD / 2)) {
        x += 0.5;
        continue;
      }
      add('house', x, z, rot, HW, HD, { model: MODELS[n++ % MODELS.length] });
      taken.push({ x, z, hw: HW / 2, hd: HD / 2 });
      x += HW + c.cols.step;
    }
  }
  for (const [x, z, rot] of c.lanterns) add('lantern', x, z, rot, 0.3 * BUILD_SCALE, 0.3 * BUILD_SCALE, { solid: false });
  const props = dress(pieces, town, look, style);
  // A city with no south gate keeps its notice board where you do come in (as built, so not grown).
  const board = props.find((p) => p.model === 'noticeBoard');
  if (c.board && board) Object.assign(board, { x: c.board[0] / BUILD_SCALE, z: c.board[1] / BUILD_SCALE, rot: c.board[2] });
  pieces.push(...props);
  return grownTown(pieces, places);
}

/**
 * A town laid out from its place on the world map (docs/MORTAL-LANDS-FROM-THE-MAP-PLAN.md), not by the
 * rule for its size: its plan is one hand-edited file (townPlan.ts, towns/), each building by what it
 * is, where it stands in metres as built, and which way it faces. The main lane still runs straight
 * north and south through the market, because the townsfolk walk it (people.ts); everything else
 * stands loosely round it, as painted. A town with a plan has no wall and no gates unless its plan
 * gives them.
 */
function layPlannedTown(town: SettlementDef, style: Style, regionId: string, plan: TownPlan, edition: Edition): { pieces: Piece[]; places: Place[] } {
  const pieces: Piece[] = [];
  const places: Place[] = [];
  const look = TOWN_LOOK[regionId];
  const drawn = (s: { edition: Edition }) => s.edition === 'all' || edition === 'steam';
  // The plan is in metres as built; the town's own frame is grown by BUILD_SCALE afterwards.
  const own = (v: number) => v / BUILD_SCALE;
  // The market square, as a town's: stalls either side of the lane.
  if (town.venues.includes('market')) {
    for (const st of plan.stalls.filter(drawn)) pieces.push(piece('stall', own(st.x), own(st.z), rad(st.rot), 3, 2, style, { venue: 'market', id: st.id }));
    places.push({ name: `${town.name} Market`, x: 0, z: 0, r: 9, venue: 'market' });
  }
  for (const b of plan.buildings.filter(drawn)) {
    const x = own(b.x);
    const z = own(b.z);
    const rot = rad(b.rot);
    const plot = plotOf(b, 1);
    if (b.type === 'hut') pieces.push(piece('hut', x, z, rot, plot.w, plot.d, style, { storeys: 1, model: b.model, id: b.id }));
    else if (b.type === 'shrine') pieces.push(piece('shrine', x, z, rot, plot.w, plot.d, style, { id: b.id }));
    else if (b.type === 'well') pieces.push(piece('well', x, z, rot, plot.w, plot.d, style, { id: b.id }));
    else if (b.type === 'house') {
      // A narrow house stands as a pair, side by side along its own front.
      const sides = plot.aside ? [-plot.aside, plot.aside] : [0];
      for (const side of sides) {
        pieces.push(piece('house', x + Math.cos(rot) * side, z - Math.sin(rot) * side, rot, plot.w, plot.d, style, { storeys: plot.aside ? 2 : 1, model: b.model, id: b.id }));
      }
    } else {
      const big = b.type === 'auction';
      pieces.push(piece(VENUE_KIND[b.type], x, z, rot, plot.w, plot.d, style, { venue: b.type, label: VENUE_NAME[b.type], storeys: big || b.type === 'teahouse' ? 2 : 1, id: b.id }));
      places.push({ name: `${town.name} ${VENUE_NAME[b.type]}`, x, z, r: big ? 9 : 7, venue: b.type });
    }
  }
  // Lanterns down the lane, hung out over it.
  for (const l of plan.lanterns.filter(drawn)) pieces.push(piece('lantern', own(l.x), own(l.z), rad(l.rot), 0.3, 0.3, style, { solid: false, id: l.id }));
  // The square paved, with a kerb round it, open where a lane comes in (BUILT-REGIONS-FIXES.md, Azure 2).
  const sq = plan.square;
  if (sq) {
    pieces.push(piece('paving', own((sq.x0 + sq.x1) / 2), own((sq.z0 + sq.z1) / 2), 0, own(sq.x1 - sq.x0), own(sq.z1 - sq.z0), style, { solid: false }));
    const sides: [string, number, number, number, boolean][] = [['n', sq.x0, sq.x1, sq.z0, true], ['s', sq.x0, sq.x1, sq.z1, true], ['w', sq.z0, sq.z1, sq.x0, false], ['e', sq.z0, sq.z1, sq.x1, false]];
    for (const [side, lo, hi, at, alongX] of sides) {
      const gaps = sq.gaps.filter(([g]) => g === side).map(([, c, w]) => [c - w / 2, c + w / 2]).sort((a, b) => a[0] - b[0]);
      let from = lo;
      for (const [g0, g1] of [...gaps, [hi, hi]]) {
        if (g0 - from > 0.5) {
          const mid = (from + g0) / 2;
          pieces.push(piece('kerb', own(alongX ? mid : at), own(alongX ? at : mid), alongX ? 0 : Math.PI / 2, own(g0 - from), own(0.35), style, { solid: false }));
        }
        from = g1;
      }
    }
  }
  // Dressed by its own list, or by the rule every town is.
  if (plan.props) for (const pr of plan.props.filter(drawn)) pieces.push({ ...prop(pr.model, own(pr.x), own(pr.z), rad(pr.rot), style), id: pr.id });
  else pieces.push(...dress(pieces, town, look, style));
  return grownTown(pieces, places);
}

/** The town: its buildings, in the town's own frame (centre at the origin, north along -z). */
function layTown(town: SettlementDef, style: Style, regionId: string, plan: TownPlan | undefined, edition: Edition): { pieces: Piece[]; places: Place[] } {
  if (plan) return layPlannedTown(town, style, regionId, plan, edition);
  // A walled town or city laid from its map (CITY_PLAN), whatever its size.
  const city = CITY_PLAN[regionId];
  if (city) return layCity(town, style, regionId, city);
  const pieces: Piece[] = [];
  const places: Place[] = [];
  const R = TOWN_BASE[town.tier];
  const G = GATE_SCALE;
  const venues = town.venues.filter((v) => v !== 'market') as Exclude<VenueKind, 'market'>[];
  const hut = town.tier === 'village';
  const stilts = regionId === 'blackwindMarsh';
  const look = TOWN_LOOK[regionId];

  // The market: a square of stalls either side of the street, which runs clear through the middle.
  if (town.venues.includes('market')) {
    const stallX = town.tier === 'village' ? 4.5 : 6;
    const rows = town.tier === 'village' ? [0] : [-4, 4];
    for (const sx of [-stallX, stallX]) for (const sz of rows) pieces.push(piece('stall', sx, sz, sx < 0 ? FACE_EAST : FACE_WEST, 3, 2, style, { venue: 'market' }));
    places.push({ name: `${town.name} Market`, x: 0, z: 0, r: 9, venue: 'market' });
  }

  if (hut) {
    // A village: an arch at the way in, and huts along a short lane.
    pieces.push(piece('arch', 0, R - 2, 0, 5 * G, 0.6 * G, style, { solid: false }));
    for (const x of [-2.2 * G, 2.2 * G]) pieces.push(piece('post', x, R - 2, 0, 0.5 * G, 0.5 * G, style));
    const slots: [number, number, number][] = [
      [-8.5, 9, FACE_EAST], [8.5, 9, FACE_WEST], [-8.5, -3, FACE_EAST], [8.5, -3, FACE_WEST], [-8.5, -13, FACE_EAST], [8.5, -13, FACE_WEST],
    ];
    slots.forEach(([x, z, rot], i) => {
      const v = venues[i];
      // A plain hut may be drawn as something else here: the cottage or stilt house its land builds.
      const model = v ? undefined : look?.houses?.[i - venues.length];
      pieces.push(piece(v ? VENUE_KIND[v] : 'hut', x, z, rot, 6, 5, style, { venue: v, label: v ? VENUE_NAME[v] : undefined, stilts, storeys: 1, model }));
      if (v) places.push({ name: `${town.name} ${VENUE_NAME[v]}`, x, z, r: 6, venue: v });
    });
    // The well beside the lane, between the market and the last huts: the lane itself stays clear,
    // because the way north runs straight up it.
    if (look?.well) pieces.push(piece('well', 3.6, -8, FACE_WEST, 3.6, 3.6, style));
    // The granary behind the huts on the west side, its door and stair towards the lane.
    if (look?.granary) pieces.push(piece('hut', -15, 3, FACE_EAST, 3.9, 5.4, style, { storeys: 1, model: 'granary' }));
    // The watchtower just inside the arch, to one side of the way in.
    if (look?.tower) pieces.push(piece('tower', 8.5, 16.5, 0, 4.4, 4.4, style));
    pieces.push(...dress(pieces, town, look, style));
    return grownTown(pieces, places);
  }

  // A town or a city: gates at both ends of the main street.
  const walled = town.tier === 'city';
  if (walled) {
    const W = R - 2;
    // The walls, with a gap for the street at north and south, and gatehouses over the gaps.
    const gap = 3.6 * G;
    pieces.push(wall(-W, W, -gap, W, style), wall(gap, W, W, W, style), wall(-W, -W, -gap, -W, style), wall(gap, -W, W, -W, style));
    pieces.push(wall(-W, -W, -W, W, style), wall(W, -W, W, W, style));
    for (const z of [W, -W]) {
      pieces.push(piece('gatehouse', 0, z, 0, 10 * G, 4 * G, style, { solid: false }));
      // Its two towers, either side of the arch (the gatehouse model's, buildingModels.ts).
      for (const x of [-4.75 * G, 4.75 * G]) pieces.push(piece('post', x, z, 0, 5.5 * G, 4.6 * G, style));
    }
  } else {
    for (const z of [R - 3, -(R - 3)]) pieces.push(piece('gate', 0, z, z > 0 ? 0 : FACE_NORTH, 5.6 * G, 0.7 * G, style, { solid: false }));
    for (const z of [R - 3, -(R - 3)]) for (const x of [-2.4 * G, 2.4 * G]) pieces.push(piece('post', x, z, 0, 0.7 * G, 0.7 * G, style));
  }

  // The main street: buildings either side, facing it. The venues take the first slots.
  const rows = walled ? [34, 24, 13, -13, -24, -34] : [21, 11, -11, -21];
  const inner = walled ? 10 : 10;
  const slots: [number, number, number][] = [];
  for (const z of rows) slots.push([-inner, z, FACE_EAST], [inner, z, FACE_WEST]);
  const auction = venues.includes('auction');
  const onStreet = venues.filter((v) => v !== 'auction');
  slots.forEach(([x, z, rot], i) => {
    const v = onStreet[i];
    const kind = v ? VENUE_KIND[v] : 'house';
    // A plain house may be drawn as something else here, on a plot of its own size; a narrow one
    // stands as a pair on its plot.
    const model = v ? undefined : look?.houses?.[i - onStreet.length];
    const plot = model ? PLOT_OF[model] : undefined;
    if (plot?.aside) {
      for (const side of [-1, 1]) pieces.push(piece('house', x, z + side * plot.aside, rot, plot.w ?? 7, plot.d ?? 7, style, { storeys: 2, model }));
      return;
    }
    if (plot?.kind) {
      pieces.push(piece(plot.kind, x, z, rot, plot.w ?? 7, plot.d ?? 7, style));
      return;
    }
    pieces.push(piece(kind, x, z, rot, plot?.w ?? 7, plot?.d ?? 7, style, { venue: v, label: v ? VENUE_NAME[v] : undefined, storeys: kind === 'teahouse' ? 2 : 1, model }));
    if (v) places.push({ name: `${town.name} ${VENUE_NAME[v]}`, x, z, r: 7, venue: v });
  });
  // The auction house: the great hall on the square's east side, facing west across it.
  const hallX = walled ? 24 : 15;
  if (auction) {
    pieces.push(piece('auction', hallX, 0, FACE_WEST, 12, 9, style, { venue: 'auction', label: VENUE_NAME.auction, storeys: 2 }));
    places.push({ name: `${town.name} ${VENUE_NAME.auction}`, x: hallX, z: 0, r: 9, venue: 'auction' });
  } else {
    // A town's hall, or the temple that stands for it (a monastery's).
    const plot = look?.hall ? PLOT_OF[look.hall] : undefined;
    pieces.push(piece('hall', hallX, 0, FACE_WEST, plot?.w ?? 10, plot?.d ?? 8, style, { storeys: 1, model: look?.hall }));
  }
  // Across the square, a shrine in a town, a pagoda in a city.
  pieces.push(walled ? piece('pagoda', -hallX, 0, FACE_EAST, 7, 7, style, { storeys: 5 }) : piece('shrine', -hallX + 1, 0, FACE_EAST, 4, 4, style));
  // The well, on the square's west side between the shrine and the first house, clear of the market.
  if (look?.well && !walled) pieces.push(piece('well', -hallX + 3, 5.2, FACE_EAST, 3.6, 3.6, style));
  if (walled) {
    // A city's second row of houses, behind the first; here and there one is something else.
    let plotNo = 0;
    for (const z of [34, 22, -22, -34]) {
      for (const [x, rot] of [[-22, FACE_EAST], [22, FACE_WEST]] as const) {
        const model = look?.back?.[plotNo++];
        const plot = model ? PLOT_OF[model] : undefined;
        if (plot?.kind) pieces.push(piece(plot.kind, x, z, rot, plot.w ?? 8, plot.d ?? 8, style));
        else pieces.push(piece('house', x, z, rot, plot?.w ?? 8, plot?.d ?? 8, style, { model }));
      }
    }
    // The memorial arch over the main street, between the first two rows of houses inside the south
    // gate: its four pillars are what you bump into, and the street runs on under its middle opening.
    if (look?.arch) {
      // The middle opening is wide enough for the townsfolk who walk the street two abreast (people.ts).
      const az = 28.4;
      pieces.push(piece('paifang', 0, az, 0, 9, 1.2, style, { solid: false }));
      for (const x of [-4.78, -2.49, 2.49, 4.78]) pieces.push(piece('post', x, az, 0, 1.05, 1.05, style));
    }
    // And the wastes' forges: chimneys among them, glowing at the top, their fires facing the middle
    // of town, down the lane behind the houses.
    if (regionId === 'emberWastes') for (const [x, z] of [[-30, 28], [30, 28], [-30, -28], [30, -28]]) pieces.push(piece('chimney', x, z, z < 0 ? 0 : Math.PI, 2.2, 2.2, style));
  }
  // Lanterns down the street, hung out over it.
  for (const z of walled ? [30, 18, 7, -7, -18, -30] : [17, 6, -6, -17]) for (const x of [-3.4, 3.4]) pieces.push(piece('lantern', x, z, x < 0 ? FACE_EAST : FACE_WEST, 0.3, 0.3, style, { solid: false }));
  pieces.push(...dress(pieces, town, look, style));
  return grownTown(pieces, places);
}

/**
 * The props a settlement is dressed with (docs/PROPS-PLACEMENT.md), and each one's footprint in
 * metres as it was built (art/blender/props/). They stand by rule, not by list: wine jars beside
 * every restaurant, a notice board outside every gate.
 */
const PROP_SIZE: Record<string, [number, number]> = {
  noticeBoard: [2.6, 1.07], wineJars: [1.94, 1.56], crates: [1.86, 0.99], incenseBurner: [1.4, 1.36], grainSacks: [2.08, 1.08],
  villageWell: [2.76, 1.72], barrels: [1.6, 1.78], herbRackOutdoor: [1.16, 1.12], firewood: [2.76, 0.72], handCart: [3.17, 1.32],
  wheelbarrow: [1.44, 2.21], marketStack: [2.3, 1.33],
  // Out on the farms and the terraces.
  scarecrow: [1.7, 0.87], beehives: [2, 0.7], waterWheel: [3.2, 2.12],
  // In the places of cultivation.
  practiceDummy: [1.1, 1.17], outdoorWeaponRack: [1.84, 0.8], stoneLion: [0.84, 1.08], crackedBell: [3.4, 1.8], stoneBath: [2.51, 1.45], reflectingBasin: [1.73, 1.74],
  // A field, where a region's map paints them (FIELDS).
  fieldPlot: [12.09, 9],
  // The sealed drain gate at the end of Blackwind's plank walk: a stone headwall over a barred arch
  // (art/blender/props/drainGate.py), and the sluice at the head of Willowmere's millrace (sluiceGate.py).
  drainGate: [7.88, 4.3], sluiceGate: [4.86, 1.52],
  // The fallen sect's stones strewn over the Kunlun meadow (docs/map-sheets/kunlun.md, 7).
  brokenPillar: [3.34, 1.64], toppledBlock: [3.5, 2.1], rubbleHeap: [3.28, 2.61],
  // Leviathan Coast's leviathan, offshore, and its sea stacks (docs/map-sheets/leviathan-coast.md, 5 and 7).
  rockSpire: [13.3, 13.28], rockSpireTall: [14.72, 15.06], soulCrack: [2.72, 9.0],
  leviathanSkull: [20.16, 38.0], leviathanRibsWide: [36.9, 21.12], leviathanRibsMid: [26.78, 20.96], leviathanRibsNarrow: [15.58, 20.72], leviathanTail: [6.82, 24.56], seaStack: [13.11, 13.28], seaStackTall: [11.5, 11.51],
  // Nineleaf, the camp in the canopy of the Myriad Venom Jungle (docs/map-sheets/venom-jungle.md, 2 to 7).
  canopyTree: [21.94, 22.44], motherTree: [21.94, 22.44], ropeBridge: [2.24, 30.06], ropeBridgeLong: [2.24, 46.06], steppingStones: [1.96, 10.18],
  // The broken pavilion of the Ghostlight Fens' Drowned Shrines (docs/map-sheets/ghostlight-fens.md).
  brokenPavilion: [7.51, 7.91],
  // A bridgehead at each end of Cloudpiercer's bridges, a stone pillar and lantern either side of the way (docs/map-sheets/cloudpiercer.md).
  bridgehead: [7.2, 1.6],
  // The fallen giant's helm and hand on the Fallen Battlefield, and the war banners up the Way of
  // Banners between them (docs/map-sheets/fallen-battlefield.md).
  giantHelm: [62.2, 38.34], giantHand: [21.11, 43.26], warBanner: [2.13, 1.4],
  // Redcord Watch's great banyans over the Southern Wilds' village, and the Elder Banyan on its roots
  // (docs/map-sheets/southern-wilds.md).
  banyan: [40.84, 41.08], elderBanyan: [46.96, 47.24],
  // Red Dust's cairns and stony ground on the caravan track, and Blackwind's sinkhole on the Moon
  // Water's west shore (art/blender/props/cairn.py, rockOutcrop.py, sinkhole.py).
  cairn: [1.54, 1.5], rockOutcrop: [5.86, 4.51], sinkhole: [18.4, 18.68],
};
/**
 * No settlement has more than this many kinds of prop: each kind costs a little speed, and a street
 * is not a storeroom. Where the rules ask for more, the kinds that show most are kept, in this order.
 */
export const PROP_KINDS = 6;
const PROP_ORDER = ['noticeBoard', 'wineJars', 'crates', 'incenseBurner', 'grainSacks', 'villageWell', 'barrels', 'herbRackOutdoor', 'firewood', 'handCart', 'wheelbarrow', 'marketStack'];

/** What a region's map lays in the land as it is, not on ground levelled for it (Piece.sunk). */
const LANDFORM = new Set(['leviathanSkull', 'leviathanRibsWide', 'leviathanRibsMid', 'leviathanRibsNarrow', 'leviathanTail', 'seaStack', 'seaStackTall', 'rockSpire', 'rockSpireTall', 'soulCrack',
  'canopyTree', 'ropeBridge', 'ropeBridgeLong', 'steppingStones', 'giantHelm', 'giantHand', 'banyan', 'cairn', 'rockOutcrop', 'sinkhole']);
/** How deep a landform is set into the ground, in metres: a rock pillar is modelled from under the earth up, the boulders at its foot lying part buried (a sea stack's break the water instead). */
const BEDDED: Record<string, number> = { rockSpire: 2.2, rockSpireTall: 2.2, seaStack: 1.2, seaStackTall: 1.2 };
/**
 * Props you walk under or over, not into: a rib cage's arches, a tail's bones in the shallows, a
 * crack in the ground, a giant tree's crown and platforms (its trunk is `TRUNK`), a rope bridge
 * overhead, stones across a cascade, a bridgehead's pillars either side of the way.
 */
const OPEN_PROPS = new Set(['leviathanRibsWide', 'leviathanRibsMid', 'leviathanRibsNarrow', 'leviathanTail', 'soulCrack', 'canopyTree', 'ropeBridge', 'ropeBridgeLong', 'steppingStones', 'bridgehead', 'giantHelm', 'banyan']);
/**
 * The Giant's Helm, as what you bump into: its shell's foot all round, a little inside its brim, and
 * no shell across its visor (the front, its +Z), which you walk in through to the hall inside
 * (art/blender/props/giantHelm.py: the shell 60 m by 36 m at its foot, the visor 16 m wide and its
 * frame 1.4 m more each side).
 */
const HELM = { a: 29.6, b: 17.6, visor: 9.4, post: 3.2 };
/** The posts round the Giant's Helm's shell, standing `x`, `z` at `rot`. */
function helmShell(x: number, z: number, rot: number): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  const n = 60;
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n;
    const lx = HELM.a * Math.cos(t);
    const lz = HELM.b * Math.sin(t);
    if (lz > 0 && Math.abs(lx) < HELM.visor + HELM.post / 2) continue;
    out.push({ x: x + lx * Math.cos(rot) + lz * Math.sin(rot), z: z - lx * Math.sin(rot) + lz * Math.cos(rot) });
  }
  return out;
}
/** What you bump into under a giant tree: its trunk, this wide. */
const TRUNK: Record<string, number> = { canopyTree: 3.6, motherTree: 3.6, banyan: 7, elderBanyan: 8 };
/** How wide a giant tree's lower platform is, 8 m up: what of it could meet a roof beside it. */
const PLATFORM: Record<string, number> = { canopyTree: 12.4, motherTree: 12.4, banyan: 8, elderBanyan: 9 };
/**
 * The Elder Banyan (art/blender/banyan.py): its six root buttresses, walls
 * of root from beside its trunk out across the ground, the first along the model's +X and the rest
 * every 60 degrees; the trail runs in and out between them.
 */
const ELDER_ROOTS = { from: 4.2, to: 14, wide: 1.2 };
/** A piece as it meets what is built beside it: a giant tree by its lower platform, not its crown 20 m up. */
export function builtReach(p: Piece): Piece {
  const w = p.model ? PLATFORM[p.model] : undefined;
  return w ? { ...p, w, d: w } : p;
}
/**
 * Pieces that are one thing where they meet: a rope bridge rests on the platforms of the trees it
 * hangs between, and the Giant's Helm's shell is one wall all round (HELM).
 */
export function meets(a: Piece, b: Piece): boolean {
  const bridge = (p: Piece) => !!p.model?.startsWith('ropeBridge');
  const tree = (p: Piece) => !!p.model && !!PLATFORM[p.model];
  const shellOf = (p: Piece) => p.id?.match(/^(.*)\.shell\d+$/)?.[1];
  return (bridge(a) && tree(b)) || (bridge(b) && tree(a)) || (!!shellOf(a) && shellOf(a) === shellOf(b));
}

function prop(model: string, x: number, z: number, rot: number, style: Style): Piece {
  const [w, d] = PROP_SIZE[model];
  return piece('prop', x, z, rot, w, d, style, { model });
}

/**
 * A settlement's props, in the town's own frame before it is grown. Each stands against a wall or at
 * a corner, clear of the street the townsfolk walk, of every door, and of where the keepers stand
 * (a venue's keeper stands to the right of its door, a market's behind its first stall: people.ts).
 */
function dress(pieces: Piece[], town: SettlementDef, look: TownLook | undefined, style: Style): Piece[] {
  const out: Piece[] = [];
  const village = town.tier === 'village';
  const city = town.tier === 'city';
  /** Beside a building: `lx` along its front (its right is +), `lz` out from its middle (its front is +). */
  const beside = (p: Piece, lx: number, lz: number, model: string, turn = 0) => {
    const at = local(p.x, p.z, p.rot, lx, lz);
    out.push(prop(model, at.x, at.z, p.rot + turn, style));
  };
  // A notice board where you arrive, just outside the way in and to one side of it, facing the road:
  // inside, the gate's pillars and the first building's steps leave it no room to be read.
  const R = TOWN_BASE[town.tier];
  if (village) out.push(prop('noticeBoard', -5, R + 0.3, FACE_EAST, style));
  else if (city) out.push(prop('noticeBoard', 8.5, R + 3.2, FACE_WEST, style));
  else out.push(prop('noticeBoard', 5.6, R + 0.6, FACE_WEST, style));
  for (const p of pieces) {
    const front = p.d / 2;
    // Wine jars to the left of a restaurant's door (its host stands to the right).
    if (p.venue === 'restaurant') beside(p, -(p.w / 2 - 0.8), front + 1.6, 'wineJars');
    // Barrels and a hand cart before an inn.
    if (p.model === 'inn') {
      beside(p, -(p.w / 2 - 1.2), front + 1.5, 'barrels');
      beside(p, p.w / 2 - 2.2, front + 1.9, 'handCart');
    }
    if (p.model === 'apothecary') beside(p, -(p.w / 2 - 0.9), front + 1.4, 'herbRackOutdoor');
    if (p.model === 'smithy') beside(p, p.w / 2 - 1.7, front + 1.3, 'firewood');
    // An incense burner before a town's shrine. (A temple has its own, on its platform.)
    if (p.kind === 'shrine') beside(p, 0, front + 1.6, 'incenseBurner');
  }
  if (!village && town.venues.includes('market')) {
    // Goods behind the east stalls, and a trader's wares behind a west one in a city. Not behind the
    // first stall (the north-west one): the stallholder stands there.
    out.push(prop('crates', 7.8, 4, FACE_WEST, style), prop('grainSacks', 7.8, -4, FACE_WEST, style));
    if (city) out.push(prop('marketStack', -7.8, 4, FACE_EAST, style));
  }
  if (village) {
    // The plain well where the pavilion would stand, in a village that has none.
    if (!look?.well) out.push(prop('villageWell', 3.6, -8, FACE_WEST, style));
    // Firewood against the south wall of the last hut on the west side, a wheelbarrow left beside it.
    out.push(prop('firewood', -8.5, -8.4, 0, style), prop('wheelbarrow', -5.2, -8.6, 0.4, style));
  }
  const kept = new Set(PROP_ORDER.filter((m) => out.some((p) => p.model === m)).slice(0, PROP_KINDS));
  return out.filter((p) => kept.has(p.model!));
}

/** A town as built: every piece and place grown by BUILD_SCALE. */
function grownTown(pieces: Piece[], places: Place[]): { pieces: Piece[]; places: Place[] } {
  return {
    pieces: pieces.map(grow),
    places: places.map((p) => ({ ...p, x: p.x * BUILD_SCALE, z: p.z * BUILD_SCALE, r: p.r * BUILD_SCALE })),
  };
}

/** The sect: its gate, walls and halls, and its signature in the courtyard, in its own frame. */
/** A sect's front gate built as its map paints it, in place of the gate every sect shared. */
const SECT_GATE: Record<string, string> = {
  // The Gate of Wailing, closing the sightline up the valley (docs/map-sheets/soul-valley.md, 1).
  nineStar: 'soulGate',
  // Two living jungle trees with a serpent up each (docs/map-sheets/venom-jungle.md), on the shared gate's own plot.
  myriadBeast: 'beastGate',
};

/**
 * Where a gate of its own keeps its posts and its pair of stone lions, across and out, where the shared
 * gate's places would be inside its stone: the lions sit before it, either side of the way.
 */
const GATE_STAND: Record<string, { post?: number; lion?: readonly [number, number] }> = {
  soulGate: { post: 5, lion: [5.2, SECT_BASE + 2.6] },
};

function laySect(sectId: string): Piece[] {
  const style = SECT_STYLE[sectId] ?? SECT_STYLE.azureCloud;
  const name = SECT_BY_ID[sectId]?.name ?? 'Sect';
  const R = SECT_BASE - 1;
  const G = GATE_SCALE;
  const gateModel = SECT_GATE[sectId];
  const stand = { post: 2.8 * G, lion: [2.8 * G, R + 0.3] as const, ...(gateModel ? GATE_STAND[gateModel] : {}) };
  const out: Piece[] = [
    piece('gate', 0, R - 1, 0, 6.4 * G, 0.8 * G, style, { solid: false, sect: sectId, label: name, ...(gateModel ? { model: gateModel } : {}) }),
    ...[-stand.post, stand.post].map((x) => piece('post', x, R - 1, 0, 0.8 * G, 0.8 * G, style)),
    // A low wall round the compound, open at the gate.
    wall(-R, R, -3.4 * G, R, style, true), wall(3.4 * G, R, R, R, style, true), wall(-R, -R, R, -R, style, true), wall(-R, -R, -R, R, style, true), wall(R, -R, R, R, style, true),
    piece('hall', 0, -12, 0, 18, 11, style, { storeys: 2, label: name }),
    piece('hall', -14, 0, FACE_EAST, 10, 7, style, { storeys: 1 }),
    piece('hall', 14, 0, FACE_WEST, 10, 7, style, { storeys: 1 }),
    piece('pagoda', -16, -16, 0, 6, 6, style, { storeys: 5 }),
    piece(SECT_SIGN[sectId] ?? 'sword', 0, 1, 0, 6, 6, style),
  ];
  for (const z of [7, 12, 17]) for (const x of [-3.2, 3.2]) out.push(piece('lantern', x, z, x < 0 ? FACE_EAST : FACE_WEST, 0.3, 0.3, style, { solid: false }));
  out.push(...sectProps(style));
  // A pair of stone lions guarding the gate, before its posts, looking out along the road: no wider
  // than the posts, so the way in and the path along the wall stay as open as they were.
  for (const s of [-1, 1]) out.push(prop('stoneLion', s * stand.lion[0], stand.lion[1], 0, style));
  return out.map(grow);
}

/** Where the disciples of a sect drill in its courtyard, in its own frame (people.ts stands them here). */
export const DRILL_SPOTS: [number, number][] = [[-8, 14], [8, 14], [-8.5, 6], [8.5, 6]];

/**
 * What a sect keeps in its courtyard (docs/PROPS-PLACEMENT.md): a practice dummy in front of three of
 * the four disciples who drill there, so each has something to strike at; a weapon rack against the
 * south wall of the east hall; and a bronze burner either side of the main hall's steps, clear of its
 * door and of the elders who stand by it.
 */
function sectProps(style: Style): Piece[] {
  const out: Piece[] = [];
  for (const [x, z] of DRILL_SPOTS.slice(0, 3)) out.push(prop('practiceDummy', x - Math.sign(x) * 1.9, z, x < 0 ? FACE_WEST : FACE_EAST, style));
  out.push(prop('outdoorWeaponRack', 13.5, 6.1, 0, style));
  for (const x of [-7.6, 7.6]) out.push(prop('incenseBurner', x, -4.9, 0, style));
  return out;
}

/** The ground each of a seat's models stands on, across and deep, in metres (buildingModels.ts, EAVES_OF). */
const SEAT_SIZE = {
  gateHall: [25.4, 13], greatPagoda: [12.6, 12.6], sectPavilion: [10.2, 8], stoneTower: [6, 6], pineKnoll: [11, 11],
  // The Blood Moon Palace (docs/map-sheets/blackwind-marsh.md), at the sizes the map paints.
  moonGate: [16, 3.2], palaceHall: [30, 18], palaceTower: [7, 7], palaceSideHall: [14, 8], bloodAltar: [10, 7],
  // The Hundred Pills seat inside Cinderforge's Black Keep (docs/map-sheets/ember-wastes.md).
  blackKeep: [22, 22], emberHall: [12, 8], gatehouse: [10, 4],
  // The Heavenly Thunder seat over Frostmarch Hold (docs/map-sheets/frostpeak.md).
  thunderGate: [18, 7], thunderBellTower: [12, 12], thunderHall: [16, 10],
} as const;
type SeatModel = keyof typeof SEAT_SIZE;
/** One span of a seat's lantern bridge: its model is this long, and the bridge is as many as it needs. */
const BRIDGE_SPAN = 10;

/**
 * A sect's seat laid out from its place on the world map (docs/MORTAL-LANDS-FROM-THE-MAP-PLAN.md), not
 * on the plan every sect shared: the large buildings the map paints, at the size it paints them,
 * where it paints them. Everything is in the region's own metres as built, north along -z.
 *
 * The gate hall is the sect's main hall and the way in: you go into the hall at its front, and walk
 * under its arch to the court behind. What a sect has always had is kept: its signature in the
 * court, its head and elders by the hall's door, its disciples at drill with their dummies and
 * their rack, the burners either side of the door, the lanterns along the way.
 */
interface SeatPlan {
  /** The way in, which you walk through: by default the gate hall, which is also the hall you go into. */
  gateHall: { x: number; z: number };
  /** What draws the way in, and how wide its way through is either side of its middle, when it is not the gate hall. */
  gate?: { model: SeatModel; way: number };
  /** The hall you go into, when it is not the way in: it carries the sect's name. */
  door?: { model: SeatModel; x: number; z: number; storeys: number };
  /** The middle of the court, where the sect's signature stands: straight north of the town unless the map puts it elsewhere. */
  at?: { x: number; z: number };
  /** How much higher than the town the seat stands (SECT_RISE unless given). */
  rise?: number;
  /** Raised ground the seat stands on out of its water: square pads, x, z and half their side. */
  island?: [number, number, number][];
  /** Its walls, each from one end to the other, standing clear of the towers at their ends. */
  walls?: [number, number, number, number][];
  /** A bridge on posts from the shore by the seat (`a`) to the shore by the town, in place of the road and stairs up. */
  bridge?: { a: [number, number]; b: [number, number]; width: number; /** Where the lane from the square to its foot bends, round what stands in the straight way. */ lane?: [number, number][] };
  /** A stone quay along the foot of the seat's wall, from the bridge's foot (`a`) to the way in (`b`), a low kerb on its water side. */
  quay?: { a: [number, number]; b: [number, number]; width: number };
  /** Low rocky spits out into the water along the seat's shore, so it never runs straight: x, z and radius. */
  margin?: [number, number, number][];
  /** A plank walk on posts from the bridge's town foot round the shore to a gate at its end: where it runs, and what stands there. */
  planks?: { points: [number, number][]; end: { x: number; z: number; rot: number; model: string; name: string } };
  /** The water the map paints round the seat, in place of the region's river: round lakes, x, z and radius. */
  lakes?: [number, number, number][];
  /** The other buildings, each by the model that draws it. */
  built: { kind: PieceKind; model: SeatModel; x: number; z: number; rot: number; storeys: number }[];
  /** The great pine on its knoll, and what the heads-up display calls it. */
  knoll?: { x: number; z: number; name: string };
  lanterns: [number, number][];
  /** Each disciple at drill: x, z and the way they face. The first three have a dummy in front of them. */
  drill: [number, number, number][];
  rack: [number, number, number];
  rivals: [number, number][];
  head: [number, number];
  elders: [number, number][];
  /** Level paths on the seat's ground, besides the way to the gate hall's front. */
  paths: { a: [number, number]; b: [number, number]; width: number }[];
  /**
   * A road out that the map draws from the seat, not up from the town: by the region it leads to,
   * the points it runs through on its way to that region's road stone.
   */
  ways?: Record<string, [number, number][]>;
  /** The garden's stream: from a pond, down past the hall, to where the cliff's falls part. */
  stream?: { pond: [number, number, number]; pts: [number, number][] };
  /** A seat inside its city's wall (CITY_PLAN): reached up the city's own street, with no road or stair of its own. */
  inCity?: boolean;
}
const SEAT_PLAN: Record<string, SeatPlan> = {
  // The Heavenly Thunder monastery on its shelf over Frostmarch Hold (docs/map-sheets/frostpeak.md):
  // in through the gatehouse at the head of the Thunder Stair, the court with the bell in its middle,
  // the main hall and the hall of rites either side of it facing in, the Bell Tower at its back,
  // whose door is the way into the sect.
  frostpeak: {
    gateHall: { x: 13, z: -77 },
    gate: { model: 'thunderGate', way: 2.6 },
    door: { model: 'thunderBellTower', x: 0, z: -110, storeys: 3 },
    built: [
      { kind: 'hall', model: 'thunderHall', x: -25, z: -93, rot: FACE_EAST, storeys: 2 },
      { kind: 'hall', model: 'thunderHall', x: 27, z: -93, rot: FACE_WEST, storeys: 2 },
    ],
    lanterns: [[10, -84], [16, -84], [10, -94], [16, -94]],
    drill: [[-14, -84, FACE_EAST], [-6, -84, FACE_WEST], [-14, -91, FACE_EAST], [-6, -91, FACE_WEST]],
    rack: [-12, -79.5, 0],
    rivals: [[4, -88], [8, -88], [4, -82], [8, -82]],
    head: [-4.3, -102],
    elders: [[4.3, -102], [-7.5, -101.6]],
    paths: [{ a: [0, -102], b: [0, -99], width: 3 }],
  },
  // The Azure Cloud seat on its shelf over Cloudrest (docs/map-sheets/azure-foothills.md): the gate
  // hall at the front, the court behind it, the pagoda and the two pavilions to the east, the two
  // stone towers to the west where the Soul Valley road comes up, the pine on its knoll behind.
  azureFoothills: {
    gateHall: { x: 0, z: -77 },
    built: [
      { kind: 'pagoda', model: 'greatPagoda', x: 44, z: -92, rot: FACE_WEST, storeys: 3 },
      // (Each stands clear of a gathering spot that was there first: PINNED.)
      { kind: 'hall', model: 'sectPavilion', x: 41, z: -72.5, rot: FACE_WEST, storeys: 1 },
      { kind: 'hall', model: 'sectPavilion', x: 84, z: -67, rot: FACE_WEST + 0.45, storeys: 1 },
      { kind: 'tower', model: 'stoneTower', x: -60, z: -70.5, rot: 0, storeys: 3 },
      { kind: 'tower', model: 'stoneTower', x: -53.5, z: -57.6, rot: FACE_NORTH, storeys: 3 },
    ],
    knoll: { x: -32, z: -128, name: 'The Pine on the Knoll' },
    lanterns: [[5.6, -65.8], [-5.6, -65.8], [3.7, -86.5], [-3.7, -86.5], [3.7, -103.5], [-3.7, -103.5]],
    drill: [[-29, -96, FACE_EAST], [-19, -96, FACE_WEST], [-29, -103, FACE_EAST], [-19, -103, FACE_WEST]],
    rack: [-24, -108.5, 0],
    rivals: [[-6.3, -97.8], [6.3, -97.8], [-5.5, -87.5], [5.5, -87.5]],
    head: [-4.3, -69.2],
    elders: [[4.3, -69.2], [-7, -68.9]],
    paths: [
      // Under the arch into the court, as far as the sect's sword.
      { a: [0, -68.4], b: [0, -90], width: 4 },
      // From the court across the stream to the pagoda's stair.
      { a: [4.5, -89.5], b: [36, -92], width: 3 },
    ],
    // The road to Soul Valley leaves from the gate hall's front and runs west between the towers,
    // as the map draws it. It no longer climbs the cliff from the village: the stair is the way up.
    ways: { soulValley: [[-12, -66.5], [-30, -64.3], [-48, -65], [-65, -62.8], [-80, -65.6]] },
    stream: { pond: [30, -117, 4.2], pts: [[30, -117], [23, -104], [19.5, -92], [18.2, -80], [16.5, -70], [9, -64], [-3, -61.2]] },
  },
  // The Blood Moon Palace on its island in the Moon Water, north-west of Reedmoor Landing
  // (docs/map-sheets/blackwind-marsh.md): in through the moon gate from the lantern bridge, the court,
  // the main hall behind it and the blood altar behind that, a side hall either side of the court,
  // the disciples' halls at the back, four towers on the wall. The map's distances at 0.7.
  blackwindMarsh: {
    at: { x: -74, z: -60 },
    rise: 0.6,
    gateHall: { x: -74, z: -42 },
    gate: { model: 'moonGate', way: 3.2 },
    door: { model: 'palaceHall', x: -74, z: -84, storeys: 3 },
    island: [[-94, -72, 34], [-54, -72, 34]],
    walls: [
      [-108, -42, -82.6, -42], [-65.4, -42, -40, -42],
      [-112, -46, -112, -72], [-112, -80, -112, -103], [-36, -46, -36, -72], [-36, -80, -36, -103],
      [-111.4, -103, -36.6, -103],
    ],
    // The bridge lands beside the east tower, not in front of the moon gate, so the water before the
    // gate lies open for the moon; a stone quay runs from its foot along the wall to the gate
    // (docs/map-sheets/BUILT-REGIONS-FIXES.md, Blackwind 2 and 3).
    bridge: { a: [-44, -36], b: [-30, -6], width: 3.2, lane: [[-4, 4], [-14, 3.2]] },
    quay: { a: [-46, -37.5], b: [-74, -37.5], width: 4 },
    // The shore west of the gate breaks into low rocky spits where the reeds grow (Blackwind 1).
    margin: [[-123, -31, 3], [-117, -29, 4.5], [-110, -31.5, 2.5], [-103, -28.5, 5], [-96, -31, 3], [-90, -29.5, 3.5]],
    // From a plank junction at the bridge's town foot, round the south shore of the Moon Water to the
    // sealed drain gate in the far west: the way down to the Ghost Gate Hollow, closed until the Below
    // can be walked (Blackwind 4).
    planks: {
      points: [[-30, -3], [-38, 8], [-38, 28], [-44, 44], [-52, 58], [-66, 70], [-92, 76], [-118, 68], [-131, 55]],
      end: { x: -135, z: 51, rot: Math.atan2(1, 1), model: 'drainGate', name: 'The Sealed Drain Gate' },
    },
    lakes: [[-74, -18, 20], [-48, -16, 13], [-108, -16, 20], [-145, -40, 12], [-92, 14, 20], [-60, 20, 14], [-128, 16, 16]],
    built: [
      { kind: 'tower', model: 'palaceTower', x: -112, z: -42, rot: 0, storeys: 2 },
      { kind: 'tower', model: 'palaceTower', x: -36, z: -42, rot: 0, storeys: 2 },
      { kind: 'tower', model: 'palaceTower', x: -112, z: -76, rot: FACE_EAST, storeys: 2 },
      { kind: 'tower', model: 'palaceTower', x: -36, z: -76, rot: FACE_WEST, storeys: 2 },
      { kind: 'hall', model: 'palaceSideHall', x: -100, z: -60, rot: FACE_EAST, storeys: 1 },
      { kind: 'hall', model: 'palaceSideHall', x: -48, z: -60, rot: FACE_WEST, storeys: 1 },
      { kind: 'hall', model: 'palaceSideHall', x: -100, z: -96, rot: 0, storeys: 1 },
      { kind: 'hall', model: 'palaceSideHall', x: -48, z: -96, rot: 0, storeys: 1 },
      { kind: 'hall', model: 'bloodAltar', x: -74, z: -97.5, rot: 0, storeys: 1 },
    ],
    lanterns: [[-70, -46.5], [-78, -46.5], [-70, -70], [-78, -70]],
    drill: [[-104, -76, FACE_EAST], [-96, -76, FACE_WEST], [-104, -83, FACE_EAST], [-96, -83, FACE_WEST]],
    rack: [-94, -86, FACE_EAST],
    rivals: [[-82, -54], [-66, -54], [-82, -68], [-66, -68]],
    head: [-78, -72.6],
    elders: [[-70, -72.6], [-84, -72.4]],
    paths: [
      // In under the moon gate to the moon in the court, and on from it to the main hall's steps.
      { a: [-74, -40], b: [-74, -55], width: 4 },
      { a: [-74, -65], b: [-74, -74.5], width: 4 },
    ],
  },
  // The Hundred Pills seat in Cinderforge's Black Keep (docs/map-sheets/ember-wastes.md): the city's
  // main street runs north from the square to the inner gate, and through it into the court, the
  // sect's cauldron in its middle, the keep behind, the alchemy hall and the disciples' hall either
  // side. The city's wall closes the court's back; its own wall its front and sides.
  emberWastes: {
    inCity: true,
    at: { x: 0, z: -35 },
    rise: 4,
    island: [],
    gateHall: { x: 0, z: -24 },
    gate: { model: 'gatehouse', way: 2.4 },
    door: { model: 'blackKeep', x: 0, z: -52, storeys: 4 },
    walls: [[-34, -24, -5.6, -24], [5.6, -24, 26, -24], [-34, -24, -34, -66], [26, -24, 26, -64.5]],
    built: [
      { kind: 'hall', model: 'emberHall', x: -22, z: -50, rot: FACE_EAST, storeys: 2 },
      { kind: 'hall', model: 'emberHall', x: 16.5, z: -50, rot: FACE_WEST, storeys: 2 },
    ],
    lanterns: [[3.6, -28], [-3.6, -28]],
    drill: [[-29, -37, FACE_EAST], [-21, -37, FACE_WEST], [-29, -32, FACE_EAST], [-21, -32, FACE_WEST]],
    rack: [-28.5, -43, FACE_EAST],
    rivals: [[-7, -31], [7, -31], [13, -35], [18, -31]],
    head: [-4.3, -39.6],
    elders: [[4.3, -39.6], [-6.8, -39.4]],
    paths: [
      { a: [0, -23], b: [0, -29], width: 4 },
      { a: [0, -39], b: [0, -41], width: 4 },
    ],
  },
};

/** A seat's pieces, the ground they need levelled, its paths, and where its people stand. */
function laySeat(plan: SeatPlan, sectId: string, at: { x: number; z: number; y: number }) {
  const style = SECT_STYLE[sectId] ?? SECT_STYLE.azureCloud;
  const name = SECT_BY_ID[sectId]?.name ?? 'Sect';
  const pieces: Piece[] = [];
  const pads: Pad[] = [];
  const g = plan.gateHall;
  const gateModel = plan.gate?.model ?? 'gateHall';
  const [gw, gd] = SEAT_SIZE[gateModel];
  // The way in is drawn whole, but what you bump into is what stands either side of its way through.
  // It carries the sect's name unless another hall is the one you go into.
  const named = { label: name, sect: sectId };
  pieces.push(piece(plan.gate ? 'gate' : 'hall', g.x, g.z, 0, gw, gd, style, { storeys: plan.gate ? 1 : 3, ...(plan.door ? {} : named), model: gateModel, solid: false }));
  const way = plan.gate?.way ?? 2.6;
  const block = gw / 2 + 0.3 - way;
  for (const s of [-1, 1]) pieces.push(piece('post', g.x + s * (way + block / 2), g.z, 0, block, gd + 0.6, style));
  // An island the seat stands on, raised out of its water before anything else is levelled.
  for (const [x, z, half] of plan.island ?? []) pads.push({ x, z, r: half, h: at.y, falloff: 4, square: 0 });
  // Each stands on level ground of its own, no wider than it must be: nothing is gathered on
  // levelled ground or close by it (wilds.ts), and the spots that were here first stay.
  pads.push({ x: g.x, z: g.z, r: Math.hypot(gw, gd) / 2 + 1, h: at.y, falloff: 4 });
  const door = plan.door;
  if (door) {
    const [w, d] = SEAT_SIZE[door.model];
    pieces.push(piece('hall', door.x, door.z, 0, w, d, style, { storeys: door.storeys, ...named, model: door.model }));
    pads.push({ x: door.x, z: door.z, r: Math.hypot(w, d) / 2 + 1, h: at.y, falloff: 4 });
  }
  for (const b of plan.built) {
    const [w, d] = SEAT_SIZE[b.model];
    pieces.push(piece(b.kind, b.x, b.z, b.rot, w, d, style, { model: b.model, storeys: b.storeys }));
    pads.push({ x: b.x, z: b.z, r: Math.hypot(w, d) / 2 + 1, h: at.y, falloff: 4 });
  }
  for (const [x0, z0, x1, z1] of plan.walls ?? []) {
    const length = Math.hypot(x1 - x0, z1 - z0);
    pieces.push(piece('wall', (x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2, length, 1.2, style, { storeys: 2 }));
  }
  // The pine's knoll: drawn whole, its rock what you bump into.
  const knoll = plan.knoll;
  if (knoll) {
    const [kw, kd] = SEAT_SIZE.pineKnoll;
    pieces.push(piece('prop', knoll.x, knoll.z, 0, kw, kd, style, { model: 'pineKnoll', solid: false }));
    pieces.push(piece('post', knoll.x, knoll.z, 0, 7.6, 7.6, style));
    pads.push({ x: knoll.x, z: knoll.z, r: 6.5, h: at.y, falloff: 4 });
  }
  // The sect's signature, where every sect has it: the middle of its court.
  pieces.push(placed(grow(piece(SECT_SIGN[sectId] ?? 'sword', 0, 1, 0, 6, 6, style)), at.x, at.z));
  for (const [x, z] of plan.lanterns) pieces.push(piece('lantern', x, z, x < g.x ? FACE_EAST : FACE_WEST, 0.3 * BUILD_SCALE, 0.3 * BUILD_SCALE, style, { solid: false }));
  // What a sect keeps in its court (docs/PROPS-PLACEMENT.md), as big as every other sect's.
  const kept = (model: string, x: number, z: number, rot: number) => {
    const p = prop(model, x, z, rot, style);
    return { ...p, w: p.w * BUILD_SCALE, d: p.d * BUILD_SCALE };
  };
  for (const [x, z, facing] of plan.drill.slice(0, 3)) pieces.push(kept('practiceDummy', x + Math.sin(facing) * 2.2, z + Math.cos(facing) * 2.2, facing + Math.PI));
  pieces.push(kept('outdoorWeaponRack', ...plan.rack));
  // The front of the hall you go into, and the burners either side of its steps.
  const doorX = door ? door.x : g.x;
  const front = door ? door.z + SEAT_SIZE[door.model][1] / 2 : g.z + gd / 2;
  for (const s of [-1, 1]) pieces.push(kept('incenseBurner', doorX + s * 9.6, front + 1.6, 0));
  // A pair of stone lions before the gate, either side of its way, where it stands on dry ground:
  // hard against its front, clear of the path that runs along it to the court.
  if (!plan.island) for (const s of [-1, 1]) pieces.push(kept('stoneLion', g.x + s * (way + 2.4), g.z + gd / 2 + PROP_SIZE.stoneLion[1] * BUILD_SCALE / 2 + 0.1, 0));
  const roads: Road[] = [...plan.paths, ...(plan.quay ? [plan.quay] : [])].map((p) => ({ a: { x: p.a[0], z: p.a[1], h: at.y }, b: { x: p.b[0], z: p.b[1], h: at.y }, width: p.width }));
  const quay = plan.quay;
  if (quay) {
    // Its kerb along the water side, short of the gate's way out onto it and of the bridge's foot.
    const [ax, az] = quay.a;
    const [bx, bz] = quay.b;
    const len = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / len;
    const uz = (bz - az) / len;
    // The water side is to the south: the side away from the seat's middle.
    const side = (az + bz) / 2 > at.z ? 1 : -1;
    // (A quay runs along a wall, east-west or north-south: its kerb stands off it across the way.)
    const off = quay.width / 2 + 0.4;
    const ox = Math.abs(ux) > Math.abs(uz) ? 0 : off * Math.sign((ax + bx) / 2 - at.x);
    const oz = Math.abs(ux) > Math.abs(uz) ? off * side : 0;
    const from = 3;
    const to = len - 6;
    const mx = ax + ux * ((from + to) / 2) + ox;
    const mz = az + uz * ((from + to) / 2) + oz;
    pieces.push(piece('wall', mx, mz, Math.atan2(bx - ax, bz - az) - Math.PI / 2, to - from, 0.8, style, { storeys: 1 }));
  }
  const stand: SeatStand = {
    rivals: plan.rivals.map(([x, z]) => [x, z, 0]),
    head: [[...plan.head, 0]],
    elder: plan.elders.map(([x, z]) => [x, z, 0]),
    drill: plan.drill,
  };
  return { pieces, pads, roads, stand, front, doorX, places: (knoll ? [{ name: knoll.name, x: knoll.x, z: knoll.z, r: 9 }] : []) as Place[] };
}

/** A point in a piece's own frame (its front along +z), in the region's. */
function local(x: number, z: number, rot: number, lx: number, lz: number) {
  return { x: x + lx * Math.cos(rot) + lz * Math.sin(rot), z: z - lx * Math.sin(rot) + lz * Math.cos(rot) };
}

/**
 * A landmark's pieces, facing `rot`. What you bump into is its trunk, its plinth, its pillars'
 * feet; a pool or a crater you can walk into.
 */
function layLandmark(kind: LandmarkSpot['kind'], mark: string, x: number, z: number, rot: number, town: Style): Piece[] {
  // Stone, whatever the town builds in.
  const style = { ...town, base: '#8a857a' };
  const main = (k: PieceKind, w: number, d: number, solid = true) => piece(k, x, z, rot, w, d, style, { mark, solid });
  const post = (lx: number, lz: number, w: number, d: number) => {
    const at = local(x, z, rot, lx, lz);
    return piece('post', at.x, at.z, rot, w, d, style);
  };
  switch (kind) {
    // A blank stele is drawn by the stele model, on its tortoise (docs/PROPS-PLACEMENT.md); the two
    // with something of their own on them (nine serpents, weeping water) keep the shapes that show it.
    case 'stele': return [mark === 'serpentStele' || mark === 'weepingStele' ? main('stele', 1.8, 0.8) : { ...main('stele', 2.67, 4.25), model: 'stele' }];
    case 'splitStone': return [main('splitStone', 4, 3, false), post(-1.2, 0, 1.6, 2.8), post(1.2, 0, 1.6, 2.8)];
    // The Mother Tree is Nineleaf's great tree, four houses on its platform (docs/map-sheets/venom-jungle.md, 2):
    // you walk under its crown and bump into its trunk.
    case 'oldTree': {
      if (mark === 'motherTree') return [{ ...main('oldTree', PROP_SIZE.motherTree[0], PROP_SIZE.motherTree[1], false), model: 'motherTree', sunk: true }, post(0, 0, TRUNK.motherTree, TRUNK.motherTree)];
      // The Elder of All Trees is the Southern Wilds' Elder Banyan (docs/map-sheets/southern-wilds.md, 4):
      // its trunk and each of its six root buttresses are what you bump into; the trail runs between them.
      if (mark === 'elderOfTrees') {
        const { from, to, wide } = ELDER_ROOTS;
        const roots = [...Array(6).keys()].map((k) => {
          // A model's +X stays +x in the walk, its +Y runs to -z: a root along angle `a` runs at `rot + PI / 2 + a`.
          const a = rot + Math.PI / 2 + (k * Math.PI) / 3;
          const r = (from + to) / 2;
          return piece('post', x + Math.sin(a) * r, z + Math.cos(a) * r, a, wide, to - from, style);
        });
        return [{ ...main('oldTree', PROP_SIZE.elderBanyan[0], PROP_SIZE.elderBanyan[1], false), model: 'elderBanyan', sunk: true }, post(0, 0, TRUNK.elderBanyan, TRUNK.elderBanyan), ...roots];
      }
      return [main('oldTree', 2.2, 2.2)];
    }
    case 'deadTree': return [main('deadTree', 1.4, 1.4)];
    case 'ruin': return [main('ruin', 9, 7, false), ...[[-3.5, -2.5], [3.5, -2.5], [-3.5, 2.5], [3.5, 2.5]].map(([lx, lz]) => post(lx, lz, 1, 1))];
    case 'statue': return [main('statue', 5, 4.4)];
    case 'stones': return [main('stones', 14, 14, false), ...[...Array(12).keys()].map((i) => post(Math.sin((i / 12) * Math.PI * 2) * 6, Math.cos((i / 12) * Math.PI * 2) * 6, 1.1, 0.7))];
    case 'pool': return [main('pool', 12, 12, false)];
    case 'crater': return [main('crater', 16, 16, false)];
    case 'swords': return [main('swords', 14, 14, false)];
    case 'jaw': return [main('jaw', 12, 4, false), post(-5.2, 0, 1.2, 1.2), post(5.2, 0, 1.2, 1.2)];
    case 'tideBell': return [main('tideBell', 3.4, 3.4)];
    case 'furnace': return [main('furnace', 4.6, 4.6)];
    case 'banner': return [main('tallBanner', 0.7, 0.7)];
    default: return [];
  }
}

/** Pieces that stand on posts, on water or over a river, or are flat on the ground already. */
/** The building sets' parts, which stand at their courtyard's floor (sets.ts). */
const SET_KINDS = new Set<PieceKind>(['galleryRun', 'galleryCorner', 'galleryEnd', 'galleryStair', 'terraceWall', 'terraceCorner', 'terraceStair']);
const NO_FOUNDATION = new Set<PieceKind>(['paving', 'kerb', 'millWheel', 'prop', 'pier', 'boat', 'bridge', 'footbridge', 'terraceStair', 'galleryRun', 'galleryCorner', 'galleryEnd', 'galleryStair', 'post', 'stairs', 'pool', 'crater', 'stones', 'swords', 'lantern']);

/** The lowest ground under a piece's footprint, sampled across it. */
export function lowestUnder(land: LandProfile & Shaped, p: Pick<Piece, 'x' | 'z' | 'w' | 'd' | 'rot'>): number {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  let lo = Infinity;
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const lx = (i / 4 - 0.5) * p.w;
      const lz = (j / 4 - 0.5) * p.d;
      lo = Math.min(lo, heightAt(land, p.x + lx * c + lz * s, p.z - lx * s + lz * c));
    }
  }
  return lo;
}

/** Moves a piece from its town or sect's frame into the region's. */
function placed(p: Piece, ox: number, oz: number): Piece {
  return { ...p, x: p.x + ox, z: p.z + oz };
}

type Block = [number, number, number, number, number?];
/** Roots hanging to the ground, each under a metre thick. */
const hanging = (...at: [number, number][]): Block[] => at.map(([x, z]) => [x, z, 0.38, 0.38]);
/** A canopy tree's trunk, and its six roots out across the ground: which way, in degrees, and how far. */
const GIANT_ROOTS: Block[] = [[0.7, 0, 3.2, 1.8], [0.7, 0, 1.8, 3], [0.7, 0, 2.6, 2.5],
  ...([[355, 5.2], [50, 6], [105, 6.1], [165, 5.4], [224, 5.3], [286, 4.9]] as const).map(([a, r]): Block => [Math.sin(rad(a)) * (r / 2 + 1), Math.cos(rad(a)) * (r / 2 + 1), 0.6, r / 2 - 1, a])];
/** The pillar lying across a ruin's floor. */
const FALLEN: Block = [0.4, 0.3, 1.6, 0.42, 28.6];
/** How far out a rib of the fallen god comes down either side of its spine (architecture.ts draws it there). */
export const ribReach = (i: number) => 7.5 - Math.abs(i - 2.5) * 0.9;
/** A climbing wall's lengths, about this long. */
const WALL_STEP = 3;
/** A ruin's floors, each as [x, z, half width, half depth, height] in its own frame: you stand on them. */
const RUIN_FLOORS: Record<string, [number, number, number, number, number][]> = {
  ruin: [[0, 0, 4.5, 3.5, 0.5]],
  cloudWashingSteps: [[0, -2.6, 4, 2.5, 2.1], ...[...Array(6).keys()].map((i): [number, number, number, number, number] => [0, 3.95 - i * 0.7, 2.5 - i * 0.1, 0.55, 0.355 + i * 0.35])],
};
function ruinDecks(p: Piece): Deck[] {
  return (RUIN_FLOORS[p.mark ?? ''] ?? RUIN_FLOORS.ruin).map(([x, z, hw, hd, h]) => ({ ...local(p.x, p.z, p.rot, x, z), hw, hd, rot: p.rot, h: p.y + h, stone: true }));
}
/**
 * What stands on the ground of a model much wider above than at its foot, or with a way through it,
 * as blocks in its own frame: [x, z, half width, half depth] in metres, for a piece `of` this wide. A
 * rock spire is a leaning pillar and three boulders; round things are crossed blocks.
 * A fifth number turns a block, in degrees (a tree's root); `deep` is the plot's depth, for a model that
 * grows less in depth than in width; `open` is a piece you pass through or under, laid out as no obstacle.
 * Blocks that nearly touch are made to: a slit narrower than you are would hold you fast.
 * `npm run lands` holds these against the models.
 */
const FOOT: Record<string, { of: number; eaves?: number; deep?: number; open?: boolean; blocks: [number, number, number, number, number?][] }> = {
  rockSpire: { of: 13.3, blocks: [[1.9, -0.2, 4.8, 2.4], [2, -0.7, 3.4, 4.2], [-4.65, -1.6, 1.85, 1.2], [5.2, -5.4, 1.4, 1.1], [2, 4.95, 1.5, 1.55]] },
  rockSpireTall: { of: 14.72, blocks: [[1.5, -0.1, 5.1, 2.9], [1.5, -0.4, 3.6, 4.8], [-5.2, -1.9, 1.8, 1.1], [5.9, -6.2, 1.5, 1.5], [1.9, 5.85, 1.6, 1.65]] },
  seaStack: { of: 13.11, blocks: [[1.3, -0.7, 4.8, 2.9], [1.4, -0.4, 3.2, 4.3], [-4.7, -1.5, 1.7, 1.2], [5.1, -5.4, 1.5, 1.1], [0.6, -4.6, 1.1, 1.1], [1.8, 5.4, 1.3, 1.2]] },
  seaStackTall: { of: 11.5, blocks: [[1.3, -0.4, 3.9, 2], [1.4, -0.7, 2.9, 3.4], [-3.95, -1.4, 1.45, 1.1], [4.3, -4.6, 1.3, 1.1], [1.5, 4.1, 1.3, 1.5]] },
  leviathanSkull: { of: 20.16, blocks: [[0.9, 2.2, 7, 11.8], [0.6, -2.8, 5.6, 9.6], [2, 10, 4.5, 8.3]] },
  giantHand: { of: 21.11, blocks: [[-3.4, -14.2, 6.5, 6.2], [-3.2, -20.6, 3.6, 1.1], [-3.2, -2.4, 5.4, 5.6], [-2.9, 11.3, 6.1, 9.3], [-3.2, 20.6, 3.2, 1], [5, 6.2, 2.6, 2.2], [7.6, 9.4, 2.6, 2.6]] },
  sinkhole: { of: 18.4, blocks: [[0, 0, 9, 2.6], [0, 0, 2.6, 9], [0, 0, 8.2, 4.8], [0, 0, 4.8, 8.2], [0, 0, 6.6, 6.6]] },
  cauldron: { of: 6.9, blocks: [[0, 0, 2.8, 1.2], [0, 0, 1.2, 2.8], [0, 0, 2.1, 2.1]] },
  palaceTower: { of: 7, blocks: [[0, 0, 1.6, 1.6]] },
  // The common houses: walls, porch and steps, which reach past the plot. A house is drawn as wide as its
  // plot and `eaves` more (buildingModels.ts, fitBuilding), so its foot grows by that too.
  earthHouse: { of: 8.165, eaves: 2, blocks: [[0, -0.4, 4.8, 3.45]] },
  apothecary: { of: 7.7, eaves: 2, blocks: [[0, -0.05, 4, 3.05]] },
  fisherHut: { of: 7.4, eaves: 2, blocks: [[0.2, -0.05, 4.35, 2.05], [1.85, 0.25, 2.7, 2.45]] },
  wineShop: { of: 7.5, eaves: 2, blocks: [[0, 0.1, 3.8, 3.15]] },
  snowLodge: { of: 8.9, eaves: 2, blocks: [[0, -0.8, 5.25, 3.9], [0, 3.9, 1.65, 1.25]] },
  // The rest of the buildings: the body to its base's edge, then the steps before it.
  auction: { of: 13.8, eaves: 2, blocks: [[0, -0.15, 6.8, 4.95], [0, 5.3, 3.1, 0.7]] },
  shophouse: { of: 4.02, eaves: 0.46, blocks: [[0, 0.3, 2.1, 4.65]] },
  greatPagoda: { of: 12.6, eaves: 1.99, blocks: [[0, -0.2, 6.2, 6.35], [0, 6.75, 2.5, 0.8]] },
  sectPavilion: { of: 10.2, eaves: 1.57, blocks: [[0, -0.2, 5, 3.95], [0, 4.3, 2.1, 0.75]] },
  farmhouse: { of: 8.6, eaves: 2, blocks: [[-0.05, 0.05, 4.55, 3.8]] },
  stall: { of: 3.45, eaves: 2, blocks: [[0, 0.1, 2.55, 0.9], [-2.55, -1.37, 0.1, 0.1], [2.55, -1.37, 0.1, 0.1]] },
  stiltHut: { of: 6.9, eaves: 0.6, blocks: [[0, -0.25, 3.4, 3.3], [0, 3.35, 0.7, 0.4]] },
  thunderBellTower: { of: 12, eaves: 1.56, blocks: [[0, -0.05, 5.9, 6], [0, 6.35, 2.1, 0.5]] },
  thunderHall: { of: 16, eaves: 1.51, blocks: [[0, 0, 7.9, 4.9], [0, 5.2, 2.1, 0.4]] },
  hall: { of: 11.5, eaves: 2, deep: 8.05, blocks: [[0, -0.5, 5.9, 4.15], [0, 4.2, 1.9, 0.75]] },
  pagoda: { of: 6.9, eaves: 2, blocks: [[0, -0.2, 3.7, 3.55], [0, 3.8, 1.5, 0.6]] },
  bambooHouse: { of: 7.8, eaves: 2, blocks: [[0, -0.2, 3.85, 3], [0, 3.35, 0.7, 0.75]] },
  memorialTemple: { of: 26, eaves: 0.36, blocks: [[0, -0.5, 12.9, 8.85], [0, 8.8, 4, 0.55]] },
  thatchCottage: { of: 6.9, eaves: 2, blocks: [[0, 0, 4.2, 3.2]] },
  cityPagodaWest: { of: 14, eaves: 1.26, blocks: [[0, -0.3, 6.9, 7], [0, 7.3, 2.6, 0.65]] },
  tollTower: { of: 9, eaves: 2.26, blocks: [[0, 0, 4.4, 4.4], [0, 4.9, 1.5, 0.55]] },
  kunlunKeep: { of: 34, eaves: 0, blocks: [[0, -0.95, 16.85, 17.25], [0, 17.3, 4.3, 1]] },
  oasisPagoda: { of: 10, eaves: 0.62, blocks: [[0, -0.3, 4.9, 4.95], [0, 5.05, 1.6, 0.5]] },
  tidePagoda: { of: 10, eaves: 0.62, blocks: [[0, -0.3, 4.9, 4.95], [0, 5.05, 1.6, 0.5]] },
  pearlHall: { of: 14, eaves: 2.06, blocks: [[0, 0, 6.9, 5.95], [0, 6.3, 3.1, 0.5]] },
  redCordTower: { of: 8, eaves: 3.26, blocks: [[0, 0, 3.9, 3.9], [0, 4.5, 2.1, 0.8]] },
  // A lantern's post, behind its arm; a gate's two pairs of pillars, the way between them clear; the pine's rocky knoll.
  lantern: { of: 0.3, eaves: 0.3, open: true, blocks: [[0, -0.43, 0.14, 0.14]] },
  gate: { of: 8.69, eaves: 1.4, open: true, blocks: [[-3.15, 0, 1.15, 0.4], [3.15, 0, 1.15, 0.4]] },
  // Its two trunks and the roots round them; the way between, as wide as the shared gate's.
  beastGate: { of: 9.94, eaves: 5.09, open: true, blocks: [[-3.95, -0.25, 1.15, 0.95], [3.95, -0.25, 1.15, 0.95]] },
  // The Gate of Wailing: its two stone halves, 8 m deep, and the arch between them.
  soulGate: { of: 9.94, eaves: 13.57, open: true, blocks: [[-7.1, 0, 2.9, 4.08], [7.1, 0, 2.9, 4.08]] },
  pineKnoll: { of: 11, eaves: 2.08, open: true, blocks: [[0, 0, 5.4, 2.2], [0, 0, 2.2, 5.3], [0, 0, 4.1, 4.1], [0, 0, 5, 3.3], [0, 0, 3.3, 4.9]] },
  // The giant trees: trunk and roots, under a crown you walk beneath.
  canopyTree: { of: 21.94, open: true, blocks: GIANT_ROOTS },
  motherTree: { of: 21.94, open: true, blocks: GIANT_ROOTS },
  // A banyan's trunk, and the roots that hang from its crown to the ground all round it.
  banyan: { of: 40.84, open: true, blocks: [[0, 0, 4, 2.4], [0, 0, 2.4, 4], ...hanging([7.1, -3.1], [11.9, -5.1], [3.4, -8.9], [5.75, -14.6], [-3.4, -7.4], [-5.4, -12.1], [-9.1, -3.6], [-14.9, -6], [-7.6, 3.1], [-12.4, 5.1], [-3.9, 8.9], [-6.25, 14.6], [2.9, 7.4], [4.9, 12.1], [8.75, 3.6], [14.4, 6])] },
  elderBanyan: { of: 46.96, open: true, blocks: [...[30, 90, 150, 210, 270, 330].map((a): Block => [Math.sin(rad(a)) * 9, Math.cos(rad(a)) * 9, 1.25, 1.8, a]), ...hanging([8.25, -3.5], [13.6, -5.9], [4, -10.25], [6.5, -16.9], [-6.25, -13.9], [-10.5, -4.25], [-17.25, -6.9], [-8.75, 3.5], [-14.25, 5.9], [-4.5, 10.25], [-7.1, 16.9], [5.5, 13.9], [10, 4.25], [16.6, 6.9])] },
  // Drawn by code (architecture.ts), each by its landmark's own name: a tortoise under its tablet, a
  // colossus's knees, an idol's burner; and over a ruin's floor, its fallen pillar or its altar.
  serpentStele: { of: 1.8, open: true, blocks: [[0, 0.2, 1.2, 1.75]] },
  weepingStele: { of: 1.8, open: true, blocks: [[0, 0.2, 1.2, 1.75]] },
  ashColossus: { of: 5, blocks: [[0, 0.1, 2.7, 2.45]] },
  coiledIdol: { of: 5, blocks: [[0, 0, 2.5, 2.2], [0, 2.4, 0.5, 0.4]] },
  serpent: { of: 6.9, blocks: [[0, 0, 1.8, 1.8]] },
  ruin: { of: 9, open: true, blocks: [FALLEN] },
  drownedShrine: { of: 9, open: true, blocks: [FALLEN, [0, 0, 0.7, 0.45]] },
  // Its platform is taller than you can step: you go up by the steps, and the rest of its edge holds you.
  cloudWashingSteps: { of: 9, open: true, blocks: [[0, -3.9, 1.6, 0.42], [0, -5.1, 4, 0.1], [-4, -2.6, 0.1, 2.5], [4, -2.6, 0.1, 2.5], [-3.25, -0.1, 0.75, 0.1], [3.25, -0.1, 0.75, 0.1], [-2.4, 1.4, 0.1, 1.5], [2.4, 1.4, 0.1, 1.5]] },
  // Kunlun's rear gate: its two towers, and the way between them.
  gatehouse: { of: 6, blocks: [[-3.5, 0, 2, 2.2], [3.5, 0, 2, 2.2]] },
};

/** Which foot a piece has: its model's, or a house on stilts' own. */
const footOf = (p: Piece) => FOOT[p.mark ?? ''] ?? FOOT[p.stilts && !p.model ? 'stiltHut' : p.model ?? p.kind];
/** Whether a piece stops you anywhere: a solid one, or one open to walk through that still has a post or a trunk. */
const stands = (p: Piece) => p.solid || !!footOf(p)?.open;

/** Models under about waist to chest height: the camera sees over them, so it does not come in for one. */
const LOW = new Set(['fieldPlot', 'barrels', 'rubbleHeap', 'beehives', 'wheelbarrow', 'firewood', 'wineJars', 'grainSacks', 'crates', 'toppledBlock', 'cairn']);

/** Everything that stops you at a piece: its foot where the model has one of its own, else its footprint. */
export function standing(p: Piece): Solid[] {
  // A rib is an arch you walk under: it stands at its two ends, and the first carries the spine.
  if (p.kind === 'ribs') {
    const r = ribReach(p.storeys ?? 0);
    const ends: Solid[] = [-r, r].map((z) => ({ ...local(p.x, p.z, p.rot, 0, z), hw: 0.5, hd: 0.5, rot: p.rot, slim: true }));
    return p.storeys ? ends : [...ends, { ...local(p.x, p.z, p.rot, 15, 0.5 - r), hw: 15, hd: 0.85, rot: p.rot, slim: true }];
  }
  const foot = footOf(p);
  if (!foot) return [footprint(p)];
  const eaves = foot.eaves ?? 0;
  const k = (p.w + eaves) / (foot.of + eaves);
  const kz = foot.deep ? Math.min(k, (p.d + eaves) / (foot.deep + eaves)) : k;
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return foot.blocks.map(([x, z, hw, hd, turn]) => ({ x: p.x + x * c * k + z * s * kz, z: p.z + z * c * kz - x * s * k, hw: hw * k, hd: hd * kz, rot: p.rot + rad(turn ?? 0), ...(foot.open && Math.min(hw, hd) < 0.5 ? { slim: true } : {}) }));
}

/** The footprint a piece blocks. Walls and posts use their own size; buildings a little inside theirs. */
function footprint(p: Piece): Solid {
  const inset = p.kind === 'wall' || p.kind === 'stall' || p.kind === 'post' || p.kind === 'terraceWall' || p.kind === 'terraceCorner' ? 0 : 0.3;
  const hw = p.w / 2 - inset;
  const hd = p.d / 2 - inset;
  return { x: p.x, z: p.z, hw, hd, rot: p.rot, ...(p.slim || LOW.has(p.model ?? '') || (p.kind === 'post' && Math.max(hw, hd) < 0.5) ? { slim: true } : {}) };
}

/**
 * Where a cliff stands between a town and its sect (regions.ts, `shelves`), the stair cut up through
 * it: along x, from its foot on the low ground to its head on the shelf.
 */
interface CliffStair {
  x: number;
  foot: number;
  head: number;
  name: string;
  landing?: { x0: number; x1: number; z0: number; z1: number };
  /**
   * A stair that turns back on itself up the face, in place of one straight flight (Frostpeak's
   * Thunder Stair): from `from` (inside the town's gate) along `pts`, each point `rise` metres above
   * the town. Where two points stand at one height the way is a level landing; where they differ, a
   * flight. A low wall stands along each of `walls`, the open side of the stair.
   */
  flights?: { from: [number, number]; pts: [number, number][]; rise: number[]; landing?: string; walls?: [number, number, number, number][] };
}
const CLIFF_STAIR: Record<string, CliffStair> = {
  // The Thunder Stair (docs/map-sheets/frostpeak.md, number 5): from the Hold's north gate, four
  // flights turning back on themselves up the face to the landing at +8 m, then the last climb north
  // through the cliff to the seat's gatehouse at its head. A low wall between each flight and the one
  // under it, and along the open ends.
  frostpeak: {
    x: 23, foot: -41, head: -73, name: 'The Thunder Stair',
    flights: {
      from: [14, -36],
      pts: [[13, -41], [33, -41], [33, -46], [13, -46], [13, -51], [33, -51], [33, -56], [13, -56], [13, -73]],
      rise: [0, 2.5, 2.5, 5, 5, 8, 8, 8, 13],
      landing: 'The Cliff Gate Landing',
      walls: [[10, -43.5, 30.5, -43.5], [15.5, -48.5, 36, -48.5], [10, -53.5, 30.5, -53.5], [36, -39.5, 36, -58.5], [10, -39.5, 10, -53.5]],
    },
  },
  // A paved landing at the stair's foot, reaching east towards the Patriarch's Pine on its ledge, so
  // the pine stands at its corner where you turn uphill (BUILT-REGIONS-FIXES.md, Azure 3).
  azureFoothills: { x: 24, foot: -37, head: -63, name: 'The Cliff Stair', landing: { x0: 11, x1: 23, z0: -37, z1: -31 } },
};
/**
 * Where a region's map, or the land as players already know it, fixes something a search would
 * otherwise place (docs/map-sheets): landmarks by id, farms and ponds in order. Changing the land
 * moves what a search finds, and nothing a player has walked to should wander off because a cliff
 * went in somewhere else.
 */
const PINNED: Record<string, NonNullable<TownPlan['pinned']>> = {};
/** A region's pinned places: its town's plan keeps them (townPlan.ts), or the table above. */
/** How far over the water a building's own ground stands, where the land under it lies lower. */
const DRY = 0.4;
/** What must stand dry: every building, and the road stones, fields, wells and banners. */
const DRY_KINDS = new Set<PieceKind>(['house', 'hut', 'hall', 'teahouse', 'restaurant', 'auction', 'stall', 'pagoda', 'shrine', 'well', 'tower', 'waystone']);
const DRY_PROPS = new Set(['fieldPlot', 'warBanner', 'villageWell']);

/**
 * No building stands in the water, or the lava, unless the map means it to. The land's low ground lies
 * under one flat sheet of water, so a house levelled on the land as it lies could stand a metre and a
 * half deep. The ground under each is raised just clear of it, and a road at its foot with it. Done
 * after everything else is laid, so nothing that is searched for moves.
 */
function raiseFromWater(land: LandProfile, pieces: Piece[], pads: Pad[], roads: Road[], rivers: River[], lakes: Lake[], meant: Set<string>): void {
  const dry = land.waterLevel + DRY;
  const shaped: LandProfile & Shaped = { ...land, rivers, lakes, pads, roads };
  const wet = pieces.filter((p) => {
    if (p.stilts || p.sunk || meant.has(p.id ?? '')) return false;
    if (!DRY_KINDS.has(p.kind) && !DRY_PROPS.has(p.model ?? '')) return false;
    const h = heightAt(shaped, p.x, p.z);
    // A stilt hut's deck is 2.4 m up its posts: in less water than this it is dry already.
    return p.model === 'stiltHut' ? h < land.waterLevel - 2 : Math.min(h, lowestUnder(shaped, p)) < land.waterLevel + 0.02;
  });
  for (const p of wet) {
    const reach = Math.hypot(p.w, p.d) / 2;
    const own = pads.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.05);
    if (own) own.h = Math.max(own.h, dry);
    else pads.push({ x: p.x, z: p.z, r: reach + 1, h: Math.max(dry, heightAt(shaped, p.x, p.z)), falloff: 5 });
    for (const r of roads) for (const end of [r.a, r.b]) if (end.h < dry && alongSegment(p.x, p.z, r.a, r.b).d < reach + r.width / 2 + 4) end.h = dry;
  }
}

/** How far a small thing's ground may fall away under it before it has to be levelled. */
const HANGS = 0.45;
/** What stands at the edge of a road's bank, which no levelling holds: it gets a stone footing down to the ground instead. */
const FOOTED = new Set(['warBanner', 'bridgehead']);

/**
 * Nothing small stands half over a slope: the ground under a woodpile, a fallen block or a field is
 * levelled, as a building's is. Last of all, so nothing that is laid out moves.
 */
function levelUnder(land: LandProfile, pieces: Piece[], pads: Pad[], roads: Road[], rivers: River[], lakes: Lake[]): void {
  const shaped: LandProfile & Shaped = { ...land, rivers, lakes, pads, roads };
  for (const p of pieces) {
    if (p.kind !== 'prop' || p.sunk || FOOTED.has(p.model ?? '')) continue;
    const h = heightAt(shaped, p.x, p.z);
    if (h - lowestUnder(shaped, p) > HANGS) pads.push({ x: p.x, z: p.z, r: Math.hypot(p.w, p.d) / 2 + 0.3, h, falloff: 3 });
  }
}

/** A dry way over the water to a house out in it: planks on posts, or an earth bank a little clear of it. */
function layDryWay(way: DryWay, water: number, style: Style, pieces: Piece[], decks: Deck[], shape: Required<Shaped>): void {
  for (let i = 0; i < way.points.length - 1; i++) {
    const [ax, az] = way.points[i];
    const [bx, bz] = way.points[i + 1];
    if (!way.planks) {
      shape.roads.push({ a: { x: ax, z: az, h: water + DRY }, b: { x: bx, z: bz, h: water + DRY }, width: way.width });
      // A road does not dam a lake or a river (terrain.ts, heightAt), so the bank is built up where it
      // crosses one. Only there: elsewhere it would steepen ground that players gather on.
      const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2);
      for (let k = 0; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n;
        const z = az + ((bz - az) * k) / n;
        if (wetness(shape, x, z).w > 0) shape.pads.push({ x, z, r: way.width / 2 + 0.5, h: water + DRY, falloff: 3 });
      }
      continue;
    }
    const at = { x: (ax + bx) / 2, z: (az + bz) / 2 };
    const length = Math.hypot(bx - ax, bz - az);
    const rot = Math.atan2(ax - bx, az - bz);
    const top = water + 0.9;
    decks.push({ ...at, hw: way.width / 2, hd: length / 2, rot, h: top });
    pieces.push(piece('pier', at.x, at.z, rot, way.width, length, style, { solid: false, top, id: `${way.id}${i || ''}` }));
  }
}

const pinnedOf = (regionId: string, plan?: TownPlan) => plan?.pinned ?? OUTSKIRTS[regionId]?.pinned ?? PINNED[regionId];
/**
 * The small fields a region's map paints (docs/map-sheets): where each lies and which way its rows
 * run, in metres as built. Each is level ground with a young crop on it, low enough to walk over.
 * The foothills' are south-west of Cloudrest: three by the road to Willowmere and one by the road
 * south, each on one terrace near the road's own height, clear of the hunting ground beyond them
 * and of everything gathered there. They stand well apart: the ground levelled for one would
 * otherwise lift or sink the corner of the next, a terrace or more away in height.
 */
const FIELDS: Record<string, [number, number, number][]> = {
  azureFoothills: [[-72, 10.5, 0.1], [-78, 34, -0.2], [-51, 35.5, 0], [-35, 63, 0]],
};
/**
 * Trees planted where a region's map paints them, not scattered: so many of one kind along the
 * terrace channel nearest a point, on both its banks. The foothills' are the blossom trees west of
 * Cloudrest, by the water.
 */
const GROVES: Record<string, { model: string; near: [number, number]; count: number }[]> = {
  azureFoothills: [{ model: 'plumBlossom', near: [-70, -14], count: 18 }],
};
/** Falls off a cliff, by where along it they come down, and the name of the place at their foot. */
const CLIFF_FALLS: Record<string, { xs: number[]; name: string; outlet?: { pts: [number, number][]; pond: [number, number, number] }; outletName?: string; outletRiver?: boolean; more?: { xs: number[]; name: string }[] }> = {
  // Off the plateau's edge beside the east bastion, into a pool on the meadow (docs/map-sheets/kunlun.md, 8).
  kunlun: { xs: [114], name: 'The Highland Falls' },
  // Over the valley's mouth beside the river, the Willowmere road passing east of them (docs/map-sheets/soul-valley.md, 7).
  soulValley: { xs: [-36], name: 'The Falls of the Valley Mouth' },
  // Two falls west of the Thunder Stair into one pool, and one east of it into its own
  // (docs/map-sheets/frostpeak.md, number 4); from the west pool a stream runs west past the Hold to
  // a pool by the Soul Valley road, wide enough that the road crosses it by a bridge (number 9).
  frostpeak: {
    xs: [-36, -24], name: 'The Thunder Falls', more: [{ xs: [64], name: 'The East Fall' }],
    outlet: { pts: [[-48, -42], [-58, -26], [-64, -6], [-76, 12]], pond: [-94, 22, 7] }, outletName: 'The Frostmarch Stream', outletRiver: true,
  },
  // The pool's way out (docs/map-sheets/BUILT-REGIONS-FIXES.md, Azure 1): a stream from its west
  // side, cut down into the terrace past the Cloud-Washing Steps, to a sunken washing pool below
  // them. (The walk's water lies level, and the west channel runs five metres higher, on the next
  // terrace up: the stream cannot climb to it.)
  azureFoothills: { xs: [-21, -8], name: 'Twin Falls', outlet: { pts: [[-22, -42], [-29, -36], [-33, -30]], pond: [-38, -26, 4] } },
};

/** Where a shelf's cliff runs at `x`: its line, read west to east. */
function cliffZ(shelf: Shelf, x: number): number {
  const pts = shelf.pts;
  for (let i = 0; i < pts.length - 1; i++) {
    if (x <= pts[i + 1].x || i === pts.length - 2) return pts[i].z + ((pts[i + 1].z - pts[i].z) * (x - pts[i].x)) / (pts[i + 1].x - pts[i].x);
  }
  return pts[0].z;
}

/**
 * What stops you walking up or off a cliff: a run of blocks along its face, wherever it stands
 * taller than a step, with a gap wherever a road or a stair is cut through it.
 */
function cliffSolids(shelf: Shelf, land: LandProfile & Shaped): Solid[] {
  const out: Solid[] = [];
  const first = shelf.pts[0];
  const last = shelf.pts[shelf.pts.length - 1];
  const STEP = 3;
  const roadThrough = (x: number, z: number) => (land.roads ?? []).some((rd) => alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + 2.2);
  if (!shelf.pts.every((p, i) => i === 0 || p.x > shelf.pts[i - 1].x)) {
    // A cliff that does not run west to east (Leviathan Coast's, south to north): along its line,
    // run on past each end as its raised land is, the high side to the left of the way it is drawn.
    const ext = (p: { x: number; z: number }, q: { x: number; z: number }) => {
      const len = Math.hypot(p.x - q.x, p.z - q.z) || 1;
      return { x: p.x + ((p.x - q.x) / len) * shelf.taper, z: p.z + ((p.z - q.z) / len) * shelf.taper };
    };
    const line = [ext(first, shelf.pts[1]), ...shelf.pts, ext(last, shelf.pts[shelf.pts.length - 2])];
    for (let i = 0; i < line.length - 1; i++) {
      const p = line[i];
      const q = line[i + 1];
      const len = Math.hypot(q.x - p.x, q.z - p.z);
      const n = Math.max(1, Math.round(len / STEP));
      for (let k = 0; k < n; k++) {
        const a = { x: p.x + ((q.x - p.x) * k) / n, z: p.z + ((q.z - p.z) * k) / n };
        const b = { x: p.x + ((q.x - p.x) * (k + 1)) / n, z: p.z + ((q.z - p.z) * (k + 1)) / n };
        const mx = (a.x + b.x) / 2;
        const mz = (a.z + b.z) / 2;
        if (roadThrough(mx, mz)) continue;
        const nx = (q.z - p.z) / len;
        const nz = -(q.x - p.x) / len;
        const drop = heightAt(land, mx + nx * shelf.face, mz + nz * shelf.face) - heightAt(land, mx - nx * shelf.face, mz - nz * shelf.face);
        if (drop < 2.2) continue;
        out.push({ x: mx, z: mz, hw: Math.hypot(b.x - a.x, b.z - a.z) / 2 + 0.3, hd: shelf.face / 2 + 0.4, rot: Math.atan2(-(b.z - a.z), b.x - a.x) });
      }
    }
    return out;
  }
  for (let x = first.x - shelf.taper; x < last.x + shelf.taper; x += STEP) {
    const mx = x + STEP / 2;
    const a = { x, z: cliffZ(shelf, Math.min(Math.max(x, first.x - shelf.taper), last.x + shelf.taper)) };
    const b = { x: x + STEP, z: cliffZ(shelf, x + STEP) };
    const mz = (a.z + b.z) / 2;
    if ((land.roads ?? []).some((rd) => alongSegment(mx, mz, rd.a, rd.b).d < rd.width / 2 + 2.2)) continue;
    // Only where there is a real drop: past the cliff's ends it eases down to a bank you can walk.
    const drop = heightAt(land, mx, mz - shelf.face) - heightAt(land, mx, mz + shelf.face);
    if (drop < 2.2) continue;
    out.push({ x: mx, z: mz, hw: Math.hypot(b.x - a.x, b.z - a.z) / 2 + 0.3, hd: shelf.face / 2 + 0.4, rot: Math.atan2(-(b.z - a.z), b.x - a.x) });
  }
  return out;
}

/**
 * The mill's great wheel (art/blender/props/greatWheel.py and millFrame.py): how far across it is,
 * its frame's own footprint, how far its lowest paddle dips under the water, and how far the
 * frame's stone goes down below that.
 */
export const MILL_WHEEL = { across: 14, frame: [7.6, 5.5] as [number, number], dip: 0.4, sunk: 1.4 };

const cache = new Map<string, Site>();

/** A region's layout. The same every visit, and worked out once. */
/** The regions with a sword courtyard, and how many units a side (sets.ts). */
const COURTYARD: Record<string, number> = { azureFoothills: 5 };

/**
 * Where the sword courtyard stands: on a slope gentle enough to raise it on one terrace wall's
 * height, its front (and stairs) facing down the hill toward the town, off the roads and clear of
 * everything kept. Its floor a little above the highest ground under it. Seeded by the land.
 */
export function courtyardSpot(land: LandProfile & Shaped, keep: Keep[], roads: Road[]): { x: number; z: number; rot: number; floor: number } | null {
  const half = (COURTYARD.azureFoothills * UNIT) / 2 + 1;
  for (let i = 0; i < 1500; i++) {
    const a = i * 2.39996 + land.seed * 0.31;
    const r = 34 + ((i * 29) % 100);
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + half * 1.1)) continue;
    if (roads.some((rd) => alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + half * 1.42 + 2)) continue;
    // Facing the town.
    const rot = Math.atan2(-x, -z);
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    let lo = Infinity;
    let hi = -Infinity;
    for (let u = -1; u <= 1; u += 0.25) {
      for (let v = -1; v <= 1; v += 0.25) {
        const lx = u * half;
        const lz = v * half;
        const h = heightAt(land, x + lx * c + lz * s, z - lx * s + lz * c);
        lo = Math.min(lo, h);
        hi = Math.max(hi, h);
      }
    }
    if (lo < land.waterLevel + 0.6 || hi - lo > 3.4) continue;
    const floor = hi + 0.3;
    // The front must stand clear of the ground before it: a wall to climb, and room for the stairs.
    const front = heightAt(land, x + (half + 2) * s, z + (half + 2) * c);
    if (floor - front < 0.9 || floor - front > 3.8) continue;
    return { x, z, rot, floor };
  }
  return null;
}

/** How many farmhouses stand out on a region's terraces. */
const FARMSTEADS: Record<string, number> = { azureFoothills: 3 };

/**
 * Where a terrace farmhouse may stand: level ground well above the water, on one terrace (not
 * straddling a step), off the roads and clear of everything else, and apart from the others.
 * Seeded by the land, so the same farms stand there every visit.
 */
export function farmsteadSpots(land: LandProfile & Shaped, count: number, keep: Keep[], solids: Solid[]): { x: number; z: number; h: number }[] {
  const out: { x: number; z: number; h: number }[] = [];
  for (let i = 0; i < 2400 && out.length < count; i++) {
    const a = i * 2.39996 + land.seed;
    const r = 44 + ((i * 37) % 104);
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + 6)) continue;
    if (out.some((o) => Math.hypot(x - o.x, z - o.z) < 28)) continue;
    if ((land.roads ?? []).some((rd) => alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + 7)) continue;
    if (solids.some((s) => Math.hypot(x - s.x, z - s.z) < 12)) continue;
    const h = heightAt(land, x, z);
    if (h - land.waterLevel < 2.2) continue;
    // Level: the ground round it within a hand's breadth of its middle, all the way round.
    let level = true;
    for (let k = 0; k < 8 && level; k++) {
      const b = (k / 8) * Math.PI * 2;
      if (Math.abs(heightAt(land, x + Math.cos(b) * 4, z + Math.sin(b) * 4) - h) > 0.6) level = false;
    }
    if (level) out.push({ x, z, h });
  }
  return out;
}

/** How many koi ponds lie on a region's low terraces. */
const PONDS: Record<string, number> = { azureFoothills: 3, ownSect: 1 };

/**
 * Where a koi pond may lie: on a terrace's level ground, well inside one step so its rim is whole
 * all the way round, clear of everything kept and of the other ponds. A pond has water of its own
 * (Lake.surface), a hand below the terrace, so it lies in the terrace as the painting's do.
 * Seeded by the land.
 */
export function pondSpots(land: LandProfile & Shaped, count: number, keep: Keep[]): Lake[] {
  const out: Lake[] = [];
  for (let i = 0; i < 3000 && out.length < count; i++) {
    const a = i * 2.39996 + land.seed * 0.7;
    const d = 34 + ((i * 53) % 110);
    const x = Math.sin(a) * d;
    const z = Math.cos(a) * d;
    const r = 4.5 + ((i * 7) % 3);
    const bank = 3;
    if (keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + r + 6)) continue;
    if (out.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + r + 24)) continue;
    const h = heightAt(land, x, z);
    if (h - land.waterLevel < 0.8) continue;
    let level = true;
    for (let k = 0; k < 12 && level; k++) {
      const b = (k / 12) * Math.PI * 2;
      if (Math.abs(heightAt(land, x + Math.cos(b) * (r + bank + 1), z + Math.sin(b) * (r + bank + 1)) - h) > 0.3) level = false;
    }
    if (level) out.push({ x, z, r, bank, bed: h - 1.1, surface: h - 0.2 });
  }
  return out;
}

export function siteFor(regionId: string, with_?: { plan?: TownPlan; edition?: Edition }): Site {
  // A plan handed in (a test's, the Steam layout's) is laid fresh and never kept.
  const kept = !with_;
  const hit = kept ? cache.get(regionId) : undefined;
  if (hit) return hit;
  const plan = with_?.plan ?? TOWN_PLANS[regionId];
  const edition = with_?.edition ?? 'all';
  const land = landFor(regionId);
  const town = SETTLEMENT_BY_REGION[regionId] ?? null;
  const style = TOWN_STYLE[regionId] ?? TOWN_STYLE.azureFoothills;
  const R = town ? TOWN_RADIUS[town.tier] : CLEARING;
  const groundY = clearingHeight(land);
  const pieces: Piece[] = [];
  const places: Place[] = [];
  const pads: Pad[] = [];
  const roads: Road[] = [];
  const decks: Deck[] = [];

  if (town) {
    const t = layTown(town, style, regionId, plan, edition);
    pieces.push(...t.pieces);
    places.push(...t.places);
    // A city laid from the map may stand on its own rock, higher than the land round it.
    const city = !plan ? CITY_PLAN[regionId] : undefined;
    const cityY = groundY + (city?.rise ?? 0);
    // Level ground a little beyond the town, so you arrive on the flat outside its gate.
    pads.push({ x: 0, z: 0, r: plan?.ground?.r ?? R + 6, h: cityY, falloff: plan?.ground?.falloff ?? 12 });
    // Where its plan lands you somewhere else (a ferry landing), that is levelled too.
    if (plan?.spawn) pads.push({ x: plan.spawn.x, z: plan.spawn.z, r: 6, h: groundY, falloff: 8 });
    // A city laid from the map is wider than the square's ground: level all of it inside its wall,
    // and draw its streets.
    if (city) {
      const [x0, z0, x1, z1] = city.wall;
      const ring = city.outline;
      // Round a wall that follows its rock, only the ground under the rock: none spills out over the lava.
      const onRock = (x: number, z: number) => {
        if (!ring) return true;
        let inside = false;
        let near = Infinity;
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const [xi, zi] = ring[i];
          const [xj, zj] = ring[j];
          if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
          near = Math.min(near, alongSegment(x, z, { x: xi, z: zi }, { x: xj, z: zj }).d);
        }
        return inside && near > 5;
      };
      const step = ring ? 10 : 16;
      for (let x = x0; x <= x1 + 1; x += step) {
        for (let z = z0; z <= z1 + 1; z += step) {
          const px = Math.min(x, x1);
          const pz = Math.min(z, z1);
          if (onRock(px, pz)) pads.push(ring ? { x: px, z: pz, r: 9, h: cityY, falloff: 5 } : { x: px, z: pz, r: 14, h: groundY, falloff: 12 });
        }
      }
      // And under the wall itself, so it stands level all the way round, its rock falling away outside.
      ring?.forEach(([ax, az], i) => {
        const [bx, bz] = ring[(i + 1) % ring.length];
        const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 6);
        for (let k = 0; k < n; k++) pads.push({ x: ax + ((bx - ax) * k) / n, z: az + ((bz - az) * k) / n, r: 4, h: cityY, falloff: 3 });
      });
      // Its towers stand wider than the wall, out over the rock's edge: each its own footing.
      // (And a square wall's, where its corners stand out on rising ground: Frostmarch Hold's.)
      if (ring || city.towerPads) for (const [x, z] of city.towers) pads.push({ x, z, r: 6.5, h: cityY, falloff: 3 });
      for (const [x, z, r] of city.landings ?? []) pads.push({ x, z, r, h: cityY, falloff: 6 });
      if (city.spawn) pads.push({ x: city.spawn.x, z: city.spawn.z, r: 6, h: cityY, falloff: 8 });
      for (const st of city.streets) {
        for (let i = 0; i < st.points.length - 1; i++) {
          const [ax, az] = st.points[i];
          const [bx, bz] = st.points[i + 1];
          roads.push({ a: { x: ax, z: az, h: cityY }, b: { x: bx, z: bz, h: cityY }, width: st.width });
        }
      }
      const br = city.bridge;
      if (br) {
        // Over the lava on stone arches, from the landing before the gate to the bridgehead, level
        // with both: as many spans of its model as it needs (docs/map-sheets/ember-wastes.md).
        const [ax, az] = br.a;
        const [bx, bz] = br.b;
        const length = Math.hypot(bx - ax, bz - az);
        const rot = Math.atan2(ax - bx, az - bz);
        const deckY = cityY + 0.35;
        const spans = Math.max(1, Math.round(length / br.span));
        for (let i = 0; i < spans; i++) {
          const t = (i + 0.5) / spans;
          pieces.push(piece('pier', bx + (ax - bx) * t, bz + (az - bz) * t, rot, br.width, length / spans, style, { solid: false, model: br.model, top: deckY }));
        }
        decks.push({ x: (ax + bx) / 2, z: (az + bz) / 2, hw: br.width / 2 - 0.4, hd: length / 2 + 0.6, rot, h: deckY });
        // The rock under it cut down below its deck, so the piers stand on rock and none of it shows
        // through the planking where the land rises towards the bridgehead; the lava runs between.
        for (let k = 1; k < spans; k++) {
          const t = k / spans;
          pads.push({ x: bx + (ax - bx) * t, z: bz + (az - bz) * t, r: 4, h: cityY - 2.5, falloff: 4 });
        }
        places.push({ name: br.name, x: (ax + bx) / 2, z: (az + bz) / 2, r: 10 });
      }
    }
    // The lane through a planned town's square, from where you arrive to the way north.
    const main = laneTo(plan, 'main');
    if (main) roads.push({ a: { x: main.points[0][0], z: main.points[0][1], h: groundY }, b: { x: main.points[1][0], z: main.points[1][1], h: groundY }, width: main.width });
    // A town laid out from the map spreads further than a street's rows did: a building out near
    // the edge of that ground has its own, so none hangs over the first terrace.
    if (plan) {
      for (const p of t.pieces) {
        if (p.kind === 'stall' || p.kind === 'lantern' || p.kind === 'prop') continue;
        const reach = Math.hypot(p.w, p.d) / 2;
        if (Math.hypot(p.x, p.z) + reach <= (plan.ground?.r ?? R)) continue;
        // Out in the fields (a farmstead, a hamlet) the land may stand higher or lower than the
        // square: there a building is levelled on its own ground, not dug down or built up to the town's.
        const out = Math.hypot(p.x, p.z) > (plan.ground?.r ?? R) + OWN_GROUND;
        pads.push({ x: p.x, z: p.z, r: reach + 1.5, h: out ? baseHeight(land, p.x, p.z) : groundY, falloff: 5 });
      }
    }
  }

  // What the region's map paints round a town still laid by its size's rule (townPlan.ts, OUTSKIRTS):
  // hamlets, farmsteads, mills, manors, shrines, each on level ground of its own; low walls round
  // a courtyard, fields. Laid before anything is searched for, so the roads, spots and groves keep
  // clear of them; what was searched for before them is pinned in the same file.
  const outskirts = OUTSKIRTS[regionId];
  const drawnHere = (s: { edition: Edition }) => s.edition === 'all' || edition === 'steam';
  const outskirtPads = new Set<Pad>();
  const outskirtDecks = new Set<Deck>();
  const outskirtRoads = new Set<Road>();
  /** The outskirts' bridges, whose roads are carried over their gorges (Road.over). */
  const carried: { a: { x: number; z: number }; b: { x: number; z: number }; w: number }[] = [];
  const carry = () => {
    for (const r of roads) {
      const mid = { x: (r.a.x + r.b.x) / 2, z: (r.a.z + r.b.z) / 2 };
      if (carried.some((c) => { const { t, d } = alongSegment(mid.x, mid.z, c.a, c.b); return d < c.w / 2 && t > 0 && t < 1; })) r.over = true;
    }
  };
  for (const b of (outskirts?.buildings ?? []).filter(drawnHere)) {
    const plot = plotOf(b, BUILT);
    const kind: PieceKind = b.type === 'shrine' ? 'shrine' : b.type === 'well' ? 'well' : 'hut';
    pieces.push(piece(kind, b.x, b.z, rad(b.rot), plot.w, plot.d, style, { storeys: 1, model: b.model, id: b.id, ...(b.through ? { solid: false } : {}), ...(b.inWater === 'stilts' ? { stilts: true } : {}) }));
    if (b.through) {
      // An arch: the stone either side of its way through is what you bump into.
      const block = plot.w / 2 - b.through;
      for (const s of [-1, 1]) {
        const at = local(b.x, b.z, rad(b.rot), s * (b.through + block / 2), 0);
        pieces.push(piece('post', at.x, at.z, rad(b.rot), block, plot.d, style, { id: `${b.id}.post${s < 0 ? 'West' : 'East'}` }));
      }
    }
    if (b.name) places.push({ name: b.name, x: b.x, z: b.z, r: Math.hypot(plot.w, plot.d) / 2 + 4 });
    // On stilts over the water: no ground raised under it.
    if (b.inWater === 'stilts') continue;
    const reach = Math.hypot(plot.w, plot.d) / 2;
    const out = Math.hypot(b.x, b.z) > R + OWN_GROUND;
    const pad: Pad = { x: b.x, z: b.z, r: reach + 1.5, h: b.ground !== undefined ? groundY + b.ground : out ? baseHeight(land, b.x, b.z) : groundY, falloff: 5 };
    pads.push(pad);
    outskirtPads.add(pad);
  }
  for (const e of (outskirts?.extras ?? []).filter(drawnHere)) {
    if (e.kind === 'wall') pieces.push(piece('wall', e.x, e.z, rad(e.rot), e.length ?? 10, e.storeys ? 1.6 : 1.2, style, { storeys: e.storeys ?? 1, id: e.id }));
    else if (e.kind === 'prop' && e.model) {
      pieces.push({ ...prop(e.model, e.x, e.z, rad(e.rot), style), id: e.id, ...(LANDFORM.has(e.model) ? { sunk: true } : {}), ...(OPEN_PROPS.has(e.model) ? { solid: false } : {}) });
      const trunk = TRUNK[e.model];
      if (trunk) pieces.push(piece('post', e.x, e.z, rad(e.rot), trunk, trunk, style, { id: `${e.id}.trunk` }));
      // A prop that is a place of its own (Blackwind's sinkhole): the heads-up display names it as you reach it.
      if (e.name) places.push({ name: e.name, x: e.x, z: e.z, r: Math.hypot(...PROP_SIZE[e.model]) / 2 + 4 });
      if (e.model === 'giantHelm') helmShell(e.x, e.z, rad(e.rot)).forEach((q, i) => pieces.push(piece('post', q.x, q.z, rad(e.rot), HELM.post, HELM.post, style, { id: `${e.id}.shell${i}` })));
      // Stepping stones you cross on: their tops, just above the water.
      if (e.model === 'steppingStones') {
        const deck: Deck = { x: e.x, z: e.z, hw: 0.9, hd: PROP_SIZE.steppingStones[1] / 2, rot: rad(e.rot), h: land.waterLevel + 0.6 };
        decks.push(deck);
        outskirtDecks.add(deck);
      }
    }
    else if (e.kind === 'pier') {
      // A plank walk on posts out over the water, as a town plan's pier (Blackwind's eel-trap walks).
      const len = e.length ?? 9;
      const top = land.waterLevel + 0.9;
      const deck: Deck = { x: e.x, z: e.z, hw: 1.8, hd: len / 2, rot: rad(e.rot), h: top };
      decks.push(deck);
      outskirtDecks.add(deck);
      pieces.push(piece('pier', e.x, e.z, rad(e.rot), 3.6, len, style, { solid: false, top, id: e.id }));
    } else if (e.kind === 'boat') pieces.push(piece('boat', e.x, e.z, rad(e.rot), 2.6, 8, style, { id: e.id }));
    else if (e.kind === 'bridge' && e.a && e.b) {
      // A bridge over a gorge, level with the town's ground at both ends, as many spans of its model
      // as it needs (as the Ember Bridge is laid): the roads along it are carried, below.
      const [ax, az] = e.a;
      const [bx, bz] = e.b;
      const length = Math.hypot(bx - ax, bz - az);
      const rot = Math.atan2(ax - bx, az - bz);
      const width = e.width ?? 5;
      const top = groundY + 0.35;
      const spans = Math.max(1, Math.round(length / (e.span ?? 15)));
      for (let i = 0; i < spans; i++) {
        const t = (i + 0.5) / spans;
        pieces.push(piece('pier', bx + (ax - bx) * t, bz + (az - bz) * t, rot, width, length / spans, style, { solid: false, model: e.model ?? 'skyBridge', top, id: `${e.id}.span${i}` }));
      }
      const deck: Deck = { x: (ax + bx) / 2, z: (az + bz) / 2, hw: width / 2 - 0.4, hd: length / 2 + 0.6, rot, h: top };
      decks.push(deck);
      outskirtDecks.add(deck);
      carried.push({ a: { x: ax, z: az }, b: { x: bx, z: bz }, w: width });
      if (e.name) places.push({ name: e.name, x: deck.x, z: deck.z, r: 10 });
    }
  }
  // The tracks the map draws out here: along the land as it lies, or at the heights the map gives
  // them over the town's ground (a ramp that is level before a gate on a plateau's lip); a stair
  // drawn as steps where it climbs.
  for (const path of (outskirts?.paths ?? []).filter(drawnHere)) {
    const hOf = (i: number) => (path.heights ? groundY + path.heights[i] : baseHeight(land, path.points[i][0], path.points[i][1]));
    for (let i = 0; i < path.points.length - 1; i++) {
      const [ax, az] = path.points[i];
      const [bx, bz] = path.points[i + 1];
      const a = { x: ax, z: az, h: hOf(i) };
      const b = { x: bx, z: bz, h: hOf(i + 1) };
      const climbs = Math.abs(b.h - a.h) > 0.05;
      const road: Road = { a, b, width: path.width, ...(path.stairs && climbs ? { stairs: true } : {}) };
      roads.push(road);
      outskirtRoads.add(road);
      if (path.stairs && climbs) pieces.push(piece('stairs', (ax + bx) / 2, (az + bz) / 2, Math.atan2(ax - bx, az - bz), path.width + 0.8, Math.hypot(bx - ax, bz - az), style, { solid: false, steps: { from: a.h, to: b.h } }));
    }
  }

  // The sect on its plateau to the north, and the road straight up to its gate. (A road that
  // doubled back on itself bent its own two halves where they ran close, tilting it sideways.)
  let sect: Site['sect'] = null;
  const cityPlan = town && !plan ? CITY_PLAN[regionId] : undefined;
  const spawnZ = plan?.spawn ? plan.spawn.z : cityPlan?.spawn ? cityPlan.spawn.z : town ? R + 3 : 10;
  const spawnX = plan?.spawn?.x ?? cityPlan?.spawn?.x ?? 0;
  // From where you arrive, by the stops of the town's own route, to the square and out of its north end.
  const route: { x: number; z: number }[] = [{ x: spawnX, z: spawnZ }, ...(plan?.routes[0] && plan.stops ? plan.routes[0].via.map((v) => (typeof v === 'string' ? plan.stops!.find((st) => st.id === v)! : { x: v[0], z: v[1] })).filter(Boolean).map((v) => ({ x: v.x, z: v.z })) : []), ...(plan?.routes[1] && plan.stops ? plan.routes[1].via.slice(1).map((v) => (typeof v === 'string' ? plan.stops!.find((st) => st.id === v)! : { x: v[0], z: v[1] })).map((v) => ({ x: v.x, z: v.z })) : []), ...(cityPlan?.spawn?.via ?? []).map(([x, z]) => ({ x, z })), { x: 0, z: 0 }, ...(cityPlan ? cityPlan.route.map(([x, z]) => ({ x, z })) : [{ x: 0, z: -R - 1 }])];
  const heldBy = REGION_MAP_BY_ID[regionId]?.heldBy ?? null;
  if (heldBy) {
    const plan = SEAT_PLAN[regionId];
    const sz = plan?.at?.z ?? -(R + SECT_GAP + SECT_RADIUS);
    const sx = plan?.at?.x ?? 0;
    const sy = groundY + (plan?.rise ?? SECT_RISE);
    sect = { id: heldBy, x: sx, z: sz, y: sy };
    if (!plan?.island) {
      // Level ground under the whole compound, its corners too: a round pad the width of the square
      // left the corners' walls hanging over the slope. One pad would have to reach out over the
      // stairs to cover the corners, so each corner has its own.
      pads.push({ x: sx, z: sz, r: SECT_RADIUS + 2, h: sy, falloff: 12 });
      const c = SECT_RADIUS - 5;
      for (const [cx, cz] of [[-c, -c], [c, -c], [-c, c], [c, c]]) pads.push({ x: sx + cx, z: sz + cz, r: 9, h: sy, falloff: 8 });
    }
    // A seat laid out from the map (SEAT_PLAN): its own buildings, paths and people's places, on the
    // same levelled ground. The way up ends before its gate hall's arch.
    const seat = plan ? laySeat(plan, heldBy, sect) : null;
    if (seat) {
      sect.stand = seat.stand;
      pads.push(...seat.pads);
    }
    const front = seat ? seat.front + 0.1 : sz + SECT_RADIUS - 1;
    const doorX = seat?.doorX ?? 0;
    const cliff = CLIFF_STAIR[regionId];
    const bridge = plan?.bridge;
    if (plan?.inCity) {
      // Inside the city's wall: the city's own street runs to its inner gate.
    } else if (bridge) {
      // Out over the water on a bridge of planks on posts, from the shore by the town to the way in
      // (docs/map-sheets/blackwind-marsh.md), a lantern on a pole at every span's end. The lane from
      // the square runs to its foot; under the way in, the seat's own path takes over.
      const [ax, az] = bridge.a;
      const [bx, bz] = bridge.b;
      const length = Math.hypot(bx - ax, bz - az);
      const rot = Math.atan2(ax - bx, az - bz);
      const deckY = groundY + 0.35;
      const spans = Math.ceil(length / BRIDGE_SPAN);
      const step = length / spans;
      for (let i = 0; i < spans; i++) {
        const t = (i + 0.5) / spans;
        const x = bx + (ax - bx) * t;
        const z = bz + (az - bz) * t;
        pieces.push(piece('pier', x, z, rot, bridge.width, step, SECT_STYLE[heldBy] ?? style, { solid: false, model: 'lanternBridge', top: deckY }));
      }
      decks.push({ x: (ax + bx) / 2, z: (az + bz) / 2, hw: bridge.width / 2, hd: length / 2, rot, h: deckY });
      const bends = [[0, 0] as [number, number], ...(bridge.lane ?? []), bridge.b];
      bends.slice(1).forEach(([x, z], i) => roads.push({ a: { x: bends[i][0], z: bends[i][1], h: groundY }, b: { x, z, h: i === bends.length - 2 ? deckY : groundY }, width: 4 }));
      route.push({ x: bx, z: bz }, { x: ax, z: az });
      if (plan.quay) {
        route.push({ x: plan.quay.b[0], z: plan.quay.b[1] });
        places.push({ name: 'The Palace Quay', x: (plan.quay.a[0] + plan.quay.b[0]) / 2, z: plan.quay.a[1], r: 8 });
      }
      for (const [x, z, r] of plan.margin ?? []) pads.push({ x, z, r, h: land.waterLevel + 0.35, falloff: 2.5 });
      places.push({ name: 'The Lantern Bridge', x: (ax + bx) / 2, z: (az + bz) / 2, r: 9 });
    } else if (cliff) {
      // A cliff stands between the town and the sect (docs/map-sheets): the road runs to the foot of a
      // stair cut up through it, and on from the stair's head, level along the shelf, to the gate.
      const footY = groundY + 1.5;
      // Up to the landing's west edge where there is one, and level across it to the stair's foot.
      const ld = cliff.landing;
      const fl = cliff.flights;
      if (fl) {
        // Flight by flight, turning on landings, from the town's gate to the head of the cliff.
        const at = (k: number) => ({ x: fl.pts[k][0], z: fl.pts[k][1], h: groundY + fl.rise[k] });
        const stairStyle = SECT_STYLE[heldBy] ?? style;
        roads.push({ a: { x: fl.from[0], z: fl.from[1], h: groundY }, b: at(0), width: 4 });
        route.push({ x: fl.from[0], z: fl.from[1] });
        for (let k = 0; k < fl.pts.length - 1; k++) {
          const a = at(k);
          const b = at(k + 1);
          const len = Math.hypot(b.x - a.x, b.z - a.z);
          const climbs = Math.abs(b.h - a.h) > 0.05;
          roads.push({ a, b, width: climbs ? 3.6 : 4.2, stairs: climbs || undefined });
          if (climbs) pieces.push(piece('stairs', (a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(a.x - b.x, a.z - b.z), 4.4, len, stairStyle, { solid: false, steps: { from: a.h, to: b.h } }));
          else {
            // A landing: level paving where the stair turns.
            const n = Math.max(1, Math.ceil(len / 3));
            for (let q = 0; q <= n; q++) pads.push({ x: a.x + ((b.x - a.x) * q) / n, z: a.z + ((b.z - a.z) * q) / n, r: 2.4, h: a.h, falloff: 2 });
            pieces.push(piece('paving', (a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(b.x - a.x, b.z - a.z), 4.4, len + 4.4, stairStyle, { solid: false }));
          }
          route.push({ x: b.x, z: b.z });
        }
        for (const [ax, az, bx, bz] of fl.walls ?? []) pieces.push(wall(ax, az, bx, bz, stairStyle, true));
        const last = at(fl.pts.length - 1);
        roads.push({ a: last, b: { x: plan?.gateHall.x ?? 0, z: front + 2, h: sy }, width: 5 });
        if (fl.landing) {
          // The highest landing, where the last flight begins.
          let mid = -1;
          fl.rise.forEach((r, k) => {
            if (k > 0 && r === fl.rise[k - 1] && r > 0) mid = k;
          });
          if (mid > 0) places.push({ name: fl.landing, x: (fl.pts[mid - 1][0] + fl.pts[mid][0]) / 2, z: (fl.pts[mid - 1][1] + fl.pts[mid][1]) / 2, r: 7 });
        }
        places.push({ name: cliff.name, x: cliff.x, z: (cliff.foot + cliff.head) / 2, r: 12 });
      } else if (ld) {
        roads.push({ a: { x: 0, z: -R - 2, h: groundY }, b: { x: ld.x0, z: (ld.z0 + ld.z1) / 2, h: footY }, width: 5 });
        roads.push({ a: { x: ld.x0, z: (ld.z0 + ld.z1) / 2, h: footY }, b: { x: cliff.x, z: cliff.foot, h: footY }, width: 5 });
      } else roads.push({ a: { x: 0, z: -R - 2, h: groundY }, b: { x: cliff.x, z: cliff.foot, h: footY }, width: 5 });
      if (!fl) {
        roads.push({ a: { x: cliff.x, z: cliff.foot, h: footY }, b: { x: cliff.x, z: cliff.head, h: sy }, width: 7, stairs: true });
        roads.push({ a: { x: cliff.x, z: cliff.head, h: sy }, b: { x: 0, z: front + 2, h: sy }, width: 5 });
        pieces.push(piece('stairs', cliff.x, (cliff.foot + cliff.head) / 2, 0, 8, cliff.foot - cliff.head, SECT_STYLE[heldBy] ?? style, { solid: false, steps: { from: footY, to: sy } }));
      }
      if (ld) {
        // Level at the stair's foot, paved, with a kerb on its open sides.
        const lz = (ld.z0 + ld.z1) / 2;
        const half = (ld.z1 - ld.z0) / 2;
        const n = Math.ceil((ld.x1 - ld.x0 - 2 * half) / half);
        for (let k = 0; k <= n; k++) pads.push({ x: ld.x0 + half + ((ld.x1 - ld.x0 - 2 * half) * k) / n, z: lz, r: half, h: footY, falloff: 2, square: 0 });
        pieces.push(piece('paving', (ld.x0 + ld.x1) / 2, lz, 0, ld.x1 - ld.x0, ld.z1 - ld.z0, style, { solid: false }));
        pieces.push(piece('kerb', (ld.x0 + ld.x1) / 2 + 2, ld.z1, 0, ld.x1 - ld.x0 - 4, 0.35, style, { solid: false }));
        pieces.push(piece('kerb', ld.x1, lz, Math.PI / 2, ld.z1 - ld.z0, 0.35, style, { solid: false }));
        places.push({ name: 'The Stair Landing', x: (ld.x0 + ld.x1) / 2, z: lz, r: 7 });
      }
      if (!fl) {
        places.push({ name: cliff.name, x: cliff.x, z: (cliff.foot + cliff.head) / 2, r: 9 });
        route.push({ x: cliff.x, z: cliff.foot }, { x: cliff.x, z: cliff.head });
      }
    } else {
      // The road climbs gently from the town to the foot of the stairs, and the stairs climb the rest.
      const foot = front + 2 + STAIR_LENGTH;
      const footY = groundY + SECT_RISE * (1 - STAIR_SHARE);
      roads.push({ a: { x: 0, z: -R - 2, h: groundY }, b: { x: 0, z: foot, h: footY }, width: 5 });
      roads.push({ a: { x: 0, z: foot, h: footY }, b: { x: 0, z: front + 2, h: sy }, width: 7, stairs: true });
      pieces.push(piece('stairs', 0, (foot + front + 2) / 2, 0, 8, STAIR_LENGTH, SECT_STYLE[heldBy] ?? style, { solid: false, steps: { from: footY, to: sy } }));
    }
    if (seat && plan) {
      pieces.push(...seat.pieces);
      roads.push(...seat.roads);
      places.push(...seat.places);
    } else {
      for (const p of laySect(heldBy)) pieces.push(placed(p, 0, sz));
    }
    places.push({ name: SECT_BY_ID[heldBy]?.name ?? 'The sect', x: doorX, z: front, r: 8 });
    if (plan?.door) {
      // In under the way in, across the court, to the front of the hall you go into.
      // (Round the sect's signature in the middle of the court, not over it.)
      route.push({ x: plan.gateHall.x, z: plan.gateHall.z - SEAT_SIZE[plan.gate?.model ?? 'gateHall'][1] / 2 - 3 }, { x: sx + 7, z: sz + 4 }, { x: sx + 7, z: sz - 4 }, { x: doorX, z: front + 2 });
    } else {
      // To the hall's front, and for a seat on through its arch into the court.
      route.push({ x: 0, z: front + 2 }, { x: 0, z: plan ? plan.gateHall.z - SEAT_SIZE.gateHall[1] / 2 - 3 : sz + 8 });
    }
  }

  // What only this region has.
  const harbour = HARBOUR[regionId];
  const cliffHarbour = HARBOUR_CLIFF[regionId];
  if (harbour && town && cliffHarbour) {
    // Down the cliff by its stair, two flights and a landing, then a pier out across the flats.
    const { a, reach, flights, hut } = cliffHarbour;
    const [top, landing, landed, foot] = flights;
    const at = (r: number) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r });
    // The pier is the quay's own stone, 2 m over the water.
    const pierY = land.waterLevel + 2;
    const half = (groundY + pierY) / 2;
    const legs: [number, number, number, number][] = [
      [R - 2, groundY, top, groundY],
      [top, groundY, landing, half],
      [landing, half, landed, half],
      [landed, half, foot, pierY],
    ];
    for (const [r0, h0, r1, h1] of legs.filter(([r0, , r1]) => r1 - r0 > 0.1)) {
      const p0 = { ...at(r0), h: h0 };
      const p1 = { ...at(r1), h: h1 };
      const climbs = Math.abs(h1 - h0) > 0.05;
      roads.push({ a: p0, b: p1, width: 4, ...(climbs ? { stairs: true } : {}) });
      if (climbs) pieces.push(piece('stairs', (p0.x + p1.x) / 2, (p0.z + p1.z) / 2, Math.atan2(p0.x - p1.x, p0.z - p1.z), 4.8, r1 - r0, style, { solid: false, steps: { from: h0, to: h1 } }));
    }
    const mid = at((foot + reach) / 2);
    pieces.push(piece('pier', mid.x, mid.z, a, 3.6, reach - foot, style, { solid: false }));
    decks.push({ x: mid.x, z: mid.z, hw: 1.8, hd: (reach - foot) / 2, rot: a, h: pierY });
    const end = at(reach);
    for (const side of [-1, 1]) {
      const bx = end.x - Math.sin(a) * 6 + Math.cos(a) * side * 4.5;
      const bz = end.z - Math.cos(a) * 6 - Math.sin(a) * side * 4.5;
      pieces.push(piece('boat', bx, bz, a, 2.6, 8, style, { solid: true }));
    }
    // The fisher's hut on the quay under the cliff, south of the stair, its door to the cliff.
    const [hx, hz] = hut;
    pads.push({ x: hx, z: hz, r: 4.5, h: pierY, falloff: 3 });
    pieces.push(piece('hut', hx, hz, -Math.PI / 2, 7.4, 4.4, style, { storeys: 1, model: 'fisherHut' }));
    places.push({ name: harbour, x: end.x, z: end.z, r: 8 });
  } else if (harbour && town) {
    // The harbour: a stone pier out to the nearest deep water, and boats tied up beside it.
    let best = { a: 0, r: 0 };
    for (let a = 0; a < Math.PI * 2 && !best.r; a += Math.PI / 36) {
      // East or west, never along the street: not across the way you arrive, nor the road north.
      if (Math.abs(Math.sin(a)) < 0.6) continue;
      for (let r = R + 4; r < 80; r += 1) {
        if (baseHeight(land, Math.sin(a) * r, Math.cos(a) * r) < land.waterLevel - 1) {
          best = { a, r };
          break;
        }
      }
    }
    const a = best.r ? best.a : Math.PI / 2;
    // A road from the town down to the shore, and from there a pier on posts over open water.
    const shore = Math.max(R + 2, (best.r || R + 10) - 6);
    const reach = shore + 20;
    const pierY = land.waterLevel + 0.4;
    const at = (r: number) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r });
    const town0 = at(R - 2);
    const shore0 = at(shore);
    roads.push({ a: { ...town0, h: groundY }, b: { ...shore0, h: pierY + 0.5 }, width: 3.5 });
    const x2 = at(reach).x;
    const z2 = at(reach).z;
    const mid = at((shore + reach) / 2);
    const pier = piece('pier', mid.x, mid.z, a, 3.6, reach - shore, style, { solid: false });
    pieces.push(pier);
    decks.push({ x: mid.x, z: mid.z, hw: 1.8, hd: (reach - shore) / 2, rot: a, h: pierY + 0.5 });
    for (const side of [-1, 1]) {
      const bx = x2 - Math.sin(a) * 6 + Math.cos(a) * side * 4.5;
      const bz = z2 - Math.cos(a) * 6 - Math.sin(a) * side * 4.5;
      pieces.push(piece('boat', bx, bz, a, 2.6, 8, style, { solid: true }));
    }
    // A fisher's hut at the water's edge beside the pier's road (docs/NEW-BUILDINGS-PLACEMENT.md):
    // its door towards the road, its deck and drying net towards the water, on a landing of its own.
    const hutAt = at(shore - 2);
    const hx = hutAt.x + Math.cos(a) * 6;
    const hz = hutAt.z - Math.sin(a) * 6;
    pads.push({ x: hx, z: hz, r: 5.5, h: Math.max(baseHeight(land, hx, hz), land.waterLevel + 0.5), falloff: 6 });
    pieces.push(piece('hut', hx, hz, a - Math.PI / 2, 7.4, 4.4, style, { storeys: 1, model: 'fisherHut' }));
    places.push({ name: harbour, x: x2, z: z2, r: 8 });
  }
  if (regionId === 'fallenBattlefield') {
    // The fallen god: ribs as tall as halls, a skull, swords and banners of the armies that met here.
    const gz = -52;
    pads.push({ x: 4, z: gz, r: 22, h: baseHeight(land, 4, gz), falloff: 14 });
    for (let i = 0; i < 6; i++) pieces.push(piece('ribs', (i - 2.5) * 5.5, gz, 0, 1.4, 1.4, style, { storeys: i }));
    pieces.push(piece('skull', 20, gz - 2, -0.5, 9, 8, style));
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996;
      const r = 26 + (i % 5) * 9;
      pieces.push(piece(i % 3 === 0 ? 'banner' : 'blade', Math.sin(a) * r, Math.cos(a) * r - 10, a, 0.5, 0.5, style));
    }
    places.push({ name: 'The Fallen God', x: 0, z: gz, r: 20 });
  }
  if (!town) {
    // Where you arrive in a land nobody lives in: a wayside shrine.
    pieces.push(piece('shrine', -6, -4, FACE_EAST, 4, 4, style));
    // The cracked bell in its frame beside it (docs/PROPS-PLACEMENT.md), facing the way you arrive.
    pieces.push(prop('crackedBell', -6, 0.9, FACE_EAST, style));
    places.push({ name: 'Wayside Shrine', x: -6, z: -4, r: 5 });
  }
  // The teleportation array (systems/map.ts, teleportTo): on level ground just outside the town's
  // south gate, to the side of the way in, or beside the shrine where there is no town.
  const tele = plan?.array ? { x: plan.array[0], z: plan.array[1] } : town ? { x: R * 0.5, z: R + 9 } : { x: 8, z: 6 };
  pads.push({ x: tele.x, z: tele.z, r: 6, h: town ? groundY : clearingHeight(land), falloff: 8 });
  pieces.push(piece('array', tele.x, tele.z, 0, 7, 7, { ...style, base: '#8a857a' }, { solid: false, mark: 'teleport', label: 'Teleportation Array' }));
  places.push({ name: 'Teleportation Array', x: tele.x, z: tele.z, r: 5 });

  const rivers: River[] = [];
  const lakes: Lake[] = [];

  // The wilds (M19.5). First the roads out, each from the edge of the town to a waystone, because
  // everything else keeps off the roads.
  const regionOf = (id: string) => REGIONS.find((r) => r.id === id)?.name ?? id;
  const shapedSoFar = (): LandProfile & Shaped => ({ ...land, rivers, lakes, pads, roads });
  const waystones: Waystone[] = [];
  for (const w of wayBearings(regionId)) {
    // From just outside the town: a city's walls are square, so a road leaving by a corner starts
    // further out than one leaving by a side.
    const from = !town ? CLEARING - 2 : town.tier === 'city' ? (R + 1) / Math.max(Math.abs(Math.sin(w.bearing)), Math.abs(Math.cos(w.bearing))) + 4 : R + 7;
    // Out from the town, unless the region's map draws this one from the sect's seat (SEAT_PLAN).
    const viaSeat = SEAT_PLAN[regionId]?.ways?.[w.to];
    const end = { x: Math.sin(w.bearing) * (WAYSTONE_RADIUS + 2), z: Math.cos(w.bearing) * (WAYSTONE_RADIUS + 2) };
    // Or the town's own plan draws it, all the way from its square, or the region's outskirts from
    // the town's edge (townPlan.ts, ways).
    const drawn = viaSeat ?? plan?.ways?.[w.to] ?? cityPlan?.ways[w.to] ?? outskirts?.ways?.[w.to];
    const way = drawn ? roadAlong(shapedSoFar(), [...drawn.map(([vx, vz]) => ({ x: vx, z: vz })), end]) : roadOut(shapedSoFar(), from, w.bearing, WAYSTONE_RADIUS + 2);
    roads.push(...way);
    // A village with no wall has lanes, not gates: one runs from its square to where each road out begins.
    const lane = drawn ? undefined : laneTo(plan, w.to);
    if (lane) roads.push(...roadAlong(shapedSoFar(), [...lane.points.map(([lx, lz]) => ({ x: lx, z: lz })), way[0].a], lane.width));
    const x = Math.sin(w.bearing) * WAYSTONE_RADIUS;
    const z = Math.cos(w.bearing) * WAYSTONE_RADIUS;
    // Beside the road's end, facing back down it towards the town.
    const side = local(x, z, w.bearing + Math.PI, 3.2, 0);
    pieces.push(piece('waystone', side.x, side.z, w.bearing + Math.PI, 1.4, 0.8, style, { label: regionOf(w.to) }));
    waystones.push({ to: w.to, x, z, r: 4.5, bearing: w.bearing });
    places.push({ name: `The road to ${regionOf(w.to)}`, x, z, r: 7 });
  }
  carry();
  // The river, and its lake, once the roads are down: clear of the town, the sect, the harbour,
  // where you arrive and the waystones, crossing each road it meets squarely and never running
  // along one (water.ts).
  const waterKeep: Keep[] = [
    // Not the outskirts' own ground, piers or tracks: those were placed by the water as it already
    // ran, so the water keeps its course rather than bending round them.
    ...pads.filter((p) => !outskirtPads.has(p)).map((p) => ({ x: p.x, z: p.z, r: p.r + (p.falloff ?? 10) })),
    ...decks.filter((d) => !outskirtDecks.has(d)).map((d) => ({ x: d.x, z: d.z, r: d.hd + 10 })),
    ...waystones.map((w) => ({ x: w.x, z: w.z, r: 10 })),
    { x: spawnX, z: spawnZ, r: 14 },
  ];
  // A town whose plan draws its water has that water and no other (townPlan.ts): cut after the
  // ground is levelled, so a channel can run close by a house. Its paths are laid first, on dry land.
  for (const pa of [...(plan?.paths ?? []), ...(cityPlan?.paths ?? [])]) roads.push(...roadAlong(shapedSoFar(), pa.points.map(([x, z]) => ({ x, z })), pa.width));
  for (const rv of plan?.water?.rivers ?? []) {
    const pts = rv.points.map(([x, z]) => ({ x, z }));
    const xs = pts.map((q) => q.x);
    const zs = pts.map((q) => q.z);
    const reach = rv.halfWidth + rv.bank;
    rivers.push({ pts, hw: rv.halfWidth, bank: rv.bank, bed: land.waterLevel - (rv.race ? 0.9 : 1.3), dug: true, race: rv.race, box: { x0: Math.min(...xs) - reach, x1: Math.max(...xs) + reach, z0: Math.min(...zs) - reach, z1: Math.max(...zs) + reach } });
  }
  // A seat the map paints in its own water (the Moon Water round the Blood Moon Palace) has that
  // water in place of the region's river: lakes cut first, the seat's island raised out of them.
  const seatLakes = SEAT_PLAN[regionId]?.lakes;
  for (const [x, z, r] of seatLakes ?? []) lakes.push({ x, z, r, bank: 8, bed: land.waterLevel - 1.7 });
  const planks = SEAT_PLAN[regionId]?.planks;
  if (planks) {
    // A plank walk on posts over the wet ground, in lengths of a few metres, each level with the
    // highest ground under it (and never lower than a hand over the water), so it reads as one walk.
    const pts = planks.points;
    const shaped = shapedSoFar();
    const walkStyle = SECT_STYLE[heldBy ?? ''] ?? style;
    const [jx, jz] = pts[0];
    const jTop = Math.max(land.waterLevel + 0.7, heightAt(shaped, jx, jz) + 0.3);
    // The junction: a square landing of planks at the bridge's town foot.
    pieces.push(piece('pier', jx, jz, 0, 5, 5, walkStyle, { solid: false, top: jTop }));
    decks.push({ x: jx, z: jz, hw: 2.5, hd: 2.5, rot: 0, h: jTop });
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const length = Math.hypot(bx - ax, bz - az);
      const rot = Math.atan2(bx - ax, bz - az);
      const n = Math.ceil(length / 7);
      for (let k = 0; k < n; k++) {
        const t0 = k / n;
        const t1 = (k + 1) / n;
        let top = land.waterLevel + 0.7;
        for (let q = 0; q <= 4; q++) {
          const t = t0 + ((t1 - t0) * q) / 4;
          top = Math.max(top, heightAt(shaped, ax + (bx - ax) * t, az + (bz - az) * t) + 0.3);
        }
        const tm = (t0 + t1) / 2;
        const x = ax + (bx - ax) * tm;
        const z = az + (bz - az) * tm;
        // A little longer than its share, so the lengths overlap at each turn.
        const len = (length / n) + 1.2;
        // Mended only as far as anybody still goes: past its first stretch from the bridge it is a ruin.
        pieces.push(piece('pier', x, z, rot, 2.4, len, walkStyle, { solid: false, top, ...(i > 0 ? { worn: true } : {}) }));
        decks.push({ x, z, hw: 1.2, hd: len / 2, rot, h: top });
      }
    }
    const e = planks.end;
    // (Named by its place, not a sign: the model is drawn only where it hangs no name.)
    pieces.push(prop(e.model, e.x, e.z, e.rot, walkStyle));
    pads.push({ x: e.x, z: e.z, r: 4.5, h: heightAt(shaped, e.x, e.z), falloff: 4 });
    places.push({ name: e.name, x: e.x, z: e.z, r: 7 });
  }
  // The pools a region's map paints outside its town, filled with its own water.
  for (const [x, z, r] of outskirts?.lakes ?? []) lakes.push({ x, z, r, bank: 5, bed: land.waterLevel - 1.4 });
  // A city laid from the map has the ponds and pools it paints, and no river of its own.
  for (const [x, z, r] of cityPlan?.lakes ?? []) {
    const h = heightAt(shapedSoFar(), x, z);
    lakes.push({ x, z, r, bank: 5, bed: h - 1.6, surface: h - 0.3 });
  }
  const river = plan?.water || seatLakes || cityPlan ? null : layRiver(regionId, land, waterKeep, roads.filter((r) => !outskirtRoads.has(r)));
  if (river) {
    rivers.push(river);
    const lake = layLake(regionId, land, river, [...waterKeep, ...roadKeep(roads)]);
    if (lake) lakes.push(lake);
  }
  // Koi ponds on the low terraces (docs/3D-WORLD-PLAN.md, release 1; koi.ts), where the painting has them.
  const pondsAt = pinnedOf(regionId, plan)?.ponds;
  if (pondsAt) {
    for (const [x, z] of pondsAt) {
      const h = heightAt(shapedSoFar(), x, z);
      lakes.push({ x, z, r: 4.5, bank: 3, bed: h - 1.1, surface: h - 0.2 });
    }
  } else {
    for (const pond of pondSpots(shapedSoFar(), PONDS[regionId] ?? 0, [...waterKeep, ...roadKeep(roads)])) lakes.push(pond);
  }

  const twin = CLIFF_FALLS[regionId];
  const shelf = land.shelves?.[0];
  // Each pool of falls in turn: the first with the outlet and the seat's garden stream, any more (a
  // fall of its own further along the cliff, Frostpeak's) with only their streams on the shelf.
  for (const group of twin && shelf ? [twin, ...(twin.more ?? [])] : []) {
    if (!shelf) break;
    const first = group === twin;
    const mx = group.xs.reduce((s, x) => s + x, 0) / group.xs.length;
    const edge = cliffZ(shelf, mx);
    // The pool at their foot: a basin cut into the slope under the cliff, its water just under the
    // lowest of its banks, so it holds what falls into it.
    const r = Math.max(5, (Math.max(...group.xs) - Math.min(...group.xs)) / 2 + 2);
    const bank = 2.5;
    const before = shapedSoFar();
    let rim = Infinity;
    for (let k = 0; k < 16; k++) {
      const b = (k / 16) * Math.PI * 2;
      rim = Math.min(rim, heightAt(before, mx + Math.cos(b) * (r + bank + 1), edge + 7 + Math.sin(b) * (r + bank + 1)));
    }
    lakes.push({ x: mx, z: edge + 7, r, bank, bed: rim - 1.2, surface: rim - 0.3 });
    // On the shelf a stream runs to each fall's lip from where they part: nearer the cliff where a
    // seat's garden stream comes down to them, so the court before its gate hall stays open.
    const garden = first ? SEAT_PLAN[regionId]?.stream : undefined;
    const part = { x: mx, z: edge - (garden ? 8 : 13) };
    const water = { hw: 0.9, bank: 0.9, bed: shelf.top - 0.6, surface: shelf.top - 0.16, stream: true };
    for (const x of group.xs) {
      const pts = [part, { x: (mx + x) / 2, z: edge - (garden ? 5 : 8) }, { x, z: cliffZ(shelf, x) - 2.2 }];
      rivers.push({ pts, ...water, box: { x0: Math.min(mx, x) - 3, x1: Math.max(mx, x) + 3, z0: edge - 16, z1: edge + 1 } });
    }
    places.push({ name: group.name, x: mx, z: edge + 9, r: 9 });
    const out = first ? twin!.outlet : undefined;
    if (out) {
      // Level with the pool, dug down through what stands higher on its way.
      const pool = lakes[lakes.length - 1];
      const level = { hw: twin!.outletRiver ? 1.8 : 1.1, bank: 3, bed: pool.bed + 0.5, surface: pool.surface, stream: !twin!.outletRiver };
      const pts = [{ x: mx, z: edge + 7 }, ...out.pts.map(([x, z]) => ({ x, z })), { x: out.pond[0], z: out.pond[1] }];
      const xs = pts.map((p) => p.x);
      const zs = pts.map((p) => p.z);
      rivers.push({ pts, ...level, box: { x0: Math.min(...xs) - 5, x1: Math.max(...xs) + 5, z0: Math.min(...zs) - 5, z1: Math.max(...zs) + 5 } });
      const [px, pz, pr] = out.pond;
      lakes.push({ x: px, z: pz, r: pr, bank: 2.5, bed: pool.bed, surface: pool.surface, garden: true });
      places.push({ name: twin!.outletName ?? 'The Washing Stream', x: out.pts[1][0], z: out.pts[1][1], r: 8 });
    }
    if (garden) {
      // The seat's garden stream (docs/map-sheets): from its pond, down past the gate hall, to where
      // the falls' streams part. It lies level, as all the walk's water does.
      const pts = [...garden.pts.map(([x, z]) => ({ x, z })), part];
      const xs = pts.map((p) => p.x);
      const zs = pts.map((p) => p.z);
      rivers.push({ pts, ...water, box: { x0: Math.min(...xs) - 3, x1: Math.max(...xs) + 3, z0: Math.min(...zs) - 3, z1: Math.max(...zs) + 3 } });
      const [px, pz, pr] = garden.pond;
      lakes.push({ x: px, z: pz, r: pr, bank: 1.6, bed: shelf.top - 1, surface: shelf.top - 0.16, garden: true });
    }
  }

  // Bridges where the roads cross the river. Lava cannot be waded, so a lava river would cut the
  // land in two, bridged or not, and leave whatever lies off the roads beyond it out of reach: a
  // flow from a molten pool to one edge runs instead, which can be walked around, or no lava at all
  // if none fits. (Until the Wastes' roads changed, 2026-10-23, no road happened to cross it.)
  // (A seat's stream is a hand deep: a path crosses it by a footbridge, further down, not by a bridge.)
  // A bridge the plan draws spans what the plan says, a race beside the river and all: the water
  // under it is looked for as one wide crossing, in place of the river's own line there.
  const planBridges = plan?.bridges ?? [];
  const crossed: River[] = rivers.filter((r) => !r.stream && !r.race).flatMap((r) => {
    if (!planBridges.length) return [r];
    const runs: River[] = [];
    let run: { x: number; z: number }[] = [];
    for (let i = 0; i < r.pts.length - 1; i++) {
      const under = planBridges.some((b) => alongSegment(b.x, b.z, r.pts[i], r.pts[i + 1]).d < b.span / 2 + 2);
      if (under) {
        if (run.length > 1) runs.push({ ...r, pts: run });
        run = [];
      } else {
        if (!run.length) run.push(r.pts[i]);
        run.push(r.pts[i + 1]);
      }
    }
    if (run.length > 1) runs.push({ ...r, pts: run });
    return runs;
  });
  for (const b of planBridges) {
    const c = Math.cos(rad(b.rot));
    const sn = Math.sin(rad(b.rot));
    // Across the way, a line of water as wide as the span (water.ts takes a metre off each end).
    crossed.push({ pts: [{ x: b.x - c * 12, z: b.z + sn * 12 }, { x: b.x + c * 12, z: b.z - sn * 12 }], hw: b.span / 2 - 2, bank: 1, bed: 0, box: { x0: b.x - 14, x1: b.x + 14, z0: b.z - 14, z1: b.z + 14 } });
  }
  const bridged = bridgeRoads(roads, crossed, land.waterLevel);
  if (land.lava) {
    rivers.length = 0;
    lakes.length = 0;
    // The region's own flow from a molten pool to one edge, and the lava a city's map paints besides
    // (Cinderforge's moat, lake and cracks), laid so every road goes round it and the bridge crosses it.
    const painted = cityPlan?.lava;
    const flow = layLavaFlow(land, [...waterKeep, ...roadKeep(roads)], roads);
    for (const rv of painted?.rivers ?? []) {
      const pts = rv.points.map(([x, z]) => ({ x, z }));
      const xs = pts.map((q) => q.x);
      const zs = pts.map((q) => q.z);
      const reach = rv.hw + 3;
      rivers.push({ pts, hw: rv.hw, bank: 3, bed: land.waterLevel - 1.3, dug: true, box: { x0: Math.min(...xs) - reach, x1: Math.max(...xs) + reach, z0: Math.min(...zs) - reach, z1: Math.max(...zs) + reach } });
    }
    for (const [x, z, r] of painted?.pools ?? []) lakes.push({ x, z, r, bank: 4, bed: land.waterLevel - 1.7 });
    if (flow) {
      rivers.push(flow.river);
      lakes.push(flow.pool);
    }
  } else {
    roads.splice(0, roads.length, ...bridged.roads);
    const drawn = new Set<string>();
    for (const b of bridged.bridges) {
      const drawnAs = planBridges.find((pb) => Math.hypot(pb.x - b.x, pb.z - b.z) < 3);
      // Two ways over the one bridge (the road and a path that joins it) are one deck, not two.
      if (drawnAs && drawn.has(drawnAs.id)) continue;
      if (drawnAs) drawn.add(drawnAs.id);
      decks.push({ x: b.x, z: b.z, hw: b.width / 2, hd: b.half + 1, rot: b.rot, h: b.h, ...(drawnAs ? { rise: drawnAs.rise } : {}) });
      pieces.push(piece('bridge', b.x, b.z, b.rot, b.width, (b.half + 1) * 2, style, { solid: false, top: b.h, ...(drawnAs ? { rise: drawnAs.rise, id: drawnAs.id, label: drawnAs.name } : {}) }));
    }
    // What the plan stands that is not a building: a pier over the water, boats, the mill's wheel.
    for (const e of plan?.extras ?? []) {
      if (e.edition === 'steam' && edition !== 'steam') continue;
      const rot = rad(e.rot);
      if (e.kind === 'pier') {
        const len = e.length ?? 9;
        const top = land.waterLevel + 0.9;
        decks.push({ x: e.x, z: e.z, hw: 1.8, hd: len / 2, rot, h: top });
        pieces.push(piece('pier', e.x, e.z, rot, 3.6, len, style, { solid: false, top, id: e.id }));
      } else if (e.kind === 'boat') pieces.push(piece('boat', e.x, e.z, rot, 2.6, 8, style, { id: e.id }));
      else if (e.kind === 'millWheel') {
        // Its frame is the piece (the model's own size, so it is drawn at one scale); the wheel's
        // own width is what you bump into, so nobody walks through it as it turns.
        pieces.push(piece('millWheel', e.x, e.z, rot, MILL_WHEEL.frame[0], MILL_WHEEL.frame[1], style, { id: e.id, top: land.waterLevel - MILL_WHEEL.dip }));
        pieces.push(piece('post', e.x, e.z, rot, MILL_WHEEL.across, 2.6, style));
      } else if (e.kind === 'prop' && e.model) pieces.push({ ...prop(e.model, e.x, e.z, rot, style), id: e.id });
      // A low wall round a courtyard (a manor's, a farm's): a garden wall, as a sect's.
      else if (e.kind === 'wall') pieces.push(piece('wall', e.x, e.z, rot, e.length ?? 10, 1.2, style, { storeys: 1, id: e.id }));
    }
    for (const st of plan?.stops ?? []) places.push({ name: st.name, x: st.x, z: st.z, r: st.r });
    // The terraces' channels (channels.ts), clear of everything laid so far, and a footbridge
    // wherever a road crosses one, its deck at the road's height before the channel was cut.
    // The terraces' channels keep to the terraces: none is looked for up on a shelf or across its cliff.
    const shelfKeep: Keep[] = [];
    if (land.shelves?.length) {
      for (let x = -WALK_RADIUS; x <= WALK_RADIUS; x += 12) for (let z = -WALK_RADIUS; z <= WALK_RADIUS; z += 12) if (onShelf(land, x, z)) shelfKeep.push({ x, z, r: 11 });
    }
    const channels = layChannels(regionId, land, [
      ...waterKeep,
      ...shelfKeep,
      ...lakes.map((l) => ({ x: l.x, z: l.z, r: l.r + l.bank + 4 })),
      ...bridged.bridges.map((b) => ({ x: b.x, z: b.z, r: b.half + 8 })),
    ]);
    for (let i = channels.length - 1; i >= 0; i--) if (channels[i].pts.some((p) => onShelf(land, p.x, p.z))) channels.splice(i, 1);
    const before = shapedSoFar();
    const onRoads = footbridges(roads, channels, (x, z) => heightAt(before, x, z));
    const cut = { ...before, rivers: [...rivers, ...channels] };
    const crossings = [...onRoads, ...fieldCrossings(channels, onRoads, (x, z) => heightAt(cut, x, z))];
    for (const f of crossings) {
      decks.push({ x: f.x, z: f.z, hw: f.width / 2, hd: f.length / 2, rot: f.rot, h: f.deck, rise: FOOTBRIDGE_RISE });
      pieces.push(piece('footbridge', f.x, f.z, f.rot, f.width, f.length, style, { solid: false, top: f.deck, water: f.water }));
    }
    // A channel nobody can cross dry-shod is not dug: one found out by the rim, where no bridge fits.
    rivers.push(...channels.filter((ch) => crossings.some((f) => inChannel([ch], f.x, f.z, 1))));
    // A seat's garden stream: a footbridge wherever one of the seat's paths crosses it.
    if (shelf && SEAT_PLAN[regionId]) {
      for (const f of footbridges(roads, rivers.filter((r) => r.stream), () => shelf.top)) {
        decks.push({ x: f.x, z: f.z, hw: f.width / 2, hd: f.length / 2, rot: f.rot, h: f.deck, rise: FOOTBRIDGE_RISE });
        pieces.push(piece('footbridge', f.x, f.z, f.rot, f.width, f.length, SECT_STYLE[heldBy ?? ''] ?? style, { solid: false, top: f.deck, water: f.water }));
      }
    }
  }
  // What stands later keeps off the channels: points along them, kept clear.
  const channelKeep: Keep[] = rivers.filter((r) => r.surface !== undefined && !r.stream).flatMap((r) => r.pts.filter((_, i) => i % 2 === 0).map((p) => ({ x: p.x, z: p.z, r: 2.5 })));

  // The battlefield's swords and banners are older than its roads: none stand in one.
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i];
    if ((p.kind === 'blade' || p.kind === 'banner') && roads.some((rd) => alongSegment(p.x, p.z, rd.a, rd.b).d < rd.width / 2 + 1)) pieces.splice(i, 1);
  }

  // Then the landmarks, each on level ground of its own, clear of the roads and of each other.
  const landmarks: LandmarkSpot[] = [];
  const keep = (): Keep[] => [
    ...landmarks.map((l) => ({ x: l.x, z: l.z, r: LANDMARK_SIZE[l.kind] + 22 })),
    ...bridged.bridges.map((b) => ({ x: b.x, z: b.z, r: b.half + 6 })),
    ...waystones.map((w) => ({ x: w.x, z: w.z, r: 10 })),
    { x: 0, z: spawnZ, r: 20 },
    ...channelKeep.map((k) => ({ ...k, r: k.r + 6 })),
  ];
  for (const def of landmarksOf(regionId)) {
    if (def.kind === 'pier' || def.kind === 'fallenGod') {
      // Already standing: the region's own layout built it.
      const at = places.find((p) => p.name === (def.kind === 'pier' ? HARBOUR[regionId] : 'The Fallen God'));
      if (at) landmarks.push({ id: def.id, name: def.name, kind: def.kind, x: at.x, z: at.z, r: at.r, rot: 0 });
      continue;
    }
    const solidsSoFar = pieces.filter((p) => p.solid).map(footprint);
    const pin = pinnedOf(regionId, plan)?.landmarks?.[def.id];
    const at = pin ? { x: pin[0], z: pin[1] } : landmarkSpot(shapedSoFar(), def, solidsSoFar, keep());
    const size = LANDMARK_SIZE[def.kind];
    const rot = Math.atan2(-at.x, -at.z);
    const h = heightAt(shapedSoFar(), at.x, at.z);
    pads.push({ x: at.x, z: at.z, r: size + 1, h: def.seek === 'shore' ? Math.max(h, land.waterLevel + 0.5) : h, falloff: 8 });
    pieces.push(...layLandmark(def.kind, def.id, at.x, at.z, rot, style));
    landmarks.push({ id: def.id, name: def.name, kind: def.kind, x: at.x, z: at.z, r: size + 4, rot });
    places.push({ name: def.name, x: at.x, z: at.z, r: size + 4 });
  }

  // Then the hunting grounds (M19.6): open ground away from all of that, and from each other.
  const grounds: GroundSpot[] = [];
  for (const def of groundsOf(regionId)) {
    const solidsSoFar = pieces.filter((p) => p.solid).map(footprint);
    const keepOut: Keep[] = [
      ...landmarks.map((l) => ({ x: l.x, z: l.z, r: LANDMARK_SIZE[l.kind] + GROUND_RADIUS * 0.4 })),
      ...waystones.map((w) => ({ x: w.x, z: w.z, r: GROUND_RADIUS * 0.6 })),
      ...grounds.map((g) => ({ x: g.x, z: g.z, r: GROUND_RADIUS * 1.6 })),
      { x: spawnX, z: spawnZ, r: GROUND_RADIUS + 10 },
      ...channelKeep,
    ];
    const pinG = pinnedOf(regionId, plan)?.grounds?.[def.id];
    const at = pinG ? { x: pinG[0], z: pinG[1] } : groundSpot(shapedSoFar(), def, solidsSoFar, keepOut);
    grounds.push({ id: def.id, name: def.name, x: at.x, z: at.z, r: GROUND_RADIUS });
    places.push({ name: def.name, x: at.x, z: at.z, r: GROUND_RADIUS });
  }

  // The sword courtyard (sets.ts; docs/3D-WORLD-PLAN.md, release 1): a raised square of level ground
  // on a terrace, walled, with stairs up its front and a covered gallery round three sides.
  if (COURTYARD[regionId]) {
    // Looked for on the land as it was before any shelf went in: the yard stays where players know
    // it, and a search on the changed land found a new favourite up on the shelf.
    const spot = courtyardSpot({ ...shapedSoFar(), shelves: undefined }, [
      ...landmarks.map((l) => ({ x: l.x, z: l.z, r: LANDMARK_SIZE[l.kind] + 6 })),
      ...waystones.map((w) => ({ x: w.x, z: w.z, r: 8 })),
      ...bridged.bridges.map((b) => ({ x: b.x, z: b.z, r: b.half + 4 })),
      ...channelKeep,
      { x: spawnX, z: spawnZ, r: 14 },
      ...grounds.map((g) => ({ x: g.x, z: g.z, r: g.r })),
      ...(sect ? [{ x: sect.x, z: sect.z, r: SECT_RADIUS + 12 }] : []),
      ...lakes.map((l) => ({ x: l.x, z: l.z, r: l.r + l.bank + 3 })),
      { x: 0, z: 0, r: R + 18 },
    ], roads);
    if (spot) {
      const { parts, half } = courtyard(COURTYARD[regionId]);
      const c = Math.cos(spot.rot);
      const sn = Math.sin(spot.rot);
      const world = (x: number, z: number) => ({ x: spot.x + x * c + z * sn, z: spot.z - x * sn + z * c });
      pads.push({ x: spot.x, z: spot.z, r: half, h: spot.floor, falloff: 0.6, square: spot.rot });
      for (const part of parts) {
        const at = world(part.x, part.z);
        const rot = spot.rot + part.rot;
        const gallery = part.kind.startsWith('gallery');
        const corner = part.kind === 'terraceCorner' || part.kind === 'galleryCorner';
        const across = part.kind === 'galleryCorner' ? GALLERY.width : part.kind.startsWith('gallery') ? GALLERY.width : 0.6;
        const along = corner ? across : UNIT;
        if (part.kind === 'terraceStair') {
          // The stairs: from the ground in front of the wall up to the yard, on a graded road.
          const out = (d: number) => world(part.x + (-Math.cos(part.rot)) * d, part.z + Math.sin(part.rot) * d);
          const foot = out(STAIR_RUN - 0.3);
          const ground = heightAt(shapedSoFar(), foot.x, foot.z);
          const head = out(-1.2);
          roads.push({ a: { ...foot, h: ground }, b: { ...head, h: spot.floor }, width: UNIT - 0.8, stairs: true });
          pieces.push(piece('terraceStair', at.x, at.z, rot, across, along, style, { solid: false, top: spot.floor, steps: { from: ground, to: spot.floor } }));
          continue;
        }
        pieces.push(piece(part.kind, at.x, at.z, rot, across, along, style, { solid: !gallery, top: spot.floor, gable: part.gable }));
        if (gallery) {
          // You walk the gallery's floor, and round its pillars.
          decks.push({ x: at.x, z: at.z, hw: across / 2, hd: along / 2, rot, h: spot.floor + GALLERY.floor });
          const g = GALLERY.width / 2 - 0.15;
          const ends = part.kind === 'galleryCorner' ? [-g, g] : part.kind === 'galleryEnd' ? [-UNIT / 2 + 0.15, UNIT / 2 - 0.15] : [-UNIT / 2 + 0.15];
          for (const lz of ends) {
            for (const lx of [-g, g]) {
              const pc = world(part.x + lx * Math.cos(part.rot) + lz * Math.sin(part.rot), part.z - lx * Math.sin(part.rot) + lz * Math.cos(part.rot));
              pieces.push(piece('post', pc.x, pc.z, rot, 0.3, 0.3, style));
            }
          }
          // And its rail, along the side away from the yard.
          if (part.kind !== 'galleryCorner') {
            const rail = world(part.x - g * Math.cos(part.rot), part.z + g * Math.sin(part.rot));
            pieces.push(piece('post', rail.x, rail.z, rot, 0.1, UNIT, style, { slim: true }));
          }
        }
      }
      // What the yard is for (docs/PROPS-PLACEMENT.md): three practice dummies down its west side and
      // a weapon rack before the east gallery, the middle left open.
      for (const z of [-3, 0.5, 4]) {
        const at = world(-4.5, z);
        pieces.push(prop('practiceDummy', at.x, at.z, spot.rot + FACE_EAST, style));
      }
      const rack = world(5.2, 0.5);
      pieces.push(prop('outdoorWeaponRack', rack.x, rack.z, spot.rot + FACE_WEST, style));
      places.push({ name: 'The Sword Courtyard', x: spot.x, z: spot.z, r: half + 2 });
    }
  }

  // The foothills' terraces are farmed (docs/3D-WORLD-PLAN.md, release 1): white-walled farmhouses
  // out on their level ground, as in the painting, each facing down towards the town.
  const farms = FARMSTEADS[regionId] ?? 0;
  if (farms) {
    const keepOut: Keep[] = [
      ...keep(),
      ...grounds.map((g) => ({ x: g.x, z: g.z, r: g.r + 6 })),
      ...(sect ? [{ x: sect.x, z: sect.z, r: SECT_RADIUS + 16 }] : []),
      { x: 0, z: 0, r: R + 26 },
      ...lakes.map((l) => ({ x: l.x, z: l.z, r: l.r + l.bank + 4 })),
    ];
    const solidsSoFar = pieces.filter((p) => p.solid).map(footprint);
    const farmsAt = pinnedOf(regionId, plan)?.farms?.map(([x, z]) => ({ x, z, h: heightAt(shapedSoFar(), x, z) })) ?? farmsteadSpots(shapedSoFar(), farms, keepOut, solidsSoFar);
    for (const at of farmsAt) {
      // Level ground for the house and the walled yard before it (the farmhouse model, buildingModels.ts).
      pads.push({ x: at.x, z: at.z, r: 7, h: at.h, falloff: 5 });
      const rot = Math.atan2(-at.x, -at.z);
      pieces.push(piece('house', at.x, at.z, rot, 8.6, 7.4, style, { storeys: 1, model: 'farmhouse' }));
      places.push({ name: 'A terrace farmhouse', x: at.x, z: at.z, r: 6 });
    }
  }
  // What a farm keeps outside (docs/PROPS-PLACEMENT.md): a scarecrow out in front of its yard, and
  // beehives on a bench along the yard's side wall. Both on the ground levelled for the farm.
  // (A farmhouse a map sheet places, by id, stands where its sheet has room for it alone: none.)
  for (const farm of pieces.filter((p) => p.model === 'farmhouse' && !p.id)) {
    const crow = local(farm.x, farm.z, farm.rot, 3.2, farm.d / 2 + 2.4);
    const hives = local(farm.x, farm.z, farm.rot, -(farm.w / 2 + 1.5), 0.8);
    pieces.push(prop('scarecrow', crow.x, crow.z, farm.rot, style), prop('beehives', hives.x, hives.z, farm.rot + Math.PI / 2, style));
  }
  // A water wheel over one of the terraces' channels: the channel is as wide as the wheel, so its
  // rims run in the water and a support stands on either bank. Where the channel runs straight and
  // level, clear of everything built and of the roads; of those, the spot nearest the town, where
  // it will be seen. Left out where no stretch of channel will do.
  const ditches = rivers.filter((r) => r.surface !== undefined && !r.stream);
  if (ditches.length) {
    const shaped = shapedSoFar();
    let best: { x: number; z: number; rot: number; far: number } | null = null;
    for (const ditch of ditches) {
      for (let i = 2; i < ditch.pts.length - 2; i++) {
        const a = ditch.pts[i - 2], p = ditch.pts[i], b = ditch.pts[i + 2];
        const ax = p.x - a.x, az = p.z - a.z, bx = b.x - p.x, bz = b.z - p.z;
        const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
        if (la < 1e-6 || lb < 1e-6 || (ax * bx + az * bz) / (la * lb) < 0.985) continue;
        const dx = (b.x - a.x) / (la + lb), dz = (b.z - a.z) / (la + lb);
        // The two banks, a stride and a half either side: within a hand's breadth of each other.
        const left = heightAt(shaped, p.x - dz * 1.5, p.z + dx * 1.5), right = heightAt(shaped, p.x + dz * 1.5, p.z - dx * 1.5);
        if (Math.abs(left - right) > 0.2) continue;
        if (pieces.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < Math.max(q.w, q.d) / 2 + 7)) continue;
        if (roads.some((rd) => alongSegment(p.x, p.z, rd.a, rd.b).d < rd.width / 2 + 5)) continue;
        const far = Math.hypot(p.x, p.z);
        if (!best || far < best.far) best = { x: p.x, z: p.z, rot: Math.atan2(-dz, dx), far };
      }
    }
    if (best) pieces.push(prop('waterWheel', best.x, best.z, best.rot, style));
  }

  // The fields the map paints: last, so the ground levelled for them moves nothing that was looked for.
  for (const [x, z, rot] of FIELDS[regionId] ?? []) {
    pads.push({ x, z, r: 7.5, h: heightAt(shapedSoFar(), x, z), falloff: 4 });
    pieces.push({ ...prop('fieldPlot', x, z, rot, style), solid: false });
  }

  // The doors: just in front of each venue's building (and of the sect's main hall), and the
  // middle of the market square, which you walk into rather than through a door.
  const doors: Door[] = [];
  for (const p of pieces) {
    const inFront = (dist: number) => ({ x: p.x + Math.sin(p.rot) * dist, z: p.z + Math.cos(p.rot) * dist });
    if (p.venue && p.venue !== 'market') {
      // Where its model says you stand to be offered the door, and its keeper beside you; a building
      // with no anchors of its own (a hut, a house on stilts) keeps the rule every door had.
      const model = p.id && !p.style.thatch && !p.model ? p.kind : '';
      const prompt = anchorAt(model, 'prompt', p);
      const keeper = anchorAt(model, 'keeper', p);
      doors.push({ ...(prompt ? { x: prompt.x, z: prompt.z } : inFront(p.d / 2 + 1.6)), r: 2.4, venue: p.venue, name: `the ${VENUE_NAME[p.venue]}`, ...(p.id ? { of: p.id } : {}), ...(keeper ? { keeper: { x: keeper.x, z: keeper.z } } : {}) });
    }
    if (p.kind === 'hall' && p.label && sect) doors.push({ ...inFront(p.d / 2 + 1.6), r: 2.6, sect: sect.id, name: `the ${p.label}` });
    if (p.mark === 'teleport') doors.push({ x: p.x, z: p.z, r: 3.6, teleport: true, name: 'the Teleportation Array' });
  }
  if (town?.venues.includes('market')) doors.push({ x: 0, z: 0, r: town.tier === 'village' ? 3.5 : 3, venue: 'market', name: `${town.name} Market` });
  // (And any way laid since the roads out that runs onto a bridge.)
  carry();
  for (const way of [...(plan?.banks ?? []), ...(outskirts?.banks ?? [])].filter(drawnHere)) layDryWay(way, land.waterLevel, style, pieces, decks, { rivers, lakes, pads, roads });
  raiseFromWater(land, pieces, pads, roads, rivers, lakes, new Set((outskirts?.buildings ?? []).filter((b) => b.inWater).map((b) => b.id)));
  levelUnder(land, pieces, pads, roads, rivers, lakes);
  const shaped: LandProfile & Shaped = { ...land, rivers, lakes, pads, roads };
  for (const p of pieces) p.y = p.kind === 'millWheel' ? p.top! - MILL_WHEEL.sunk : p.kind === 'pier' ? (p.top ?? decks[0].h) - 0.5 : p.kind === 'bridge' || p.kind === 'footbridge' ? p.top! - 0.35 : SET_KINDS.has(p.kind) ? p.top! : p.steps ? p.steps.from : heightAt(shaped, p.x, p.z);
  // A house on stilts keeps its deck (2.4 m up its posts) clear of the water, however deep the bed
  // under it: in the Thousand Isles' lagoon it stands over water three metres deep.
  for (const p of pieces) if (p.stilts) p.y = Math.max(p.y, land.waterLevel - 1.6);
  for (const p of pieces) p.y -= BEDDED[p.model ?? ''] ?? 0;
  // A rope bridge hangs between its trees' platforms: it stands at the ground under its two ends, not
  // in the dip between them.
  for (const p of pieces) if (p.model?.startsWith('ropeBridge')) {
    const ends = [-1, 1].map((e) => heightAt(shaped, p.x + Math.sin(p.rot) * e * p.d / 2, p.z + Math.cos(p.rot) * e * p.d / 2));
    p.y = (ends[0] + ends[1]) / 2;
  }
  // Nothing stands over open air: where the ground falls away under a piece, its foundation goes
  // down to meet it (a wall along a slope showed a gap of five metres under it).
  for (const p of pieces) {
    if ((NO_FOUNDATION.has(p.kind) && !FOOTED.has(p.model ?? '')) || p.stilts || p.sunk) continue;
    const lowest = lowestUnder(shaped, p);
    if (p.y - lowest > 0.15) p.foot = p.y - lowest;
  }
  // A wall that meets a hillside goes up it in lengths, or it ran into the hill and stopped you from inside.
  for (const p of pieces) {
    if (p.kind !== 'wall') continue;
    const n = Math.max(1, Math.round(p.w / WALL_STEP));
    const up = (t: number) => heightAt(shaped, p.x + Math.cos(p.rot) * p.w * t, p.z - Math.sin(p.rot) * p.w * t) - p.y;
    const climb = [...Array(n).keys()].map((i) => Math.max(0, up(i / n - 0.5), up((i + 0.5) / n - 0.5), up((i + 1) / n - 0.5)));
    if (Math.max(...climb) > 1) p.climb = climb;
  }
  for (const p of pieces) if (p.kind === 'ruin') decks.push(...ruinDecks(p));
  // What is laid out below keeps off the whole footprint; you are stopped only by what stands (FOOT).
  const solids = pieces.filter((p) => p.solid).map(footprint);
  const cliffs = (land.shelves ?? []).flatMap((s) => cliffSolids(s, shaped));
  solids.push(...cliffs);
  // Last, what is found out in the wilds, on the land as it now is.
  const around: Keep[] = [
    ...channelKeep,
    ...landmarks.map((l) => ({ x: l.x, z: l.z, r: LANDMARK_SIZE[l.kind] + 3 })),
    ...waystones.map((w) => ({ x: w.x, z: w.z, r: 8 })),
    { x: spawnX, z: spawnZ, r: 14 },
  ];
  const secrets = placeSecrets(regionId, shaped, solids, around, landmarks, waystones).map((sc) => {
    const pinS = pinnedOf(regionId, plan)?.secrets?.[sc.id];
    return pinS ? { ...sc, x: pinS[0], z: pinS[1] } : sc;
  });
  const spots = placeSpots(regionId, shaped, solids, [...around, ...secrets.map((x) => ({ x: x.x, z: x.z, r: 10 }))], pinnedOf(regionId, plan)?.spots);
  // Trees planted where the map paints them (GROVES): down both banks of the channel nearest the
  // place, turn and turn about, off the water, the roads, the bridges and anything gathered or built.
  const planted: Site['planted'] = [];
  const ditchesNow = rivers.filter((r) => r.surface !== undefined && !r.stream);
  const chance = (i: number, k: number) => {
    const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  for (const grove of GROVES[regionId] ?? []) {
    let ditch: River | null = null;
    let nearest = Infinity;
    for (const r of ditchesNow) {
      for (const p of r.pts) {
        const d = Math.hypot(p.x - grove.near[0], p.z - grove.near[1]);
        if (d < nearest) {
          nearest = d;
          ditch = r;
        }
      }
    }
    if (!ditch) continue;
    const from = planted.length;
    for (let i = 1; i < ditch.pts.length - 1 && planted.length - from < grove.count; i++) {
      const a = ditch.pts[i - 1];
      const b = ditch.pts[i + 1];
      const p = ditch.pts[i];
      const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      const side = i % 2 ? 1 : -1;
      const off = ditch.hw + ditch.bank + 2 + chance(i, 1) * 4.5;
      const x = p.x - ((b.z - a.z) / len) * side * off + (chance(i, 2) - 0.5) * 1.6;
      const z = p.z + ((b.x - a.x) / len) * side * off + (chance(i, 3) - 0.5) * 1.6;
      if (inChannel(ditchesNow, x, z, 1.2)) continue;
      if (roads.some((rd) => alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + 2)) continue;
      if (decks.some((d) => Math.hypot(d.x - x, d.z - z) < 4.5)) continue;
      if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 3.5) || secrets.some((s) => Math.hypot(s.x - x, s.z - z) < 5)) continue;
      if (planted.some((t) => Math.hypot(t.x - x, t.z - z) < 3)) continue;
      if (slopeAt(shaped, x, z) > 0.9 || heightAt(shaped, x, z) < land.waterLevel + 0.3) continue;
      // Not in a wall: each solid is a box turned `rot`.
      const built = solids.some((s) => {
        const dx = x - s.x;
        const dz = z - s.z;
        return Math.abs(dx * Math.cos(s.rot) - dz * Math.sin(s.rot)) < s.hw + 1.5 && Math.abs(dx * Math.sin(s.rot) + dz * Math.cos(s.rot)) < s.hd + 1.5;
      });
      if (built) continue;
      planted.push({ model: grove.model, x, z, scale: 0.9 + chance(i, 4) * 0.4 });
    }
  }
  for (const e of [...(plan?.extras ?? []), ...(outskirts?.extras ?? [])]) if (e.kind === 'tree' && e.model && (e.edition === 'all' || edition === 'steam')) planted.push({ model: e.model, x: e.x, z: e.z, scale: e.scale ?? 1 });
  // Where the map paints falls off a cliff, those are the land's falls, and the rim has none.
  const falls: Fall[] = [];
  if (twin && shelf) {
    for (const x of [twin, ...(twin.more ?? [])].flatMap((g) => g.xs)) {
      const edge = cliffZ(shelf, x);
      const path: Fall['path'] = [];
      for (let z = edge - 2.4; z <= edge + 4.6; z += 0.7) path.push({ x, y: heightAt(shaped, x, z) + 0.35, z });
      falls.push({ bearing: 0, path });
    }
  }
  const fall = falls.length ? null : fallFor(regionId, shaped, [
    ...waystones.map((w) => w.bearing),
    ...(sect ? [Math.PI] : []),
    ...[...grounds, ...landmarks].map((g) => Math.atan2(g.x, g.z)),
  ]);
  const site: Site = {
    regionId,
    decks,
    doors,
    land: shaped,
    town,
    sect,
    pieces,
    solids: [...pieces.filter(stands).flatMap(standing), ...cliffs],
    places,
    spawn: { x: spawnX, z: spawnZ, facing: plan?.spawn ? rad(plan.spawn.facing) : cityPlan?.spawn?.facing ?? FACE_NORTH },
    route,
    streetNorth: cityPlan?.north,
    streetSouth: cityPlan?.south,
    waystones,
    landmarks,
    spots,
    secrets,
    grounds,
    fall,
    falls,
    planted,
  };
  if (kept) cache.set(regionId, site);
  return site;
}

// ── Hidden places (roadmap stage 46) ─────────────────────────────────────────────────────────────

/** A hidden place, laid out: where it stands, its pieces, and what stops you or holds you up there once it is found. */
export interface HiddenSpot {
  id: string;
  name: string;
  x: number;
  z: number;
  r: number;
  pieces: Piece[];
  solids: Solid[];
  decks: Deck[];
}

const hiddenCache = new WeakMap<Site, HiddenSpot[]>();

/**
 * Where a land's hidden places stand (data/hiddenPlaces.ts): out near the edge, on the land as it
 * is, clear of everything the site already holds. Laid out apart from the site, so the site is the
 * same whether or not a map has marked them; the walk draws one only once it has.
 */
export function hiddenLayout(site: Site): HiddenSpot[] {
  const had = hiddenCache.get(site);
  if (had) return had;
  const style: Style = { roof: '#5a5048', wall: '#cfc6b4', pillar: '#6f5a44', base: '#8a857a' };
  const keep: Keep[] = [
    ...site.landmarks.map((l) => ({ x: l.x, z: l.z, r: LANDMARK_SIZE[l.kind] + 14 })),
    ...site.waystones.map((w) => ({ x: w.x, z: w.z, r: 10 })),
    ...site.secrets.map((x) => ({ x: x.x, z: x.z, r: 10 })),
    ...site.spots.map((x) => ({ x: x.x, z: x.z, r: 6 })),
    ...site.grounds.map((g) => ({ x: g.x, z: g.z, r: g.r * 0.8 })),
    { x: site.spawn.x, z: site.spawn.z, r: 24 },
  ];
  const out: HiddenSpot[] = [];
  for (const def of HIDDEN_PLACES.filter((p) => p.regionId === site.regionId)) {
    const at = landmarkSpot(site.land, { id: def.id, regionId: def.regionId, name: def.name, kind: def.kind, bearing: def.bearing, dist: def.dist, lore: def.lore, dao: def.dao }, site.solids, [
      ...keep,
      ...out.map((o) => ({ x: o.x, z: o.z, r: o.r + 10 })),
    ]);
    const rot = Math.atan2(-at.x, -at.z);
    const pieces = layLandmark(def.kind, def.id, at.x, at.z, rot, style).map((p) => ({ ...p, y: heightAt(site.land, p.x, p.z) }));
    const solids = pieces.filter(stands).flatMap(standing);
    const decks = pieces.filter((p) => p.kind === 'ruin').flatMap(ruinDecks);
    out.push({ id: def.id, name: def.name, x: at.x, z: at.z, r: LANDMARK_SIZE[def.kind] + 4, pieces, solids, decks });
  }
  hiddenCache.set(site, out);
  return out;
}

// ── The sect you founded (Roadmap stage 3) ───────────────────────────────────────────────────────

/** Where the walk stands when it is your own sect: not a region of the map, a mountain of its own. */
export const OWN_SECT_REGION = 'ownSect';

/** Your sect's look, by what it stands for. */
const OWN_STYLE: Record<'righteous' | 'neutral' | 'demonic', Style> = {
  righteous: { roof: '#2f5d8f', wall: '#ece9e1', pillar: '#8f2b22', base: '#a7aaa8' },
  neutral: { roof: '#3f6f4f', wall: '#e3d6b8', pillar: '#6f4a2b', base: '#8d8266' },
  demonic: { roof: '#1d1a1c', wall: '#5b1d1f', pillar: '#8f1f22', base: '#3a3033' },
};

/** What stands in the middle of the courtyard, by the sect's specialty. */
const SPECIALTY_SIGN: Record<string, PieceKind> = { sword: 'sword', pill: 'cauldron', body: 'bell', talisman: 'stele', seclusion: 'shrine' };

/** Each hall's plot in the compound (its own frame: the gate south along +z), and how it is built. */
const HALL_PLOTS: { id: string; kind: PieceKind; x: number; z: number; rot: number; w: number; d: number }[] = [
  { id: 'discipleHall', kind: 'hall', x: -17, z: 2, rot: FACE_EAST, w: 12, d: 8 },
  { id: 'alchemyHall', kind: 'hall', x: 17, z: 2, rot: FACE_WEST, w: 12, d: 8 },
  { id: 'scripturePavilion', kind: 'pagoda', x: -18, z: -18, rot: 0, w: 6, d: 6 },
  { id: 'treasureVault', kind: 'hall', x: 18, z: -18, rot: 0, w: 9, d: 7 },
  { id: 'guardianFormation', kind: 'array', x: 0, z: 17, rot: 0, w: 8, d: 8 },
  { id: 'spiritVein', kind: 'pool', x: -10, z: 13, rot: 0, w: 6, d: 6 },
];

/** Half the width of your sect's compound, as laid out. */
const HOME_BASE = 30;
export const HOME_RADIUS = HOME_BASE * BUILD_SCALE;
/** Where raiders stand to fight the guards across the gate, just outside it (raiders.ts). */
export const RAID_GATE_Z = (HOME_BASE - 2) * BUILD_SCALE + 3;
/** Where raiders come up the road from: south of the gate, past the meadow. */
export const RAID_ROAD_Z = HOME_RADIUS + 40;

/**
 * The sect you founded, as a place to walk (Roadmap stage 3): its main hall, every hall you have
 * built standing on its plot (an empty plot where you have not), its specialty in the courtyard, a
 * wall and a gate with its name. A mountain of its own, out of the map: nothing to hunt or gather,
 * no roads out. Built from the state, so a hall raised shows the next time you walk it.
 */
export function ownSectSite(state: { ownSect: { name: string; alignment: string; specialty: string; halls: Record<string, number>; raid?: unknown } }): Site {
  const sect = state.ownSect;
  const style = OWN_STYLE[sect.alignment as keyof typeof OWN_STYLE] ?? OWN_STYLE.neutral;
  const land = landFor(OWN_SECT_REGION);
  const h = clearingHeight(land);
  const R = HOME_BASE - 1;
  const G = GATE_SCALE;
  const name = sect.name || 'Your sect';
  const laid: Piece[] = [
    piece('gate', 0, R - 1, 0, 6.4 * G, 0.8 * G, style, { solid: false, label: name }),
    ...[-2.8 * G, 2.8 * G].map((x) => piece('post', x, R - 1, 0, 0.8 * G, 0.8 * G, style)),
    wall(-R, R, -3.4 * G, R, style, true), wall(3.4 * G, R, R, R, style, true), wall(-R, -R, R, -R, style, true), wall(-R, -R, -R, R, style, true), wall(R, -R, R, R, style, true),
    piece('hall', 0, -15, 0, 18, 11, style, { storeys: 2, label: name }),
    piece(SPECIALTY_SIGN[sect.specialty] ?? 'sword', 0, 1, 0, 6, 6, style),
  ];
  for (const z of [8, 13, 20, 25]) for (const x of [-3.2, 3.2]) laid.push(piece('lantern', x, z, x < 0 ? FACE_EAST : FACE_WEST, 0.3, 0.3, style, { solid: false }));
  const places: Place[] = [{ name, x: 0, z: (R - 1) * BUILD_SCALE, r: 8 }];
  for (const plot of HALL_PLOTS) {
    const level = sect.halls[plot.id] ?? 0;
    const def = HALLS.find((x) => x.id === plot.id);
    const title = def?.name ?? plot.id;
    if (level > 0) {
      const storeys = plot.kind === 'pagoda' ? Math.min(7, 2 + level) : level >= 3 ? 2 : 1;
      laid.push(piece(plot.kind, plot.x, plot.z, plot.rot, plot.w, plot.d, style, { storeys, solid: plot.kind !== 'array' && plot.kind !== 'pool', label: plot.kind === 'hall' ? title : undefined }));
    } else {
      // Not built yet: a marker stone on the plot, bearing the hall's name.
      laid.push(piece('waystone', plot.x, plot.z, plot.rot, 1.4, 0.8, style, { label: title }));
    }
    places.push({ name: level > 0 ? `${title} · level ${level}` : `${title} (not yet built)`, x: plot.x * BUILD_SCALE, z: plot.z * BUILD_SCALE, r: Math.max(plot.w, plot.d) * 0.6 * BUILD_SCALE + 2 });
  }
  // What stands about the courtyard (docs/PROPS-PLACEMENT.md): a bronze burner either side of the main
  // hall's steps, and on the east of the front court (the Spirit Vein has the west) what the sect's
  // specialty practises with. Clear of where the disciples stand at their duties (people.ts).
  for (const x of [-7.6, 7.6]) laid.push(prop('incenseBurner', x, -7.9, 0, style));
  const east = (model: string, z: number) => laid.push(prop(model, 10.5, z, FACE_WEST, style));
  if (sect.specialty === 'body') east('stoneBath', 13.5);
  if (sect.specialty === 'seclusion') east('reflectingBasin', 13.5);
  if (sect.specialty === 'pill') for (const z of [12.6, 14.6]) east('herbRackOutdoor', z);
  if (sect.specialty === 'sword') {
    for (const z of [11, 14, 17]) east('practiceDummy', z);
    east('outdoorWeaponRack', 20.2);
  }
  const pieces = laid.map(grow).map((p) => placed(p, 0, 0));
  // The compound on level ground, its corners too, and the meadow in front of the gate.
  const pads: Pad[] = [{ x: 0, z: 0, r: HOME_RADIUS + 4, h, falloff: 14 }];
  const c = HOME_RADIUS - 6;
  for (const [cx, cz] of [[-c, -c], [c, -c], [-c, c], [c, c]]) pads.push({ x: cx, z: cz, r: 10, h, falloff: 8 });
  const spawnZ = HOME_RADIUS + 7;
  pads.push({ x: 0, z: spawnZ, r: 10, h, falloff: 10 });
  const shaped: LandProfile & Shaped = { ...land, rivers: [], lakes: [], pads, roads: [] };
  for (const p of pieces) p.y = heightAt(shaped, p.x, p.z);
  for (const p of pieces) {
    if (NO_FOUNDATION.has(p.kind)) continue;
    const lowest = lowestUnder(shaped, p);
    if (p.y - lowest > 0.15) p.foot = p.y - lowest;
  }
  const main = pieces.find((p) => p.kind === 'hall' && p.label === name)!;
  const doors: Door[] = [{ x: main.x + Math.sin(main.rot) * (main.d / 2 + 1.6), z: main.z + Math.cos(main.rot) * (main.d / 2 + 1.6), r: 2.6, home: true, name: `the ${name}` }];
  return {
    regionId: OWN_SECT_REGION,
    decks: [],
    doors,
    land: shaped,
    town: null,
    sect: null,
    pieces,
    solids: pieces.filter(stands).flatMap(standing),
    places,
    // With raiders on the road (Roadmap stage 3) you come out of the gate facing down it, to meet them.
    spawn: sect.raid ? { x: 0, z: RAID_GATE_Z + 3, facing: 0 } : { x: 0, z: spawnZ, facing: FACE_NORTH },
    route: [{ x: 0, z: spawnZ }, { x: 0, z: 0 }],
    waystones: [],
    landmarks: [],
    spots: [],
    secrets: [],
    grounds: [],
    fall: null,
    falls: [],
    planted: [],
  };
}
