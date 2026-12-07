import { ROOMS, type RoomId } from './abode';
import { FESTIVALS } from './festivals';
import type { ItemDef, Modifier } from './types';

/**
 * The cave abode, room by room (roadmap stage 5, the owner's ask 2026-10-24): each room you have
 * built drawn in 3D and seen from above at an angle, like a hall in a scroll painting, with your
 * figure to walk about in it. The rules are here, the drawing in RoomMode.tsx.
 *
 * Here because both sides need it: the game's rules check where furniture may stand
 * (engine/systems/furniture.ts) and the walk-like room view draws it (world3d/RoomMode.tsx).
 *
 * A room is a floor of ROOM_W by ROOM_D metres, walled at the back and the two sides and open at
 * the front, where the camera stands. Forward (+z) is away from the camera, toward the back wall.
 */

export const ROOM_W = 14;
export const ROOM_D = 10;
export const WALL_H = 4.2;
/** The walls' thickness, for bumping into. */
const WALL_T = 0.4;

/** The main hall is the abode itself, there from the first day; every other room is built. */
export type RoomKey = 'hall' | RoomId;

export type FurnitureKind =
  | 'cushion' | 'lowTable' | 'incense' | 'shelf' | 'lantern' | 'screen' | 'cauldron' | 'herbRack'
  | 'anvil' | 'hearth' | 'quench' | 'crystal' | 'plant' | 'desk' | 'pool' | 'arrayDisc' | 'nest'
  | 'workbench' | 'bed' | 'rug' | 'weaponRack' | 'field' | 'counter' | 'stove' | 'glyphStone'
  // Not sold in any town: made, won at auction, or found in a secret realm (DecorDef.source).
  | 'stand' | 'teaPuppet' | 'wardScroll' | 'guqin' | 'calligraphy' | 'spiritPine' | 'starFragment'
  // The festivals' keepsakes (data/festivals.ts).
  | 'couplets' | 'riddleLantern' | 'willowVase' | 'dragonBoat' | 'magpieBridge' | 'lotusLantern' | 'jadeRabbit' | 'chrysanthemum' | 'plumChart';

export interface FurnitureDef {
  name: string;
  /** Its footprint and height, in metres. */
  w: number;
  d: number;
  h: number;
  /** Walked round, not through. A rug or an array drawn on the floor is walked over. */
  solid: boolean;
}

