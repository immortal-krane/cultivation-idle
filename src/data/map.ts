import type { ItemQty } from './types';
import { BELOW_GATE, BELOW_MAP } from './belowMap';
import { BEYOND_GATE, BEYOND_MAP } from './beyondMap';
import { UPPER_GATE, UPPER_MAP } from './upperMap';

// The region map. See docs/SPEC.md (M15) §1.
//
// Before this, "explore" was a verb with no place attached to it. Now the eight regions are
// somewhere you stand: what you can hunt, what grows under your feet, who holds the ground and how
// dangerous the road there is all depend on where you actually are.
//
// Travel costs days. That is the whole design: a herb three regions away is not a click, it is a
// journey you decide is worth making.

export interface RegionMapDef {
  id: string;
  /** Regions you can reach in one leg of travel. Symmetry is asserted by the content tests. */
  neighbours: string[];
  terrain: string;
  /** Rough danger on the road in, 1 to 5. */
  danger: number;
  /** Realm you must have reached before the road is survivable at all. */
  realmReq: number;
  /** In-game days to walk here from a neighbour. */
  travelDays: number;
  /** Which sect holds the ground, if any. Flavour, and it colours who you meet. */
  heldBy: string | null;
  weather: string;
  /** Gathered only here. The reason to make the trip. */
  natives: ItemQty[];
  /** What the place is like to stand in. */
  atmosphere: string;
}

