import type { ItemQty, LootEntry } from './types';
import { MONSTERS } from './combat';
import { vaultDungeons } from './roads';

// Dungeons: fixed gauntlets ending in a boss. See docs/SPEC.md (M3) §5.

export interface DungeonDef {
  id: string;
  name: string;
  icon: string;
  realmBand: string;
  description: string;
  monsters: string[];
  entryStones: number;
  chest: { stones: [number, number]; loot: LootEntry[] };
  firstClear: ItemQty[];
  /** A sealed vault (data/roads.ts): opened by this item, one used up for each run. */
  key?: string;
}

/** The stat key that counts clears of a dungeon on one martial path (achievement Three Ways to Get There). */
export const dungeonPathKey = (dungeonId: string, pathId: string) => `dungeonPath_${dungeonId}|${pathId}`;

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'wolfDen', name: 'Wolf King’s Den', icon: '🐺', realmBand: 'Qi Refining',
    description: 'Fight through the Moonshadow pack to the Wolf King’s lair.',
    monsters: ['greyWolf', 'greyWolf', 'greenSerpent', 'greenSerpent', 'moonshadowWolfKing'],
    entryStones: 50,
    chest: { stones: [150, 300], loot: [{ itemId: 'beast_core_1', min: 2, max: 3, chance: 1 }, { itemId: 'wolf_fang_charm', min: 1, max: 1, chance: 0.12 }, { itemId: 'tech_flowing_water', min: 1, max: 1, chance: 0.1 }, { itemId: 'dao_enlightenment_tea', min: 1, max: 1, chance: 0.3 }] },
    firstClear: [{ itemId: 'koi_scale_amulet', qty: 1 }],
  },
  {
    id: 'bloodMoonOutpost', name: 'Blood Moon Outpost', icon: '🌑', realmBand: 'Qi Refining – Foundation',
    description: 'A demonic sect outpost hidden in Blackwind Marsh, guarded by its crocodile king.',
    monsters: ['marshToad', 'bloodMoonDisciple', 'bloodMoonDisciple', 'blackwindPython', 'blackwaterCrocKing'],
    entryStones: 400,
    chest: { stones: [1000, 2000], loot: [{ itemId: 'beast_core_2', min: 1, max: 2, chance: 1 }, { itemId: 'tech_ten_thousand', min: 1, max: 1, chance: 0.08 }, { itemId: 'tech_vajra', min: 1, max: 1, chance: 0.08 }, { itemId: 'azure_steel_sword', min: 1, max: 1, chance: 0.1 }] },
    firstClear: [{ itemId: 'stele_rubbing', qty: 1 }],
  },
  {
    id: 'ghostKingTomb', name: 'Tomb of the Ghost King', icon: '💀', realmBand: 'Foundation',
    description: 'Descend beneath the Valley of Wailing Souls. Bring soul defence.',
    monsters: ['wailingGhost', 'wailingGhost', 'soulMoth', 'soulMoth', 'hollowArmor', 'ghostKing'],
    entryStones: 600,
    chest: { stones: [1200, 2400], loot: [{ itemId: 'soul_essence', min: 5, max: 8, chance: 1 }, { itemId: 'tech_soul_execution', min: 1, max: 1, chance: 0.12 }, { itemId: 'heart_calming_pill', min: 1, max: 1, chance: 0.3 }] },
    firstClear: [{ itemId: 'dao_seed_water', qty: 1 }],
  },
  {
    id: 'salamanderTomb', name: 'Salamander’s Ember Tomb', icon: '🦎', realmBand: 'Foundation – Core Formation',
    description: 'A sect ruin swallowed by magma, now the Blazing Salamander King’s nest.',
    monsters: ['emberScorpion', 'emberScorpion', 'scorchGolem', 'scorchGolem', 'ashenCultivator', 'salamanderKing'],
    entryStones: 2500,
    chest: { stones: [4000, 7000], loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 1 }, { itemId: 'salamander_flame', min: 1, max: 1, chance: 0.2 }, { itemId: 'manual_nine_suns', min: 1, max: 1, chance: 0.12 }] },
    firstClear: [{ itemId: 'earth_fire_seed', qty: 1 }],
  },
  {
    id: 'venomMotherNest', name: 'Nest of the Venom Mother', icon: '🕷️', realmBand: 'Foundation – Core Formation',
    description: 'The heart of the Myriad Venom Jungle.',
    monsters: ['venomFrog', 'venomFrog', 'guCentipede', 'guCentipede', 'jungleShaman', 'venomMother'],
    entryStones: 3000,
    chest: { stones: [5000, 8000], loot: [{ itemId: 'beast_core_3', min: 1, max: 2, chance: 1 }, { itemId: 'tech_venom_burst', min: 1, max: 1, chance: 0.12 }, { itemId: 'forging_golden_blood', min: 1, max: 1, chance: 0.03 }] },
    firstClear: [{ itemId: 'dao_seed_wood', qty: 1 }],
  },
  {
    id: 'fallenGodTomb', name: 'Tomb of the Fallen God', icon: '🗿', realmBand: 'Nascent Soul',
    description: 'March through a god’s undying legion to the corpse at its heart.',
    monsters: ['revenantSoldier', 'revenantSoldier', 'godbloodWraith', 'godbloodWraith', 'fallenGeneral', 'godCorpse'],
    entryStones: 60000,
    chest: { stones: [80000, 140000], loot: [{ itemId: 'beast_core_4', min: 2, max: 4, chance: 1 }, { itemId: 'nine_nether_flame', min: 1, max: 1, chance: 0.1 }, { itemId: 'manual_mountain_sea', min: 1, max: 1, chance: 0.2 }] },
    firstClear: [{ itemId: 'heavens_fortune_pendant', qty: 1 }, { itemId: 'hourglass_borrowed_years', qty: 1 }],
  },

  // Past Nascent Soul, one every two realms, each in the land its monsters already walk. Entry is
  // about seven of that realm's kills and the chest about ten to seventeen, as in the Fallen God's
  // tomb, so a run pays only if the whole gauntlet falls on one purse of vitality.
  {
    id: 'lastBellTower', name: 'Tower of the Last Bell', icon: '🔔', realmBand: 'Nascent Soul – Spirit Severing',
    description: 'Climb the cracked bell tower of the Sundered Monastery, past monks who never stopped praying, to the abbot who rang the last bell.',
    monsters: ['kneelingStatue', 'ashMonk', 'sutraMoth', 'incenseWraith', 'bellBrokenNovice', 'theLastAbbot'],
    entryStones: 80_000,
    chest: { stones: [110_000, 190_000], loot: [{ itemId: 'beast_core_4', min: 2, max: 4, chance: 1 }, { itemId: 'spirit_shard', min: 3, max: 6, chance: 1 }, { itemId: 'stele_rubbing', min: 1, max: 1, chance: 0.25 }, { itemId: 'bodhi_insight_pill', min: 1, max: 1, chance: 0.2 }] },
    firstClear: [{ itemId: 'dao_seed_sword', qty: 1 }],
  },
  {
    id: 'unwrittenLibrary', name: 'The Unwritten Library', icon: '📜', realmBand: 'Void Refinement – Body Integration',
    description: 'On the Void Margin stands a library of books nobody wrote. Read too long and you become what is missing from them.',
    monsters: ['namewind', 'unwrittenBeast', 'forgottenSwordSpirit', 'blankPage', 'edgeCrawler', 'theMarginItself'],
    entryStones: 1_400_000,
    chest: { stones: [2_000_000, 3_400_000], loot: [{ itemId: 'beast_core_4', min: 4, max: 6, chance: 1 }, { itemId: 'ascendant_marrow', min: 3, max: 6, chance: 1 }, { itemId: 'stele_rubbing', min: 1, max: 2, chance: 0.3 }, { itemId: 'nine_nether_flame', min: 1, max: 1, chance: 0.08 }] },
    firstClear: [{ itemId: 'dao_seed_strength', qty: 1 }],
  },
  {
    id: 'hallOfTheFallen', name: 'Hall of the Fallen Ascenders', icon: '⛩️', realmBand: 'Great Ascension – Earth Immortal',
    description: 'Behind the Ascension Gate, the ones heaven turned away still queue for a second try. Something above is waiting to see if you do better.',
    monsters: ['gateMoth', 'failedAscender', 'gateWarden', 'thresholdHound', 'halfAscended', 'theThingThatWaitsAbove'],
    entryStones: 20_000_000,
    chest: { stones: [29_000_000, 50_000_000], loot: [{ itemId: 'beast_core_5', min: 2, max: 4, chance: 1 }, { itemId: 'immortal_jade', min: 3, max: 6, chance: 1 }, { itemId: 'tribulation_lotus_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.05 }] },
    firstClear: [{ itemId: 'dao_seed_fire', qty: 1 }],
  },
  {
    id: 'jadeTribunal', name: 'The Jade Tribunal', icon: '⚖️', realmBand: 'Heaven Immortal – True Immortal',
    description: 'The Jade Court tries every cultivator who rises without leave. Fight your way to the bench and argue your case with the Marshal.',
    monsters: ['censorOfTheLedger', 'courtEnforcer', 'jadeGuardCaptain', 'courtScribe', 'jadeCraneImmortal', 'marshalOfTheJadeCourt'],
    entryStones: 300_000_000,
    chest: { stones: [420_000_000, 720_000_000], loot: [{ itemId: 'beast_core_5', min: 4, max: 6, chance: 1 }, { itemId: 'void_iron', min: 3, max: 6, chance: 1 }, { itemId: 'tribulation_lotus_pill', min: 1, max: 2, chance: 0.25 }, { itemId: 'heaven_defying_fruit', min: 1, max: 1, chance: 0.04 }] },
    firstClear: [{ itemId: 'dao_seed_earth', qty: 1 }],
  },
  {
    id: 'arenaUndefeated', name: 'Arena of the Undefeated', icon: '🏟️', realmBand: 'Golden Immortal – Immortal Lord',
    description: 'A sunken arena in the Golden Wastes where one champion has never lost. Everyone who tried is still in the stands, gilded.',
    monsters: ['goldBlindPilgrim', 'gildedRevenant', 'moltenTally', 'glassDuellist', 'sunSwornLion', 'theUndefeated'],
    entryStones: 4_300_000_000,
    chest: { stones: [6_000_000_000, 10_500_000_000], loot: [{ itemId: 'beast_core_6', min: 2, max: 4, chance: 1 }, { itemId: 'void_iron', min: 5, max: 9, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.08 }, { itemId: 'heaven_defying_fruit', min: 1, max: 1, chance: 0.05 }, { itemId: 'heaven_forge_flame', min: 1, max: 1, chance: 0.08 }] },
    firstClear: [{ itemId: 'dao_seed_lightning', qty: 1 }],
  },
  {
    id: 'agelessPalace', name: 'The Ageless Palace', icon: '👑', realmBand: 'Immortal King – Immortal Emperor',
    description: 'An Immortal King’s court on the Throne of Ages, where nobody has grown a day older in ten thousand years and nobody has been allowed to leave.',
    monsters: ['throneShadow', 'consortSBlade', 'agelessConcubine', 'borderHerald', 'skyHoundOfTheKing', 'anImmortalKing'],
    entryStones: 62_000_000_000,
    chest: { stones: [87_000_000_000, 150_000_000_000], loot: [{ itemId: 'beast_core_7', min: 2, max: 4, chance: 1 }, { itemId: 'dao_fragment', min: 3, max: 6, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.1 }, { itemId: 'heaven_defying_fruit', min: 1, max: 1, chance: 0.06 }, { itemId: 'heaven_forge_flame', min: 1, max: 1, chance: 0.1 }] },
    firstClear: [{ itemId: 'dao_seed_metal', qty: 1 }],
  },
  {
    id: 'worldTreeRoots', name: 'Beneath the World Tree', icon: '🌳', realmBand: 'Immortal Venerate – Dao Ancestor',
    description: 'Follow the root of the World Tree down into the Origin, past the first flame and the first beast, to an ancestor who remembers planting it.',
    monsters: ['rootOfTheWorldTree', 'keeperOfTheOrigin', 'echoOfAVenerate', 'firstFlame', 'firstBeast', 'aDaoAncestor'],
    entryStones: 1_000_000_000_000,
    chest: { stones: [1_400_000_000_000, 2_400_000_000_000], loot: [{ itemId: 'beast_core_8', min: 2, max: 4, chance: 1 }, { itemId: 'dao_fragment', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.12 }, { itemId: 'heaven_defying_fruit', min: 1, max: 1, chance: 0.08 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 2 }],
  },
  // Past Dao Ancestor (data/realms.ts, BEYOND).
  {
    id: 'throneStepsClimb', name: 'The Climb of the Throne Steps', icon: '🪑', realmBand: 'Dao Sovereign – Dao Emperor',
    description: 'Up the stair of thrones, one sitter at a time, to the sovereign who decides who goes further.',
    monsters: ['stepThroneSitter', 'bannerOfManyDaos', 'stairLion', 'dethronedSovereign', 'courtDragonOfTheSteps', 'theSovereignOfTheMiddleStep'],
    entryStones: 20_000_000_000_000,
    chest: { stones: [28_000_000_000_000, 48_000_000_000_000], loot: [{ itemId: 'dao_seal', min: 2, max: 4, chance: 1 }, { itemId: 'dao_fragment', min: 4, max: 8, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.15 }, { itemId: 'heaven_defying_fruit', min: 1, max: 1, chance: 0.1 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 2 }],
  },
  {
    id: 'whereRoadsEnd', name: 'Where the Roads End', icon: '⛰️', realmBand: 'Dao Emperor – Dao Supreme',
    description: 'Up past the last milestone, through the wind at the top of everything, to the Supreme waiting where every road stops.',
    monsters: ['roadSEndGuardian', 'lastMilestone', 'pinnacleWind', 'echoOfEveryMaster', 'summitPhoenix', 'theSupremeAtTheSummit'],
    entryStones: 300_000_000_000_000,
    chest: { stones: [420_000_000_000_000, 720_000_000_000_000], loot: [{ itemId: 'dao_seal', min: 4, max: 7, chance: 1 }, { itemId: 'dao_fragment', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.12 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'throughTheBrokenSky', name: 'Through the Broken Sky', icon: '🌩️', realmBand: 'Heavenly Transcendent – Fate Severing',
    description: 'Across a sky of broken rules, past the chains and the wardens still keeping them, to the last restriction left standing.',
    monsters: ['shatteredProhibition', 'chainOfHeaven', 'weightlessMountain', 'wardenOfTheOldOrder', 'freedTribulationBeast', 'theLastRestriction'],
    entryStones: 4_500_000_000_000_000,
    chest: { stones: [6_300_000_000_000_000, 10_800_000_000_000_000], loot: [{ itemId: 'severed_thread', min: 2, max: 4, chance: 1 }, { itemId: 'dao_seal', min: 4, max: 8, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.14 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'downTheRiverOutsideTime', name: 'Down the River Outside Time', icon: '⌛',
    realmBand: 'Fate Severing – Eternal Sovereign',
    description: 'Down the river beside time, through hours that never ended and days that already happened, to the sovereign who rules the hours that never come.',
    monsters: ['stoppedHour', 'agelessCarp', 'clocklessSentinel', 'eddyOfYesterdays', 'eternalHeron', 'theSovereignOfNoHours'],
    entryStones: 65_000_000_000_000_000,
    chest: { stones: [91_000_000_000_000_000, 156_000_000_000_000_000], loot: [{ itemId: 'severed_thread', min: 4, max: 7, chance: 1 }, { itemId: 'dao_seal', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.16 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'intoTheClayOfRealms', name: 'Into the Clay of Unmade Realms', icon: '🏺', realmBand: 'Primordial Monarch – Primordial Emperor',
    description: 'Across the clay plain, past the half-made realms and the hands still shaping them, to the potter who breaks what it does not like.',
    monsters: ['halfMadeRealm', 'clayGolemOfTheMakers', 'kilnSpirit', 'shapingHand', 'glazeSerpent', 'thePotterOfRealms'],
    entryStones: 9.4e17,
    chest: { stones: [1.3e18, 2.25e18], loot: [{ itemId: 'primordial_qi', min: 2, max: 4, chance: 1 }, { itemId: 'severed_thread', min: 4, max: 8, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.14 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'downToTheBottomOfChaos', name: 'Down to the Bottom of Chaos', icon: '🌊',
    realmBand: 'Primordial Emperor – Chaos Sovereign',
    description: 'Down through the sea of chaos, past the old perils breeding in it, to the faceless deep at the bottom.',
    monsters: ['chaosTide', 'broodOfTaotie', 'wingedQiongqi', 'unrulyTaowu', 'murkLeviathan', 'theFacelessDeep'],
    entryStones: 1.35e19,
    chest: { stones: [1.9e19, 3.25e19], loot: [{ itemId: 'primordial_qi', min: 4, max: 7, chance: 1 }, { itemId: 'severed_thread', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.16 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'acrossTheEdgeOfChaos', name: 'Across the Edge of Chaos', icon: '🗝️', realmBand: 'Chaos Emperor – Chaos Supreme',
    description: 'Along the ragged shore where chaos ends, past the things that guard it from both sides, to the warden who holds its key.',
    monsters: ['frayingChaos', 'edgeWalker', 'shorelineColossus', 'unmadeWyvern', 'sentinelOfBothSides', 'theWardenAtTheEdge'],
    entryStones: 1.94e20,
    chest: { stones: [2.7e20, 4.65e20], loot: [{ itemId: 'law_shard', min: 2, max: 4, chance: 1 }, { itemId: 'primordial_qi', min: 4, max: 8, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.14 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'toTheSpringOfOrigin', name: 'To the Spring of Origin', icon: '⛲',
    realmBand: 'Chaos Supreme – Origin Lord',
    description: 'Down to the spring everything began at, past the things that drink from it, to the one that has kept it since the first drop.',
    monsters: ['wellSpirit', 'originCrane', 'firstSpringSerpent', 'keeperOfBeginnings', 'newbornLaw', 'theWellkeeperOfOrigin'],
    entryStones: 2.8e21,
    chest: { stones: [3.9e21, 6.7e21], loot: [{ itemId: 'law_shard', min: 4, max: 7, chance: 1 }, { itemId: 'primordial_qi', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.16 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'throughTheSecondDawn', name: 'Through the Second Dawn', icon: '🌠', realmBand: 'Origin Sovereign – Origin Emperor',
    description: 'Across a universe being made beside the first, under two suns, to the first thing it ever made.',
    monsters: ['undecidedBeast', 'twinSunbird', 'newbornMountain', 'heraldOfTheSecondWorld', 'mirrorOfTheFirst', 'theFirstbornOfTheSecondWorld'],
    entryStones: 4.0e22,
    chest: { stones: [5.6e22, 9.6e22], loot: [{ itemId: 'genesis_spark', min: 2, max: 4, chance: 1 }, { itemId: 'law_shard', min: 4, max: 8, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.14 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'intoTheForgeOfGenesis', name: 'Into the Forge of Genesis', icon: '⚒️',
    realmBand: 'Origin Emperor – Genesis Supreme',
    description: 'Into the forge where universes are struck, past the smiths and the sparks, to the one who struck the first.',
    monsters: ['genesisSmith', 'wildGenesisSpark', 'anvilGuardian', 'bellowsOfCreation', 'quenchOfWorlds', 'theSmithOfTheFirstUniverse'],
    entryStones: 5.8e23,
    chest: { stones: [8.1e23, 1.39e24], loot: [{ itemId: 'genesis_spark', min: 4, max: 7, chance: 1 }, { itemId: 'law_shard', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.16 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'acrossTheGap', name: 'Across the Gap Between Universes', icon: '⚓', realmBand: 'Boundless Transcendent – Eternal Origin',
    description: 'Through the dark between one universe and the next, past the strays and the lost, to the keeper of the crossing.',
    monsters: ['crossingFerryman', 'strayStar', 'borderWyrm', 'lostTraveller', 'gapwing', 'theKeeperOfTheCrossing'],
    entryStones: 8.4e24,
    chest: { stones: [1.18e25, 2.0e25], loot: [{ itemId: 'boundless_mote', min: 2, max: 4, chance: 1 }, { itemId: 'genesis_spark', min: 4, max: 8, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.14 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'onToTheLastPage', name: 'On to the Last Page', icon: '⬛',
    realmBand: 'Eternal Origin – Nameless One',
    description: 'Across the last page of the Dao, through the names written and rubbed out, to the one that has none.',
    monsters: ['livingInk', 'erasedName', 'marginOfTheDao', 'wordlessBeast', 'finalStroke', 'theNameless'],
    entryStones: 1.2e26,
    chest: { stones: [1.7e26, 2.9e26], loot: [{ itemId: 'boundless_mote', min: 4, max: 7, chance: 1 }, { itemId: 'genesis_spark', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }, { itemId: 'heaven_defying_fruit', min: 1, max: 2, chance: 0.16 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'theLongFall',
    name: 'The Long Fall',
    icon: '⚫',
    realmBand: 'Void Walker – Abyssal Origin',
    description: 'Down through the floor of the Origin, past everything that sinks and everything that eats it, to the thing that has been looking up.',
    monsters: ['undertowOfBeing', 'firstHunger', 'worldBottomfeeder', 'paleAbyssal', 'pactBroker', 'theDepthThatLooksBack'],
    entryStones: 1.7e27,
    chest: { stones: [2.4e27, 4.1e27], loot: [{ itemId: 'abyss_pearl', min: 2, max: 4, chance: 1 }, { itemId: 'boundless_mote', min: 4, max: 8, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'theUnfinishedRoom',
    name: 'The Unfinished Room',
    icon: '🗿',
    realmBand: 'Unbound Existence – Beyond Creation',
    description: 'In through the workshop, past the trial pieces and the discarded suns, to the bench where the first thing was made.',
    monsters: ['trialPiece', 'discardedSun', 'livingClay', 'handOfTheMaker', 'mouldOfABeast', 'theFirstAttempt'],
    entryStones: 2.4e28,
    chest: { stones: [3.4e28, 5.8e28], loot: [{ itemId: 'abyss_pearl', min: 4, max: 7, chance: 1 }, { itemId: 'boundless_mote', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 3 }],
  },
  {
    id: 'theKeptSeat',
    name: 'The Kept Seat',
    icon: '♾️',
    realmBand: 'The Unwritten – True Eternity',
    description: 'Into the hour that stays, past everyone who sat down in it, to where something has kept you a seat.',
    monsters: ['seatedSage', 'unfallingLeaf', 'wornMountain', 'lastCandle', 'houndOfTheSameHour', 'theOneWhoStayed'],
    entryStones: 3.3e29,
    chest: { stones: [4.6e29, 7.9e29], loot: [{ itemId: 'unwritten_ink', min: 2, max: 4, chance: 1 }, { itemId: 'abyss_pearl', min: 6, max: 10, chance: 1 }, { itemId: 'immortal_peach_pill', min: 1, max: 1, chance: 0.25 }] },
    firstClear: [{ itemId: 'heaven_defying_fruit', qty: 4 }],
  },
];

/** A Treatise on the Crafts (O_foR_LiL_olD: something to read) in the chest, one clear in ten. */
export const TREATISE_ITEM = 'craft_treatise';
export const TREATISE_CHANCE = 0.1;

/**
 * The sealed vaults (roadmap stage 46, data/roads.ts), opened only by a sealed key. Kept apart from
 * DUNGEONS, which is the ladder of ordinary gauntlets every other system reads, deepest last.
 */
export const VAULT_DUNGEONS: DungeonDef[] = vaultDungeons(MONSTERS);

export const DUNGEON_BY_ID: Record<string, DungeonDef> = Object.fromEntries([...DUNGEONS, ...VAULT_DUNGEONS].map((d) => [d.id, d]));
export const DUNGEON_NEXT_ENEMY_SEC = 1;

/** Dungeons whose boss is this many realms above you are listed; deeper ones wait until you are close. */
export const DUNGEON_SHOWN_AHEAD = 2;

/** The drops a dungeon run can bring: its chest's and its lord's (a queued run stops on one, Kit 2026-12-06). */
export function dungeonDrops(dungeonId: string): string[] {
  const d = DUNGEON_BY_ID[dungeonId];
  if (!d) return [];
  return [...new Set([...d.chest.loot.map((l) => l.itemId), ...(MONSTERS[d.monsters[d.monsters.length - 1]]?.loot ?? []).map((l) => l.itemId)])];
}
