import { stallCloth } from './architecture';
import type { Piece, PieceKind, Style } from './site';
import { TOWN_STYLE } from './site';
import { PLINTH, rgb } from './paintPixels';

/**
 * Buildings made as 3D models (docs/SPEC.md (M19)): which model draws which piece, how it is fitted
 * to the piece's footprint, and how its paint is turned into each region's and sect's colours.
 *
 * The models are made outside the game from reference pictures (art/OTHER-ART-PROMPTS.txt), saved as
 * art/models/buildings/<name>.glb and shipped by `npm run art`. A kind with no model is drawn from
 * shapes as before (architecture.ts), so they can arrive one at a time. The newer ones are built in
 * Blender from a recipe each (art/blender/), and stand where docs/NEW-BUILDINGS-PLACEMENT.md says.
 */

/** The model for each kind of piece, by the name it is saved under. */
const MODEL_OF: Partial<Record<PieceKind, string>> = {
  house: 'house',
  hall: 'hall',
  teahouse: 'teahouse',
  restaurant: 'restaurant',
  auction: 'auction',
  stall: 'stall',
  hut: 'hut',
  pagoda: 'pagoda',
  gate: 'gate',
  gatehouse: 'gatehouse',
  lantern: 'lantern',
  boat: 'boat',
  chimney: 'chimney',
  shrine: 'shrine',
  waystone: 'waystone',
  sword: 'swordMonument',
  bell: 'bellTower',
  cauldron: 'cauldron',
  array: 'starArray',
  well: 'wellPavilion',
  tower: 'watchtower',
  paifang: 'memorialArch',
  // The frame the mill's great wheel turns in; the wheel itself is drawn turning (MillWheel.tsx).
  millWheel: 'millFrame',
};

/**
 * Where a model's signboard hangs, as fractions of its height (up from the ground) and of its depth
 * (forward from the centre), measured on each model when it arrives; on a sect's gate, how high
 * the sect's emblem stands above it all (`emblemUp`); and how big the board is, in metres, where it
 * is not the usual wide one (`board`).
 */
export interface SignAt {
  up: number;
  forward: number;
  emblemUp?: number;
  /** Where the emblem hangs on a wall, not over the ridge: how far forward of the model's middle, as a fraction of its depth. */
  emblemForward?: number;
  /** The emblem's size in metres, where it is not the usual 1.5: on a hall many times a gate's size. */
  emblemSize?: number;
  board?: [number, number];
}
export const SIGN_AT: Partial<Record<string, SignAt>> = {
  // The blank board over the upper door, under the top eaves.
  hall: { up: 0.651, forward: 0.228 },
  // The board on the front edge of the lower roof, under the balcony.
  teahouse: { up: 0.487, forward: 0.455 },
  // A village's venue: on the upper front wall over the door, under the thatch.
  hut: { up: 0.411, forward: 0.367 },
  // Over the marsh: on the front wall above the door, behind the deck's rail.
  stiltHut: { up: 0.6, forward: 0.03 },
  // The dark gilt-framed board over the lower roof, under the balcony.
  auction: { up: 0.522, forward: 0.33 },
  // No board in the picture: across the front beam and the tops of the curtains, under the eaves.
  restaurant: { up: 0.444, forward: 0.355 },
  // The board in the middle bay, under its roof; a sect's emblem just above the ridge.
  gate: { up: 0.669, forward: 0.035, emblemUp: 1.1 },
  // The Nine Star sect's Gate of Wailing (art/blender/soulGate.py): across the front edge of its lower
  // roof, over the arch; the emblem above the top roof's ridge.
  soulGate: { up: 0.551, forward: 0.487, board: [6, 1.2], emblemUp: 1.08, emblemSize: 2 },
  // The Myriad Beast sect's gate (art/blender/beastGate.py): the pale board between its two logs; the
  // emblem over its ridge, between the two crowns.
  beastGate: { up: 0.504, forward: -0.04, board: [3.7, 0.8], emblemUp: 0.82 },
  // A seat's gate hall (art/blender/gateHall.py): the dark board on the stone over the arch; the
  // sect's emblem on the plain middle bay of the upper storey's front, over its gallery.
  gateHall: { up: 0.347, forward: 0.487, board: [4.2, 0.8], emblemUp: 0.767, emblemForward: 0.228, emblemSize: 2 },
  // The Blood Moon Palace's main hall (art/blender/palaceHall.py): the dark board over the second
  // storey's door, above the gallery; the sect's emblem on the top storey's front, between its windows.
  palaceHall: { up: 0.521, forward: 0.202, board: [5, 1.1], emblemUp: 0.705, emblemForward: 0.09, emblemSize: 2 },
  // Cinderforge's Black Keep (art/blender/blackKeep.py): the board on the black stone over the
  // fire-lit door, between the lower windows; the sect's emblem on the upper block's front, over its windows.
  blackKeep: { up: 0.243, forward: 0.42, board: [5, 1.1], emblemUp: 0.555, emblemForward: 0.31, emblemSize: 2 },
  // The Heavenly Thunder Bell Tower (art/blender/thunderBellTower.py): the board over its red door;
  // the sect's emblem on the stone shaft's front, between its slit windows.
  thunderBellTower: { up: 0.21, forward: 0.39, board: [4, 1], emblemUp: 0.343, emblemForward: 0.365, emblemSize: 2.4 },
  // A road's waystone: the tall blank panel on the tablet's face, close against the stone.
  waystone: { up: 0.5, forward: 0.05, board: [0.75, 1.6] },
};

