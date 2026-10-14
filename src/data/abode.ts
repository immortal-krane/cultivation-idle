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
];

export const ABODE_LOCATION_BY_ID: Record<string, AbodeLocationDef> = Object.fromEntries(ABODE_LOCATIONS.map((l) => [l.id, l]));

/** Harvest size the Herb Garden adds per level. */
export const HERB_GARDEN_YIELD_PCT = 15;

export type RoomId = 'spiritVein' | 'meditation' | 'alchemyRoom' | 'forge' | 'herbGarden' | 'scriptureHall' | 'beastPen' | 'puppetWorkshop' | 'formationCore';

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
  { id: 'spiritVein', name: 'Spirit Vein', icon: '💎', maxLevel: 10, perLevel: [{ key: 'cultivationPct', value: 3 }], baseStones: 300, stoneGrowth: 2.6, materialMult: 1.5, description: 'Tap and widen the spirit vein beneath your abode.' },
  { id: 'meditation', name: 'Meditation Chamber', icon: '🧘', maxLevel: 5, perLevel: [{ key: 'stabilityPct', value: 4 }, { key: 'turbulenceDecayPct', value: 5 }], baseStones: 500, stoneGrowth: 3, materialMult: 1, description: 'A silent chamber carved from warm jade. Qi settles easily here.' },
  { id: 'alchemyRoom', name: 'Alchemy Room', icon: '⚗️', maxLevel: 5, perLevel: [{ key: 'craftQualityFlat', value: 1.5 }, { key: 'skillXpPct', value: 1 }], baseStones: 600, stoneGrowth: 3, materialMult: 1, description: 'Vents for the furnace, shelves for ten thousand herbs.' },
  { id: 'forge', name: 'Forge', icon: '⚒️', maxLevel: 5, perLevel: [{ key: 'preserveChancePct', value: 2 }], baseStones: 600, stoneGrowth: 3, materialMult: 1.2, description: 'An earth-fire vent tamed into a forge. Less material is wasted.' },
  { id: 'herbGarden', name: 'Herb Garden', icon: '🌿', maxLevel: 5, perLevel: [{ key: 'farmingSpeedPct', value: 10 }, { key: 'farmingYieldPct', value: HERB_GARDEN_YIELD_PCT }], baseStones: 400, stoneGrowth: 3, materialMult: 0.8, description: 'Spirit soil carried up from the valley. Your fields grow faster, and bear more.' },
  { id: 'scriptureHall', name: 'Scripture Hall', icon: '📚', maxLevel: 5, perLevel: [{ key: 'insightPct', value: 3 }], baseStones: 800, stoneGrowth: 3, materialMult: 1, description: 'Rubbings of steles and the notes of dead masters line the walls.' },
  {
    id: 'beastPen', name: 'Beast Pen', icon: '🐾', maxLevel: 5, perLevel: [], baseStones: 500, stoneGrowth: 3, materialMult: 1,
    unlocks: ['1 incubator · 1 companion', '2 incubators', '3 incubators · 2 companions', '4 incubators', '5 incubators · 3 companions'],
    description: 'Warm nests for eggs and a spirit-fenced yard for your beasts.',
  },
  {
    id: 'puppetWorkshop', name: 'Puppet Workshop', icon: '🪆', maxLevel: 5, perLevel: [], baseStones: 700, stoneGrowth: 3, materialMult: 1.2,
    unlocks: ['1 worker puppet', 'Combat puppet slot', '2 worker puppets', 'Workshop tuning', '3 worker puppets'],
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
];

export function roomUpgradeCost(room: RoomDef, targetLevel: number): { stones: number; items: ItemQty[] } {
  const stones = Math.round(room.baseStones * Math.pow(room.stoneGrowth, targetLevel - 1));
  const tier = MATERIAL_TIERS[Math.min(MATERIAL_TIERS.length, targetLevel) - 1];
  return { stones, items: tier.map(([itemId, qty]) => ({ itemId, qty: Math.max(1, Math.round(qty * room.materialMult)) })) };
}

export function roomCapAt(location: AbodeLocationDef, room: RoomDef): number {
  return Math.min(room.maxLevel, room.id === 'spiritVein' ? location.roomCap * 2 : location.roomCap);
}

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
