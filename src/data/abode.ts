import type { ItemQty, Modifier } from './types';

// Cave abode: location (qi density) and upgradeable rooms. See docs/SPEC.md (M6) §1.

export interface AbodeLocationDef {
  id: string;
  name: string;
  icon: string;
  realmReq: number;
  cost: number;
  /** Multiplies cultivation speed. */
  qiDensity: number;
  /** Highest level ordinary rooms can reach here (the Spirit Vein reaches double). */
  roomCap: number;
  description: string;
}

export const ABODE_LOCATIONS: AbodeLocationDef[] = [
  { id: 'hollow', name: 'Mountain Hollow', icon: '🕳️', realmReq: 0, cost: 0, qiDensity: 1, roomCap: 2, description: 'A damp cave on a nameless hill. Qi here is thin, but it is yours.' },
  { id: 'springValley', name: 'Spirit Spring Valley', icon: '⛲', realmReq: 1, cost: 5000, qiDensity: 1.15, roomCap: 3, description: 'A spirit spring bubbles beside the entrance, misting the air with qi.' },
  { id: 'cloudPeak', name: 'Cloud-Piercing Peak', icon: '🏔️', realmReq: 2, cost: 60000, qiDensity: 1.3, roomCap: 4, description: 'Above the clouds, where heaven’s qi falls first.' },
  { id: 'dragonVein', name: 'Dragon Vein Summit', icon: '🐉', realmReq: 3, cost: 800000, qiDensity: 1.5, roomCap: 5, description: 'A mountain sitting on a coiled earth dragon vein. Sects have warred over lesser sites.' },
  { id: 'voidGrotto', name: 'Void-Touched Grotto', icon: '🌌', realmReq: 4, cost: 12000000, qiDensity: 1.75, roomCap: 5, description: 'A cave where space itself has worn thin. Qi seeps in from somewhere else.' },
  // The places used to end at Nascent Soul, and an immortal had nowhere further to go. Each costs a
  // few hours of hunting at its realm, and the qi climbs more gently than the rooms do.
  { id: 'floatingIsle', name: 'Floating Spirit Isle', icon: '🏝️', realmReq: 6, cost: 150_000_000, qiDensity: 1.9, roomCap: 6, description: 'An island of rock adrift above the clouds, held up by the vein inside it.' },
  { id: 'cloudPalace', name: 'Immortal Cloud Palace', icon: '🏯', realmReq: 9, cost: 5_000_000_000, qiDensity: 2.05, roomCap: 7, description: 'Halls an immortal left behind on a bank of cloud. The qi here has never been breathed.' },
  { id: 'starRiver', name: 'Star River Hollow', icon: '✨', realmReq: 12, cost: 200_000_000_000, qiDensity: 2.2, roomCap: 8, description: 'A hollow on the bank of the river of stars, where their light pools like water.' },
  { id: 'originGrotto', name: 'Grotto of the First Qi', icon: '🌀', realmReq: 15, cost: 8_000_000_000_000, qiDensity: 2.4, roomCap: 10, description: 'Where qi first came into the world, and still comes, a breath at a time.' },
];

export const ABODE_LOCATION_BY_ID: Record<string, AbodeLocationDef> = Object.fromEntries(ABODE_LOCATIONS.map((l) => [l.id, l]));

/** Harvest size the Herb Garden adds per level. */
export const HERB_GARDEN_YIELD_PCT = 15;

export type RoomId = 'spiritVein' | 'meditation' | 'alchemyRoom' | 'forge' | 'herbGarden' | 'scriptureHall' | 'temperingPool' | 'spiritSpring' | 'guardianArray' | 'beastPen' | 'puppetWorkshop' | 'formationCore';

export interface RoomDef {
  id: RoomId;
  name: string;
  icon: string;
  maxLevel: number;
  /** Bonuses per level. */
  perLevel: Modifier[];
  /** What each level unlocks beyond modifiers (shown in the UI). */
  unlocks?: string[];
  baseStones: number;
  stoneGrowth: number;
  /** Scales the shared material tier table. */
  materialMult: number;
  description: string;
}