/**
 * How far a model reaches past its piece's footprint, both sides together: the shapes' roofs reach
 * 2 m past their walls (architecture.ts); a gate's outer pillars stand on its footprint's edges,
 * where the posts you bump into are; a city's gatehouse is sized for a 4 m arch, its towers
 * running into the walls on either side, and no deeper than the wall it stands in (site.ts puts
 * its posts on them); a sect's sword stands about as tall as the shapes' on its own plinth; a
 * street lantern, its arm reaching out over the street, is as tall as the shapes' post (3.4 m); a
 * forge's chimney stands on a footing a little wider than the stack you bump into; a waystone is
 * as tall as the shapes' (3.8 m), its steps reaching a little past the stone you bump into; a boat
 * is as long and as broad as its berth; a well pavilion's stone platform is its footprint and its
 * roof reaches past it; a shophouse has no eaves at its sides, so two stand wall to wall, and is
 * deeper than its plot, its open shop front standing out towards the street; an inn fills a plot
 * made wide for it, and a temple one made deep; a lodge's stone steps come down in front of its
 * plot, and a granary's stair in front of its own; a watchtower's stone foot is its footprint.
 *
 * A sect's seat built from the world map (docs/MORTAL-LANDS-FROM-THE-MAP-PLAN.md) stands at the
 * size it is painted, so each of its models is as big as its piece: a gate hall's footprint is its
 * stone, a great pagoda's and a pavilion's their terraces (the stairs and the eaves reach past), a
 * stone tower's its footing, and a pine knoll's its rock (the boughs reach past).
 */
