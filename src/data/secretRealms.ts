// Secret realms. See docs/SPEC.md (M5) §1–2.

export type FloorType = 'beast' | 'herbs' | 'treasure' | 'spring' | 'stele' | 'rival' | 'fork' | 'trap' | 'guardian';

/**
 * A trapped passage (docs/TRAPS-AND-WEATHER-PLAN.md; Adorian): answered by a stat, not luck. The blades
 * are dodged by evasion; the illusion is seen through by spiritual sense.
 */
export type TrapKind = 'blades' | 'illusion';
export const TRAPS: Record<TrapKind, { icon: string; title: string; text: string; stat: 'evasion' | 'sense'; answer: string; passed: string; sprung: string }> = {
  blades: {
    icon: '🗡️',
    title: 'A Hall of Blades',
    text: 'Blades swing out of the walls the length of the hall, faster than a mortal eye. Something glints at the far end.',
    stat: 'evasion',
    answer: 'Dodge through the blades',
    passed: 'You weave between the blades untouched.',
    sprung: 'A blade finds you halfway down the hall.',
  },
  illusion: {
    icon: '🌀',
    title: 'An Illusion Formation',
    text: 'The passage folds back on itself: walls where there are none, floor where there is a drop. Something real lies behind it.',
    stat: 'sense',
    answer: 'See through the illusion',
    passed: 'Your sense finds the true path through the false ones.',
    sprung: 'You step where the floor only seemed to be.',
  },
};
/** Forcing a way through a trap: no roll, this share of vitality, nothing found. */
export const TRAP_FORCE_DAMAGE = 0.33;
/** A trap's odds never go below or above these. */
export const TRAP_ODDS_MIN = 0.05;
export const TRAP_ODDS_MAX = 0.95;
/** An illusion: a sense margin this far over the realm's beasts lifts the odds from a half to near-certain. */
export const ILLUSION_MARGIN_SPAN = 600;
/** And each floor deeper asks this much more margin. */
export const ILLUSION_MARGIN_PER_FLOOR = 10;

export interface WeightedItem {
  itemId: string;
  min: number;
  max: number;
  weight: number;
}

export interface SecretRealmDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  minRealm: number;
  maxRealm: number;
  periodHours: number;
  openMinutes: number;
  offsetHours: number;
  /** One entry a day however often it opens: at whichever of the day's openings suits you. */
  oncePerDay?: boolean;
  floors: number;
  monsters: string[];
  guardian: string;
  herbs: WeightedItem[];
  treasures: WeightedItem[];
  guardianLoot: WeightedItem[];
  inheritance: WeightedItem[];
  /** A festival's realm (data/festivals.ts): open once a day while the festival lasts, and at no other time. */
  festival?: FestivalId;
  /** A Primordial Emperor's own realm (engine/systems/beyond.ts, ownRealmDef): open all day, entered once a day. */
  own?: boolean;
}

import { MONSTERS } from './combat';
import { daoFruitFor } from './daos';
import { FESTIVALS, type FestivalId } from './festivals';
import type { MonsterDef } from './types';

const w = (itemId: string, min: number, max: number, weight: number): WeightedItem => ({ itemId, min, max, weight });

