import type { DaoId } from './daos';
import type { ItemQty } from './types';

/**
 * What there is to find by walking a region (docs/SPEC.md (M19), M19.5).
 *
 * Three kinds of thing, each paid out through the engine like everything else:
 *
 * - **Gathering spots.** A patch of herbs, an outcrop of ore, a spirit tree, standing out in the
 *   wilds. Picked by hand, one is worth a short spell of the same gathering done idle, and grows
 *   back after a few days. What grows is the region's: flame lilies in the wastes, frost pine on
 *   the peak. The land is what makes a region worth walking to, as the map already says.
 * - **Landmarks.** Named places with a story, seen from afar and discovered by reaching them. The
 *   first time, standing there teaches you something: a tenth of a level of one Dao.
 * - **Secrets.** Hidden caches, found only up close, each once in a lifetime. The town talks about
 *   some of them, and every one has a hint; none is marked until you have found it.
 */

/** In-game days a picked spot takes to grow back. */
export const SPOT_REGROW_DAYS = 3;
/** Gathering spots in each region. Twenty-four since every profession runs to 99: sixteen could not hold what grows there. */
export const SPOTS_PER_REGION = 24;
/** A spot picked by hand is worth this many seconds of gathering the same thing idle. */
export const SPOT_WORTH_SEC = 20;

/**
 * What grows where. Every region's list includes its natives (data/map.ts): if the map says a
 * herb grows only in the marsh, the marsh is where you find it growing. The first entries are
 * the commonest.
 */
// The immortal world's herbs, ores and woods past level 99 (data/pastNinetyNine.ts) close each list,
// in the lands their descriptions belong to: cloud on the high peaks, wutong in the fire, bodhi in Soul
// Valley. A region holds fourteen at most (SPOTS_PER_REGION), so the fullest lands take none.
export const GATHER_BY_REGION: Record<string, string[]> = {
  azureFoothills: ['gather_spirit_grass', 'cut_spirit_wood', 'mine_copper', 'gather_dew_lotus', 'mine_iron', 'gather_jade_ginseng', 'mine_spirit_jade', 'cut_cloud_pine', 'gather_immortal_peach_blossom', 'mine_sky_mending_stone', 'cut_peach_wood', 'cut_world_tree_heartwood', 'gather_heaven_dao_grass', 'cut_primeval_jianmu_core'],
  blackwindMarsh: ['gather_bloodvine', 'cut_ironwood', 'gather_spirit_grass', 'mine_iron', 'gather_dew_lotus', 'mine_spirit_vein', 'cut_spirit_wood', 'cut_blood_maple'],
  emberWastes: ['gather_flame_lily', 'mine_scorch_iron', 'cut_ember_wood', 'mine_black_iron', 'gather_earth_marrow', 'mine_earth_marrow', 'gather_ember_ginseng', 'gather_sunfire_chrysanthemum', 'mine_cinnabar', 'mine_sun_gold', 'cut_phoenix_parasol', 'cut_wutong_heartwood', 'mine_star_core_ore'],
  frostpeak: ['gather_frost_orchid', 'cut_frost_pine', 'mine_frost_jade', 'cut_cloud_pine', 'mine_thunder_crystal', 'gather_thunderwood', 'gather_snow_lotus', 'gather_starlight_dew_grass', 'mine_starsilver_ore', 'mine_moonsilver', 'mine_eternal_frost_iron', 'cut_lightning_jujube', 'cut_heaven_reaching_pine', 'cut_moon_laurel'],
  leviathanCoast: ['gather_dew_lotus', 'cut_ironwood', 'mine_spirit_vein', 'gather_dragon_blood', 'mine_golden_essence', 'mine_spirit_jade', 'gather_blood_jade_ginseng', 'mine_dragonvein_jade', 'cut_dragon_blood_tree', 'cut_fusang_wood', 'gather_primordial_ginseng', 'mine_dao_pattern_ore'],
  soulValley: ['gather_soul_orchid', 'mine_spirit_jade', 'gather_earth_marrow', 'cut_cloud_pine', 'mine_earth_marrow', 'mine_spirit_vein', 'gather_moonshadow_grass', 'gather_bodhi_leaf', 'mine_primordial_crystal', 'mine_chaos_crystal', 'cut_ghost_willow', 'cut_soul_nurturing_wood', 'cut_jianmu_branch', 'cut_immortal_bodhi_wood'],
  venomJungle: ['gather_jade_ginseng', 'cut_ironwood', 'gather_bloodvine', 'cut_spirit_wood', 'gather_thunderwood', 'mine_spirit_jade', 'gather_purple_lingzhi', 'mine_violet_gold_ore', 'cut_purple_bamboo', 'cut_golden_silk_nanmu', 'gather_nine_leaf_clover'],
  fallenBattlefield: ['mine_black_iron', 'mine_thunder_crystal', 'gather_dragon_blood', 'mine_golden_essence', 'cut_ember_wood', 'gather_soul_orchid', 'gather_coiling_dragon_root', 'gather_tribulation_lotus', 'mine_nether_iron', 'mine_starfall_iron', 'cut_iron_blood_cypress', 'mine_chaos_gold', 'mine_dao_pattern_ore'],
  // The eight lands painted onto the big map (2026-10-23).
  willowmere: ['gather_spirit_grass', 'cut_peach_wood', 'gather_dew_lotus', 'cut_spirit_wood', 'mine_copper', 'gather_jade_ginseng', 'cut_purple_bamboo', 'gather_bloodvine'],
  redDust: ['mine_iron', 'cut_blood_maple', 'mine_copper', 'mine_spirit_vein', 'gather_spirit_grass', 'mine_cinnabar', 'cut_ironwood', 'gather_earth_marrow', 'mine_spirit_jade'],
  kunlun: ['mine_black_iron', 'mine_earth_marrow', 'cut_cloud_pine', 'mine_violet_gold_ore', 'gather_frost_orchid', 'gather_earth_marrow', 'cut_lightning_jujube', 'mine_starsilver_ore', 'mine_golden_essence', 'mine_nether_iron', 'cut_iron_blood_cypress', 'mine_star_core_ore', 'mine_dao_pattern_ore', 'gather_heaven_dao_grass'],
  mirageSands: ['mine_cinnabar', 'gather_flame_lily', 'mine_scorch_iron', 'gather_ember_ginseng', 'mine_golden_essence', 'gather_sunfire_chrysanthemum', 'cut_phoenix_parasol', 'mine_sun_gold', 'cut_wutong_heartwood'],
  thousandIsles: ['mine_spirit_jade', 'gather_dew_lotus', 'cut_ironwood', 'mine_spirit_vein', 'mine_dragonvein_jade', 'gather_dragon_blood', 'cut_dragon_blood_tree', 'gather_blood_jade_ginseng', 'cut_fusang_wood'],
  ghostlightFens: ['gather_moonshadow_grass', 'cut_ghost_willow', 'gather_soul_orchid', 'gather_bloodvine', 'mine_spirit_vein', 'cut_soul_nurturing_wood', 'gather_bodhi_leaf', 'mine_primordial_crystal', 'cut_immortal_bodhi_wood', 'gather_nine_turn_lotus', 'gather_primordial_ginseng'],
  cloudpiercer: ['mine_thunder_crystal', 'cut_frost_pine', 'mine_starsilver_ore', 'gather_snow_lotus', 'gather_starlight_dew_grass', 'cut_heaven_reaching_pine', 'mine_moonsilver', 'gather_thunderwood', 'cut_lightning_jujube', 'mine_eternal_frost_iron', 'cut_moon_laurel', 'gather_cloudsea_lingzhi', 'cut_cloudsea_pine_heart', 'mine_cloud_silver'],
  southernWilds: ['gather_jade_ginseng', 'cut_golden_silk_nanmu', 'gather_purple_lingzhi', 'cut_ironwood', 'gather_nine_leaf_clover', 'gather_thunderwood', 'gather_coiling_dragon_root', 'cut_dragon_blood_tree', 'cut_iron_blood_cypress'],
};