const EAVES = 2;
/** Across, and front to back where it differs. */
const EAVES_OF: Partial<Record<string, number | [number, number]>> = { gateHall: 0.6, greatPagoda: [1.99, 2.75], sectPavilion: [1.57, 2.29], stoneTower: 1.57, pineKnoll: [2.08, 0.22], gate: 1.4, gatehouse: [5, 1.56], swordMonument: -0.6, bellTower: 0.5, cauldron: -1.2, starArray: 0.8, shrine: 0, lantern: [0.3, 0.94], chimney: 0.6, waystone: [0.64, 0.5], boat: 0, hut: 1.1, stiltHut: [0.6, 2], wellPavilion: 1.12, shophouse: [0.46, 2.5], smithy: 1.4, inn: [0.8, 1.2], snowLodge: [2, 3.2], mountainTemple: [2, 0.2], granary: [1.13, 1.84], watchtower: 0.91, memorialArch: [2.62, 0.8],
  // The Blood Moon Palace (art/blender/palace*.py), each built to the size its plot is: only the
  // gate's lanterns and caps, a tower's lanterns and a hall's eaves reach past it.
  palaceHall: [0, 0.05], moonGate: [0.4, 1.44], palaceTower: 0.56, palaceSideHall: [0.61, 0.28], bloodAltar: 0, lanternBridge: [0, 0.19],
  // Red Dust City (art/blender/redcity.py): a pagoda's terrace, a tower's stone foot and the gate's
  // stone body are their footprints; the stairs, eaves and lanterns reach past.
  cityPagoda: [0.46, 1.64], cityPagodaWest: [1.26, 2.04], cityGate: [0.6, 1.2], marketTower: 1.06, wallTower: 1.46, tollTower: 2.26,
  // Cinderforge (art/blender/emberfort.py): the keep's steps, a tower's battered foot, the gate's
  // plinth, the bridge's string course and the halls' eaves reach past their plots.
  blackKeep: [0, 0.91], emberTower: 0.61, fortressGate: [0.9, 0.9], emberBridge: [0.6, 0], emberHall: [1.46, 1.13],
  // Frostmarch Hold and the Heavenly Thunder seat (art/blender/frosthold.py), grey granite under slate, built to their plots: the eaves, a gate's skirt roof and lanterns reach past.
  thunderBellTower: [1.56, 1.85], thunderHall: [1.51, 1.51], thunderGate: [0.6, 1.81], holdTower: 0, holdTowerRoofed: 0, greatLodge: [0.71, 1.11], holdGate: [0.8, 4.06],
  // The fallen sect's castle on the Kunlun plateau (art/blender/kunlunfort.py), old stone under green-grey tiles: the keep's stair, the halls' and the pagoda's eaves reach past their plots.
  kunlunKeep: [0, 2.75], kunlunHall: [1.61, 1.61], kunlunPagoda: 2.06, kunlunTower: 0.2, kunlunBastion: 0,
  // Ninewells' oasis in Mirage Sands (art/blender/oasis.py), sandstone under turquoise tiles: the pagoda's and the pavilion's eaves reach past their plots, the gate's arch past its posts.
  oasisPagoda: [0.62, 1.26], waterPavilion: [2.76, 1.96], duneGate: [1.2, 2.42], ruinedTower: [1.3, 0.9],
  // Tidewatch Harbour on its cliff top (art/blender/harbour.py), grey sea-worn stone under slate-blue tiles: the gate's arch roof, the pagodas' and the overlook's eaves reach past their plots.
  harbourGate: [0.3, 1.66], harbourPagoda: 1.42, overlook: 1.51,
  // The Valley of Wailing Souls (art/blender/soulvale.py), dusk-violet stone under near-black tiles: the Gate of Wailing stands far wider and deeper than the gate every sect shared, whose plot it keeps; the halls' and the tower's eaves reach past theirs.
  // The Myriad Beast sect's gate (art/blender/beastGate.py): two trees whose crowns and roots reach well past the plot they keep.
  beastGate: [5.09, 4.95],
  soulGate: [13.57, 10.27], starHall: [1.46, 1.46], starTower: 0.86,
  // Pearlhaven in the Thousand Isles (art/blender/tidePagoda.py, pearlHall.py, seaPavilion.py), pale walls in red-brown frames under slate-blue tiles: the pagoda's, the hall's and the pavilion's eaves reach past their plots.
  tidePagoda: [0.62, 1.26], pearlHall: [2.06, 1.78], seaPavilion: 1.91,
  // Lampwick in the Ghostlight Fens (art/blender/fens.py), weathered grey wood and lime-washed walls under moss-green tiles, each upright on its own black piles: the shrine's deck is its plot; the pavilion's, the tower's and the halls' eaves reach past theirs.
  fenShrine: 0, stiltPavilion: 0.51, fenWatchtower: 0.8, drownedHall: [1.76, 1.76], lanternHall: [0.66, 0.46],
  // Cloudsaddle in Cloudpiercer (art/blender/redcity.py's pale stone and red lacquer): the Sky Bridge's balustrade reaches a little past its deck; the Saddle Pagoda's lowest eaves past its 12 m terrace.
  skyBridge: [0.28, 0], saddlePagoda: [1.03, 1.22],
  // The Memorial Temple on the Fallen Battlefield (art/blender/memorialTemple.py, in Red Dust City's colours): its lower eaves reach past its platform's front.
  memorialTemple: [0.36, 1.45],
  // The Southern Wilds' Red Cord pagoda and causeway watchtower (docs/map-sheets/southern-wilds.md).
  redCordTower: 3.26, causewayTower: 0.8 };
/**
 * The props (docs/PROPS-PLACEMENT.md): each fills its footprint exactly, and is its own wood, stone
 * and bronze in every town.
 */
const PROPS = new Set(['noticeBoard', 'wineJars', 'crates', 'incenseBurner', 'grainSacks', 'villageWell', 'barrels', 'herbRackOutdoor', 'firewood', 'handCart', 'wheelbarrow', 'marketStack', 'scarecrow', 'beehives', 'waterWheel', 'stele',
  'practiceDummy', 'outdoorWeaponRack', 'crackedBell', 'stoneBath', 'reflectingBasin',
  // The stone guardian lions at a sect's gate (made with Meshy, 2026-12-07).
  'stoneLion',
  // A small field of a young crop, where a region's map paints them (art/blender/props/fieldPlot.py).
  'fieldPlot',
  // The mill's great wheel and the frame it turns in (art/blender/props/greatWheel.py, millFrame.py).
  'millFrame', 'greatWheel',
  // Blackwind's sealed drain gate and Willowmere's sluice (art/blender/props/drainGate.py, sluiceGate.py).
  'drainGate', 'sluiceGate',
  // The fallen sect's stones strewn over the Kunlun meadow (art/blender/props/brokenPillar.py, toppledBlock.py, rubbleHeap.py).
  'brokenPillar', 'toppledBlock', 'rubbleHeap', 'rockSpire', 'rockSpireTall', 'soulCrack', 'leviathanSkull', 'leviathanRibsWide', 'leviathanRibsMid', 'leviathanRibsNarrow', 'leviathanTail', 'seaStack', 'seaStackTall',
  // Nineleaf in the Myriad Venom Jungle (art/blender/canopyTree.py, motherTree.py, props/ropeBridge.py, ropeBridgeLong.py, steppingStones.py).
  'canopyTree', 'motherTree', 'ropeBridge', 'ropeBridgeLong', 'steppingStones',
  // The broken pavilion of the Ghostlight Fens' Drowned Shrines (art/blender/props/brokenPavilion.py).
  'brokenPavilion',
  // The bridgeheads of Cloudpiercer's bridges (art/blender/props/bridgehead.py).
  'bridgehead',
  // The Fallen Battlefield's giant's helm and hand, and its war banners (art/blender/props/giantHelm.py, giantHand.py, warBanner.py).
  'giantHelm', 'giantHand', 'warBanner',
  // Redcord Watch's banyans and the Elder Banyan in the Southern Wilds (art/blender/banyan.py, elderBanyan.py).
  'banyan', 'elderBanyan',
  // Red Dust's cairns and rocks, Blackwind's sinkhole (art/blender/props/).
  'cairn', 'rockOutcrop', 'sinkhole']);
