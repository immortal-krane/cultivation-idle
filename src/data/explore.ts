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
export const GATHER_BY_REGION: Record<string, string[]> = {
  azureFoothills: ['gather_spirit_grass', 'cut_spirit_wood', 'mine_copper', 'gather_dew_lotus', 'mine_iron', 'gather_jade_ginseng', 'mine_spirit_jade', 'cut_cloud_pine', 'gather_immortal_peach_blossom', 'mine_sky_mending_stone', 'cut_peach_wood', 'cut_world_tree_heartwood'],
  blackwindMarsh: ['gather_bloodvine', 'cut_ironwood', 'gather_spirit_grass', 'mine_iron', 'gather_dew_lotus', 'mine_spirit_vein', 'cut_spirit_wood', 'cut_blood_maple'],
  emberWastes: ['gather_flame_lily', 'mine_scorch_iron', 'cut_ember_wood', 'mine_black_iron', 'gather_earth_marrow', 'mine_earth_marrow', 'gather_ember_ginseng', 'gather_sunfire_chrysanthemum', 'mine_cinnabar', 'mine_sun_gold', 'cut_phoenix_parasol'],
  frostpeak: ['gather_frost_orchid', 'cut_frost_pine', 'mine_frost_jade', 'cut_cloud_pine', 'mine_thunder_crystal', 'gather_thunderwood', 'gather_snow_lotus', 'gather_starlight_dew_grass', 'mine_starsilver_ore', 'mine_moonsilver', 'mine_eternal_frost_iron', 'cut_lightning_jujube', 'cut_heaven_reaching_pine', 'cut_moon_laurel'],
  leviathanCoast: ['gather_dew_lotus', 'cut_ironwood', 'mine_spirit_vein', 'gather_dragon_blood', 'mine_golden_essence', 'mine_spirit_jade', 'gather_blood_jade_ginseng', 'mine_dragonvein_jade', 'cut_dragon_blood_tree', 'cut_fusang_wood'],
  soulValley: ['gather_soul_orchid', 'mine_spirit_jade', 'gather_earth_marrow', 'cut_cloud_pine', 'mine_earth_marrow', 'mine_spirit_vein', 'gather_moonshadow_grass', 'gather_bodhi_leaf', 'mine_primordial_crystal', 'mine_chaos_crystal', 'cut_ghost_willow', 'cut_soul_nurturing_wood', 'cut_jianmu_branch'],
  venomJungle: ['gather_jade_ginseng', 'cut_ironwood', 'gather_bloodvine', 'cut_spirit_wood', 'gather_thunderwood', 'mine_spirit_jade', 'gather_purple_lingzhi', 'mine_violet_gold_ore', 'cut_purple_bamboo', 'cut_golden_silk_nanmu', 'gather_nine_leaf_clover'],
  fallenBattlefield: ['mine_black_iron', 'mine_thunder_crystal', 'gather_dragon_blood', 'mine_golden_essence', 'cut_ember_wood', 'gather_soul_orchid', 'gather_coiling_dragon_root', 'gather_tribulation_lotus', 'mine_nether_iron', 'mine_starfall_iron', 'cut_iron_blood_cypress'],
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
];

export const SECRET_BY_ID: Record<string, SecretDef> = Object.fromEntries(SECRETS.map((s) => [s.id, s]));