export const FURNITURE: Record<FurnitureKind, FurnitureDef> = {
  stand: { name: 'Treasure stand', w: 0.7, d: 0.7, h: 1.1, solid: true },
  teaPuppet: { name: 'Tea-serving puppet', w: 0.6, d: 0.6, h: 1, solid: true },
  wardScroll: { name: 'Hanging ward scroll', w: 0.9, d: 0.35, h: 2.1, solid: true },
  guqin: { name: 'Ancient guqin', w: 1.4, d: 0.6, h: 0.6, solid: true },
  calligraphy: { name: 'An immortal’s calligraphy', w: 1.6, d: 0.35, h: 2, solid: true },
  spiritPine: { name: 'Thousand-year spirit pine', w: 0.9, d: 0.9, h: 1.3, solid: true },
  starFragment: { name: 'Fallen star fragment', w: 0.8, d: 0.8, h: 1, solid: true },
  couplets: { name: 'Spring couplets', w: 1.4, d: 0.3, h: 2, solid: true },
  riddleLantern: { name: 'Riddle lantern', w: 0.6, d: 0.6, h: 1.8, solid: true },
  willowVase: { name: 'Willow in a vase', w: 0.5, d: 0.5, h: 1.2, solid: true },
  dragonBoat: { name: 'Model dragon boat', w: 1.6, d: 0.5, h: 0.8, solid: true },
  magpieBridge: { name: 'Magpie bridge', w: 1.3, d: 0.5, h: 0.8, solid: true },
  lotusLantern: { name: 'Lotus lantern', w: 0.6, d: 0.6, h: 0.7, solid: true },
  jadeRabbit: { name: 'Jade rabbit', w: 0.6, d: 0.6, h: 0.9, solid: true },
  chrysanthemum: { name: 'Chrysanthemums in a pot', w: 0.6, d: 0.6, h: 0.9, solid: true },
  plumChart: { name: 'Nine Nines plum chart', w: 1.2, d: 0.35, h: 2, solid: true },
  cushion: { name: 'Prayer cushion', w: 0.9, d: 0.9, h: 0.37, solid: false },
  lowTable: { name: 'Low table', w: 1.6, d: 1, h: 0.35, solid: true },
  incense: { name: 'Incense burner', w: 0.8, d: 0.8, h: 1.2, solid: true },
  shelf: { name: 'Lacquered shelves', w: 0.85, d: 0.3, h: 2.4, solid: true },
  lantern: { name: 'Floor lantern', w: 0.5, d: 0.5, h: 1.56, solid: true },
  screen: { name: 'Folding screen', w: 2.8, d: 0.45, h: 1.8, solid: true },
  cauldron: { name: 'Pill cauldron', w: 1.6, d: 1.6, h: 1.4, solid: true },
  herbRack: { name: 'Herb rack', w: 2.2, d: 0.8, h: 1.62, solid: true },
  anvil: { name: 'Anvil', w: 1.5, d: 0.9, h: 0.9, solid: true },
  hearth: { name: 'Earth-fire hearth', w: 2, d: 1.2, h: 1.7, solid: true },
  quench: { name: 'Quenching trough', w: 1.6, d: 1.05, h: 0.62, solid: true },
  crystal: { name: 'Spirit crystal', w: 0.7, d: 0.7, h: 1.5, solid: true },
  plant: { name: 'Potted pine', w: 0.6, d: 0.6, h: 1.1, solid: true },
  desk: { name: 'Writing desk', w: 1.8, d: 0.85, h: 0.97, solid: true },
  pool: { name: 'Pool', w: 3.4, d: 2.3, h: 0.54, solid: true },
  arrayDisc: { name: 'Array circle', w: 3.2, d: 3.2, h: 0.05, solid: false },
  nest: { name: 'Warm nest', w: 1.2, d: 1.2, h: 0.31, solid: true },
  workbench: { name: 'Workbench', w: 2.2, d: 1, h: 1.13, solid: true },
  glyphStone: { name: 'Glyph stone', w: 1.2, d: 0.9, h: 0.95, solid: true },
  bed: { name: 'Stone bed', w: 2.2, d: 1, h: 0.6, solid: true },
  rug: { name: 'Rug', w: 4, d: 2.8, h: 0.02, solid: false },
  weaponRack: { name: 'Weapon rack', w: 0.9, d: 0.3, h: 1.8, solid: true },
  // One of your spirit fields (systems/farming.ts), in the herb garden: the nth field in the room is plot n.
  field: { name: 'Spirit field', w: 2.2, d: 1.2, h: 0.3, solid: true },
  // A shop's counter, in a town's buildings (interiors.ts).
  counter: { name: 'Counter', w: 2.6, d: 0.8, h: 1, solid: true },
  // Where spirit cuisine is cooked by hand (world3d/HandWork.tsx), in the main hall from the first day.
  stove: { name: 'Stove', w: 1.6, d: 0.75, h: 1.15, solid: true },
};

export interface Furnishing {
  kind: FurnitureKind;
  x: number;
  z: number;
  /** Radians about the vertical; 0 faces the camera. */
  rot: number;
  /**
   * Yours: placed from the Storage Ring, giving its bonus while it stands, and put back there when
   * you take it away. Without it, a piece is the room's own, which moves but stays.
   */
  own?: boolean;
}

/** A rectangle on the floor, centred at (x, z), turned by `rot`: what a piece or a wall stands on. */
export interface Footprint {
  x: number;
  z: number;
  hw: number;
  hd: number;
  rot: number;
}