/**
 * How much more of the sky's light a model takes than a pale-walled building (BuildingScene). The
 * walk's sky light was set for white plaster; paint much darker than that went black on the side
 * away from the sun. A prop is bare wood, stone or bronze: a stone bath or a weapon rack seen from
 * the north was a silhouette. The buildings named here have walls of logs, planks, stone or mud, and
 * the small things are stone, brick, bronze, steel or dark planks.
 */
const PROP_SKY_LIGHT = 4;
const SKY_LIGHT_OF: Record<string, number> = {
  wellPavilion: 3, snowLodge: 3, granary: 3, fisherHut: 3, watchtower: 3, thatchCottage: 3, memorialArch: 3, stiltHut: 3, earthHouse: 2,
  chimney: 3, cauldron: 3, boat: 3, ferryBoat: 3, waystone: 4, swordMonument: 2, starArray: 2,
  // A sect's seat (docs/map-sheets): a gate hall that is stone to half its height (from the court
  // behind it, its shaded face was a black wall), a tower of stone, a knoll of rock under dark needles.
  gateHall: 3, stoneTower: 3, pineKnoll: 3,
  // The Blood Moon Palace's dark stone and the bridge's dark planks, in the dim marsh.
  moonGate: 2, palaceTower: 2, bloodAltar: 2, lanternBridge: 3,
  // Cinderforge's black stone, which would be a black wall in its own shade.
  blackKeep: 2, emberTower: 2, fortressGate: 2, emberBridge: 2, emberHall: 2,
  // Frostmarch Hold's and the Heavenly Thunder seat's granite, a grey wall in its own shade.
  thunderBellTower: 3, thunderGate: 3, holdTower: 3, holdTowerRoofed: 3, holdGate: 3,
  // The fallen sect's castle on the Kunlun plateau (art/blender/kunlunfort.py), old stone under green-grey tiles: the keep's stair, the halls' and the pagoda's eaves reach past their plots.
  kunlunKeep: 3, kunlunHall: 3, kunlunTower: 3, kunlunBastion: 3,
  // Ninewells' oasis in Mirage Sands (art/blender/oasis.py), sandstone under turquoise tiles: the pagoda's and the pavilion's eaves reach past their plots, the gate's arch past its posts.
  duneGate: 3, ruinedTower: 3,
  // Tidewatch Harbour on its cliff top (art/blender/harbour.py), grey sea-worn stone under slate-blue tiles: the gate's arch roof, the pagodas' and the overlook's eaves reach past their plots.
  harbourGate: 3,
  // The Valley of Wailing Souls (art/blender/soulvale.py), dusk-violet stone under near-black tiles: the Gate of Wailing stands far wider and deeper than the gate every sect shared, whose plot it keeps; the halls' and the tower's eaves reach past theirs.
  soulGate: 3, starTower: 3, beastGate: 3,
  // Lampwick in the Ghostlight Fens (art/blender/fens.py), weathered grey wood and lime-washed walls under moss-green tiles, each upright on its own black piles: the shrine's deck is its plot; the pavilion's, the tower's and the halls' eaves reach past theirs.
  fenWatchtower: 3,
  // Cloudsaddle in Cloudpiercer (art/blender/redcity.py's pale stone and red lacquer): the Sky Bridge's balustrade reaches a little past its deck; the Saddle Pagoda's lowest eaves past its 12 m terrace.
  saddlePagoda: 3,
  // The Memorial Temple on the Fallen Battlefield (art/blender/memorialTemple.py, in Red Dust City's colours): its lower eaves reach past its platform's front.
  memorialTemple: 3,
  // The Southern Wilds' Red Cord pagoda and causeway watchtower (docs/map-sheets/southern-wilds.md).
  redCordTower: 3,
};
export const skyLightOf = (name: string): number => (PROPS.has(name) ? PROP_SKY_LIGHT : SKY_LIGHT_OF[name] ?? 1);
export const eavesOf = (name: string): [number, number] => {
  if (PROPS.has(name)) return [0, 0];
  const e = EAVES_OF[name] ?? EAVES;
  return typeof e === 'number' ? [e, e] : e;
};