export const REGION_MAP: RegionMapDef[] = [
  {
    id: 'azureFoothills',
    neighbours: ['willowmere', 'soulValley', 'redDust', 'blackwindMarsh', 'frostpeak'],
    terrain: 'Terraced green slopes and cloud',
    danger: 1,
    realmReq: 0,
    travelDays: 2,
    heldBy: 'azureCloud',
    weather: 'Mist until noon, most days',
    natives: [
      { itemId: 'spirit_grass', qty: 3 },
      { itemId: 'dew_lotus', qty: 2 },
    ],
    atmosphere: 'Bells from the sect above mark the hours. Nobody here is trying to kill you, which will not last.',
  },
  {
    id: 'blackwindMarsh',
    neighbours: ['azureFoothills', 'willowmere', 'redDust', 'fallenBattlefield', 'ghostlightFens'],
    terrain: 'Standing black water and reed',
    danger: 2,
    realmReq: 1,
    travelDays: 3,
    heldBy: 'bloodMoon',
    weather: 'Still, and the stillness is the problem',
    natives: [
      { itemId: 'bloodvine', qty: 3 },
      { itemId: 'serpent_gall', qty: 2 },
    ],
    atmosphere: 'The water does not move and neither do the things in it, until they do.',
  },
  {
    id: 'emberWastes',
    neighbours: ['redDust', 'kunlun', 'mirageSands', 'leviathanCoast', 'thousandIsles'],
    terrain: 'Ash plain over a live earth fire',
    danger: 3,
    realmReq: 2,
    travelDays: 4,
    heldBy: 'hundredPills',
    weather: 'Ash falls like snow and the ground is warm',
    natives: [
      { itemId: 'flame_lily', qty: 3 },
      { itemId: 'scorch_iron', qty: 2 },
      { itemId: 'ember_ginseng', qty: 1 },
    ],
    atmosphere: 'Alchemists come here for the vents and stay longer than they meant to.',
  },
  {
    id: 'frostpeak',
    neighbours: ['soulValley', 'redDust', 'kunlun', 'cloudpiercer', 'azureFoothills'],
    terrain: 'Ice above the last line of trees',
    danger: 3,
    realmReq: 2,
    travelDays: 5,
    heldBy: 'heavenlyThunder',
    weather: 'Clear, cold, and thin enough to hurt',
    natives: [
      { itemId: 'frost_orchid', qty: 2 },
      { itemId: 'frost_jade', qty: 1 },
      { itemId: 'snow_lotus', qty: 1 },
    ],
    atmosphere: 'Sound does not carry. You hear your own qi circulating, which most cultivators find unnerving.',
  },
  {
    id: 'leviathanCoast',
    neighbours: ['cloudpiercer', 'kunlun', 'thousandIsles', 'emberWastes'],
    terrain: 'Black sand under a sea that is too deep too fast',
    danger: 4,
    realmReq: 3,
    travelDays: 6,
    heldBy: null,
    weather: 'Storms with no season to them',
    natives: [
      { itemId: 'spirit_spring_water', qty: 2 },
      { itemId: 'dragon_blood_grass', qty: 1 },
    ],
    atmosphere: 'Nobody holds this coast. Everyone who tried is a story told inland.',
  },
  {
    id: 'soulValley',
    neighbours: ['willowmere', 'azureFoothills', 'frostpeak'],
    terrain: 'A valley where the qi runs the wrong way',
    danger: 4,
    realmReq: 3,
    travelDays: 5,
    heldBy: 'nineStar',
    weather: 'No weather at all, which is worse',
    natives: [
      { itemId: 'soul_calming_orchid', qty: 2 },
      { itemId: 'earth_marrow_root', qty: 2 },
    ],
    atmosphere: 'Your spiritual sense comes back wrong here. Formation masters study it. Nobody lives in it.',
  },
  {
    id: 'venomJungle',
    neighbours: ['fallenBattlefield', 'mirageSands', 'southernWilds'],
    terrain: 'Canopy thick enough to be its own weather',
    danger: 4,
    realmReq: 3,
    travelDays: 5,
    heldBy: 'myriadBeast',
    weather: 'Wet, and everything in it is faintly poisonous',
    natives: [
      { itemId: 'jade_ginseng', qty: 3 },
      { itemId: 'gu_venom', qty: 1 },
    ],
    atmosphere: 'Everything here is either venomous or pretending to be, and the pretenders are worse.',
  },
  {
    id: 'fallenBattlefield',
    neighbours: ['blackwindMarsh', 'redDust', 'mirageSands', 'venomJungle', 'ghostlightFens'],
    terrain: 'Old ground that has not finished with what happened on it',
    danger: 5,
    realmReq: 4,
    travelDays: 7,
    heldBy: null,
    weather: 'Whatever the dead there remember',
    natives: [
      { itemId: 'black_iron', qty: 2 },
      { itemId: 'golden_essence_ore', qty: 1 },
      { itemId: 'thunder_crystal', qty: 1 },
    ],
    atmosphere: 'Something enormous was decided here and the ground has not agreed to forget it.',
  },
  // The eight lands painted onto the big map (2026-10-23). Red Dust is where the roads meet: the
  // old network ran the marsh's road to the jungle straight past the battlefield and the jungle's to
  // the coast across the open sea, and both now go by way of the new lands instead.
  {
    id: 'willowmere',
    neighbours: ['azureFoothills', 'soulValley', 'blackwindMarsh'],
    terrain: 'River plains of willow and flooded rice',
    danger: 1,
    realmReq: 0,
    travelDays: 2,
    heldBy: null,
    weather: 'Soft rain the farmers thank the heavens for',
    natives: [
      { itemId: 'spirit_rice', qty: 3 },
      { itemId: 'dew_lotus', qty: 2 },
      { itemId: 'peach_wood', qty: 1 },
    ],
    atmosphere: 'Waterwheels creak all day and frogs all night. The children here have never seen a sword drawn in anger, and three sects would like to keep it that way.',
  },
  {
    id: 'redDust',
    neighbours: ['azureFoothills', 'blackwindMarsh', 'frostpeak', 'kunlun', 'emberWastes', 'fallenBattlefield'],
    terrain: 'Ochre roads to a walled city',
    danger: 2,
    realmReq: 1,
    travelDays: 3,
    heldBy: null,
    weather: 'Dry, and the dust gets into everything you own',
    natives: [
      { itemId: 'iron_ore', qty: 3 },
      { itemId: 'spirit_stone_shard', qty: 2 },
      { itemId: 'blood_maple', qty: 1 },
    ],
    atmosphere: 'Every tongue in the world is shouted in its market. Half of it is haggling, and the other half is lying about the haggling.',
  },
  {
    id: 'kunlun',
    neighbours: ['redDust', 'frostpeak', 'cloudpiercer', 'leviathanCoast', 'emberWastes'],
    terrain: 'A windswept plateau of pale grass and broken halls',
    danger: 3,
    realmReq: 2,
    travelDays: 4,
    heldBy: null,
    weather: 'Wind, always, and always from the west',
    natives: [
      { itemId: 'black_iron', qty: 2 },
      { itemId: 'earth_marrow_crystal', qty: 2 },
      { itemId: 'violet_gold_ore', qty: 1 },
    ],
    atmosphere: 'The fallen sect’s bells still hang in its towers, and when the wind is right they ring. The miners put down their picks and wait for them to finish.',
  },
  {
    id: 'mirageSands',
    neighbours: ['emberWastes', 'fallenBattlefield', 'venomJungle', 'southernWilds', 'thousandIsles'],
    terrain: 'Rolling dunes over buried tombs',
    danger: 3,
    realmReq: 2,
    travelDays: 5,
    heldBy: null,
    weather: 'Heat that shimmers until noon, and cold that bites at night',
    natives: [
      { itemId: 'cinnabar', qty: 2 },
      { itemId: 'flame_lily', qty: 2 },
      { itemId: 'sunfire_chrysanthemum', qty: 1 },
    ],
    atmosphere: 'The oasis is real and so are its palms. The second oasis, the one past it, is the one people die walking toward.',
  },
  {
    id: 'thousandIsles',
    neighbours: ['leviathanCoast', 'southernWilds', 'emberWastes', 'mirageSands'],
    terrain: 'Green islands in a turquoise sea, reached by boat',
    danger: 4,
    realmReq: 3,
    travelDays: 6,
    heldBy: null,
    weather: 'Bright, with squalls that come and go within the hour',
    natives: [
      { itemId: 'spirit_jade', qty: 2 },
      { itemId: 'dragonvein_jade', qty: 1 },
      { itemId: 'spirit_spring_water', qty: 2 },
    ],
    atmosphere: 'The harbour bell rings for every boat that comes in, and once, at dusk, for every one that did not.',
  },
  {
    id: 'ghostlightFens',
    neighbours: ['blackwindMarsh', 'fallenBattlefield'],
    terrain: 'A pale mire of sunken shrines',
    danger: 4,
    realmReq: 3,
    travelDays: 6,
    heldBy: null,
    weather: 'Fog by day, and the lights by night',
    natives: [
      { itemId: 'moonshadow_grass', qty: 2 },
      { itemId: 'soul_calming_orchid', qty: 2 },
      { itemId: 'ghost_willow', qty: 1 },
    ],
    atmosphere: 'The town on stilts shutters its windows at dusk. Not against the lights. Against the wish to go out and see where they lead.',
  },
  {
    id: 'cloudpiercer',
    neighbours: ['frostpeak', 'kunlun', 'leviathanCoast'],
    terrain: 'Needle peaks above a sea of cloud',
    danger: 5,
    realmReq: 4,
    travelDays: 7,
    heldBy: null,
    weather: 'Above the weather: the storms are below you',
    natives: [
      { itemId: 'thunder_crystal', qty: 2 },
      { itemId: 'starsilver_ore', qty: 1 },
      { itemId: 'starlight_dew_grass', qty: 1 },
    ],
    atmosphere: 'The monastery on the saddle keeps the long stair swept. Nobody has ever seen a monk sweeping it.',
  },
  {
    id: 'southernWilds',
    neighbours: ['venomJungle', 'mirageSands', 'thousandIsles'],
    terrain: 'An ancient forest of giant trees',
    danger: 5,
    realmReq: 4,
    travelDays: 7,
    heldBy: null,
    weather: 'Green dusk at midday, under the canopy',
    natives: [
      { itemId: 'jade_ginseng', qty: 3 },
      { itemId: 'purple_lingzhi', qty: 1 },
      { itemId: 'golden_silk_nanmu', qty: 1 },
    ],
    atmosphere: 'The hunters mark each trail with a knot of red cord. Past the last knot, nobody has come back to tie another.',
  },
];

