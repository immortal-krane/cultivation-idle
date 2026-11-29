import { REGIONS } from '../data/combat';
import { REGION_MAP_BY_ID } from '../data/map';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_REGION, type SettlementDef, type VenueKind } from '../data/settlements';
import { HALLS } from '../data/ownSect';
import type { Solid } from './controller';
import { landFor, type LandProfile } from './regions';
import { alongSegment, baseHeight, CLEARING, clearingHeight, heightAt, type Lake, type Pad, type River, type Road, type Shaped } from './terrain';
import { bridgeRoads, layLake, layLavaFlow, layRiver, roadKeep } from './water';
import { FOOTBRIDGE_RISE, fieldCrossings, footbridges, layChannels } from './channels';
import { courtyard, GALLERY, STAIR_RUN, UNIT, type PartKind } from './sets';
import { GROUND_RADIUS } from '../data/hunt';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { fallFor, groundsOf, groundSpot, LANDMARK_SIZE, landmarksOf, landmarkSpot, placeSecrets, placeSpots, roadOut, WAYSTONE_RADIUS, wayBearings, type Fall, type GatherSpot, type GroundSpot, type Keep, type LandmarkSpot, type SecretSpot, type Waystone } from './wilds';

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
  /** The wilds (M19.5): a waystone at the end of a road out, and the landmarks. */
  | 'waystone' | 'stele' | 'splitStone' | 'oldTree' | 'deadTree' | 'ruin' | 'statue' | 'stones' | 'pool' | 'crater'
  | 'swords' | 'jaw' | 'tideBell' | 'furnace' | 'tallBanner'
  /** A stone bridge carrying a road over a river (water.ts). */
  | 'bridge'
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
  /** A footbridge's water, under its arch (channels.ts): the channel's own, not the region's. */
  water?: number;
  /** A gallery's end bay (sets.ts): which of its ends its gable closes. */
  gable?: 'in' | 'out';
  /** Stairs: the height at their foot (the end towards +z) and at their head. */
  steps?: { from: number; to: number };
  /** How far the ground falls away under it, at its lowest: a stone foundation is drawn that deep. */
  foot?: number;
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
}

/** A deck's height at `lz` along it (from its middle): its top, raised by its hump. */
export function deckHeight(d: Deck, lz: number): number {
  const k = Math.min(1, Math.abs(lz) / d.hd);
  return d.h + (d.rise ?? 0) * (1 - k * k);
}