/**
 * Which model draws a piece, by name, or null to draw it from shapes. A town of thatch builds its
 * houses, teahouses and restaurants as huts (architecture.ts does the same), and a hut over the
 * marsh stands on stilts. A piece with a signboard or a sect's emblem waits for its model to say
 * where they hang (`SIGN_AT`), so no name or emblem is lost. A piece that names its own model (a
 * house that is an apothecary) is drawn by it once it has shipped, and as its kind until then; one
 * with a name or an emblem to hang (a seat's gate hall) only if that model says where they go.
 */
export function buildingModelName(p: Piece, has: (name: string) => boolean): string | null {
  if (p.model && has(p.model)) {
    const at = SIGN_AT[p.model];
    if ((!p.label || at) && (!p.sect || at?.emblemUp !== undefined)) return p.model;
  }
  let name = MODEL_OF[p.kind] ?? null;
  if (p.style.thatch && (p.kind === 'house' || p.kind === 'teahouse' || p.kind === 'restaurant')) name = 'hut';
  if (name === 'hut' && p.stilts) name = 'stiltHut';
  if (!name || !has(name)) return null;
  if (p.label && !SIGN_AT[name]) return null;
  if (p.sect && SIGN_AT[name]?.emblemUp === undefined) return null;
  return name;
}

/**
 * The parts of a model that glow (a cauldron's fire and elixir, a lantern's paper, a star's light),
 * drawn in their own colour at full strength as the shapes' are: where they sit and how big, as
 * fractions of the model's box from its low corner, so they keep their place at any size. A disc
 * lies flat; a box stands.
 */
export interface Glow {
  shape: 'disc' | 'box';
  at: [number, number, number];
  size: [number, number, number];
  colour: string;
}
export const GLOW_OF: Partial<Record<string, Glow[]>> = {
  // The incense smouldering in the censer on the altar.
  shrine: [{ shape: 'box', at: [0.5, 0.355, 0.399], size: [0.05, 0.02, 0.05], colour: '#ffb34a' }],
  // The paper lantern hung from the post at the ferry's stern: the one warm light on the marsh's own water.
  ferryBoat: [{ shape: 'box', at: [0.232, 0.802, 0.133], size: [0.124, 0.116, 0.036], colour: '#ffb45e' }],
  // The embers in the mouth of a forge's chimney, just showing over its rim.
  chimney: [{ shape: 'box', at: [0.5, 1, 0.5], size: [0.36, 0.06, 0.36], colour: '#ff7a2a' }],
  // The elixir filling the bowl just below the rim, and the fire under the belly, between the feet.
  cauldron: [
    { shape: 'disc', at: [0.5, 0.907, 0.5], size: [0.62, 0.01, 0.62], colour: '#6ae0a0' },
    { shape: 'box', at: [0.5, 0.187, 0.5], size: [0.24, 0.07, 0.24], colour: '#ff8a2a' },
  ],
};

/**
 * Colours in a model's paint that give their own light (a star array's crystals and inlay): every
 * pixel near one glows, so the light is wherever the painter put it. Near is `reach` (70 unless
 * said): a forge's fire is painted close to its brick, so only the fire's own orange glows.
 */
export const GLOWING_PAINT_OF: Partial<Record<string, { colours: string[]; reach?: number }>> = {
  // The crystals on the pillars and the star inlaid in the floor.
  starArray: { colours: ['#2554a7'] },
  // The paper panels of a street lantern.
  lantern: { colours: ['#e0cdb5'] },
  // The fire in the forge's arch.
  chimney: { colours: ['#c26632'], reach: 30 },
};

/**
 * The light a model's paint gives (GLOWING_PAINT_OF): each pixel within `reach` of a glowing colour
 * keeps its own colour, brightened, and every other is dark. Returns whether any pixel glows.
 */
export function glowingPaint(pixels: Uint8ClampedArray, colours: string[], reach = 70): boolean {
  const keys = colours.map(rgb);
  let any = false;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    const glows = keys.some(([kr, kg, kb]) => Math.hypot(r - kr, g - kg, b - kb) < reach);
    if (glows) {
      pixels[i] = Math.min(255, r * 1.6);
      pixels[i + 1] = Math.min(255, g * 1.6);
      pixels[i + 2] = Math.min(255, b * 1.6);
      any = true;
    } else {
      pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
    }
  }
  return any;
}