export const ROOMS: RoomDef[] = [
  { id: 'spiritVein', name: 'Spirit Vein', icon: '💎', maxLevel: 15, perLevel: [{ key: 'cultivationPct', value: 3 }], baseStones: 300, stoneGrowth: 2.6, materialMult: 1.5, description: 'Tap and widen the spirit vein beneath your abode.' },
  // Soul cultivation speed a level (the progression rework): the chamber's stability and calm only
  // helped the settling phase, and its costly top levels did nothing a late cultivator could see. The
  // soul sits here too: Still and Deep Contemplation, seclusion and the hours away all run through
  // soulRate, so the chamber counts once wherever the soul is trained.
  { id: 'meditation', name: 'Meditation Chamber', icon: '🧘', maxLevel: 10, perLevel: [{ key: 'stabilityPct', value: 4 }, { key: 'turbulenceDecayPct', value: 5 }, { key: 'soulPacePct', value: 3 }], baseStones: 500, stoneGrowth: 3, materialMult: 1, description: 'A silent chamber carved from warm jade. Qi settles easily here, and the soul sits still.' },
  { id: 'alchemyRoom', name: 'Alchemy Room', icon: '⚗️', maxLevel: 10, perLevel: [{ key: 'craftQualityFlat', value: 1.5 }, { key: 'skillXpPct', value: 1 }], baseStones: 600, stoneGrowth: 3, materialMult: 1, description: 'Vents for the furnace, shelves for ten thousand herbs.' },
  { id: 'forge', name: 'Forge', icon: '⚒️', maxLevel: 10, perLevel: [{ key: 'preserveChancePct', value: 2 }], baseStones: 600, stoneGrowth: 3, materialMult: 1.2, description: 'An earth-fire vent tamed into a forge. Less material is wasted.' },
  { id: 'herbGarden', name: 'Herb Garden', icon: '🌿', maxLevel: 10, perLevel: [{ key: 'farmingSpeedPct', value: 10 }, { key: 'farmingYieldPct', value: HERB_GARDEN_YIELD_PCT }], baseStones: 400, stoneGrowth: 3, materialMult: 0.8, description: 'Spirit soil carried up from the valley. Your fields grow faster, and bear more.' },
  { id: 'scriptureHall', name: 'Scripture Hall', icon: '📚', maxLevel: 10, perLevel: [{ key: 'insightPct', value: 3 }], baseStones: 800, stoneGrowth: 3, materialMult: 1, description: 'Rubbings of steles and the notes of dead masters line the walls.' },
  // Three rooms for the later realms: a pool for the body's ranks (data/physiqueRanks.ts), a spring
  // for vitality, and the array that keeps raiders out (systems/abode.ts).
  { id: 'temperingPool', name: 'Tempering Pool', icon: '🫧', maxLevel: 10, perLevel: [{ key: 'temperingPct', value: 8 }], baseStones: 900, stoneGrowth: 3, materialMult: 1.2, description: 'Scalding medicinal water that a tempered body soaks up faster.' },
  { id: 'spiritSpring', name: 'Spirit Spring', icon: '⛲', maxLevel: 10, perLevel: [{ key: 'maxHpPct', value: 2 }, { key: 'hpRegenFlat', value: 4 }, { key: 'hpRegenPct', value: 0.2 }], baseStones: 700, stoneGrowth: 3, materialMult: 1, description: 'A spring drawn up through the vein. Wounds close in it and the body fills out.' },
  {
    id: 'guardianArray', name: 'Guardian Array', icon: '🛡️', maxLevel: 10, perLevel: [], baseStones: 800, stoneGrowth: 3, materialMult: 1.2,
    description: 'An array laid round the entrance. Raiders who come for your abode meet it first.',
  },
  {
    id: 'beastPen', name: 'Beast Pen', icon: '🐾', maxLevel: 5, perLevel: [], baseStones: 500, stoneGrowth: 3, materialMult: 1,
    unlocks: ['1 incubator · 1 companion', '2 incubators', '3 incubators · 2 companions', '4 incubators', '5 incubators · 3 companions'],
    description: 'Warm nests for eggs and a spirit-fenced yard for your beasts.',
  },
  {
    id: 'puppetWorkshop', name: 'Puppet Workshop', icon: '🪆', maxLevel: 5, perLevel: [], baseStones: 700, stoneGrowth: 3, materialMult: 1.2,
    unlocks: ['1 worker puppet', 'Combat puppet slot', '2 worker puppets', 'Workshop tuning', '3 worker puppets, a fifth of hand xp, and more slots with spiritual sense'],
    description: 'Benches, spirit threads and the half-built limbs of puppets.',
  },
  {
    id: 'formationCore', name: 'Formation Core', icon: '🔯', maxLevel: 3, perLevel: [], baseStones: 5000, stoneGrowth: 5, materialMult: 1.5,
    unlocks: ['+1 formation slot', '+2 formation slots', '+3 formation slots'],
    description: 'A central array eye that lets more formations share the abode’s qi.',
  },
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<RoomId, RoomDef>;

/** Materials to reach each level (index = target level − 1), before the room's multiplier. */
const MATERIAL_TIERS: [string, number][][] = [
  [['spirit_wood', 20], ['copper_ore', 20]],
  [['spirit_wood', 40], ['iron_ore', 25], ['spirit_grass', 30]],
  [['ironwood', 30], ['spirit_jade', 20], ['iron_ore', 40]],
  [['cloud_pine', 30], ['black_iron', 20], ['earth_marrow_crystal', 6]],
  [['ember_wood', 30], ['scorch_iron', 20], ['thunder_crystal', 10], ['beast_core_2', 4]],
  [['ember_wood', 40], ['thunder_crystal', 20], ['beast_core_2', 8]],
  [['frost_pine', 30], ['frost_jade', 15], ['beast_core_3', 3]],
  [['frost_pine', 50], ['golden_essence_ore', 15], ['beast_core_3', 6]],
  [['frost_jade', 40], ['golden_essence_ore', 30], ['beast_core_4', 2]],
  [['golden_essence_ore', 60], ['beast_core_4', 5], ['dragon_blood_grass', 10]],
  // Levels 11 to 15, which only the Spirit Vein reaches: the later realms' own materials, each in
  // reach by the place that first allows the level (the Floating Spirit Isle 11 and 12, the Immortal
  // Cloud Palace 13 and 14, the Star River Hollow 15).
  [['spirit_shard', 20], ['beast_core_4', 10]],
  [['spirit_shard', 30], ['ascendant_marrow', 6], ['beast_core_4', 14]],
  [['immortal_jade', 8], ['ascendant_marrow', 10], ['beast_core_5', 4]],
  [['immortal_jade', 16], ['beast_core_5', 8]],
  [['void_iron', 10], ['immortal_jade', 20], ['beast_core_6', 4]],
];

/**
 * Past level 5 (10 for the Spirit Vein), where rooms stopped before the later places, each level
 * costs this many times more stones again: a room at level 10 costs what an immortal earns, not what
 * a Nascent Soul does. The materials stay those of their tier.
 */
const HIGH_LEVEL_STONE_MULT = 6;

export function roomUpgradeCost(room: RoomDef, targetLevel: number): { stones: number; items: ItemQty[] } {
  const past = Math.max(0, targetLevel - (room.id === 'spiritVein' ? 10 : 5));
  const stones = Math.round(room.baseStones * Math.pow(room.stoneGrowth, targetLevel - 1) * Math.pow(HIGH_LEVEL_STONE_MULT, past));
  const tier = MATERIAL_TIERS[Math.min(MATERIAL_TIERS.length, targetLevel) - 1];
  return { stones, items: tier.map(([itemId, qty]) => ({ itemId, qty: Math.max(1, Math.round(qty * room.materialMult)) })) };
}

/** How high a room can go at a place, with the grounds expanded this many times (each a level more; the Spirit Vein two). */
export function roomCapAt(location: AbodeLocationDef, room: RoomDef, expansions = 0): number {
  const cap = location.roomCap + expansions;
  return Math.min(room.maxLevel, room.id === 'spiritVein' ? cap * 2 : cap);
}

// ── Expanding the grounds ────────────────────────────────────────
// A player sitting on hundreds of millions of stones asked for somewhere to put them: each
// expansion lets every room go a level past where you live. Stones only, starting small and
// climbing tenfold each time.

export const MAX_EXPANSIONS = 5;
export function expansionCost(done: number): number {
  return 1_000_000 * Math.pow(10, done);
}

// ── Raids on the abode ───────────────────────────────────────────
// Now and then beasts or rogue cultivators come for what you keep (a player's ask). They are
// sighted on the way, the Guardian Array and a disciple set to guard meet them first, and those who
// get through can be met in person. Losing costs some stones and materials, never a room.

/** Raids begin once you live somewhere worth robbing and stand at Foundation Establishment. */
export const RAID_MIN_REALM = 2;
/** Real seconds between raids, at random within this range. */
export const RAID_EVERY_SEC: [number, number] = [5 * 3600, 9 * 3600];
/** Real seconds from a raid being sighted to its reaching the door. */
export const RAID_WARNING_SEC = 20 * 60;
/** Real seconds raiders who got in stay before they leave with what they took. */
export const RAID_LINGER_SEC = 60 * 60;
/** The share of the door's hold that each level of the Guardian Array gives, and the floor and ceiling. */
export const ARRAY_HOLD_PER_LEVEL = 0.07;
export const HOLD_FLOOR = 0.2;
export const HOLD_CEILING = 0.95;
/** The most a disciple on guard adds to the hold, at your own realm. */
export const GUARD_HOLD_MAX = 0.25;
/** What raiders who are not stopped take: a share of your stones, and of this many stacks of materials. */
export const RAID_STONE_LOSS = 0.03;
export const RAID_STACKS_TAKEN = 2;
export const RAID_STACK_SHARE = 0.1;

export const RAIDER_KINDS = [
  { id: 'rogues', party: 'rogue cultivators', leader: 'their leader', icon: '🥷' },
  { id: 'beasts', party: 'spirit beasts', leader: 'the pack’s alpha', icon: '🐺' },
  { id: 'demonic', party: 'demonic cultivators', leader: 'the one who leads them', icon: '👹' },
] as const;

/** Beast Pen level → companion slots. */
export function companionSlotsFor(penLevel: number): number {
  return penLevel >= 5 ? 3 : penLevel >= 3 ? 2 : penLevel >= 1 ? 1 : 0;
}

/** Puppet Workshop level → worker slots / combat slot. */
export function workerSlotsFor(workshopLevel: number): number {
  return workshopLevel >= 5 ? 3 : workshopLevel >= 3 ? 2 : workshopLevel >= 1 ? 1 : 0;
}

export function combatPuppetSlotFor(workshopLevel: number): boolean {
  return workshopLevel >= 2;
}

/** Workshop tuning (level 4+) makes worker puppets faster. */
export function workshopSpeedBonus(workshopLevel: number): number {
  return workshopLevel >= 4 ? 0.15 : 0;
}

/**
 * A cave heaven (engine/systems/immortal.ts): from Earth Immortal an abode grows into a small world
 * of its own, a level at a time, each thickening its qi by this share.
 */
export const CAVE_HEAVEN_DENSITY = 0.06;
export const CAVE_HEAVEN_LEVELS = 9;