/** Against the back wall, and against the left and right walls. */
const BACK = ROOM_D / 2 - 0.6;
const LEFT = -ROOM_W / 2 + 0.6;
const RIGHT = ROOM_W / 2 - 0.6;
/** The same for the thin pieces (bookcases, weapon racks), which stand flush against the wall. */
const BACK_THIN = ROOM_D / 2 - 0.25;
const LEFT_THIN = -ROOM_W / 2 + 0.25;
const RIGHT_THIN = ROOM_W / 2 - 0.25;
const f = (kind: FurnitureKind, x: number, z: number, rot = 0): Furnishing => ({ kind, x, z, rot });

/** What stands in each room as it is built, before you move anything. */
export const ROOM_LAYOUT: Record<RoomKey, Furnishing[]> = {
  hall: [f('rug', 0, 0.5), f('lowTable', 0, 1.2), f('cushion', 0, 0), f('shelf', -4.45, BACK_THIN), f('shelf', -3.55, BACK_THIN), f('screen', 4, BACK - 0.2), f('lantern', LEFT + 0.2, -2.6), f('lantern', RIGHT - 0.2, -2.6), f('plant', RIGHT - 0.4, 3.4), f('bed', LEFT + 1.2, 2.4, -Math.PI / 2), f('stove', RIGHT - 0.1, 0.6, Math.PI / 2)],
  meditation: [f('cushion', 0, 1), f('incense', 0, 2.6), f('crystal', -3.4, 2.8), f('crystal', 3.4, 2.8), f('lantern', LEFT + 0.2, 0), f('lantern', RIGHT - 0.2, 0), f('screen', 0, BACK - 0.2), f('plant', LEFT + 0.4, 3.6)],
  spiritVein: [f('crystal', 0, 2), f('crystal', -1.6, 2.8), f('crystal', 1.7, 2.6), f('crystal', -4, 1), f('crystal', 4.2, 1.4), f('cushion', 0, -0.6), f('lantern', LEFT + 0.2, -2.4)],
  alchemyRoom: [f('cauldron', 0, 1.6), f('herbRack', -4, BACK), f('herbRack', 4, BACK), f('shelf', LEFT_THIN, 0.15, -Math.PI / 2), f('shelf', LEFT_THIN, 1.05, -Math.PI / 2), f('desk', 4.4, -1.2), f('cushion', 0, -0.4), f('lantern', RIGHT - 0.2, 2.6)],
  forge: [f('hearth', 0, BACK - 0.6), f('anvil', 0, 1.2), f('quench', 3, 1.4), f('glyphStone', -3, 1.4), f('weaponRack', -4.5, BACK_THIN), f('weaponRack', -3.5, BACK_THIN), f('weaponRack', LEFT_THIN, 0, -Math.PI / 2), f('lantern', RIGHT - 0.2, -2.4)],
  // Your six spirit fields in two rows, the first three nearest the back (FIELD_PLOTS below).
  herbGarden: [...[2.7, 0.6].flatMap((z) => [-3.6, 0, 3.6].map((x) => f('field', x, z))), f('herbRack', 0, BACK), f('plant', LEFT + 0.3, 3.8), f('plant', RIGHT - 0.3, 3.8), f('plant', LEFT + 0.3, -1.6), f('plant', RIGHT - 0.3, -1.6)],
  scriptureHall: [...[-5.2, -4.3, -3.4, -0.9, 0, 0.9, 3.4, 4.3, 5.2].map((x) => f('shelf', x, BACK_THIN)), f('desk', 0, 1), f('cushion', 0, -0.1), f('shelf', LEFT_THIN, -0.45, -Math.PI / 2), f('shelf', LEFT_THIN, 0.45, -Math.PI / 2), f('lantern', RIGHT - 0.2, 0.4)],
  temperingPool: [f('pool', 0, 1.6), f('incense', -3.6, 2.8), f('incense', 3.6, 2.8), f('weaponRack', LEFT_THIN, -0.5, -Math.PI / 2), f('lantern', RIGHT - 0.2, -1.8)],
  spiritSpring: [f('pool', 0, 2), f('plant', -3.8, 3.4), f('plant', 3.8, 3.4), f('cushion', 0, -0.4), f('crystal', LEFT + 0.6, 1.2), f('crystal', RIGHT - 0.6, 1.2)],
  guardianArray: [f('arrayDisc', 0, 1), f('crystal', -3, 3.2), f('crystal', 3, 3.2), f('crystal', -3, -1.2), f('crystal', 3, -1.2), f('lantern', LEFT + 0.2, 3.4), f('lantern', RIGHT - 0.2, 3.4)],
  beastPen: [f('nest', -3, 2.8), f('nest', 0, 3.2), f('nest', 3, 2.8), f('rug', 0, 0), f('plant', LEFT + 0.4, -1.6), f('plant', RIGHT - 0.4, -1.6)],
  puppetWorkshop: [f('workbench', 0, BACK - 0.2), f('workbench', LEFT + 0.2, 0.6, -Math.PI / 2), f('shelf', RIGHT_THIN, 0.15, Math.PI / 2), f('shelf', RIGHT_THIN, 1.05, Math.PI / 2), f('cushion', 0, 2.6), f('lantern', -2.6, -2)],
  formationCore: [f('arrayDisc', 0, 0.8), f('crystal', 0, 0.8), f('desk', -4, BACK - 0.4), f('shelf', 3.55, BACK_THIN), f('shelf', 4.45, BACK_THIN), f('lantern', LEFT + 0.2, -2), f('lantern', RIGHT - 0.2, -2)],
};