/**
 * The action spot `i` of a region grows. Fixed, so the engine can check a spot is what the scene
 * says it is: the commonest thing on about half the spots, the rest spread across the others.
 */
export function spotAction(regionId: string, i: number): string | undefined {
  const list = GATHER_BY_REGION[regionId];
  if (!list || i < 0 || i >= SPOTS_PER_REGION) return undefined;
  // 0, 1, 0, 2, 0, 3 ... : the first entry every other spot, the others in turn.
  return i % 2 === 0 ? list[(i / 2) % 2 === 0 ? 0 : 1] : list[2 + (((i - 1) / 2) % (list.length - 2))];
}

/** How a landmark is drawn (world3d/architecture.ts), or where it already stands. */
export type LandmarkKind = 'stele' | 'splitStone' | 'oldTree' | 'deadTree' | 'ruin' | 'statue' | 'stones' | 'pool' | 'crater' | 'swords' | 'jaw' | 'tideBell' | 'furnace' | 'banner'
  /** Already built by the region's own layout (world3d/site.ts): the fallen god, the pier. */
  | 'fallenGod' | 'pier';

export interface LandmarkDef {
  id: string;
  regionId: string;
  name: string;
  kind: LandmarkKind;
  /**
   * Roughly where: a compass bearing from the town (0 south, towards where you arrive; PI north,
   * towards the sect) and a distance. The layout finds level, dry ground near it. `high` looks for
   * the heights instead, `shore` for the water's edge.
   */
  bearing: number;
  dist: number;
  seek?: 'high' | 'shore';
  /** What the landmark is, read when you reach it. */
  lore: string;
  /** Whose understanding standing there deepens. */
  dao: DaoId;
}

const N = Math.PI;
const E = Math.PI / 2;
const W = -Math.PI / 2;