export const SECRET_REALMS: SecretRealmDef[] = [
  {
    id: 'witheredBone', name: 'Withered Bone Secret Realm', icon: '🦴',
    description: 'The graveyard of a beast emperor, still thick with its qi. Only the weak may pass its seal.',
    minRealm: 0, maxRealm: 1, periodHours: 6, openMinutes: 90, offsetHours: 0, floors: 9,
    monsters: ['spiritRabbit', 'greyWolf', 'greenSerpent', 'ironbackBoar', 'rogueCultivator', 'marshToad'],
    guardian: 'moonshadowWolfKing',
    herbs: [w('dew_lotus', 3, 6, 3), w('bloodvine', 2, 4, 3), w('jade_ginseng', 1, 3, 2), w('hundred_year_ginseng', 1, 1, 1)],
    treasures: [w('dao_enlightenment_tea', 1, 2, 4), w('meridian_breaking_pill', 1, 1, 2), w('koi_scale_amulet', 1, 1, 2), w('stele_rubbing', 1, 1, 1), w('forging_iron_bone', 1, 1, 1), w('forging_jade_meridian', 1, 1, 1), w('heaven_defying_fruit', 1, 1, 0.5)],
    guardianLoot: [w('heaven_defying_fruit', 1, 1, 2), w('manual_azure_dragon', 1, 1, 1), w('forging_jade_meridian', 1, 1, 2), w('heavens_fortune_pendant', 1, 1, 2)],
    inheritance: [w('manual_azure_dragon', 1, 1, 2), w('manual_black_tortoise', 1, 1, 1), w('forging_iron_bone', 1, 1, 2), w('forging_jade_meridian', 1, 1, 2)],
  },
  {
    id: 'crimsonFlame', name: 'Crimson Flame Grotto', icon: '🔥',
    description: 'A cave of living magma where a fire phoenix once nested.',
    minRealm: 1, maxRealm: 2, periodHours: 8, openMinutes: 90, offsetHours: 2, floors: 12,
    monsters: ['blackwindPython', 'bloodMoonDisciple', 'emberScorpion', 'flameWisp', 'scorchGolem', 'venomFrog'],
    guardian: 'salamanderKing',
    herbs: [w('flame_lily', 3, 6, 3), w('ember_ginseng', 2, 4, 3), w('earth_marrow_root', 1, 3, 2), w('hundred_year_ginseng', 1, 2, 1)],
    treasures: [w('purity_refining_pill', 1, 2, 3), w('earth_fire_seed', 1, 1, 1), w('thunderwood_charm', 1, 1, 1), w('core_condensing_pill', 1, 1, 1), w('forging_sword_marrow', 1, 1, 1), w('manual_water_fire', 1, 1, 0.6), w('heaven_defying_fruit', 1, 1, 0.5)],
    guardianLoot: [w('manual_vermilion_bird', 1, 1, 1), w('salamander_flame', 1, 1, 2), w('heaven_defying_fruit', 1, 1, 2)],
    inheritance: [w('manual_vermilion_bird', 1, 1, 2), w('manual_sword_sovereign', 1, 1, 1), w('forging_thunder_body', 1, 1, 2), w('forging_sword_marrow', 1, 1, 2)],
  },
  {
    id: 'frozenSky', name: 'Frozen Sky Palace', icon: '🏔️',
    description: 'A palace frozen mid-battle at the roof of the world.',
    minRealm: 2, maxRealm: 3, periodHours: 12, openMinutes: 120, offsetHours: 5, floors: 15,
    monsters: ['frostWolf', 'thunderEagle', 'iceWraith', 'yetiElder', 'guCentipede', 'jungleShaman'],
    guardian: 'frostWyrm',
    herbs: [w('frost_orchid', 3, 6, 3), w('snow_lotus', 1, 3, 3), w('soul_calming_orchid', 1, 2, 2), w('moonshadow_grass', 1, 3, 2)],
    treasures: [w('thunder_warding_pill', 1, 2, 3), w('soul_condensation_pill', 1, 1, 1), w('dao_seed_water', 1, 1, 1), w('cold_soul_flame', 1, 1, 0.5), w('manual_metal_wood', 1, 1, 0.6), w('manual_three_talent', 1, 1, 0.3), w('heaven_defying_fruit', 1, 1, 0.7)],
    guardianLoot: [w('manual_black_tortoise', 1, 1, 1), w('manual_qilin_earth', 1, 1, 1), w('cold_soul_flame', 1, 1, 2), w('heaven_defying_fruit', 1, 1, 2), w('egg_qilin', 1, 1, 1)],
    inheritance: [w('manual_qilin_earth', 1, 1, 2), w('manual_black_tortoise', 1, 1, 2), w('forging_golden_blood', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 0.5)],
  },
  {
    id: 'immortalCave', name: 'Ancient Immortal’s Cave', icon: '🌌',
    description: 'The sealed abode of an immortal who ascended, or died trying.',
    // Twice a day so every time zone has an opening it can make; the same three hours open and one entry a day.
    minRealm: 3, maxRealm: 4, periodHours: 12, openMinutes: 90, offsetHours: 9, oncePerDay: true, floors: 18,
    monsters: ['tideSerpent', 'demonicElder', 'revenantSoldier', 'godbloodWraith'],
    guardian: 'fallenGeneral',
    herbs: [w('dragon_blood_grass', 2, 4, 3), w('soul_calming_orchid', 2, 3, 3), w('snow_lotus', 2, 3, 2), w('purple_lingzhi', 1, 2, 2)],
    treasures: [w('beast_core_4', 1, 2, 3), w('dao_seed_lightning', 1, 1, 1), w('dao_seed_sword', 1, 1, 1), w('nine_nether_flame', 1, 1, 0.4), w('heaven_defying_fruit', 1, 1, 1)],
    guardianLoot: [w('manual_primordial_chaos', 1, 1, 1), w('manual_sword_sovereign', 1, 1, 1), w('nine_nether_flame', 1, 1, 1), w('heaven_defying_fruit', 1, 2, 2), w('egg_qilin', 1, 1, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_sword_sovereign', 1, 1, 2), w('manual_vermilion_bird', 1, 1, 2)],
  },

  // The ranks above Nascent Soul. The four realms above stopped at Nascent Soul, and their seals
  // turn away anyone stronger, so a player who had not timed a visit before Spirit Severing could
  // never enter one again. These carry on up the ladder with no gap, each sealed to a band of
  // ranks like the first four, and filled from the high hunting grounds of the same ranks.
  {
    id: 'sunkenSutraLibrary', name: 'Sunken Sutra Library', icon: '📚',
    description: 'The library of the Sundered Monastery, which fell through the floor of the world and kept its shelves.',
    minRealm: 5, maxRealm: 7, periodHours: 12, openMinutes: 150, offsetHours: 1, floors: 18,
    monsters: ['bellBrokenNovice', 'sutraMoth', 'incenseWraith', 'severingWraith', 'galeRemnant', 'hollowWalker', 'blankPage', 'namewind'],
    guardian: 'theMarginItself',
    herbs: [w('beast_core_4', 1, 2, 3), w('spirit_shard', 1, 2, 3), w('part_sutraMoth', 1, 2, 2), w('part_blankPage', 1, 2, 2), w('ascendant_marrow', 1, 1, 1)],
    treasures: [w('gate_piercing_pill', 1, 1, 3), w('hg_6_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 1, 1), w('dao_seed_metal', 1, 1, 1), w('manual_moon_tide', 1, 1, 1), w('manual_thousand_edge', 1, 1, 1)],
    // The Qilin Cub's egg, as the two realms below this one have it: they are sealed to anyone past
    // Nascent Soul, and the egg had no other source, so a player who climbed past them could not
    // finish the spirit beasts.
    guardianLoot: [w('hg_6_charm', 1, 1, 2), w('manual_kiln_fire', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('manual_azure_dragon', 1, 1, 1), w('egg_qilin', 1, 1, 1.5)],
    inheritance: [w('manual_evergreen_pine', 1, 1, 2), w('manual_furnace_heart', 1, 1, 2), w('manual_rooted_mountain', 1, 1, 2), w('manual_moon_tide', 1, 1, 2), w('manual_thousand_edge', 1, 1, 2), w('manual_kiln_fire', 1, 1, 1)],
  },
  {
    id: 'firstAlchemistFurnace', name: 'Furnace of the First Alchemist', icon: '⚗️',
    description: 'Below the Nine Cauldron Vault, the furnace the nine were copied from. It has been lit since before medicine.',
    minRealm: 8, maxRealm: 10, periodHours: 12, openMinutes: 150, offsetHours: 4, floors: 20,
    monsters: ['furnaceGolem', 'pillRevenant', 'quicksilverPool', 'ninefoldFlame', 'tribulationRemnant', 'gateMoth', 'saltQilin', 'undertowSpirit'],
    guardian: 'wardenOfTheShore',
    herbs: [w('ascendant_marrow', 1, 2, 3), w('immortal_jade', 1, 1, 2), w('beast_core_5', 1, 1, 2), w('part_pillRevenant', 1, 2, 2), w('part_ninefoldFlame', 1, 2, 2)],
    treasures: [w('hg_8_pill', 1, 1, 3), w('hg_9_pill', 1, 1, 2), w('gate_piercing_pill', 1, 2, 2), w('heaven_defying_fruit', 1, 1, 1), w('dao_seed_fire', 1, 1, 1), w('immortal_peach_pill', 1, 1, 1)],
    guardianLoot: [w('hg_9_charm', 1, 1, 2), w('manual_vermilion_bird', 1, 1, 1), w('manual_furnace_heart', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2)],
    inheritance: [w('manual_vermilion_bird', 1, 1, 1), w('manual_black_tortoise', 1, 1, 1), w('manual_furnace_heart', 1, 1, 2), w('manual_kiln_fire', 1, 1, 2), w('manual_three_talent', 1, 1, 1)],
  },
  {
    id: 'jadeLedgerVault', name: 'Vault of the Jade Ledger', icon: '📒',
    description: 'Where the Jade Court keeps the record of every immortal, and every debt one of them still owes.',
    minRealm: 11, maxRealm: 13, periodHours: 12, openMinutes: 150, offsetHours: 7, floors: 22,
    monsters: ['courtEnforcer', 'censorOfTheLedger', 'courtScribe', 'petitionerWhoWaited', 'taxCollectorSShade', 'hollowMagistrate', 'glassDuellist', 'moltenTally'],
    guardian: 'theUndefeated',
    herbs: [w('void_iron', 1, 1, 3), w('beast_core_6', 1, 2, 3), w('part_censorOfTheLedger', 1, 2, 2), w('part_taxCollectorSShade', 1, 2, 2)],
    treasures: [w('hg_11_pill', 1, 1, 3), w('hg_13_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 1, 1), w('dao_seed_sword', 1, 1, 1), w('immortal_peach_pill', 1, 1, 1)],
    guardianLoot: [w('hg_13_charm', 1, 1, 2), w('manual_sword_sovereign', 1, 1, 1), w('manual_qilin_earth', 1, 1, 1), w('heaven_defying_fruit', 1, 2, 2)],
    inheritance: [w('manual_sword_sovereign', 1, 1, 1), w('manual_qilin_earth', 1, 1, 1), w('manual_thousand_edge', 1, 1, 2), w('manual_rooted_mountain', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 0.5)],
  },
  {
    id: 'veneratesTomb', name: 'Tomb of a Venerate', icon: '⚱️',
    description: 'A Venerate was buried here at the Origin, or set down to rest. Nobody is certain which, including the Venerate.',
    minRealm: 14, maxRealm: 17, periodHours: 12, openMinutes: 150, offsetHours: 10, floors: 24,
    monsters: ['domainSentinel', 'throneShadow', 'consortSBlade', 'trophyHallRevenant', 'snareOfNineSkies', 'echoOfAVenerate', 'unfinishedThought', 'witness'],
    guardian: 'aDaoAncestor',
    herbs: [w('dao_fragment', 1, 1, 3), w('beast_core_7', 1, 2, 2), w('beast_core_8', 1, 1, 2), w('part_echoOfAVenerate', 1, 2, 2), w('part_unfinishedThought', 1, 2, 2)],
    treasures: [w('hg_15_pill', 1, 1, 3), w('hg_17_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 1), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_lightning', 1, 1, 1)],
    guardianLoot: [w('hg_17_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('heaven_defying_fruit', 1, 2, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'throneOfMyriadDaos', name: 'Throne of Myriad Daos', icon: '🀄',
    description: 'A throne room the size of a world, where every Dao that ever knelt to a sovereign left something on the steps.',
    minRealm: 18, maxRealm: 20, periodHours: 12, openMinutes: 150, offsetHours: 2, floors: 26,
    monsters: ['kneelingDaoOfFire', 'unruledWind', 'alcoveWarden', 'stepThroneSitter', 'heraldOfTheStair', 'edictWraith', 'worldDaoSupplicant', 'suppressingSeal', 'pinnacleWind'],
    guardian: 'theEmperorOfAHundredWorlds',
    herbs: [w('dao_seal', 1, 1, 3), w('dao_fragment', 1, 2, 3), w('beast_core_8', 1, 2, 2), w('part_petitioningDao', 1, 2, 2), w('part_exiledDao', 1, 2, 2)],
    treasures: [w('hg_19_pill', 1, 1, 3), w('hg_20_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 1), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_20_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('heaven_defying_fruit', 1, 2, 2), w('dao_seal', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'tapestryOfSeveredFates', name: 'Tapestry of Severed Fates', icon: '🧵',
    description: 'A hall hung with every fate ever cut short, each tapestry ending in a frayed edge. Some of the edges are still moving.',
    minRealm: 21, maxRealm: 23, periodHours: 12, openMinutes: 150, offsetHours: 8, floors: 28,
    monsters: ['mendingThunder', 'tornDecree', 'shadeOfTheDefiant', 'chainOfHeaven', 'fallenConstellation', 'unboundStorm', 'threadSpinner', 'fateMoth', 'unwrittenLife', 'eddyOfYesterdays'],
    guardian: 'theWeaverOfAllFates',
    herbs: [w('severed_thread', 1, 1, 3), w('dao_seal', 1, 2, 3), w('dao_fragment', 1, 2, 2), w('part_knotOfDebts', 1, 2, 2), w('part_weightlessMountain', 1, 2, 2)],
    treasures: [w('hg_22_pill', 1, 1, 3), w('hg_23_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_23_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('heaven_defying_fruit', 1, 2, 2), w('severed_thread', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'furnaceOfPrimordialChaos', name: 'Furnace of Primordial Chaos', icon: '🌀',
    description: 'A furnace older than the first sky, still burning the chaos that universes are made from. Its floors go down into the fire, and the bottom of it is the bottom of the sea.',
    minRealm: 24, maxRealm: 26, periodHours: 12, openMinutes: 150, offsetHours: 10, floors: 30,
    monsters: ['unpartedQi', 'firstfireWisp', 'namelessForce', 'halfMadeRealm', 'kilnSpirit', 'discardedSky', 'chaosTide', 'murkLeviathan', 'sparkOfUnformedLaw', 'dreamOfAFirstStar'],
    guardian: 'theFacelessDeep',
    herbs: [w('primordial_qi', 1, 1, 3), w('severed_thread', 1, 2, 3), w('dao_seal', 1, 2, 2), w('part_primordialOx', 1, 2, 2), w('part_mouldOfAThousandWorlds', 1, 2, 2)],
    treasures: [w('hg_25_pill', 1, 1, 3), w('hg_26_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_26_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('egg_chaosHundun', 1, 1, 1), w('primordial_qi', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'hallOfUnwrittenLaws', name: 'Hall of Unwritten Laws', icon: '⚖️',
    description: 'A hall at the edge of chaos where the laws not yet set down wait their turn. Each floor is a law nobody has written, and each one is trying to be the first.',
    minRealm: 27, maxRealm: 29, periodHours: 12, openMinutes: 150, offsetHours: 6, floors: 32,
    monsters: ['freshSetLaw', 'lawlessWisp', 'heraldOfDecrees', 'frayingChaos', 'lastRipple', 'chaosEaterMoth', 'preformlessThing', 'seedOfALaw', 'firstEcho', 'newbornLaw'],
    guardian: 'theWardenAtTheEdge',
    herbs: [w('law_shard', 1, 1, 3), w('primordial_qi', 1, 2, 3), w('severed_thread', 1, 2, 2), w('part_chaosBull', 1, 2, 2), w('part_rootOfChaos', 1, 2, 2)],
    treasures: [w('hg_28_pill', 1, 1, 3), w('hg_29_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_29_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('egg_chaosQiongqi', 1, 1, 1), w('law_shard', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'archiveOfUnmadeWorlds', name: 'Archive of Unmade Worlds', icon: '📚',
    description: 'Every world that was made and then unmade, filed away floor by floor. The worlds on the lower floors have not forgiven anyone.',
    minRealm: 30, maxRealm: 32, periodHours: 12, openMinutes: 150, offsetHours: 3, floors: 34,
    monsters: ['rewrittenPrinciple', 'inkOfFirstThings', 'struckOutLaw', 'twinSunbird', 'upwardRain', 'dawnwingMoth', 'unmadeShape', 'shardOfAFormerSky', 'regretOfAMaker', 'wildGenesisSpark'],
    guardian: 'theUnmaker',
    herbs: [w('genesis_spark', 1, 1, 3), w('law_shard', 1, 2, 3), w('primordial_qi', 1, 2, 2), w('part_marginWyrm', 1, 2, 2), w('part_pileOfOldEpochs', 1, 2, 2)],
    treasures: [w('hg_31_pill', 1, 1, 3), w('hg_32_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_32_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('egg_chaosHundun', 1, 1, 1), w('genesis_spark', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'mirrorOfAllLives', name: 'Mirror of All Lives', icon: '🪞',
    description: 'A mirror as deep as every life ever lived. Each floor down shows an older one, and the oldest at the bottom looks back.',
    minRealm: 33, maxRealm: 35, periodHours: 12, openMinutes: 150, offsetHours: 11, floors: 36,
    monsters: ['doorlessRoom', 'causelessEffect', 'timelessHound', 'strayStar', 'echoOfAnotherWorld', 'gapwing', 'forgottenSelf', 'ancestralGhost', 'memoryOfADeath', 'erasedName'],
    guardian: 'theFirstOfYourLives',
    herbs: [w('boundless_mote', 1, 1, 3), w('genesis_spark', 1, 2, 3), w('law_shard', 1, 2, 2), w('part_spacelessGiant', 1, 2, 2), w('part_wheelGuardian', 1, 2, 2)],
    treasures: [w('hg_34_pill', 1, 1, 3), w('hg_35_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_35_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('egg_chaosTaowu', 1, 1, 1), w('boundless_mote', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'theBreachBetweenWorlds', name: 'Breach Between Worlds', icon: '🌌',
    description: 'A tear where two universes rubbed through. Each floor is a little further from either of them, and what lives there has stopped expecting callers.',
    minRealm: 36, maxRealm: 38, periodHours: 12, openMinutes: 150, offsetHours: 5, floors: 38,
    monsters: ['seamCrawler', 'starlessPike', 'hollowTide', 'roadlessWanderer', 'undertowOfBeing', 'paleAbyssal', 'pactBroker', 'slippedChain', 'unruledFlame', 'uncountedCat'],
    guardian: 'theLastBinding',
    herbs: [w('abyss_pearl', 1, 1, 3), w('boundless_mote', 1, 2, 3), w('genesis_spark', 1, 2, 2), w('part_stillbornWorld', 1, 2, 2), w('part_worldBottomfeeder', 1, 2, 2)],
    treasures: [w('hg_37_pill', 1, 1, 3), w('hg_38_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_38_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('egg_chaosTaowu', 1, 1, 1), w('abyss_pearl', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
  {
    id: 'theUnburnedDrafts', name: 'Unburned Drafts', icon: '📚',
    description: 'A library of every world that was tried and put aside. Each floor is an older one, and in the oldest the ink is still wet.',
    minRealm: 39, maxRealm: 41, periodHours: 12, openMinutes: 150, offsetHours: 9, floors: 40,
    monsters: ['trialPiece', 'discardedSun', 'mouldOfABeast', 'struckOutHero', 'crossedOutEnding', 'spreadingBlot', 'unlivedDay', 'handlessScribe', 'seatedSage', 'lastCandle'],
    guardian: 'theLastCorrection',
    herbs: [w('unwritten_ink', 1, 1, 3), w('abyss_pearl', 1, 2, 3), w('boundless_mote', 1, 2, 2), w('part_livingClay', 1, 2, 2), w('part_wornMountain', 1, 2, 2)],
    treasures: [w('hg_40_pill', 1, 1, 3), w('hg_41_pill', 1, 1, 2), w('heaven_defying_fruit', 1, 2, 2), w('immortal_peach_pill', 1, 1, 1), w('dao_seed_sword', 1, 1, 1)],
    guardianLoot: [w('hg_41_charm', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('egg_chaosTaowu', 1, 1, 1), w('unwritten_ink', 2, 3, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_five_elements', 1, 1, 1), w('manual_azure_dragon', 1, 1, 1), w('manual_kiln_fire', 1, 1, 2), w('manual_evergreen_pine', 1, 1, 2)],
  },
];

// Dao Fruit of each realm's grade in its treasure chambers, from Core Formation's realms up.
for (const r of SECRET_REALMS) if (r.maxRealm >= 3) r.treasures.push(w(daoFruitFor(r.minRealm), 1, 1, 2));
// And now and then a piece for the abode that no town sells (data/abodeRooms.ts): a pine in the early realms, a star in the later.
for (const r of SECRET_REALMS) r.treasures.push(w(r.minRealm < 5 ? 'furn_spiritPine' : 'furn_starFragment', 1, 1, 0.5));

/**
 * The festivals' realms, one for each band of the realms above so a festival is open to everyone:
 * the band's beasts, herbs and treasures, the festival's dish among them, and a guardian of the
 * festival's own as strong as the band's (FESTIVAL_GUARDIANS). They are kept out of SECRET_REALMS,
 * which lists the realms that open on their clock; the festival ones open on the calendar.
 */
export const FESTIVAL_REALMS: SecretRealmDef[] = [];
/** The festival guardians, kept out of MONSTERS so no bestiary, hunting ground or boss list finds them. */
export const FESTIVAL_GUARDIANS: Record<string, MonsterDef> = {};
for (const f of FESTIVALS) {
  SECRET_REALMS.forEach((base, i) => {
    const next = SECRET_REALMS[i + 1];
    const guardian = `festg_${f.id}_${i}`;
    FESTIVAL_GUARDIANS[guardian] = { ...MONSTERS[base.guardian], id: guardian, name: f.realm.guardian.name, icon: f.realm.guardian.icon, description: f.realm.guardian.description, loot: [], boss: true };
    FESTIVAL_REALMS.push({
      ...base,
      id: `fest_${f.id}_${i}`, name: f.realm.name, icon: f.realm.icon, description: f.realm.description,
      maxRealm: next ? next.minRealm - 1 : base.maxRealm,
      periodHours: 24, openMinutes: 24 * 60, offsetHours: 0,
      guardian,
      treasures: [...base.treasures, w(f.food.itemId, 1, 3, 4)],
      guardianLoot: [...base.guardianLoot, w(f.food.itemId, 2, 4, 2), w(f.keepsake.itemId, 1, 1, 1)],
      festival: f.id,
    });
  });
}

/** A beast of a secret realm: one of the world's, or a festival's guardian. */
export function realmBeast(id: string): MonsterDef {
  return MONSTERS[id] ?? FESTIVAL_GUARDIANS[id];
}

export const SECRET_REALM_BY_ID: Record<string, SecretRealmDef> = Object.fromEntries([...SECRET_REALMS, ...FESTIVAL_REALMS].map((r) => [r.id, r]));

export const FLOOR_WEIGHTS: Record<Exclude<FloorType, 'guardian'>, number> = {
  beast: 4,
  herbs: 2,
  treasure: 2,
  spring: 1,
  stele: 0.6,
  rival: 0.8,
  // A fork (the Soul Road, release 3): the way splits in two, each passage hiding the floor beyond it.
  fork: 1.2,
  // A trapped passage (docs/TRAPS-AND-WEATHER-PLAN.md), as common as a herb garden.
  trap: 2,
};

/** A fork's two passages, as the game names them. */
export const FORK_PASSAGES = ['the left passage', 'the right passage'] as const;
/** What a passage gives away, faintly, about the floor beyond it, once it is seen into. */
export const FORK_HINTS: Record<Exclude<FloorType, 'fork' | 'guardian'>, string> = {
  beast: 'something breathing in the dark',
  herbs: 'the green smell of spirit herbs',
  treasure: 'a sealed door, and dust nobody has walked in',
  spring: 'running water, and qi rising off it',
  stele: 'a stele humming with an old will',
  rival: 'another cultivator’s footprints',
  trap: 'scratches on the walls, and old bones',
};
/** The Soul Lamp's light, spent at a fork to see down one passage: this much Clarity. */
export const LAMP_CLARITY = 20;

export const SUPPLY_USES = 5;
export const SAFE_POINT_EVERY = 3;
export const MONSTER_SCALE_PER_FLOOR = 0.08;
export const GUARDIAN_SCALE = 1.5;
/**
 * How long a fight in a secret realm may run before it is called a loss. It was three minutes, and a
 * guardian with a deep well of vitality outlasted it: a player who beat the Ancient Immortal's Cave
 * guardian easily on the Combat page was shown 0% here, since it took seven minutes of plain strikes
 * and every one of them ran out of time. Half an hour: a fight you would win, you win.
 */
export const REALM_FIGHT_MAX_SEC = 1800;
export const STELE_MIN_FLOOR = 4;
export const ENTRY_MIN_HP_PCT = 0.5;
export const HERB_FAIL_DAMAGE = 0.15;
export const TRAP_DAMAGE = 0.25;
export const SPRING_HEAL = 0.4;
export const RIVAL_LOSS_DAMAGE = 0.3;
export const EXPULSION_INJURY_SEC = 1200;

/**
 * A realm's seal (mrityunjay's ask): with it you open that realm once a day whenever you like, and
 * even after you have outgrown it, so a realm missed while you climbed is not lost for good. Found
 * now and then in a dungeon's chest, one realm's seal at a time, and never taken from you.
 */
export const sealItemId = (realmId: string) => `seal_${realmId}`;
/** The chance a cleared dungeon's chest holds a seal you do not have yet. */
export const SEAL_DROP_CHANCE = 0.015;