export interface Box {
  min: [number, number, number];
  max: [number, number, number];
}

/**
 * How to stand a model on a piece: its width, eaves included, across the piece's width and the eaves
 * the shapes would have; front to back the same, but only ever pressed in, never stretched, so a
 * hall's steps stop short of its door and a gate on a thin footprint keeps its slender pillars; its
 * height between the two. Its middle goes on the piece's centre and its base on the ground. The
 * model's front faces +z, as a piece's does.
 */
export function fitBuilding(box: Box, p: Pick<Piece, 'w' | 'd'>, eaves: number | [number, number] = EAVES): { scale: [number, number, number]; offset: [number, number, number] } {
  const [across, deep] = typeof eaves === 'number' ? [eaves, eaves] : eaves;
  const sx = (p.w + across) / Math.max(1e-6, box.max[0] - box.min[0]);
  const sz = Math.min(sx, (p.d + deep) / Math.max(1e-6, box.max[2] - box.min[2]));
  const sy = (sx + sz) / 2;
  return {
    scale: [sx, sy, sz],
    offset: [-((box.min[0] + box.max[0]) / 2) * sx, -box.min[1] * sy, -((box.min[2] + box.max[2]) / 2) * sz],
  };
}

/**
 * Where a piece's signboard hangs on its model (`SIGN_AT`), in the piece's own frame: on the model's
 * blank board, a little in front so no carved beam or bracket covers it, as big as the shapes'.
 */
export function signOn(box: Box, p: Pick<Piece, 'w' | 'd'>, at: SignAt, eaves: number | [number, number] = EAVES): { local: [number, number, number]; w: number; h: number; emblem: [number, number, number] } {
  const { scale } = fitBuilding(box, p, eaves);
  return {
    local: [0, at.up * (box.max[1] - box.min[1]) * scale[1], at.forward * (box.max[2] - box.min[2]) * scale[2] + 0.2],
    w: at.board?.[0] ?? Math.min(p.w * 0.5, 3.6),
    h: at.board?.[1] ?? 0.78,
    // In the middle of its depth, as the shapes hang it, so it reads from either side; or out on the
    // wall its model keeps for it.
    emblem: [0, (at.emblemUp ?? 1) * (box.max[1] - box.min[1]) * scale[1], (at.emblemForward ?? 0) * (box.max[2] - box.min[2]) * scale[2] + 0.05],
  };
}

/**
 * A model made facing another way than the pieces it draws, and how far it turns to face as they do,
 * in radians about the upright. None does now: the boat is built bow first along its berth
 * (art/blender/boat.py), where the one before it lay along its own width and turned a quarter.
 */
const TURN_OF: Partial<Record<string, number>> = {};
export const turnOf = (name: string): number => TURN_OF[name] ?? 0;

/**
 * A model that floats, and how far its keel sits under the water in metres: it stands on the water,
 * not on the ground under its piece.
 */
// The lantern bridge's posts stand a metre into the Moon Water, its deck level with the shore; the
// Ember Bridge's piers a metre into the lava, its deck level with the fortress's rock; Cloudpiercer's
// Sky Bridge's piers stand at its water line, under the gorge's floor, its deck level with the saddle.
const AFLOAT_OF: Partial<Record<string, number>> = { boat: 0.6, ferryBoat: 0.5, lanternBridge: 1, emberBridge: 1, skyBridge: 0 };
export const afloat = (name: string): number | null => AFLOAT_OF[name] ?? null;

/** The colours the reference pictures were painted in: the Azure Foothills'. */
export const PAINTED_IN: Style = TOWN_STYLE.azureFoothills;

/**
 * A model painted in other colours than the foothills', and whether its gold is gilding: a hut is
 * golden straw, mud and dark wood, and its straw is roof, to be repainted like any roof.
 */
/** Timber left bare and brass on the buildings built in Blender: the same in every town. */
const BARE = ['#96673a', '#6f4827', '#b98a52', '#c9a13c'];