export const LANDMARKS: LandmarkDef[] = [
  // The Azure Foothills
  {
    id: 'swordTestingStone', regionId: 'azureFoothills', name: 'The Sword-Testing Stone', kind: 'splitStone', bearing: E + 0.4, dist: 62, dao: 'sword',
    lore: 'A boulder cut clean in two, the faces still smooth as a mirror. Azure Cloud tells its outer disciples that the founder did it at nine years old. The founder’s own diary, which outer disciples are not shown, says forty.',
  },
  {
    id: 'patriarchPine', regionId: 'azureFoothills', name: 'The First Patriarch’s Pine', kind: 'oldTree', bearing: W - 0.3, dist: 70, dao: 'wood',
    lore: 'Older than the sect that says it planted it. The lowest branch is worn smooth where a thousand disciples have sat to meditate, and the tree has, very slowly, grown them a seat.',
  },
  {
    id: 'cloudWashingSteps', regionId: 'azureFoothills', name: 'Cloud-Washing Steps', kind: 'ruin', bearing: 0.5, dist: 95, seek: 'high', dao: 'water',
    lore: 'Stone steps up to nothing. A pavilion stood here until two cultivators fought a duel inside it. The steps are still swept every morning, and nobody will say by whom.',
  },
  // Blackwind Marsh
  {
    id: 'drownedShrine', regionId: 'blackwindMarsh', name: 'The Drowned Shrine', kind: 'ruin', bearing: E, dist: 60, seek: 'shore', dao: 'water',
    lore: 'The shrine sank three hundred years ago. Its roof is still above the water, and the offerings on the altar are fresh.',
  },
  {
    id: 'hangingWillow', regionId: 'blackwindMarsh', name: 'The Oath Willow', kind: 'deadTree', bearing: W + 0.6, dist: 58, dao: 'wood',
    lore: 'The Blood Moon Sect ties the names of its oath-breakers to this willow on strips of red cloth. It has more red on it than it ever had leaves.',
  },
  {
    id: 'serpentStele', regionId: 'blackwindMarsh', name: 'Stele of the Nine Serpents', kind: 'stele', bearing: 0.2, dist: 92, dao: 'water',
    lore: 'Nine serpents carved round a column, each swallowing the next. Read in the right order it is a cultivation method. Read in the wrong order it is also a cultivation method, which is how the marsh got its graves.',
  },
  // The Ember Wastes
  {
    id: 'glassCrater', regionId: 'emberWastes', name: 'The Glass Crater', kind: 'crater', bearing: W + 0.3, dist: 72, dao: 'fire',
    lore: 'Where the earth fire broke through, the sand ran and set into black glass. Alchemists pay well for a shard. The ones who come to cut their own seldom need the money afterwards.',
  },
  {
    id: 'ashColossus', regionId: 'emberWastes', name: 'The Ash Colossus', kind: 'statue', bearing: E - 0.2, dist: 80, dao: 'earth',
    lore: 'A seated giant of fused ash, eyes shut. Every hundred years it is a finger’s width closer to the town. The Hundred Pills Sect measures it each spring and publishes the figures to nobody.',
  },
  {
    id: 'firstFurnace', regionId: 'emberWastes', name: 'Furnace of the First Pill', kind: 'furnace', bearing: 0.4, dist: 96, seek: 'high', dao: 'fire',
    lore: 'A furnace the height of three men, cracked from lip to foot. The first pill ever refined came out of it, they say, and the second one cracked it.',
  },
  // Frostpeak
  {
    id: 'frozenSage', regionId: 'frostpeak', name: 'The Frozen Sage', kind: 'statue', bearing: W - 0.2, dist: 78, dao: 'water',
    lore: 'A man sits cross-legged inside the ice, in robes four dynasties out of fashion. Heavenly Thunder says he is dead. On clear nights his breath fogs the ice from the inside.',
  },
  {
    id: 'thunderSplitPine', regionId: 'frostpeak', name: 'The Thunder-Split Pine', kind: 'deadTree', bearing: E + 0.3, dist: 66, dao: 'lightning',
    lore: 'Struck so many times it no longer burns. Disciples wedge their failed talismans into its cracks, as if it might finish them.',
  },
  {
    id: 'skyStele', regionId: 'frostpeak', name: 'The Blank Stele', kind: 'stele', bearing: 0.3, dist: 100, seek: 'high', dao: 'lightning',
    lore: 'A slab set upright on the heights with nothing carved on it at all. Scholars climb up to copy what is not written there, and come down arguing about it.',
  },
  // The Leviathan Coast
  {
    id: 'tidewatchPier', regionId: 'leviathanCoast', name: 'Tidewatch Pier', kind: 'pier', bearing: 0, dist: 0, dao: 'water',
    lore: 'Every plank of the pier has a name cut into it: those who sailed from here to hunt the leviathan. The newest planks are blank.',
  },
  {
    id: 'leviathanJaw', regionId: 'leviathanCoast', name: 'The Great Jaw', kind: 'jaw', bearing: 0.6, dist: 70, seek: 'shore', dao: 'strength',
    lore: 'Jawbones in an arch on the sand, big enough to walk through, bleached white. It is not the leviathan. It is something the leviathan ate.',
  },
  {
    id: 'tideBell', regionId: 'leviathanCoast', name: 'The Tide Bell', kind: 'tideBell', bearing: N + 0.9, dist: 84, dao: 'metal',
    lore: 'A bronze bell half-sunk in black sand. It rings before a storm, with nobody to ring it and no wind to move it. The town trusts it more than the sky.',
  },
  // The Valley of Wailing Souls
  {
    id: 'inwardCircle', regionId: 'soulValley', name: 'The Circle That Faces Inward', kind: 'stones', bearing: E + 0.5, dist: 64, dao: 'earth',
    lore: 'Twelve standing stones, every carving on the inner faces. Nine Star formation masters come to sit in the middle and leave looking older than they came.',
  },
  {
    id: 'reflectionlessPool', regionId: 'soulValley', name: 'The Pool Without a Reflection', kind: 'pool', bearing: W - 0.4, dist: 70, dao: 'water',
    lore: 'Clear, perfectly still water that shows the sky, the trees, the stones around its edge. It does not show you.',
  },
  {
    id: 'weepingStele', regionId: 'soulValley', name: 'The Weeping Stele', kind: 'stele', bearing: 0.1, dist: 98, seek: 'high', dao: 'earth',
    lore: 'Names, thousands of them, carved small. Water runs down the face even in the dry season. The valley’s wailing is loudest here, and it is not the wind.',
  },
  // The Venom Jungle
  {
    id: 'motherTree', regionId: 'venomJungle', name: 'The Mother Tree', kind: 'oldTree', bearing: W + 0.2, dist: 74, dao: 'wood',
    lore: 'Some say the whole canopy is this one tree. Myriad Beast disciples go barefoot within sight of it, out of respect, or because the roots bite.',
  },
  {
    id: 'coiledIdol', regionId: 'venomJungle', name: 'The Coiled Idol', kind: 'statue', bearing: E + 0.4, dist: 66, dao: 'wood',
    lore: 'A serpent with a woman’s face, worn almost smooth. Venom is left in the bowl at its base as an offering. By morning the bowl is always empty.',
  },
  {
    id: 'vineEatenGate', regionId: 'venomJungle', name: 'The Vine-Eaten Gate', kind: 'ruin', bearing: 0.3, dist: 96, dao: 'earth',
    lore: 'A sect’s gate so overgrown that its name cannot be read. The Myriad Beast Sect claims not to know whose it was. A page is cut out of their oldest record.',
  },
  // The Fallen Battlefield
  {
    id: 'fallenGod', regionId: 'fallenBattlefield', name: 'The Fallen God', kind: 'fallenGod', bearing: 0, dist: 0, dao: 'strength',
    lore: 'Ribs like the beams of a hall, and a skull with room inside to shelter from the rain. Nobody agrees which side it fought on. It is possible it was the battle.',
  },
  {
    id: 'swordGrave', regionId: 'fallenBattlefield', name: 'The Sword Grave', kind: 'swords', bearing: E + 0.5, dist: 76, dao: 'sword',
    lore: 'Swords driven point-down into the ground, one for each cultivator who died here and had one. There are more swords now than there were after the battle.',
  },
  {
    id: 'lastBanner', regionId: 'fallenBattlefield', name: 'The Last Banner', kind: 'banner', bearing: W + 0.2, dist: 90, seek: 'high', dao: 'metal',
    lore: 'One banner still stands on the hill, its colours long gone. Every army since has tried to take it down, and every one has found a reason not to.',
  },
  // Willowmere Plains
  {
    id: 'grandmotherWillow', regionId: 'willowmere', name: 'Grandmother Willow', kind: 'oldTree', bearing: E + 0.5, dist: 66, dao: 'wood',
    lore: 'The first willow of the plains, they say, and every other is a cutting of her. Brides tie a ribbon to her lowest branch for luck. The branch has had to be propped up twice.',
  },
  {
    id: 'rainCallingStele', regionId: 'willowmere', name: 'The Rain-Calling Stele', kind: 'stele', bearing: W - 0.4, dist: 74, dao: 'rain',
    lore: 'A prayer for rain cut in a hand nobody can date. In a dry year the farmers read it aloud together, badly, and it rains anyway. The scholars who come to study it go home annoyed.',
  },
  {
    id: 'riceMother', regionId: 'willowmere', name: 'The Rice Mother', kind: 'statue', bearing: 0.4, dist: 96, seek: 'shore', dao: 'earth',
    lore: 'A worn stone woman at the water’s edge, holding a sheaf. Every harvest the first bowl of rice is set at her feet. A sect once tried to move her to its own fields. The harvest there failed for seven years.',
  },
  // Red Dust Crossroads
  {
    id: 'milestoneOfRoads', regionId: 'redDust', name: 'The Milestone of All Roads', kind: 'stele', bearing: E - 0.6, dist: 64, dao: 'earth',
    lore: 'Every face of it gives the distance to somewhere. Most of the somewheres are on the map. A few are not, and the distances to those keep changing.',
  },
  {
    id: 'caravanBanners', regionId: 'redDust', name: 'The Caravan Banners', kind: 'banner', bearing: W + 0.5, dist: 70, dao: 'wind',
    lore: 'Each caravan that crosses the world for the first time leaves its banner on the poles outside the city. Some of the oldest are from kingdoms that no longer exist, and one is from a kingdom that never did.',
  },
  {
    id: 'oldCustomsHouse', regionId: 'redDust', name: 'The Old Customs House', kind: 'ruin', bearing: 0.2, dist: 98, dao: 'karma',
    lore: 'Where the first toll on the crossroads was taken. The ledgers are still inside, rotted to lace. Merchants come to burn incense here, which is either piety or a very old joke.',
  },
  // Kunlun Highlands
  {
    id: 'kunlunGate', regionId: 'kunlun', name: 'The Gate of the Fallen Sect', kind: 'ruin', bearing: N - 0.4, dist: 72, dao: 'metal',
    lore: 'Its name board lies face down in the grass. Nobody has turned it over. The miners say that whoever reads the name will be the one who has to take it up.',
  },
  {
    id: 'swordCliff', regionId: 'kunlun', name: 'The Sword-Planted Cliff', kind: 'swords', bearing: E + 0.4, dist: 66, dao: 'sword',
    lore: 'The sect’s last disciples drove their swords into the cliff so the enemy would have to climb past them. The enemy went round. The swords are still there, and they still hum when anyone climbs near.',
  },
  {
    id: 'westwindBell', regionId: 'kunlun', name: 'The Westwind Bell', kind: 'tideBell', bearing: W - 0.3, dist: 94, seek: 'high', dao: 'wind',
    lore: 'A great bronze bell fallen from its tower and half sunk in the turf. When the west wind blows hard it rings, once, and every ram on the plateau lifts its head.',
  },
  // Mirage Sands
  {
    id: 'halfBuriedGate', regionId: 'mirageSands', name: 'The Half-Buried Gate', kind: 'ruin', bearing: E + 0.7, dist: 92, dao: 'sand',
    lore: 'The top of a city gate, standing out of the dunes. Some years more of it shows and some years less. The oldest guide in Ninewells says she once walked under it.',
  },
  {
    id: 'sandQueenStatue', regionId: 'mirageSands', name: 'The Queen’s Watcher', kind: 'statue', bearing: -0.5, dist: 70, dao: 'illusion',
    lore: 'A stone woman with her hand raised against the sun, looking toward the oasis. Seen from the oasis she is looking at you. Seen from anywhere else she is looking at the oasis.',
  },
  {
    id: 'deadKingsDial', regionId: 'mirageSands', name: 'The Dead King’s Sundial', kind: 'stones', bearing: W + 0.3, dist: 78, dao: 'sun',
    lore: 'A ring of standing stones that told a buried kingdom the hour. The shadows still fall true at noon. At midnight, with no sun at all, they fall somewhere else.',
  },
  // The Thousand Isles
  {
    id: 'pearlQuay', regionId: 'thousandIsles', name: 'Pearl Quay', kind: 'pier', bearing: 0, dist: 0, dao: 'water',
    lore: 'The longest quay in the isles, painted every spring in the colours of whichever boats came home. The boards that are never painted are the ones that did not.',
  },
  {
    id: 'lighthouseStele', regionId: 'thousandIsles', name: 'The Lighthouse Stele', kind: 'stele', bearing: N + 0.4, dist: 82, seek: 'high', dao: 'freedom',
    lore: 'On the highest rock of the isle, a slab where every free cultivator who settled here cut a single character of their own choosing. No two are the same, and nobody has been told what any of them mean.',
  },
  {
    id: 'wreckPool', regionId: 'thousandIsles', name: 'The Wreck Pool', kind: 'pool', bearing: W - 0.6, dist: 70, seek: 'shore', dao: 'water',
    lore: 'A clear tide pool where a ship’s figurehead lies on the sand below the surface. Children dive to touch its nose for luck. The adults do it too, at night, when the children cannot see.',
  },
  // Ghostlight Fens
  {
    id: 'sunkenShrine', regionId: 'ghostlightFens', name: 'The Sunken Shrine', kind: 'ruin', bearing: E + 0.3, dist: 72, seek: 'shore', dao: 'yin',
    lore: 'Only the roof shows above the water now. On still nights you can hear the bell inside it, rung the way a bell is rung for a service, at the hours it was always rung.',
  },
  {
    id: 'lanternTree', regionId: 'ghostlightFens', name: 'The Lantern Tree', kind: 'deadTree', bearing: W + 0.6, dist: 66, dao: 'mist',
    lore: 'A dead tree hung with the lamps of people the fen has kept. Lampwick lights them every night. There are more lamps on it every year, and there are always exactly enough.',
  },
  {
    id: 'poolOfLights', regionId: 'ghostlightFens', name: 'The Pool of Lights', kind: 'pool', bearing: 0.5, dist: 96, dao: 'illusion',
    lore: 'Black water where the fen lights gather and sink. Look into it and you see a lamp-lit town on the bottom, with people walking in it. One of them is always looking up.',
  },
  // Cloudpiercer Peaks
  {
    id: 'stairFoot', regionId: 'cloudpiercer', name: 'The Foot of the Long Stair', kind: 'stele', bearing: E + 0.6, dist: 70, dao: 'heaven',
    lore: 'The first step of the stair to the Upper Lands, and a slab beside it with one line: “Every one of you will be asked why.” It does not say who asks.',
  },
  {
    id: 'cloudSeaPine', regionId: 'cloudpiercer', name: 'The Cloud-Sea Pine', kind: 'oldTree', bearing: W - 0.5, dist: 92, seek: 'high', dao: 'cloud',
    lore: 'A twisted pine on a needle of rock with nothing under it but cloud. The monks meditate in its branches. None has ever fallen, which the monks say proves something and the pine says nothing about.',
  },
  {
    id: 'upstruckStone', regionId: 'cloudpiercer', name: 'The Upstruck Stone', kind: 'splitStone', bearing: 0.3, dist: 64, dao: 'lightning',
    lore: 'Up here the storms are below you, and the lightning strikes upward. This stone was split from underneath. The monks keep it as a reminder that heaven is not always above.',
  },
  // The Southern Wilds
  {
    id: 'lastRedCord', regionId: 'southernWilds', name: 'The Last Red Cord', kind: 'banner', bearing: N + 0.3, dist: 96, dao: 'beastTaming',
    lore: 'The furthest knot of red cord any hunter has tied, faded nearly white, on a trunk as wide as a house. Beyond it the trail stops being a trail. The hunters say it starts being a choice.',
  },
  {
    id: 'elderOfTrees', regionId: 'southernWilds', name: 'The Elder of All Trees', kind: 'oldTree', bearing: E + 0.4, dist: 70, dao: 'wood',
    lore: 'A tree so big the outpost’s watchtowers could stand inside its hollow and not touch the sides. It is alive. The hunters do not cut so much as a twig from it, and the wilds leave the outpost alone.',
  },
  {
    id: 'beastAncestorIdol', regionId: 'southernWilds', name: 'The Beast Ancestor’s Idol', kind: 'statue', bearing: W - 0.4, dist: 76, dao: 'beastTaming',
    lore: 'A carved figure with an antlered head, older than the hunters and older than the wood around it. Fresh meat is left at its feet. The beasts never take it. Something does.',
  },
];