export interface Site {
  regionId: string;
  decks: Deck[];
  doors: Door[];
  land: LandProfile & Shaped;
  town: SettlementDef | null;
  sect: { id: string; x: number; z: number; y: number } | null;
  pieces: Piece[];
  solids: Solid[];
  places: Place[];
  spawn: { x: number; z: number; facing: number };
  /** The way from where you arrive to the sect's courtyard, for the tests to walk. */
  route: { x: number; z: number }[];
  /** The wilds (M19.5): roads out, landmarks, gathering spots, secrets. */
  waystones: Waystone[];
  landmarks: LandmarkSpot[];
  spots: GatherSpot[];
  secrets: SecretSpot[];
  /** Where the region's monsters roam (M19.6). */
  grounds: GroundSpot[];
  /** A waterfall down the rim, where the land has one (M19.7). */
  fall: Fall | null;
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
  emberWastes: { roof: '#2e2826', wall: '#9a8270', pillar: '#8a2e1e', base: '#6a5646' },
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

/** The town: its buildings, in the town's own frame (centre at the origin, north along -z). */
function layTown(town: SettlementDef, style: Style, regionId: string): { pieces: Piece[]; places: Place[] } {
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
  practiceDummy: [1.1, 1.17], outdoorWeaponRack: [1.84, 0.8], crackedBell: [3.4, 1.8], stoneBath: [2.51, 1.45], reflectingBasin: [1.73, 1.74],
};
/**
 * No settlement has more than this many kinds of prop: each kind costs a little speed, and a street
 * is not a storeroom. Where the rules ask for more, the kinds that show most are kept, in this order.
 */
export const PROP_KINDS = 6;
const PROP_ORDER = ['noticeBoard', 'wineJars', 'crates', 'incenseBurner', 'grainSacks', 'villageWell', 'barrels', 'herbRackOutdoor', 'firewood', 'handCart', 'wheelbarrow', 'marketStack'];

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
function laySect(sectId: string): Piece[] {
  const style = SECT_STYLE[sectId] ?? SECT_STYLE.azureCloud;
  const name = SECT_BY_ID[sectId]?.name ?? 'Sect';
  const R = SECT_BASE - 1;
  const G = GATE_SCALE;
  const out: Piece[] = [
    piece('gate', 0, R - 1, 0, 6.4 * G, 0.8 * G, style, { solid: false, sect: sectId, label: name }),
    ...[-2.8 * G, 2.8 * G].map((x) => piece('post', x, R - 1, 0, 0.8 * G, 0.8 * G, style)),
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
    case 'oldTree': return [main('oldTree', 2.2, 2.2)];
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
const NO_FOUNDATION = new Set<PieceKind>(['prop', 'pier', 'boat', 'bridge', 'footbridge', 'terraceStair', 'galleryRun', 'galleryCorner', 'galleryEnd', 'galleryStair', 'post', 'stairs', 'pool', 'crater', 'stones', 'swords', 'lantern']);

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

/** The footprint a piece blocks. Walls and posts use their own size; buildings a little inside theirs. */
function footprint(p: Piece): Solid {
  const inset = p.kind === 'wall' || p.kind === 'stall' || p.kind === 'post' || p.kind === 'terraceWall' || p.kind === 'terraceCorner' ? 0 : 0.3;
  return { x: p.x, z: p.z, hw: p.w / 2 - inset, hd: p.d / 2 - inset, rot: p.rot };
}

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

export function siteFor(regionId: string): Site {
  const hit = cache.get(regionId);
  if (hit) return hit;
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
    const t = layTown(town, style, regionId);
    pieces.push(...t.pieces);
    places.push(...t.places);
    // Level ground a little beyond the town, so you arrive on the flat outside its gate.
    pads.push({ x: 0, z: 0, r: R + 6, h: groundY, falloff: 12 });
  }

  // The sect on its plateau to the north, and the road straight up to its gate. (A road that
  // doubled back on itself bent its own two halves where they ran close, tilting it sideways.)
  let sect: Site['sect'] = null;
  const spawnZ = town ? R + 3 : 10;
  const route: { x: number; z: number }[] = [{ x: 0, z: spawnZ }, { x: 0, z: 0 }, { x: 0, z: -R - 1 }];
  const heldBy = REGION_MAP_BY_ID[regionId]?.heldBy ?? null;
  if (heldBy) {
    const sz = -(R + SECT_GAP + SECT_RADIUS);
    const sy = groundY + SECT_RISE;
    sect = { id: heldBy, x: 0, z: sz, y: sy };
    // Level ground under the whole compound, its corners too: a round pad the width of the square
    // left the corners' walls hanging over the slope. One pad would have to reach out over the
    // stairs to cover the corners, so each corner has its own.
    pads.push({ x: 0, z: sz, r: SECT_RADIUS + 2, h: sy, falloff: 12 });
    const c = SECT_RADIUS - 5;
    for (const [cx, cz] of [[-c, -c], [c, -c], [-c, c], [c, c]]) pads.push({ x: cx, z: sz + cz, r: 9, h: sy, falloff: 8 });
    const front = sz + SECT_RADIUS - 1;
    // The road climbs gently from the town to the foot of the stairs, and the stairs climb the rest.
    const foot = front + 2 + STAIR_LENGTH;
    const footY = groundY + SECT_RISE * (1 - STAIR_SHARE);
    roads.push({ a: { x: 0, z: -R - 2, h: groundY }, b: { x: 0, z: foot, h: footY }, width: 5 });
    roads.push({ a: { x: 0, z: foot, h: footY }, b: { x: 0, z: front + 2, h: sy }, width: 7, stairs: true });
    pieces.push(piece('stairs', 0, (foot + front + 2) / 2, 0, 8, STAIR_LENGTH, SECT_STYLE[heldBy] ?? style, { solid: false, steps: { from: footY, to: sy } }));
    for (const p of laySect(heldBy)) pieces.push(placed(p, 0, sz));
    places.push({ name: SECT_BY_ID[heldBy]?.name ?? 'The sect', x: 0, z: front, r: 8 });
    route.push({ x: 0, z: front + 2 }, { x: 0, z: sz + 8 });
  }

  // What only this region has.
  const harbour = HARBOUR[regionId];
  if (harbour && town) {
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
  const tele = town ? { x: R * 0.5, z: R + 9 } : { x: 8, z: 6 };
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
    roads.push(...roadOut(shapedSoFar(), from, w.bearing, WAYSTONE_RADIUS + 2));
    const x = Math.sin(w.bearing) * WAYSTONE_RADIUS;
    const z = Math.cos(w.bearing) * WAYSTONE_RADIUS;
    // Beside the road's end, facing back down it towards the town.
    const side = local(x, z, w.bearing + Math.PI, 3.2, 0);
    pieces.push(piece('waystone', side.x, side.z, w.bearing + Math.PI, 1.4, 0.8, style, { label: regionOf(w.to) }));
    waystones.push({ to: w.to, x, z, r: 4.5, bearing: w.bearing });
    places.push({ name: `The road to ${regionOf(w.to)}`, x, z, r: 7 });
  }
  // The river, and its lake, once the roads are down: clear of the town, the sect, the harbour,
  // where you arrive and the waystones, crossing each road it meets squarely and never running
  // along one (water.ts).
  const waterKeep: Keep[] = [
    ...pads.map((p) => ({ x: p.x, z: p.z, r: p.r + (p.falloff ?? 10) })),
    ...decks.map((d) => ({ x: d.x, z: d.z, r: d.hd + 10 })),
    ...waystones.map((w) => ({ x: w.x, z: w.z, r: 10 })),
    { x: 0, z: spawnZ, r: 14 },
  ];
  const river = layRiver(regionId, land, waterKeep, roads);
  if (river) {
    rivers.push(river);
    const lake = layLake(regionId, land, river, [...waterKeep, ...roadKeep(roads)]);
    if (lake) lakes.push(lake);
  }
  // Koi ponds on the low terraces (docs/3D-WORLD-PLAN.md, release 1; koi.ts), where the painting has them.
  for (const pond of pondSpots(shapedSoFar(), PONDS[regionId] ?? 0, [...waterKeep, ...roadKeep(roads)])) lakes.push(pond);

  // Bridges where the roads cross the river. Lava cannot be waded, so a lava river would cut the
  // land in two, bridged or not, and leave whatever lies off the roads beyond it out of reach: a
  // flow from a molten pool to one edge runs instead, which can be walked around, or no lava at all
  // if none fits. (Until the Wastes' roads changed, 2026-10-23, no road happened to cross it.)
  const bridged = bridgeRoads(roads, rivers, land.waterLevel);
  if (land.lava) {
    rivers.length = 0;
    lakes.length = 0;
    const flow = layLavaFlow(land, [...waterKeep, ...roadKeep(roads)], roads);
    if (flow) {
      rivers.push(flow.river);
      lakes.push(flow.pool);
    }
  } else {
    roads.splice(0, roads.length, ...bridged.roads);
    for (const b of bridged.bridges) {
      decks.push({ x: b.x, z: b.z, hw: b.width / 2, hd: b.half + 1, rot: b.rot, h: b.h });
      pieces.push(piece('bridge', b.x, b.z, b.rot, b.width, (b.half + 1) * 2, style, { solid: false, top: b.h }));
    }
    // The terraces' channels (channels.ts), clear of everything laid so far, and a footbridge
    // wherever a road crosses one, its deck at the road's height before the channel was cut.
    const channels = layChannels(regionId, land, [
      ...waterKeep,
      ...lakes.map((l) => ({ x: l.x, z: l.z, r: l.r + l.bank + 4 })),
      ...bridged.bridges.map((b) => ({ x: b.x, z: b.z, r: b.half + 8 })),
    ]);
    const before = shapedSoFar();
    const onRoads = footbridges(roads, channels, (x, z) => heightAt(before, x, z));
    const cut = { ...before, rivers: [...rivers, ...channels] };
    for (const f of [...onRoads, ...fieldCrossings(channels, onRoads, (x, z) => heightAt(cut, x, z))]) {
      decks.push({ x: f.x, z: f.z, hw: f.width / 2, hd: f.length / 2, rot: f.rot, h: f.deck, rise: FOOTBRIDGE_RISE });
      pieces.push(piece('footbridge', f.x, f.z, f.rot, f.width, f.length, style, { solid: false, top: f.deck, water: f.water }));
    }
    rivers.push(...channels);
  }
  // What stands later keeps off the channels: points along them, kept clear.
  const channelKeep: Keep[] = rivers.filter((r) => r.surface !== undefined).flatMap((r) => r.pts.filter((_, i) => i % 2 === 0).map((p) => ({ x: p.x, z: p.z, r: 2.5 })));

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
    const at = landmarkSpot(shapedSoFar(), def, solidsSoFar, keep());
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
      { x: 0, z: spawnZ, r: GROUND_RADIUS + 10 },
      ...channelKeep,
    ];
    const at = groundSpot(shapedSoFar(), def, solidsSoFar, keepOut);
    grounds.push({ id: def.id, name: def.name, x: at.x, z: at.z, r: GROUND_RADIUS });
    places.push({ name: def.name, x: at.x, z: at.z, r: GROUND_RADIUS });
  }