/**
 * Every region on any map: the mortal world, the Upper Lands (data/upperMap.ts) that open at Spirit
 * Severing, the world below (data/belowMap.ts) through the Ghost Gate, and the chart beyond the Dao
 * (data/beyondMap.ts) on from the top of the Upper Lands. REGION_MAP stays the
 * mortal world alone, since the walk and everything drawn in 3D is the mortal world's.
 */
export const ALL_MAP_REGIONS: RegionMapDef[] = [...REGION_MAP, ...UPPER_MAP, ...BELOW_MAP, ...BEYOND_MAP];

export const REGION_MAP_BY_ID: Record<string, RegionMapDef> = Object.fromEntries(
  ALL_MAP_REGIONS.map((r) => [r.id, r]),
);

/** The regions one road away, the gate roads between the maps included. */
export function neighboursOf(id: string): string[] {
  const own = REGION_MAP_BY_ID[id]?.neighbours ?? [];
  const gates: string[] = [];
  if (id === UPPER_GATE.mortal) gates.push(UPPER_GATE.upper);
  if (id === UPPER_GATE.upper) gates.push(UPPER_GATE.mortal);
  if (id === BELOW_GATE.mortal) gates.push(BELOW_GATE.below);
  if (id === BELOW_GATE.below) gates.push(BELOW_GATE.mortal);
  if (id === BEYOND_GATE.upper) gates.push(BEYOND_GATE.beyond);
  if (id === BEYOND_GATE.beyond) gates.push(BEYOND_GATE.upper);
  return [...own, ...gates];
}