export const LANDMARK_BY_ID: Record<string, LandmarkDef> = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));

/** How a secret is drawn: what you find it in. */
export type SecretKind = 'cairn' | 'urn' | 'chest' | 'bones' | 'hollow';

export interface SecretDef {
  id: string;
  regionId: string;
  kind: SecretKind;
  /** What it is, once found. */
  name: string;
  /**
   * Where to look: behind one of the region's landmarks, on its highest ground, at the water's
   * edge, or out at the far edge of where you can walk.
   */
  where: { near: string } | 'high' | 'shore' | 'far';
  /** Shown before it is found: enough to go looking, not enough to walk straight to it. */
  hint: string;
  /** Read when you find it. */
  found: string;
  spiritStones: number;
  items: ItemQty[];
}

export const SECRETS: SecretDef[] = [
  // The Azure Foothills
  {
    id: 'azureCairn', regionId: 'azureFoothills', kind: 'cairn', name: 'An outer disciple’s cairn', where: 'high',
    hint: 'An outer disciple swore she hid her savings where the sect’s bells could not hear her. Somewhere high.',
    found: 'Under the top stone: a purse, and a note. “If I don’t come back, whoever finds this, sit the sect’s examination anyway.”',
    spiritStones: 400, items: [{ itemId: 'qi_gathering_pill', qty: 3 }],
  },
  {
    id: 'azureUrn', regionId: 'azureFoothills', kind: 'urn', name: 'An urn among the roots', where: { near: 'patriarchPine' },
    hint: 'Something was buried among the old pine’s roots, long before there was a sect to plant it.',
    found: 'A wax-sealed urn of seed and a jade slip of a gardener’s notes, older than Azure Cloud. The notes are good.',
    spiritStones: 200, items: [{ itemId: 'spirit_jade', qty: 3 }, { itemId: 'manual_azure_wood', qty: 1 }],
  },
  {
    id: 'azureChest', regionId: 'azureFoothills', kind: 'chest', name: 'A fisherman’s box', where: 'shore',
    hint: 'The fishermen say one of them kept his money in the bank of the water, not the bank in town.',
    found: 'A lacquered box wedged in the bank: hooks of spirit copper, and forty years of a fisherman’s savings.',
    spiritStones: 600, items: [{ itemId: 'hundred_year_ginseng', qty: 1 }],
  },
  // Blackwind Marsh
  {
    id: 'marshBones', regionId: 'blackwindMarsh', kind: 'bones', name: 'Bones in the reeds', where: 'far',
    hint: 'The marsh keeps whoever it takes. It keeps them furthest out.',
    found: 'Whoever it was died reaching for the storage ring on their own hand. The ring is still there, and so is what was in it.',
    spiritStones: 900, items: [{ itemId: 'blood_essence', qty: 2 }, { itemId: 'beast_core_1', qty: 2 }],
  },
  {
    id: 'marshUrn', regionId: 'blackwindMarsh', kind: 'urn', name: 'The shrine’s offering jar', where: { near: 'drownedShrine' },
    hint: 'The offerings on the drowned shrine’s altar are always fresh. Somebody keeps a supply close by.',
    found: 'An offering jar kept dry under a step, full of pills nobody has come back for.',
    spiritStones: 300, items: [{ itemId: 'body_tempering_pill', qty: 3 }, { itemId: 'calm_qi_pill', qty: 3 }],
  },
  {
    id: 'marshCairn', regionId: 'blackwindMarsh', kind: 'cairn', name: 'A Blood Moon scout’s cache', where: 'high',
    hint: 'Blood Moon scouts leave caches on what little dry high ground the marsh has.',
    found: 'Talismans in oilcloth, dried rations, and a note in a cipher you cannot read. You take the talismans.',
    spiritStones: 500, items: [{ itemId: 'escape_talisman', qty: 2 }, { itemId: 'beast_core_1', qty: 3 }],
  },
  // The Ember Wastes
  {
    id: 'emberChest', regionId: 'emberWastes', kind: 'chest', name: 'A stash under the furnace', where: { near: 'firstFurnace' },
    hint: 'Somebody’s first furnace. Somebody’s first hiding place.',
    found: 'A tin of pill dregs, a scorched recipe, and a lump of scorch iron wrapped in silk as if it were jade.',
    spiritStones: 1500, items: [{ itemId: 'scorch_iron', qty: 4 }, { itemId: 'spirit_condensing_pill', qty: 2 }],
  },
  {
    id: 'emberBones', regionId: 'emberWastes', kind: 'bones', name: 'A prospector', where: 'far',
    hint: 'Ash covers everything in the end, prospectors included. Look out where the wastes run to the mountains.',
    found: 'A prospector with a pick still in his hand, and the seam he found under it.',
    spiritStones: 800, items: [{ itemId: 'ember_ginseng', qty: 2 }, { itemId: 'beast_core_2', qty: 2 }],
  },
  {
    id: 'emberCairn', regionId: 'emberWastes', kind: 'cairn', name: 'A surveyor’s cairn', where: 'high',
    hint: 'The Hundred Pills Sect marks its surveys with cairns on the ridges, and leaves something in each for the next surveyor.',
    found: 'A surveyor’s cairn, and in it what the next surveyor would need: fire talismans and flame lilies packed in ash.',
    spiritStones: 1200, items: [{ itemId: 'fireball_talisman', qty: 4 }, { itemId: 'flame_lily', qty: 5 }],
  },
  // Frostpeak
  {
    id: 'frostHollow', regionId: 'frostpeak', kind: 'hollow', name: 'A talisman that did not fail', where: { near: 'thunderSplitPine' },
    hint: 'Disciples leave their failed talismans in the split pine. Not all of them failed.',
    found: 'Among the failed talismans jammed in the cracks, two that still hum, and a thunder crystal the lightning left.',
    spiritStones: 1000, items: [{ itemId: 'thunder_talisman', qty: 2 }, { itemId: 'thunder_crystal', qty: 2 }],
  },
  {
    id: 'frostCairn', regionId: 'frostpeak', kind: 'cairn', name: 'An ice-walker’s cairn', where: 'high',
    hint: 'Those who walk the ice leave a cairn at the top of every climb they survive.',
    found: 'A cairn at the top of a climb, with snow lotus and frost jade left for the next one to make it.',
    spiritStones: 2000, items: [{ itemId: 'snow_lotus', qty: 2 }, { itemId: 'frost_jade', qty: 2 }],
  },
  {
    id: 'frostUrn', regionId: 'frostpeak', kind: 'urn', name: 'A jar in the snow', where: 'far',
    hint: 'A hermit on the peak buried his medicine where it would keep cold. He is not coming back for it.',
    found: 'A jar of snow wine, and wrapped in the straw round it, a hermit’s pills.',
    spiritStones: 1200, items: [{ itemId: 'purity_refining_pill', qty: 2 }, { itemId: 'heart_calming_pill', qty: 1 }],
  },
  // The Leviathan Coast
  {
    id: 'coastChest', regionId: 'leviathanCoast', kind: 'chest', name: 'A sea chest', where: 'shore',
    hint: 'The storms throw things up above the tideline. Most of it is wreck. Not all of it.',
    found: 'A sea chest above the tideline, still locked. It gives on the third try.',
    spiritStones: 3500, items: [{ itemId: 'leviathan_scale', qty: 2 }],
  },
  {
    id: 'coastUrn', regionId: 'leviathanCoast', kind: 'urn', name: 'What the jaw was guarding', where: { near: 'leviathanJaw' },
    hint: 'Whatever the leviathan ate, it died guarding something.',
    found: 'Half buried under the jaw, a jar of spring water that has not gone stale in who knows how long, and a beast core.',
    spiritStones: 1500, items: [{ itemId: 'spirit_spring_water', qty: 3 }, { itemId: 'beast_core_3', qty: 1 }],
  },
  {
    id: 'coastBones', regionId: 'leviathanCoast', kind: 'bones', name: 'A hunter who made it back', where: 'far',
    hint: 'One leviathan hunter did come back to shore, the story goes. Only just.',
    found: 'A hunter who made it back to shore, just. The scroll in his coat is dry. He had wrapped it better than himself.',
    spiritStones: 2500, items: [{ itemId: 'manual_frozen_heart', qty: 1 }],
  },
  // The Valley of Wailing Souls
  {
    id: 'soulStones', regionId: 'soulValley', kind: 'hollow', name: 'The thirteenth stone', where: { near: 'inwardCircle' },
    hint: 'The circle has twelve stones. The formation masters count thirteen.',
    found: 'Outside the circle, a thirteenth stone, hollow, facing out. Inside it, what the formation masters left as payment for leaving.',
    spiritStones: 2000, items: [{ itemId: 'soul_essence', qty: 3 }, { itemId: 'soul_nourishing_pill', qty: 1 }],
  },
  {
    id: 'soulCairn', regionId: 'soulValley', kind: 'cairn', name: 'The quiet cairn', where: 'high',
    hint: 'The wailing is quieter on the valley’s highest ground. Somebody built there to listen.',
    found: 'A cairn where the wailing stops. Under it, orchids picked and dried by somebody who knew what they were for.',
    spiritStones: 3500, items: [{ itemId: 'soul_calming_orchid', qty: 3 }],
  },
  {
    id: 'soulUrn', regionId: 'soulValley', kind: 'urn', name: 'A formation master’s kit', where: 'far',
    hint: 'A Nine Star master went out to the valley’s edge to study how the qi runs backwards, and did not come back to finish.',
    found: 'Array flags still planted in a half-finished pattern, and a jar of the crystal the pattern was meant to power.',
    spiritStones: 2000, items: [{ itemId: 'jade_array_flag', qty: 4 }, { itemId: 'earth_marrow_crystal', qty: 3 }],
  },
  // The Venom Jungle
  {
    id: 'jungleUrn', regionId: 'venomJungle', kind: 'urn', name: 'Where the venom goes', where: { near: 'coiledIdol' },
    hint: 'The idol’s bowl is always empty by morning. The venom has to go somewhere.',
    found: 'Behind the idol, a jar that fills from the bowl through a crack in the stone. Somebody has been making pills from it.',
    spiritStones: 1800, items: [{ itemId: 'venom_essence_pill', qty: 2 }, { itemId: 'gu_venom', qty: 3 }],
  },
  {
    id: 'jungleHollow', regionId: 'venomJungle', kind: 'hollow', name: 'The Mother Tree’s gift', where: { near: 'motherTree' },
    hint: 'The Myriad Beast disciples say the Mother Tree gives to those who come barefoot. Nobody says where.',
    found: 'A hollow in the roots, and in it ginseng older than the sect.',
    spiritStones: 3000, items: [{ itemId: 'jade_ginseng', qty: 5 }, { itemId: 'hundred_year_ginseng', qty: 1 }],
  },
  {
    id: 'jungleBones', regionId: 'venomJungle', kind: 'bones', name: 'A body cultivator', where: 'far',
    hint: 'A body cultivator went into the deep jungle to prove poison could not touch him.',
    found: 'A body cultivator, proved wrong. His martial scroll is in better shape than he is.',
    spiritStones: 2000, items: [{ itemId: 'tech_blood_surge', qty: 1 }, { itemId: 'beast_core_3', qty: 2 }],
  },
  // The Fallen Battlefield
  {
    id: 'fieldSword', regionId: 'fallenBattlefield', kind: 'hollow', name: 'The sword that did not rust', where: { near: 'swordGrave' },
    hint: 'Every sword in the grave is rusted to the hilt but one.',
    found: 'One sword in the grave has not rusted. Wrapped round its grip, under the cord, a martial scroll.',
    spiritStones: 4000, items: [{ itemId: 'tech_ten_thousand', qty: 1 }],
  },
  {
    id: 'fieldChest', regionId: 'fallenBattlefield', kind: 'chest', name: 'A paymaster’s chest', where: 'far',
    hint: 'An army that marches has a paymaster. An army that dies here does not need one.',
    found: 'The paymaster’s chest, iron-bound and still full: an army’s wages that nobody lived to draw.',
    spiritStones: 8000, items: [{ itemId: 'golden_essence_ore', qty: 3 }],
  },
  {
    id: 'fieldCairn', regionId: 'fallenBattlefield', kind: 'cairn', name: 'The standard-bearer’s cairn', where: 'high',
    hint: 'Somebody carried the last banner up the hill. Somebody buried them there.',
    found: 'A cairn the size of a man, and in it the standard-bearer’s medicine, never used.',
    spiritStones: 3000, items: [{ itemId: 'beast_core_4', qty: 2 }, { itemId: 'longevity_pill', qty: 1 }],
  },
  // Willowmere Plains
  {
    id: 'willowUrn', regionId: 'willowmere', kind: 'urn', name: 'The first bowl', where: { near: 'riceMother' },
    hint: 'Every harvest the first bowl of rice is set at the Rice Mother’s feet. Every winter the bowls are gone.',
    found: 'In a hollow behind her, a stack of offering bowls, and among them a jar a farmer left long ago against a bad year that never came.',
    spiritStones: 300, items: [{ itemId: 'spirit_rice', qty: 10 }, { itemId: 'qi_gathering_pill', qty: 2 }],
  },
  {
    id: 'willowChest', regionId: 'willowmere', kind: 'chest', name: 'The miller’s strongbox', where: 'shore',
    hint: 'The old miller never trusted the bank in town. He trusted the river, he said, because the river always comes back.',
    found: 'A strongbox sunk in the mud of the bank, tied to a willow root. The river did keep it.',
    spiritStones: 500, items: [{ itemId: 'dew_lotus', qty: 3 }],
  },
  {
    id: 'willowCairn', regionId: 'willowmere', kind: 'cairn', name: 'The shepherd’s lookout', where: 'high',
    hint: 'A shepherd boy kept watch for raiders from the only high ground on the plains, and left his lunch there every day for luck.',
    found: 'A cairn of river stones and, under it, a boy’s treasures: a whistle, a smooth stone, and a pill he was saving for something important.',
    spiritStones: 200, items: [{ itemId: 'body_tempering_pill', qty: 1 }],
  },
  // Red Dust Crossroads
  {
    id: 'customsChest', regionId: 'redDust', kind: 'chest', name: 'The customs strongroom', where: { near: 'oldCustomsHouse' },
    hint: 'The first toll-keeper never handed in the takings from his last day. The ledgers say so, in someone else’s hand.',
    found: 'Under the floor of the old customs house, a strongroom of coin a hundred years out of date, and still good silver.',
    spiritStones: 1200, items: [{ itemId: 'spirit_stone_shard', qty: 4 }],
  },
  {
    id: 'redDustBones', regionId: 'redDust', kind: 'bones', name: 'A caravan master', where: 'far',
    hint: 'A caravan master swore he knew a short cut round the toll fort. His caravan came in without him.',
    found: 'He was right about the short cut and wrong about the bandits. His purse is still on his belt.',
    spiritStones: 800, items: [{ itemId: 'beast_core_1', qty: 3 }, { itemId: 'qi_gathering_pill', qty: 3 }],
  },
  {
    id: 'redDustUrn', regionId: 'redDust', kind: 'urn', name: 'A smuggler’s jar', where: 'high',
    hint: 'Smugglers watched the city gates from a hill outside the walls, and kept something up there they did not want searched.',
    found: 'A jar of ginseng packed in salt, waiting for a buyer who stopped coming.',
    spiritStones: 600, items: [{ itemId: 'hundred_year_ginseng', qty: 1 }, { itemId: 'jade_ginseng', qty: 3 }],
  },
  // Kunlun Highlands
  {
    id: 'kunlunHollow', regionId: 'kunlun', kind: 'hollow', name: 'The gatehouse cache', where: { near: 'kunlunGate' },
    hint: 'The sect’s gatekeepers kept something in the gatehouse wall for the day the gate fell. The day came.',
    found: 'Behind a loose stone, what the gatekeepers kept: pills to hold a line a little longer, and ore to mend a sword.',
    spiritStones: 1200, items: [{ itemId: 'base_consolidation_pill', qty: 2 }, { itemId: 'black_iron', qty: 4 }],
  },
  {
    id: 'kunlunBones', regionId: 'kunlun', kind: 'bones', name: 'A disciple who went round', where: 'far',
    hint: 'One disciple of the fallen sect did not plant his sword on the cliff. He ran. He did not run far enough.',
    found: 'He ran with the sect’s manual instead of his sword. Somebody should have the manual.',
    spiritStones: 1000, items: [{ itemId: 'manual_golden_edge', qty: 1 }, { itemId: 'beast_core_2', qty: 2 }],
  },
  {
    id: 'kunlunCairn', regionId: 'kunlun', kind: 'cairn', name: 'The miners’ cairn', where: 'high',
    hint: 'The miners of Ramstone add a stone to a cairn on the heights every time one of them strikes a rich vein.',
    found: 'A tall cairn, and under it the miners’ custom: one nugget from every rich vein, left for the mountain.',
    spiritStones: 800, items: [{ itemId: 'violet_gold_ore', qty: 2 }, { itemId: 'earth_marrow_crystal', qty: 3 }],
  },
  // Mirage Sands
  {
    id: 'sandUrn', regionId: 'mirageSands', kind: 'urn', name: 'The watcher’s offering', where: { near: 'sandQueenStatue' },
    hint: 'The queen’s watcher looks toward the oasis from wherever you stand. Something was buried where she cannot see.',
    found: 'In the sand at her back, a funerary urn of tomb gold, sealed with the queen’s own mark.',
    spiritStones: 1500, items: [{ itemId: 'golden_essence_ore', qty: 2 }],
  },
  {
    id: 'sandBones', regionId: 'mirageSands', kind: 'bones', name: 'A man who followed the second oasis', where: 'far',
    hint: 'Ninewells tells a story about a man who saw a second oasis past the first, and walked toward it.',
    found: 'He walked a long way. His water skin is full: he was saving it for when he got there.',
    spiritStones: 1300, items: [{ itemId: 'purity_refining_pill', qty: 1 }, { itemId: 'beast_core_2', qty: 2 }],
  },
  {
    id: 'sandChest', regionId: 'mirageSands', kind: 'chest', name: 'A grave robber’s stash', where: 'shore',
    hint: 'Grave robbers and tomb guards drink at the same well. The robbers hide their takings somewhere the guards will not look.',
    found: 'In the reeds at the oasis edge, a robber’s bundle: scale, gold and a lucky charm that was not, in the end.',
    spiritStones: 1000, items: [{ itemId: 'ember_scale', qty: 3 }, { itemId: 'cinnabar', qty: 4 }],
  },
  // The Thousand Isles
  {
    id: 'isleChest', regionId: 'thousandIsles', kind: 'chest', name: 'A pirate’s sea chest', where: 'shore',
    hint: 'Every pirate in the isles buries something. Most of them forget where. One wrote it down, badly.',
    found: 'Above the tide line, a sea chest of things taken from people who should have paid the harbour fee instead.',
    spiritStones: 3000, items: [{ itemId: 'spirit_jade', qty: 4 }, { itemId: 'beast_core_3', qty: 1 }],
  },
  {
    id: 'isleUrn', regionId: 'thousandIsles', kind: 'urn', name: 'The founders’ jar', where: { near: 'lighthouseStele' },
    hint: 'The free cultivators who cut their characters into the stele left something for whoever came after. Each of them.',
    found: 'A jar of small offerings, one for each character on the stele, and a note: “Cut your own.”',
    spiritStones: 2500, items: [{ itemId: 'dragonvein_jade', qty: 1 }, { itemId: 'heart_calming_pill', qty: 1 }],
  },
  {
    id: 'isleBones', regionId: 'thousandIsles', kind: 'bones', name: 'A diver on the reef', where: 'far',
    hint: 'A pearl diver from Pearlhaven went out to the farthest reef alone, after a pearl she said was the size of a fist.',
    found: 'It was the size of a fist. She is still holding it.',
    spiritStones: 2000, items: [{ itemId: 'sea_sovereign_pearl', qty: 1 }],
  },
  // Ghostlight Fens
  {
    id: 'fenUrn', regionId: 'ghostlightFens', kind: 'urn', name: 'The shrine’s reliquary', where: { near: 'sunkenShrine' },
    hint: 'The bell in the sunken shrine still rings for its services. Somebody is still keeping its offerings.',
    found: 'On the shrine’s roof, just above the water, a reliquary dry as the day it was sealed, and warm to the touch.',
    spiritStones: 2500, items: [{ itemId: 'soul_essence', qty: 4 }, { itemId: 'soul_calming_orchid', qty: 2 }],
  },
  {
    id: 'fenHollow', regionId: 'ghostlightFens', kind: 'hollow', name: 'The lamp-maker’s hollow', where: { near: 'lanternTree' },
    hint: 'Lampwick has one lamp-maker, and nobody has seen where she gets her oil.',
    found: 'In the roots of the Lantern Tree, a hollow of jars of a pale oil that burns without smoke, and a lamp-maker’s savings.',
    spiritStones: 3000, items: [{ itemId: 'moonshadow_grass', qty: 3 }, { itemId: 'heart_calming_pill', qty: 1 }],
  },
  {
    id: 'fenBones', regionId: 'ghostlightFens', kind: 'bones', name: 'A traveller who followed a light', where: 'far',
    hint: 'Lampwick tells travellers one thing: do not follow the lights. Every year somebody does.',
    found: 'This one followed it as far as anyone has. Their scroll is still dry in its case.',
    spiritStones: 2200, items: [{ itemId: 'tech_soul_needle', qty: 1 }, { itemId: 'beast_core_3', qty: 2 }],
  },
  // Cloudpiercer Peaks
  {
    id: 'peakCairn', regionId: 'cloudpiercer', kind: 'cairn', name: 'The pilgrims’ cairn', where: 'high',
    hint: 'Pilgrims who turn back before the stair leave a stone on the heights, and something they will not need below.',
    found: 'A cairn of a thousand stones, and under it what a thousand people decided they would not need: some of it very useful.',
    spiritStones: 5000, items: [{ itemId: 'beast_core_4', qty: 1 }, { itemId: 'thunder_crystal', qty: 3 }],
  },
  {
    id: 'peakBones', regionId: 'cloudpiercer', kind: 'bones', name: 'A climber without the stair', where: 'far',
    hint: 'Someone thought the stair was for the patient, and climbed the cliffs beside it instead.',
    found: 'They nearly made it. Their storage ring did make it: it was on the ledge above them.',
    spiritStones: 6000, items: [{ itemId: 'starsilver_ore', qty: 2 }, { itemId: 'soul_condensation_pill', qty: 1 }],
  },
  {
    id: 'peakUrn', regionId: 'cloudpiercer', kind: 'urn', name: 'The monks’ jar', where: { near: 'stairFoot' },
    hint: 'The monks of Cloudsaddle give every climber a cup of tea at the foot of the stair. The leaves come from somewhere.',
    found: 'Beside the first step, a jar of tea leaves picked above the clouds, and the monks’ honest offering bowl.',
    spiritStones: 4000, items: [{ itemId: 'dao_enlightenment_tea', qty: 1 }],
  },
  // The Southern Wilds
  {
    id: 'wildsHollow', regionId: 'southernWilds', kind: 'hollow', name: 'The hunters’ hoard', where: { near: 'elderOfTrees' },
    hint: 'Six generations of hunters have left a share of every great kill with the Elder of All Trees.',
    found: 'In a hollow of the elder’s roots, six generations of shares: cores, horn and herbs older than the outpost.',
    spiritStones: 5000, items: [{ itemId: 'beast_core_4', qty: 1 }, { itemId: 'purple_lingzhi', qty: 2 }],
  },
  {
    id: 'wildsBones', regionId: 'southernWilds', kind: 'bones', name: 'The hunter past the last cord', where: 'far',
    hint: 'One hunter went past the last red cord and came back to tie another. The story says he came back. It does not say how far.',
    found: 'He got further than anyone, and tied his cord here. His bow is broken. His pack is not.',
    spiritStones: 7000, items: [{ itemId: 'golden_silk_nanmu', qty: 2 }, { itemId: 'nine_leaf_clover', qty: 1 }],
  },
  {
    id: 'wildsChest', regionId: 'southernWilds', kind: 'chest', name: 'A tamer’s egg box', where: 'shore',
    hint: 'A beast tamer from the Myriad Beast Sect came south to find eggs no sect keeps, and left in a hurry.',
    found: 'A padded box at the water’s edge, empty of eggs and full of the things a tamer brings to keep them warm.',
    spiritStones: 4500, items: [{ itemId: 'jade_ginseng', qty: 6 }, { itemId: 'beast_core_3', qty: 2 }],
  },
];

export const SECRET_BY_ID: Record<string, SecretDef> = Object.fromEntries(SECRETS.map((s) => [s.id, s]));