  // The sword courtyard (sets.ts; docs/3D-WORLD-PLAN.md, release 1): a raised square of level ground
  // on a terrace, walled, with stairs up its front and a covered gallery round three sides.
  if (COURTYARD[regionId]) {
    const spot = courtyardSpot(shapedSoFar(), [
      ...landmarks.map((l) => ({ x: l.x, z: l.z, r: LANDMARK_SIZE[l.kind] + 6 })),
      ...waystones.map((w) => ({ x: w.x, z: w.z, r: 8 })),
      ...bridged.bridges.map((b) => ({ x: b.x, z: b.z, r: b.half + 4 })),
      ...channelKeep,
      { x: 0, z: spawnZ, r: 14 },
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
    for (const at of farmsteadSpots(shapedSoFar(), farms, keepOut, solidsSoFar)) {
      // Level ground for the house and the walled yard before it (the farmhouse model, buildingModels.ts).
      pads.push({ x: at.x, z: at.z, r: 7, h: at.h, falloff: 5 });
      const rot = Math.atan2(-at.x, -at.z);
      pieces.push(piece('house', at.x, at.z, rot, 8.6, 7.4, style, { storeys: 1, model: 'farmhouse' }));
      places.push({ name: 'A terrace farmhouse', x: at.x, z: at.z, r: 6 });
    }
  }
  // What a farm keeps outside (docs/PROPS-PLACEMENT.md): a scarecrow out in front of its yard, and
  // beehives on a bench along the yard's side wall. Both on the ground levelled for the farm.
  for (const farm of pieces.filter((p) => p.model === 'farmhouse')) {
    const crow = local(farm.x, farm.z, farm.rot, 3.2, farm.d / 2 + 2.4);
    const hives = local(farm.x, farm.z, farm.rot, -(farm.w / 2 + 1.5), 0.8);
    pieces.push(prop('scarecrow', crow.x, crow.z, farm.rot, style), prop('beehives', hives.x, hives.z, farm.rot + Math.PI / 2, style));
  }
  // A water wheel over one of the terraces' channels: the channel is as wide as the wheel, so its
  // rims run in the water and a support stands on either bank. Where the channel runs straight and
  // level, clear of everything built and of the roads; of those, the spot nearest the town, where
  // it will be seen. Left out where no stretch of channel will do.
  const ditches = rivers.filter((r) => r.surface !== undefined);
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

  // The doors: just in front of each venue's building (and of the sect's main hall), and the
  // middle of the market square, which you walk into rather than through a door.
  const doors: Door[] = [];
  for (const p of pieces) {
    const inFront = (dist: number) => ({ x: p.x + Math.sin(p.rot) * dist, z: p.z + Math.cos(p.rot) * dist });
    if (p.venue && p.venue !== 'market') doors.push({ ...inFront(p.d / 2 + 1.6), r: 2.4, venue: p.venue, name: `the ${VENUE_NAME[p.venue]}` });
    if (p.kind === 'hall' && p.label && sect) doors.push({ ...inFront(p.d / 2 + 1.6), r: 2.6, sect: sect.id, name: `the ${p.label}` });
    if (p.mark === 'teleport') doors.push({ x: p.x, z: p.z, r: 3.6, teleport: true, name: 'the Teleportation Array' });
  }
  if (town?.venues.includes('market')) doors.push({ x: 0, z: 0, r: town.tier === 'village' ? 3.5 : 3, venue: 'market', name: `${town.name} Market` });
  const shaped: LandProfile & Shaped = { ...land, rivers, lakes, pads, roads };
  for (const p of pieces) p.y = p.kind === 'pier' ? decks[0].h - 0.5 : p.kind === 'bridge' || p.kind === 'footbridge' ? p.top! - 0.35 : SET_KINDS.has(p.kind) ? p.top! : p.steps ? p.steps.from : heightAt(shaped, p.x, p.z);
  // Nothing stands over open air: where the ground falls away under a piece, its foundation goes
  // down to meet it (a wall along a slope showed a gap of five metres under it).
  for (const p of pieces) {
    if (NO_FOUNDATION.has(p.kind) || p.stilts) continue;
    const lowest = lowestUnder(shaped, p);
    if (p.y - lowest > 0.15) p.foot = p.y - lowest;
  }
  const solids = pieces.filter((p) => p.solid).map(footprint);
  // Last, what is found out in the wilds, on the land as it now is.
  const around: Keep[] = [
    ...channelKeep,
    ...landmarks.map((l) => ({ x: l.x, z: l.z, r: LANDMARK_SIZE[l.kind] + 3 })),
    ...waystones.map((w) => ({ x: w.x, z: w.z, r: 8 })),
    { x: 0, z: spawnZ, r: 14 },
  ];
  const secrets = placeSecrets(regionId, shaped, solids, around, landmarks, waystones);
  const spots = placeSpots(regionId, shaped, solids, [...around, ...secrets.map((x) => ({ x: x.x, z: x.z, r: 10 }))]);
  const fall = fallFor(regionId, shaped, [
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
    solids,
    places,
    spawn: { x: 0, z: spawnZ, facing: FACE_NORTH },
    route,
    waystones,
    landmarks,
    spots,
    secrets,
    grounds,
    fall,
  };
  cache.set(regionId, site);
  return site;
}

// ── Hidden places (roadmap stage 46) ─────────────────────────────────────────────────────────────

/** A hidden place, laid out: where it stands and its pieces, which nothing collides with. */
export interface HiddenSpot {
  id: string;
  name: string;
  x: number;
  z: number;
  r: number;
  pieces: Piece[];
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
    const pieces = layLandmark(def.kind, def.id, at.x, at.z, rot, style).map((p) => ({ ...p, solid: false, y: heightAt(site.land, p.x, p.z) }));
    out.push({ id: def.id, name: def.name, x: at.x, z: at.z, r: LANDMARK_SIZE[def.kind] + 4, pieces });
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
    solids: pieces.filter((p) => p.solid).map(footprint),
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
  };
}