/** Which of your farming plots each piece in a room is: the nth spirit field is plot n, wherever it stands. */
export function fieldPlots(layout: Furnishing[]): Map<number, number> {
  const out = new Map<number, number>();
  layout.forEach((p, i) => {
    if (p.kind === 'field') out.set(i, out.size);
  });
  return out;
}

/** The rooms you can step into, in the order the abode lists them: the hall, then every room built. */
export function roomsOpen(levels: Partial<Record<RoomId, number>>): RoomKey[] {
  return ['hall', ...ROOMS.filter((r) => (levels[r.id] ?? 0) > 0).map((r) => r.id)];
}

export function roomName(key: RoomKey): string {
  return key === 'hall' ? 'Main Hall' : (ROOMS.find((r) => r.id === key)?.name ?? key);
}

/** Its footprint, turned with it. */
export function footprint(p: Furnishing): Footprint {
  const def = FURNITURE[p.kind];
  return { x: p.x, z: p.z, hw: def.w / 2, hd: def.d / 2, rot: p.rot };
}

/** Everything in a room the figure walks round: the three walls and the solid furniture. */
export function roomSolids(layout: Furnishing[]): Footprint[] {
  const walls: Footprint[] = [
    { x: 0, z: ROOM_D / 2 + WALL_T / 2, hw: ROOM_W / 2 + WALL_T, hd: WALL_T / 2, rot: 0 },
    { x: -ROOM_W / 2 - WALL_T / 2, z: 0, hw: WALL_T / 2, hd: ROOM_D / 2 + WALL_T, rot: 0 },
    { x: ROOM_W / 2 + WALL_T / 2, z: 0, hw: WALL_T / 2, hd: ROOM_D / 2 + WALL_T, rot: 0 },
    // The open front: an edge you stop at, not a wall you see.
    { x: 0, z: -ROOM_D / 2 - WALL_T / 2, hw: ROOM_W / 2 + WALL_T, hd: WALL_T / 2, rot: 0 },
  ];
  return [...walls, ...layout.filter((p) => FURNITURE[p.kind].solid).map(footprint)];
}

/** Where you come in: the middle of the open front. */
export const ROOM_ENTRY = { x: 0, z: -ROOM_D / 2 + 1.2 };