/** Whether a region is in the Upper Lands. */
export function isUpper(id: string): boolean {
  return UPPER_MAP.some((r) => r.id === id);
}

/** Whether a region is in the world below. */
export function isBelow(id: string): boolean {
  return BELOW_MAP.some((r) => r.id === id);
}

/** Whether a region is past Dao Ancestor, on the chart beyond the Dao. */
export function isBeyond(id: string): boolean {
  return BEYOND_MAP.some((r) => r.id === id);
}

/** Which map a region is on. */
export function mapLayerOf(id: string): MapLayer {
  return isUpper(id) ? 'upper' : isBelow(id) ? 'below' : isBeyond(id) ? 'beyond' : 'mortal';
}

export type MapLayer = 'mortal' | 'upper' | 'below' | 'beyond';

/** What each map is called, where a player reads it. */
export const MAP_LAYER_NAME: Record<MapLayer, string> = { mortal: 'the Mortal Lands', upper: 'the Upper Lands', below: 'the world below', beyond: 'the lands beyond the Dao' };

/** Where everyone starts. */
export const HOME_REGION = 'azureFoothills';

/** Danger on the road scales with how far you are going and how rough the destination is. */
export function ambushChance(danger: number): number {
  return Math.min(0.5, 0.06 * danger);
}

/** A region's qi density multiplies cultivation while you stand in it. */
export function regionDanger(danger: number): string {
  return ['Quiet', 'Watchful', 'Dangerous', 'Hostile', 'Lethal'][Math.max(0, Math.min(4, danger - 1))];
}

/** Travelling is not free even when nothing attacks you. */
export const TRAVEL_SUPPLY_COST_PER_DAY = 120;

/**
 * Each realm above Body Tempering takes this share off every road: a cultivator further up the
 * ladder covers ground faster. A player asked for it, rightly: at Nascent Soul a five-day road felt
 * the same as it had at the start. Kept small, so the map stays a place with distances in it.
 */
export const TRAVEL_FASTER_PER_REALM = 0.05;
/** And never more than this, however far up. */
export const TRAVEL_FASTER_MAX = 0.4;

/** How many days a road takes at this realm, to a tenth of a day. */
export function roadDays(baseDays: number, realm: number): number {
  const off = Math.min(TRAVEL_FASTER_MAX, Math.max(0, realm) * TRAVEL_FASTER_PER_REALM);
  return Math.round(baseDays * (1 - off) * 10) / 10;
}

/** Supplies for a journey: a day's worth for every day, or part of one, spent on the road. */
export function roadSupplies(days: number): number {
  return Math.ceil(days) * TRAVEL_SUPPLY_COST_PER_DAY;
}

/**
 * Teleportation arrays (2026-10-09, the owner's idea): every town keeps one, and it carries you to
 * any region your realm can bear, at once, for spirit stones. Priced as kills at your own realm, so
 * it keeps pace with every stage, and by the number of roads it saves: under three minutes' hunting
 * to skip a road of several days (on the road you still meditate, so the array saves only time).
 * Somewhere you have never stood costs TELEPORT_UNVISITED_MULT times as much: the array has to find
 * it first. Never below TELEPORT_MIN.
 *
 * O_foR_LiL_olD (2026-11): twenty minutes on the road is too long and the price felt like a scam, and
 * it should reach anywhere you meet the requirements for. It was 15 kills a road, from 2,000 stones,
 * and only somewhere you had already walked to.
 *
 * It was 150 kills a road, meant as ten minutes' hunting on a guess of fifteen kills a minute. A
 * player at their own realm kills nearer three (docs/BALANCE_REPORT.md), so it was the best part of
 * an hour a road, and a player called the price terrifying (2026-10-10).
 */
export const TELEPORT_KILLS_PER_ROAD = 8;
export const TELEPORT_MIN = 500;
export const TELEPORT_UNVISITED_MULT = 2;
/** The hunting pace the array's price is told in ("about N minutes of hunting"). */
export const HUNT_KILLS_PER_MINUTE = 3;

/** "1 day", "3.8 days". */
export function daysText(days: number): string {
  const d = Math.round(days * 10) / 10;
  return `${d} ${d === 1 ? 'day' : 'days'}`;
}