const PAINTED_OF: Partial<Record<string, { colours: Style; gilt: boolean; keep?: string[] }>> = {
  // The four colours its recipe paints it in (art/blender/hut.py): thatch, mud wall, dark timber, stone footing.
  hut: { colours: { roof: '#9c703a', wall: '#d4ac7c', pillar: '#4b3e31', base: '#8a7c6c' }, gilt: false },
  // Its recipe's colours (art/blender/stiltHut.py): weathered planks, thatch, dark timber; the stilts are its footing.
  stiltHut: { colours: { roof: '#8f6b3d', wall: '#6e5f4f', pillar: '#4a3e32', base: '#5b4f43' }, gilt: false },
  // Like the foothills' halls, in the place's colours; the censer on its altar stays bronze.
  shrine: { colours: TOWN_STYLE.azureFoothills, gilt: true, keep: ['#7f6a4b'] },
  // Painted like the foothills' halls, in the sect's colours; its bronze bell stays bronze.
  bellTower: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#5f5848', '#b89a66'] },
  // Grey stone under a grey tiled roof.
  waystone: { colours: { roof: '#525456', wall: '#c0bdb8', pillar: '#7c7a78', base: '#7c7a78' }, gilt: false },
  // The awning, the baskets of goods, the timber, the jars.
  stall: { colours: { roof: '#5a665b', wall: '#b8946a', pillar: '#7a5e45', base: '#5b5a56' }, gilt: true },
  // The town buildings built in Blender (art/blender/parts.py): in the foothills' colours, their
  // bare timber and brass kept by name rather than as gilding, so a beam is one colour in light and shade.
  // The halls and gates remade in Blender: a hall's dark name board, a gatehouse's arrow slits.
  hall: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#33261f'] },
  pagoda: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  gate: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  gatehouse: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#2a2826'] },
  // The venues remade in Blender (docs/MESHY-BUILDINGS-REMAKE.md): the dark of an open doorway, a stove
  // and its steamer, and the auction house's dark board stay as painted.
  teahouse: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#2a221d'] },
  restaurant: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#2b2420', '#b9ab92', '#c8a86a'] },
  auction: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#33261f'] },
  // The town house, remade in Blender from the picture the Meshy one was made from (art/blender/house.py).
  house: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  wellPavilion: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#a36f3e', '#7b4d2c', '#c9a469', '#66666b'] },
  apothecary: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  shophouse: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  inn: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  wineShop: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  granary: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  // Its forge's brick and its anvil's iron stay as they are.
  smithy: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#8a4a38', '#5d5a5e'] },
  // Its bronze gong.
  watchtower: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#b08a3a'] },
  // The stone incense burner before its door.
  mountainTemple: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#8f8c85'] },
  // A sect's seat built from the world map (art/blender/gateHall.py and its neighbours), in the sect's
  // colours: the dark name boards, and the dark of an arrow slit or a lookout's window, stay as painted.
  gateHall: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#33261f', '#2a2826'] },
  greatPagoda: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: BARE },
  sectPavilion: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#33261f'] },
  stoneTower: { colours: TOWN_STYLE.azureFoothills, gilt: false, keep: [...BARE, '#2a2826'] },
  // A mountain lodge: dark planks, heavy timber, weathered red posts, rough stone, firewood. Only its roof is repainted.
  snowLodge: { colours: { roof: '#5d5650', wall: '#6b4c33', pillar: '#8a3a2c', base: '#7d7972' }, gilt: false, keep: ['#a67c4d', '#b88a55'] },
};
export const paintedIn = (name: string): Style => PAINTED_OF[name]?.colours ?? PAINTED_IN;

/**
 * The colours a piece's model is painted in where it stands: the place's (its town's or its sect's),
 * but for a market stall only its awning changes, to its own cloth, and its timber and goods stay as
 * painted, so a market is many colours as before; a waystone's only its roof; and a sect's sword,
 * cauldron and star array are as painted everywhere.
 */
export function coloursFor(p: Piece, name: string): Style {
  if (name === 'stall') return { ...paintedIn('stall'), roof: stallCloth(p) };
  // A waystone's stone is the same grey everywhere, under a roof in the place's colour.
  if (name === 'waystone') return { ...paintedIn('waystone'), roof: p.style.roof };
  // A lodge is its own timber and stone everywhere, under a roof in the place's colour: white where the snow lies.
  if (name === 'snowLodge') return { ...paintedIn('snowLodge'), roof: p.style.roof };
  // Steel, bronze and starlight are the same in every sect, and a lantern's and a boat's wood in every town
  // (architecture.ts draws them so); a forge's chimney is brick, and only the wastes have them.
  if (FIXED.has(name) || PROPS.has(name)) return paintedIn(name);
  return p.style;
}

/**
 * Models painted once for everywhere: a sect's sword, cauldron and star array, a street lantern, a
 * forge's chimney, a boat, the homes of other climates, which are straw, bamboo, earth and grey
 * wood wherever they stand, a memorial arch, which is pale stone in every city, and a great pine
 * on its knoll, which is rock, bark and needles.
 */