// ── Furniture of your own ───────────────────────────────────────────────────────────────────────
//
// Bought in the towns (the finer pieces only where the shelves run deep), placed from the Storage
// Ring, and giving a small bonus while it stands anywhere in the abode. A kind counts once however
// many of it you own, so a room of twenty cushions is a room, not a cultivation method; and some
// pieces give a little more set side by side, which is the reason to arrange a room at all.

export interface DecorDef {
  kind: FurnitureKind;
  itemId: string;
  icon: string;
  /** What a market pays for it; what one charges is this times the town's markup. */
  sellPrice: number;
  bonus: Modifier[];
  description: string;
  /** Where it comes from when it is not sold in the towns: a recipe, the auction floor, a secret realm. */
  source?: 'craft' | 'auction' | 'realm' | 'festival';
}

export const DECOR: DecorDef[] = [
  { kind: 'cushion', itemId: 'furn_cushion', icon: '🟥', sellPrice: 20, bonus: [{ key: 'stabilityPct', value: 2 }], description: 'A round prayer cushion stuffed with spirit-rice husks. Sitting on it, the qi settles sooner.' },
  { kind: 'plant', itemId: 'furn_plant', icon: '🪴', sellPrice: 22, bonus: [{ key: 'hpRegenFlat', value: 2 }], description: 'A pine no taller than your knee, trained for forty years by somebody patient.' },
  { kind: 'lantern', itemId: 'furn_lantern', icon: '🏮', sellPrice: 24, bonus: [{ key: 'insightPct', value: 1 }], description: 'A stone floor lantern. Read by it long enough and the words begin to read you back.' },
  { kind: 'rug', itemId: 'furn_rug', icon: '🟫', sellPrice: 90, bonus: [{ key: 'maxHpPct', value: 1 }], description: 'A thick red rug from the caravans, warm underfoot on a cold stone floor.' },
  { kind: 'lowTable', itemId: 'furn_lowTable', icon: '🍵', sellPrice: 110, bonus: [{ key: 'luckFlat', value: 1 }], description: 'A lacquered low table for tea and for guests. Fortune likes a place set for it.' },
  { kind: 'desk', itemId: 'furn_desk', icon: '🖌️', sellPrice: 140, bonus: [{ key: 'skillXpPct', value: 1 }], description: 'A writing desk with a brush rest. Notes kept are lessons kept.' },
  { kind: 'bed', itemId: 'furn_bed', icon: '🛏️', sellPrice: 160, bonus: [{ key: 'hpRegenPct', value: 2 }], description: 'A stone bed with a quilt over it. Cultivators sleep little, and well.' },
  { kind: 'shelf', itemId: 'furn_shelf', icon: '📚', sellPrice: 190, bonus: [{ key: 'insightPct', value: 2 }], description: 'Lacquered shelves for scrolls, scripts and the odd thing nobody remembers buying.' },
  { kind: 'weaponRack', itemId: 'furn_weaponRack', icon: '🗡️', sellPrice: 240, bonus: [{ key: 'attackPct', value: 1 }], description: 'A rack for the blades you have outgrown. Looking at them reminds you how.' },
  { kind: 'incense', itemId: 'furn_incense', icon: '🪔', sellPrice: 300, bonus: [{ key: 'turbulenceDecayPct', value: 4 }], description: 'A bronze incense burner. The smoke rises straight in a still room, and so does the mind.' },
  { kind: 'screen', itemId: 'furn_screen', icon: '🏞️', sellPrice: 900, bonus: [{ key: 'tribulationResistPct', value: 1 }], description: 'A folding screen painted with mountains under storm. Heaven has been looked in the eye here before.' },
  { kind: 'crystal', itemId: 'furn_crystal', icon: '💠', sellPrice: 1800, bonus: [{ key: 'cultivationPct', value: 2 }], description: 'A spirit crystal on a stone stand, humming faintly with the vein below.' },
  // Made by your own hand (data/skills.ts).
  { kind: 'stand', itemId: 'furn_stand', icon: '🏺', sellPrice: 600, bonus: [{ key: 'luckFlat', value: 1 }], source: 'craft', description: 'A pedestal of jade and black iron. Set it out, and one of your Heaven and Earth Treasures sits on it where you can see it.' },
  { kind: 'teaPuppet', itemId: 'furn_teaPuppet', icon: '🫖', sellPrice: 500, bonus: [{ key: 'turbulenceDecayPct', value: 3 }], source: 'craft', description: 'A little wooden puppet that pours tea, very slowly and very carefully. Watching it is restful.' },
  { kind: 'wardScroll', itemId: 'furn_wardScroll', icon: '📜', sellPrice: 450, bonus: [{ key: 'heartDemonResist', value: 3 }], source: 'craft', description: 'A long ward written on spirit paper and hung on a stand. Things that whisper do not like to cross it.' },
  // Won on the auction floor (data/auction.ts).
  { kind: 'guqin', itemId: 'furn_guqin', icon: '🎼', sellPrice: 2400, bonus: [{ key: 'insightPct', value: 2 }], source: 'auction', description: 'A seven-stringed zither older than any sect. Nobody alive knows the tune it was made for.' },
  { kind: 'calligraphy', itemId: 'furn_calligraphy', icon: '🖼️', sellPrice: 3600, bonus: [{ key: 'skillXpPct', value: 2 }], source: 'auction', description: 'One character, brushed by an immortal. Every master who has owned it has read a different word in it.' },
  // Found in the secret realms (data/secretRealms.ts).
  { kind: 'spiritPine', itemId: 'furn_spiritPine', icon: '🌲', sellPrice: 2000, bonus: [{ key: 'lifespanFlat', value: 2 }], source: 'realm', description: 'A pine a thousand years old and no taller than a child, still growing a needle a decade.' },
  { kind: 'starFragment', itemId: 'furn_starFragment', icon: '☄️', sellPrice: 4800, bonus: [{ key: 'cultivationPct', value: 2 }], source: 'realm', description: 'A piece of a star that fell into a secret realm. It is still warm, and it is still falling, very slowly.' },
  // Kept from the festivals, one each (data/festivals.ts).
  ...FESTIVALS.map((f): DecorDef => ({ kind: f.keepsake.kind, itemId: f.keepsake.itemId, icon: f.keepsake.icon, sellPrice: 1500, bonus: f.keepsake.bonus, source: 'festival', description: f.keepsake.description })),
];

export const DECOR_BY_KIND: Partial<Record<FurnitureKind, DecorDef>> = Object.fromEntries(DECOR.map((d) => [d.kind, d]));
export const DECOR_BY_ITEM: Record<string, DecorDef> = Object.fromEntries(DECOR.map((d) => [d.itemId, d]));

/** Two pieces of your own set side by side (within PAIR_REACH of each other, in one room). */
export interface PairDef {
  name: string;
  kinds: [FurnitureKind, FurnitureKind];
  bonus: Modifier[];
}

export const PAIR_REACH = 2.6;

export const PAIRS: PairDef[] = [
  { name: 'A seat before the smoke', kinds: ['cushion', 'incense'], bonus: [{ key: 'stabilityPct', value: 3 }] },
  { name: 'A lamp to read by', kinds: ['desk', 'lantern'], bonus: [{ key: 'insightPct', value: 2 }] },
  { name: 'A scholar’s corner', kinds: ['shelf', 'desk'], bonus: [{ key: 'skillXpPct', value: 2 }] },
  { name: 'Living stone', kinds: ['plant', 'crystal'], bonus: [{ key: 'cultivationPct', value: 1 }] },
];

/** How many pieces of your own one room holds: enough to arrange, not enough to bury the floor. */
export const OWN_PER_ROOM = 8;