const FIXED = new Set(['swordMonument', 'cauldron', 'starArray', 'lantern', 'chimney', 'boat', 'ferryBoat', 'thatchCottage', 'bambooHouse', 'earthHouse', 'fisherHut', 'memorialArch', 'pineKnoll',
  // The Blood Moon Palace, red and black as the map paints it, and its bridge (art/blender/palace.py).
  'palaceHall', 'moonGate', 'palaceTower', 'palaceSideHall', 'bloodAltar', 'lanternBridge',
  // Red Dust City's great buildings, white and slate as the map paints them (art/blender/redcity.py).
  'cityPagoda', 'cityPagodaWest', 'marketTower', 'cityGate', 'wallTower', 'tollTower',
  // Cinderforge's black stone and fire (art/blender/emberfort.py).
  'blackKeep', 'emberTower', 'fortressGate', 'emberBridge', 'emberHall',
  // Frostmarch Hold and the Heavenly Thunder seat (art/blender/frosthold.py), grey granite under slate, built to their plots: the eaves, a gate's skirt roof and lanterns reach past.
  'thunderBellTower', 'thunderHall', 'thunderGate', 'holdTower', 'holdTowerRoofed', 'greatLodge', 'holdGate',
  // The fallen sect's castle on the Kunlun plateau (art/blender/kunlunfort.py), old stone under green-grey tiles: the keep's stair, the halls' and the pagoda's eaves reach past their plots.
  'kunlunKeep', 'kunlunHall', 'kunlunPagoda', 'kunlunTower', 'kunlunBastion',
  // Ninewells' oasis in Mirage Sands (art/blender/oasis.py), sandstone under turquoise tiles: the pagoda's and the pavilion's eaves reach past their plots, the gate's arch past its posts.
  'oasisPagoda', 'waterPavilion', 'duneGate', 'ruinedTower',
  // Tidewatch Harbour on its cliff top (art/blender/harbour.py), grey sea-worn stone under slate-blue tiles: the gate's arch roof, the pagodas' and the overlook's eaves reach past their plots.
  'harbourGate', 'harbourPagoda', 'overlook',
  // The Valley of Wailing Souls (art/blender/soulvale.py), dusk-violet stone under near-black tiles: the Gate of Wailing stands far wider and deeper than the gate every sect shared, whose plot it keeps; the halls' and the tower's eaves reach past theirs.
  'soulGate', 'starHall', 'starTower', 'beastGate',
  // Pearlhaven in the Thousand Isles (art/blender/tidePagoda.py, pearlHall.py, seaPavilion.py), pale walls in red-brown frames under slate-blue tiles: the pagoda's, the hall's and the pavilion's eaves reach past their plots.
  'tidePagoda', 'pearlHall', 'seaPavilion',
  // Lampwick in the Ghostlight Fens (art/blender/fens.py), weathered grey wood and lime-washed walls under moss-green tiles, each upright on its own black piles: the shrine's deck is its plot; the pavilion's, the tower's and the halls' eaves reach past theirs.
  'fenShrine', 'stiltPavilion', 'fenWatchtower', 'drownedHall', 'lanternHall',
  // Cloudsaddle in Cloudpiercer (art/blender/redcity.py's pale stone and red lacquer): the Sky Bridge's balustrade reaches a little past its deck; the Saddle Pagoda's lowest eaves past its 12 m terrace.
  'skyBridge', 'saddlePagoda',
  // The Memorial Temple on the Fallen Battlefield (art/blender/memorialTemple.py, in Red Dust City's colours): its lower eaves reach past its platform's front.
  'memorialTemple',
  // The Southern Wilds' Red Cord pagoda and causeway watchtower (docs/map-sheets/southern-wilds.md).
  'redCordTower', 'causewayTower']);
export const keepsGilt = (name: string): boolean => PAINTED_OF[name]?.gilt ?? true;
/** Colours a model keeps in every place, nearer which a pixel is left alone: a bell's bronze. */
export const keptColours = (name: string): string[] => PAINTED_OF[name]?.keep ?? [];

export { changesColour, isGilt, NO_PART, paintParts, paintZones, PLINTH, recolour, ZONE } from './paintPixels';

// A well pavilion's stone runs up to the well's rim, a quarter of its height; a watchtower's to a
// third; a granary stands on stone stilts and a lodge on a tall stone base. A gate hall is stone to
// the floor of the hall on it, a stone tower to its lookout; a great pagoda's terrace is a low step.
const PLINTH_OF: Partial<Record<string, number>> = { gateHall: 0.44, stoneTower: 0.7, greatPagoda: 0.09, pagoda: 0.075, gate: 0.22, stiltHut: 0.33, gatehouse: 0.675, wellPavilion: 0.26, watchtower: 0.36, granary: 0.24, snowLodge: 0.27, mountainTemple: 0.18 };
export const plinthOf = (name: string) => PLINTH_OF[name] ?? PLINTH;

/** A group of a model's copies in one set of colours, by name: its model and its colours. */
export const groupKey = (name: string, style: Style) => `${name}|${JSON.stringify(style)}`;

/** The models `npm run art` has shipped, by name. */
const MODELS = import.meta.glob('../assets/models/buildings/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function buildingModelUrl(name: string): string | null {
  const hit = Object.entries(MODELS).find(([path]) => path.endsWith(`/${name}.glb`));
  return hit?.[1] ?? null;
}