/** The furniture as items, for items.ts. */
export function decorItems(): ItemDef[] {
  return DECOR.map((d) => ({ id: d.itemId, name: FURNITURE[d.kind].name, category: 'furniture' as const, icon: d.icon, sellPrice: d.sellPrice, description: d.description }));
}

/** The four corners of a footprint. */
export function cornersOf(p: Footprint): { x: number; z: number }[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: p.x + a * p.hw * c + b * p.hd * s, z: p.z - a * p.hw * s + b * p.hd * c }));
}

/** Whether a point is inside a footprint, grown by `pad` on every side. */
export function within(x: number, z: number, p: Footprint, pad = 0): boolean {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const lx = (x - p.x) * c - (z - p.z) * s;
  const lz = (x - p.x) * s + (z - p.z) * c;
  return Math.abs(lx) <= p.hw + pad && Math.abs(lz) <= p.hd + pad;
}

/** Whether two footprints overlap (by their corners and centres, which is exact for these sizes). */
export function overlaps(a: Footprint, b: Footprint, pad = 0): boolean {
  return cornersOf(a).some((c) => within(c.x, c.z, b, pad)) || cornersOf(b).some((c) => within(c.x, c.z, a, pad)) || within(a.x, a.z, b, pad);
}

/**
 * Why a piece cannot stand here, or null if it can: it must be inside the walls, clear of every
 * other solid piece in the room, and clear of the doorway so you can always come in. `ignore` is
 * the piece's own place in the room when it is being moved.
 */
/** How far a piece keeps from the point you come in at. */
const DOOR_CLEAR = 0.6;

export function standBlocker(layout: Furnishing[], piece: Furnishing, ignore = -1): string | null {
  const fp = footprint(piece);
  if (cornersOf(fp).some((c) => Math.abs(c.x) > ROOM_W / 2 || Math.abs(c.z) > ROOM_D / 2)) return 'It would go through a wall.';
  if (within(ROOM_ENTRY.x, ROOM_ENTRY.z, fp, DOOR_CLEAR)) return 'It would block the doorway.';
  if (!FURNITURE[piece.kind].solid) return null;
  for (let i = 0; i < layout.length; i++) {
    if (i === ignore || !FURNITURE[layout[i].kind].solid) continue;
    if (overlaps(fp, footprint(layout[i]))) return `It would stand in the ${FURNITURE[layout[i].kind].name.toLowerCase()}.`;
  }
  return null;
}

// ── The way through a room ──────────────────────────────────────────────────────────────────────
//
// A piece can fit its own floor and still, with others, wall off the doorway or a station: three
// pieces each clear of the next, side by side across the room (2026-12-06). So every placing also
// asks whether you can still walk from the doorway to everything you go up to, and to yourself.

/** Pieces you walk up to: a station worked by hand, a spirit field, a treasure stand. */
export const REACHED: ReadonlySet<FurnitureKind> = new Set<FurnitureKind>(['cauldron', 'anvil', 'desk', 'stove', 'arrayDisc', 'workbench', 'glyphStone', 'field', 'stand']);
/** The figure's own width (controller.ts BODY_RADIUS), and how near it must stand to work a piece. */
const BODY = 0.4;
const ARM = 0.6;
const CELL = 0.25;
/** The numbers above and the doorway's clearance, for the Steam client's port (shared/layout/abode.json). */
export const PLACE_RULES = { body: BODY, arm: ARM, cell: CELL, door: DOOR_CLEAR } as const;
const NX = Math.round(ROOM_W / CELL);
const NZ = Math.round(ROOM_D / CELL);

/** The floor you can walk from the doorway, one cell a quarter metre. */
function walkable(layout: Furnishing[]): Uint8Array {
  const solids = layout.filter((p) => FURNITURE[p.kind].solid).map(footprint);
  const free = (i: number, j: number) => {
    const x = -ROOM_W / 2 + (i + 0.5) * CELL;
    const z = -ROOM_D / 2 + (j + 0.5) * CELL;
    if (Math.abs(x) > ROOM_W / 2 - BODY || Math.abs(z) > ROOM_D / 2 - BODY) return false;
    return !solids.some((s) => within(x, z, s, BODY));
  };
  const seen = new Uint8Array(NX * NZ);
  const si = Math.floor((ROOM_ENTRY.x + ROOM_W / 2) / CELL);
  const sj = Math.floor((ROOM_ENTRY.z + ROOM_D / 2) / CELL);
  if (!free(si, sj)) return seen;
  const queue = [si + sj * NX];
  seen[queue[0]] = 1;
  while (queue.length) {
    const c = queue.pop()!;
    const i = c % NX;
    const j = (c - i) / NX;
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (a < 0 || b < 0 || a >= NX || b >= NZ || seen[a + b * NX] || !free(a, b)) continue;
      seen[a + b * NX] = 1;
      queue.push(a + b * NX);
    }
  }
  return seen;
}

/** Whether some walkable floor lies within `pad` of the footprint. */
function touches(seen: Uint8Array, fp: Footprint, pad: number): boolean {
  const r = Math.max(fp.hw, fp.hd) + pad;
  const i0 = Math.max(0, Math.floor((fp.x - r + ROOM_W / 2) / CELL));
  const i1 = Math.min(NX - 1, Math.floor((fp.x + r + ROOM_W / 2) / CELL));
  const j0 = Math.max(0, Math.floor((fp.z - r + ROOM_D / 2) / CELL));
  const j1 = Math.min(NZ - 1, Math.floor((fp.z + r + ROOM_D / 2) / CELL));
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      if (seen[i + j * NX] && within(-ROOM_W / 2 + (i + 0.5) * CELL, -ROOM_D / 2 + (j + 0.5) * CELL, fp, pad)) return true;
    }
  return false;
}

/**
 * What in a room cannot be walked to from the doorway: each piece you go up to, by its place in the
 * room, and whether `me` (where you stand) is shut away from the door.
 */
export function cutOff(layout: Furnishing[], me?: { x: number; z: number }): { pieces: number[]; me: boolean } {
  const seen = walkable(layout);
  const pieces: number[] = [];
  layout.forEach((p, i) => {
    if (REACHED.has(p.kind) && !touches(seen, footprint(p), BODY + ARM)) pieces.push(i);
  });
  const shut = !!me && !touches(seen, { x: me.x, z: me.z, hw: 0, hd: 0, rot: 0 }, 0.5);
  return { pieces, me: shut };
}

/**
 * Why a piece cannot stand here once the rest of the room is counted, or null: standBlocker's rules,
 * then the way through. Only what this piece newly cuts off counts, so a room an older version let
 * you wall in can still be rearranged a piece at a time (and Clear the way, furniture.ts, opens it).
 */
export function placeProblem(layout: Furnishing[], piece: Furnishing, ignore = -1, me?: { x: number; z: number }): string | null {
  const own = standBlocker(layout, piece, ignore);
  if (own) return own;
  if (me && FURNITURE[piece.kind].solid && within(me.x, me.z, footprint(piece), BODY - 0.1)) return 'You are standing there.';
  const after = ignore >= 0 ? layout.map((p, i) => (i === ignore ? piece : p)) : [...layout, piece];
  const was = cutOff(layout, me);
  const now = cutOff(after, me);
  if (now.me && !was.me) return 'It would shut you in, away from the doorway.';
  const at = ignore >= 0 ? ignore : layout.length;
  const lost = now.pieces.filter((i) => !was.pieces.includes(i));
  if (lost.includes(at)) return 'You could not walk up to it there.';
  if (lost.length) return `It would block the way to the ${FURNITURE[after[lost[0]].kind].name.toLowerCase()}.`;
  // The doorway itself: walled in from the room, whatever is left reachable.
  if (walkable(after).every((v) => !v) && !walkable(layout).every((v) => !v)) return 'It would block the doorway.';
  return null;
}
