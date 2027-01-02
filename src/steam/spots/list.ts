// Every land's places and what is done at them, as drafts. NOTHING OF THE GAME MAY IMPORT THIS FILE: the engine knows only
// shipped.ts, which `node scripts/ship-spots.mjs` writes from here with the approved places and nothing else.
//
// When the owner has said yes to a place (docs/world-plan/read/<land>.md):
//   1. add its id to APPROVED below, one line;
//   2. run `node scripts/ship-spots.mjs`;
//   3. run `npm test -- src/steam/spots/gate.test.ts`.
// A word changed after the yes makes gate.test.ts fail, and needs a new yes before step 2 is done again.
//
// What wants something that has no yes yet is held back by itself, that piece alone, and comes by itself later (close.ts). Step 2 says
// what, for whom, and which yes would let most of it through.
import { ROOM_KINDS } from '../rooms/uses';
import type { RoomKind } from '../rooms/types';
import { DRAFTS } from '../tasks/drafts';
import type { Task } from '../tasks/types';
import { FLUTE, TUNES } from '../tunes';
import type { Tune } from '../tunes.types';
import type { Spot } from './types';
import { layOver, type Waiting } from './more/waiting/lay';
import { ROOM_DEFS } from '../rooms/more';
import { defsOf, emptyDefs } from '../works/defs';
import { DEF_LISTS } from '../works/types';
import { withMore } from '../works/merge';
import type { Defs, More } from '../works/types';

/** The places whose words the owner has read and said yes to. */
export const APPROVED: string[] = [
  'willowmere:tipsyHeron', // 24 December 2026, docs/world-plan/TIPSY-HERON-TO-READ.md
  'willowmere:gooseDroverAtNight', // 24 December 2026, docs/world-plan/GOOSE-DROVER-TO-READ.md
  // azureFoothills, 25 December 2026
  'azureFoothills:eighthPeaksFooting', 'azureFoothills:coldPineHollow', 'azureFoothills:halfwayKettle', 'azureFoothills:blueBowlKiln',
  'azureFoothills:witheredBoneGate', 'azureFoothills:yusBeeCliff', 'azureFoothills:azureGate', 'azureFoothills:azureShelves',
  'azureFoothills:azureInner', 'azureFoothills:azureSword', 'azureFoothills:azureCrafts', 'azureFoothills:azureTrial',
  'azureFoothills:azureSupreme', 'azureFoothills:azureSpur', 'azureFoothills:azureSeclusion', 'azureFoothills:townCloudrest',
  'azureFoothills:townRiverside', 'azureFoothills:townMerchant', 'azureFoothills:townFarming', 'azureFoothills:townHunter',
  'azureFoothills:townMountain', 'azureFoothills:townMining',
  // willowmere, 25 December 2026
  'willowmere:townWillowmere', 'willowmere:townReedLanding', 'willowmere:townPaddyford', 'willowmere:townDykeEnd',
  'willowmere:townMillrace', 'willowmere:townGoosewater', 'willowmere:shrineOfTheJoiningWaters', 'willowmere:twoLanternCrossing',
  'willowmere:heronwatch', 'willowmere:shrineOfTheWhisker', 'willowmere:roofsBelow', 'willowmere:ninePaddleLanding',
  'willowmere:whistlingCanes', 'willowmere:camphorThatRemembers', 'willowmere:hoofmarshStud', 'willowmere:thornappleHideout',
  'willowmere:lowWater', 'willowmere:rainCupSpring', 'willowmere:sluiceUnderTheDyke', 'willowmere:gooseBlueClayPits',
  // blackwindMarsh, 25 December 2026
  'blackwindMarsh:nineShadeLotusWater', 'blackwindMarsh:baskingBanks', 'blackwindMarsh:threeChimneys', 'blackwindMarsh:stubbornHollow',
  'blackwindMarsh:novicesStilts', 'blackwindMarsh:bloodPool', 'blackwindMarsh:bloodMoonOutpost', 'blackwindMarsh:eelLanternMarket',
  'blackwindMarsh:tombOfTheNinthSerpent', 'blackwindMarsh:bogIronDiggings', 'blackwindMarsh:dryBoot', 'blackwindMarsh:clearwaterEye',
  'blackwindMarsh:poisonEatersRaft', 'blackwindMarsh:stakeField', 'blackwindMarsh:ferrymensRopeShrine',
  'blackwindMarsh:whereTheWindIsBlack', 'blackwindMarsh:quietLoomHouse', 'blackwindMarsh:boatWithNoOars', 'blackwindMarsh:coldRow',
  'blackwindMarsh:otherLampwick', 'blackwindMarsh:moonGate', 'blackwindMarsh:moonIsland', 'blackwindMarsh:moonPiles',
  'blackwindMarsh:moonPool', 'blackwindMarsh:moonTower', 'blackwindMarsh:moonDuel', 'blackwindMarsh:moonInner',
  'blackwindMarsh:moonCourt', 'blackwindMarsh:townReedmoor', 'blackwindMarsh:townWickhamlet', 'blackwindMarsh:townCinnabarFord',
  'blackwindMarsh:townEelmarket',
  // thousandIsles, 25 December 2026
  'thousandIsles:unlitSteps', 'thousandIsles:keelrest', 'thousandIsles:houseOfTheQuietOar', 'thousandIsles:tideLockTomb',
  'thousandIsles:isleWithNoName', 'thousandIsles:lampNobodyLit', 'thousandIsles:lashedMarket', 'thousandIsles:ninePosts',
  'thousandIsles:tenThousandWings', 'thousandIsles:lung', 'thousandIsles:pearlStair', 'thousandIsles:schoolOfNineSails',
  'thousandIsles:lateBoat', 'thousandIsles:townPearlhaven', 'thousandIsles:townGoldsteps', 'thousandIsles:townNetmend',
  'thousandIsles:townLotusRing', 'thousandIsles:hollowRock',
  // leviathanCoast, 25 December 2026
  'leviathanCoast:shelteredGarden', 'leviathanCoast:driftrow', 'leviathanCoast:shipOnTheHill',
  'leviathanCoast:womanWhoFishesWithoutALine', 'leviathanCoast:weighingHouse', 'leviathanCoast:houseUnderThePines',
  'leviathanCoast:shedSkins', 'leviathanCoast:thirdTideCave', 'leviathanCoast:streetBehindTheGate', 'leviathanCoast:standingWater',
  'leviathanCoast:blueFireOnThePines', 'leviathanCoast:manWhoOwesABoat', 'leviathanCoast:townTidewatch', 'leviathanCoast:townRibstead',
  'leviathanCoast:townDewfield', 'leviathanCoast:townSaltgrass', 'leviathanCoast:townStoneshelf', 'leviathanCoast:townGullwatch',
  // emberWastes, 25 December 2026
  'emberWastes:pillTerraces', 'emberWastes:emberVents', 'emberWastes:salamandersEmberTomb', 'emberWastes:grottoDoor',
  'emberWastes:ashPaintersHouse', 'emberWastes:throat', 'emberWastes:warmSnowHermitage', 'emberWastes:ashCraneRookery',
  'emberWastes:barefootMile', 'emberWastes:ashenWanderersFire', 'emberWastes:twinBasinBaths', 'emberWastes:leeward',
  'emberWastes:falseLightShore', 'emberWastes:pillGate', 'emberWastes:pillSick', 'emberWastes:pillOuter', 'emberWastes:pillFurnaces',
  'emberWastes:pillTerrace', 'emberWastes:pillTesting', 'emberWastes:pillElders', 'emberWastes:pillVault', 'emberWastes:townCinderforge',
  'emberWastes:townSlagfoot', 'emberWastes:townCoolingFord', 'emberWastes:townEmberhook', 'emberWastes:townSaltash',
  // fallenBattlefield, 25 December 2026
  'fallenBattlefield:orderOfTheLevelGrave', 'fallenBattlefield:gravediggerGeneralsRows', 'fallenBattlefield:quarrelsEndFord',
  'fallenBattlefield:pangDrillYard', 'fallenBattlefield:pickersRow', 'fallenBattlefield:sappersTown', 'fallenBattlefield:parleyTable',
  'fallenBattlefield:strawArmy', 'fallenBattlefield:washingStone', 'fallenBattlefield:shrineOfBothArmies', 'fallenBattlefield:rollCall',
  'fallenBattlefield:letterCart', 'fallenBattlefield:secondPlanting', 'fallenBattlefield:dogsOfTheLeftWing',
  'fallenBattlefield:houseOfTheNinthWick', 'fallenBattlefield:townBannersRest', 'fallenBattlefield:townIronLine',
  'fallenBattlefield:townLastWell',
  // mirageSands, 25 December 2026
  'mirageSands:yongsha', 'mirageSands:secondOasis', 'mirageSands:nineChainKiln', 'mirageSands:redAwningPeople',
  'mirageSands:houseOfUnpouredGlass', 'mirageSands:sandReadersTower', 'mirageSands:duneThatRuns', 'mirageSands:coolCellar',
  'mirageSands:courtOfSmallFoxes', 'mirageSands:waterUnderTheSand', 'mirageSands:diggersCamp', 'mirageSands:townNinewells',
  'mirageSands:townPalmgate', 'mirageSands:townPottersShade', 'mirageSands:townGlasswind', 'mirageSands:townSaltferry',
  'mirageSands:townGreenEdge',
  // soulValley, 25 December 2026
  'soulValley:starGate', 'soulValley:starTerraces', 'soulValley:starCourt', 'soulValley:starGarden', 'soulValley:starWorks',
  'soulValley:starLibrary', 'soulValley:starMaster', 'soulValley:lampRoad', 'soulValley:lampOuter', 'soulValley:lampNames',
  'soulValley:lampInner', 'soulValley:lampCraft', 'soulValley:lampOrchids', 'soulValley:lampMirror', 'soulValley:lampNeedles',
  'soulValley:lampHead', 'soulValley:lampWard', 'soulValley:lampOld', 'soulValley:lanternVixenWood', 'soulValley:hallOfSmallNames',
  'soulValley:fieldOfStoppedArrows', 'soulValley:homesteadThatStayed', 'soulValley:spadeCamp', 'soulValley:moonOrchidCourt',
  'soulValley:wickhouse', 'soulValley:nettleGlen', 'soulValley:mothfall', 'soulValley:doorOfTheGhostKing',
  'soulValley:ninefoldArrayField', 'soulValley:soulKilns', 'soulValley:tombOfElevenSwords', 'soulValley:lastWarmRoom',
  'soulValley:needleLadder', 'soulValley:listenerOnTheNorthLip', 'soulValley:lipWhereNamesComeBack', 'soulValley:palewater',
  'soulValley:borrowersMarket', 'soulValley:houseOfDou', 'soulValley:townLanternRest', 'soulValley:townGorgeHead',
  'soulValley:townPlumbank', 'soulValley:townLampfold',
  // cloudpiercer, 25 December 2026
  'cloudpiercer:lowcloudLanding', 'cloudpiercer:stillrainMonastery', 'cloudpiercer:quSilkCourt', 'cloudpiercer:manOnTheLastStep',
  'cloudpiercer:secondCup', 'cloudpiercer:dewGarden', 'cloudpiercer:oldCloudsaddle', 'cloudpiercer:needleRoost',
  'cloudpiercer:apesWinery', 'cloudpiercer:leopardsThreeDoors', 'cloudpiercer:nineGaps', 'cloudpiercer:starNeedle',
  'cloudpiercer:cloudfall', 'cloudpiercer:fieldOfEmptyRobes', 'cloudpiercer:stairThatGoesDown', 'cloudpiercer:porterWithTheStove',
  'cloudpiercer:undercliff', 'cloudpiercer:sunkenStream', 'cloudpiercer:townCloudsaddle', 'cloudpiercer:townPinegate',
  'cloudpiercer:townSaddlefields', 'cloudpiercer:townStarsilver', 'cloudpiercer:townSeaward',
  // frostpeak, 25 December 2026
  'frostpeak:nineHundredthStep', 'frostpeak:fieldOfUnreturnedSwords', 'frostpeak:listeningBladeRetreat',
  'frostpeak:courtOfTheKangFamily', 'frostpeak:manWithThePaperUmbrella', 'frostpeak:lowthaw', 'frostpeak:threeBlanketHouse',
  'frostpeak:hollowOfTheXiong', 'frostpeak:painterOfOneMountain', 'frostpeak:monkeysBath', 'frostpeak:eldersLarder',
  'frostpeak:lotusSteps', 'frostpeak:templeOfTheFallingWater', 'frostpeak:redSnow', 'frostpeak:lastchimney', 'frostpeak:fourthWall',
  'frostpeak:blueThroat', 'frostpeak:rocsSill', 'frostpeak:politeToll', 'frostpeak:kiteJump', 'frostpeak:thunderTerrace',
  'frostpeak:doorOfTheFrozenSky', 'frostpeak:sledOfLittleBells', 'frostpeak:thunderFoot', 'frostpeak:thunderCells',
  'frostpeak:thunderIron', 'frostpeak:thunderBells', 'frostpeak:thunderGarden', 'frostpeak:thunderAbbot', 'frostpeak:thunderRods',
  'frostpeak:townFrostmarch', 'frostpeak:townPinewatch', 'frostpeak:townColdforge', 'frostpeak:townWarmwater', 'frostpeak:townSnowmelt',
  // redDust, 25 December 2026
  'redDust:bittersweetVale', 'redDust:compassThatWillNotSettle', 'redDust:hollowReedCamp', 'redDust:lastCoolWell', 'redDust:twinRopes',
  'redDust:ironAbacusHall', 'redDust:zhuoFamilyVinegarCourt', 'redDust:winterFursCamp', 'redDust:arrowOrchard', 'redDust:redOrgan',
  'redDust:honestThieves', 'redDust:dryAqueduct', 'redDust:templeOfUndeliveredLetters', 'redDust:mapMendersRoof',
  'redDust:tombOfTheTollSaint', 'redDust:dustwheelCircle', 'redDust:widowGourdsMelonField', 'redDust:dustDevilsParliament',
  'redDust:fordkeepersRest', 'redDust:underArchMarket', 'redDust:townRedDustCity', 'redDust:townOchreWells', 'redDust:townMapleford',
  'redDust:townKilnrow', 'redDust:townCinnabarCut', 'redDust:townSaltgate', 'redDust:townCaravanRest',
  // kunlun, 25 December 2026
  'kunlun:douIronWoolClan', 'kunlun:unswornHouse', 'kunlun:ropeBasketLibrary', 'kunlun:shrineToWhoeverIsNext', 'kunlun:wellDiggersHouse',
  'kunlun:backPracticeCourt', 'kunlun:woodThatLiesDown', 'kunlun:westDoor', 'kunlun:struckTable', 'kunlun:sealedAbode',
  'kunlun:nightWinch', 'kunlun:boneShelf', 'kunlun:ramWithTheMedicineBag', 'kunlun:brineSpring', 'kunlun:townRamstone',
  'kunlun:townHornfold', 'kunlun:townUnderfall', 'kunlun:townSeafoot',
  // ghostlightFens, 25 December 2026
  'ghostlightFens:hallOfLevelWater', 'ghostlightFens:marketOfTheSnuffedLamp', 'ghostlightFens:whitepan', 'ghostlightFens:eelward',
  'ghostlightFens:conventOfWrittenNames', 'ghostlightFens:warmPan', 'ghostlightFens:barrowThatFloats', 'ghostlightFens:dryFoot',
  'ghostlightFens:unlitQuarter', 'ghostlightFens:craneFlats', 'ghostlightFens:candleCellar', 'ghostlightFens:reedWalkersLine',
  'ghostlightFens:grandfatherPeatsFarm', 'ghostlightFens:studyOnElevenPosts', 'ghostlightFens:paperProcession',
  'ghostlightFens:townLampwick', 'ghostlightFens:townPaleford', 'ghostlightFens:townTallowEnd', 'ghostlightFens:townLastLight',
  // southernWilds, 25 December 2026
  'southernWilds:tentsOfLongGrass', 'southernWilds:herdersCount', 'southernWilds:brokenOathCove', 'southernWilds:drumHoles',
  'southernWilds:shellbackStrand', 'southernWilds:hallOfSharedBreath', 'southernWilds:rootSagesTree', 'southernWilds:silentSawyard',
  'southernWilds:upperleaf', 'southernWilds:cordsEnd', 'southernWilds:galleryOfHands', 'southernWilds:swallowingGreen',
  'southernWilds:honeyglassBank', 'southernWilds:walkingGrove', 'southernWilds:barrowOfTheWoodsBride', 'southernWilds:honeyHunters',
  'southernWilds:oysterRacks', 'southernWilds:townRedcordWatch', 'southernWilds:townCordhaven', 'southernWilds:townReedmere',
  // venomJungle, 25 December 2026
  'venomJungle:beastGate', 'venomJungle:beastCamp', 'venomJungle:beastKennels', 'venomJungle:beastTrack', 'venomJungle:beastJars',
  'venomJungle:beastTrees', 'venomJungle:beastHead', 'venomJungle:beastPerch', 'venomJungle:townNineleaf', 'venomJungle:townFernwater',
  'venomJungle:townMistpen', 'venomJungle:townSaltvine', 'venomJungle:rustwater', 'venomJungle:envoysTomb', 'venomJungle:haft',
  'venomJungle:thornfold', 'venomJungle:windmaneFlats', 'venomJungle:ninthJarHouse', 'venomJungle:ropewater',
  'venomJungle:oldHundredPoisonsHut', 'venomJungle:stranglerCourt', 'venomJungle:greenEye', 'venomJungle:lastDryBed',
  'venomJungle:loomTrees', 'venomJungle:leechDoctorsOfTanglehouse', 'venomJungle:greenEar', 'venomJungle:verdigrisCut',
  'venomJungle:templeOfTheKindSerpent', 'venomJungle:stillWood', 'venomJungle:highLoosetop', 'venomJungle:saltFrogFarm',
  'venomJungle:hundredDrips', 'venomJungle:tombWithItsDoorOutside', 'venomJungle:mothMarket', 'venomJungle:walkingMedicineCart',
  'venomJungle:glowingRain',
];

/**
 * The places whose SECOND layer they have said yes to as well (more/<land>.ts, docs/world-plan/improve/HOW.md). What a place got first
 * can be in the game without it, word for word as it was read; the second never without the first.
 */
export const APPROVED_MORE: string[] = [
  // azureFoothills, 25 December 2026
  'azureFoothills:eighthPeaksFooting', 'azureFoothills:coldPineHollow', 'azureFoothills:halfwayKettle', 'azureFoothills:blueBowlKiln',
  'azureFoothills:witheredBoneGate', 'azureFoothills:yusBeeCliff', 'azureFoothills:azureGate', 'azureFoothills:azureShelves',
  'azureFoothills:azureInner', 'azureFoothills:azureSword', 'azureFoothills:azureCrafts', 'azureFoothills:azureTrial',
  'azureFoothills:azureSupreme', 'azureFoothills:azureSpur', 'azureFoothills:azureSeclusion', 'azureFoothills:townCloudrest',
  'azureFoothills:townRiverside', 'azureFoothills:townMerchant', 'azureFoothills:townFarming', 'azureFoothills:townHunter',
  'azureFoothills:townMountain', 'azureFoothills:townMining',
  // willowmere, 25 December 2026
  'willowmere:tipsyHeron', 'willowmere:gooseDroverAtNight', 'willowmere:shrineOfTheJoiningWaters', 'willowmere:twoLanternCrossing',
  'willowmere:heronwatch', 'willowmere:shrineOfTheWhisker', 'willowmere:roofsBelow', 'willowmere:ninePaddleLanding',
  'willowmere:whistlingCanes', 'willowmere:camphorThatRemembers', 'willowmere:hoofmarshStud', 'willowmere:thornappleHideout',
  'willowmere:lowWater', 'willowmere:rainCupSpring', 'willowmere:sluiceUnderTheDyke', 'willowmere:gooseBlueClayPits',
  'willowmere:townWillowmere', 'willowmere:townReedLanding', 'willowmere:townPaddyford', 'willowmere:townDykeEnd',
  'willowmere:townMillrace', 'willowmere:townGoosewater',
  // blackwindMarsh, 25 December 2026
  'blackwindMarsh:nineShadeLotusWater', 'blackwindMarsh:baskingBanks', 'blackwindMarsh:threeChimneys', 'blackwindMarsh:stubbornHollow',
  'blackwindMarsh:novicesStilts', 'blackwindMarsh:bloodPool', 'blackwindMarsh:bloodMoonOutpost', 'blackwindMarsh:eelLanternMarket',
  'blackwindMarsh:tombOfTheNinthSerpent', 'blackwindMarsh:bogIronDiggings', 'blackwindMarsh:dryBoot', 'blackwindMarsh:clearwaterEye',
  'blackwindMarsh:poisonEatersRaft', 'blackwindMarsh:stakeField', 'blackwindMarsh:ferrymensRopeShrine',
  'blackwindMarsh:whereTheWindIsBlack', 'blackwindMarsh:quietLoomHouse', 'blackwindMarsh:boatWithNoOars', 'blackwindMarsh:coldRow',
  'blackwindMarsh:otherLampwick', 'blackwindMarsh:moonGate', 'blackwindMarsh:moonIsland', 'blackwindMarsh:moonPiles',
  'blackwindMarsh:moonPool', 'blackwindMarsh:moonTower', 'blackwindMarsh:moonDuel', 'blackwindMarsh:moonInner',
  'blackwindMarsh:moonCourt', 'blackwindMarsh:townReedmoor', 'blackwindMarsh:townWickhamlet', 'blackwindMarsh:townCinnabarFord',
  'blackwindMarsh:townEelmarket',
  // thousandIsles, 25 December 2026
  'thousandIsles:unlitSteps', 'thousandIsles:keelrest', 'thousandIsles:houseOfTheQuietOar', 'thousandIsles:tideLockTomb',
  'thousandIsles:isleWithNoName', 'thousandIsles:lampNobodyLit', 'thousandIsles:lashedMarket', 'thousandIsles:ninePosts',
  'thousandIsles:tenThousandWings', 'thousandIsles:lung', 'thousandIsles:pearlStair', 'thousandIsles:schoolOfNineSails',
  'thousandIsles:lateBoat', 'thousandIsles:townPearlhaven', 'thousandIsles:townGoldsteps', 'thousandIsles:townNetmend',
  'thousandIsles:townLotusRing',
  // leviathanCoast, 25 December 2026
  'leviathanCoast:shelteredGarden', 'leviathanCoast:driftrow', 'leviathanCoast:shipOnTheHill',
  'leviathanCoast:womanWhoFishesWithoutALine', 'leviathanCoast:weighingHouse', 'leviathanCoast:houseUnderThePines',
  'leviathanCoast:shedSkins', 'leviathanCoast:thirdTideCave', 'leviathanCoast:streetBehindTheGate', 'leviathanCoast:standingWater',
  'leviathanCoast:blueFireOnThePines', 'leviathanCoast:manWhoOwesABoat', 'leviathanCoast:townTidewatch', 'leviathanCoast:townRibstead',
  'leviathanCoast:townDewfield', 'leviathanCoast:townSaltgrass', 'leviathanCoast:townStoneshelf', 'leviathanCoast:townGullwatch',
  // emberWastes, 25 December 2026
  'emberWastes:pillTerraces', 'emberWastes:emberVents', 'emberWastes:salamandersEmberTomb', 'emberWastes:grottoDoor',
  'emberWastes:ashPaintersHouse', 'emberWastes:throat', 'emberWastes:warmSnowHermitage', 'emberWastes:ashCraneRookery',
  'emberWastes:barefootMile', 'emberWastes:ashenWanderersFire', 'emberWastes:twinBasinBaths', 'emberWastes:leeward',
  'emberWastes:falseLightShore', 'emberWastes:pillGate', 'emberWastes:pillSick', 'emberWastes:pillOuter', 'emberWastes:pillFurnaces',
  'emberWastes:pillTerrace', 'emberWastes:pillTesting', 'emberWastes:pillElders', 'emberWastes:pillVault', 'emberWastes:townCinderforge',
  'emberWastes:townSlagfoot', 'emberWastes:townCoolingFord', 'emberWastes:townEmberhook', 'emberWastes:townSaltash',
  // fallenBattlefield, 25 December 2026
  'fallenBattlefield:orderOfTheLevelGrave', 'fallenBattlefield:gravediggerGeneralsRows', 'fallenBattlefield:quarrelsEndFord',
  'fallenBattlefield:pangDrillYard', 'fallenBattlefield:pickersRow', 'fallenBattlefield:sappersTown', 'fallenBattlefield:parleyTable',
  'fallenBattlefield:strawArmy', 'fallenBattlefield:washingStone', 'fallenBattlefield:shrineOfBothArmies', 'fallenBattlefield:rollCall',
  'fallenBattlefield:letterCart', 'fallenBattlefield:secondPlanting', 'fallenBattlefield:dogsOfTheLeftWing',
  'fallenBattlefield:houseOfTheNinthWick', 'fallenBattlefield:townBannersRest', 'fallenBattlefield:townIronLine',
  'fallenBattlefield:townLastWell',
  // mirageSands, 25 December 2026
  'mirageSands:yongsha', 'mirageSands:secondOasis', 'mirageSands:nineChainKiln', 'mirageSands:redAwningPeople',
  'mirageSands:houseOfUnpouredGlass', 'mirageSands:sandReadersTower', 'mirageSands:duneThatRuns', 'mirageSands:coolCellar',
  'mirageSands:courtOfSmallFoxes', 'mirageSands:waterUnderTheSand', 'mirageSands:diggersCamp', 'mirageSands:townNinewells',
  'mirageSands:townPalmgate', 'mirageSands:townPottersShade', 'mirageSands:townGlasswind', 'mirageSands:townSaltferry',
  'mirageSands:townGreenEdge',
  // soulValley, 25 December 2026
  'soulValley:lanternVixenWood', 'soulValley:hallOfSmallNames', 'soulValley:fieldOfStoppedArrows', 'soulValley:homesteadThatStayed',
  'soulValley:spadeCamp', 'soulValley:moonOrchidCourt', 'soulValley:wickhouse', 'soulValley:nettleGlen', 'soulValley:mothfall',
  'soulValley:doorOfTheGhostKing', 'soulValley:ninefoldArrayField', 'soulValley:soulKilns', 'soulValley:tombOfElevenSwords',
  'soulValley:lastWarmRoom', 'soulValley:needleLadder', 'soulValley:listenerOnTheNorthLip', 'soulValley:lipWhereNamesComeBack',
  'soulValley:palewater', 'soulValley:borrowersMarket', 'soulValley:houseOfDou', 'soulValley:starGate', 'soulValley:starTerraces',
  'soulValley:starCourt', 'soulValley:starGarden', 'soulValley:starWorks', 'soulValley:starLibrary', 'soulValley:starMaster',
  'soulValley:lampRoad', 'soulValley:lampOuter', 'soulValley:lampNames', 'soulValley:lampInner', 'soulValley:lampCraft',
  'soulValley:lampOrchids', 'soulValley:lampMirror', 'soulValley:lampNeedles', 'soulValley:lampHead', 'soulValley:lampWard',
  'soulValley:lampOld', 'soulValley:townLanternRest', 'soulValley:townGorgeHead', 'soulValley:townPlumbank', 'soulValley:townLampfold',
  // cloudpiercer, 25 December 2026
  'cloudpiercer:lowcloudLanding', 'cloudpiercer:stillrainMonastery', 'cloudpiercer:quSilkCourt', 'cloudpiercer:manOnTheLastStep',
  'cloudpiercer:secondCup', 'cloudpiercer:dewGarden', 'cloudpiercer:oldCloudsaddle', 'cloudpiercer:needleRoost',
  'cloudpiercer:apesWinery', 'cloudpiercer:leopardsThreeDoors', 'cloudpiercer:nineGaps', 'cloudpiercer:starNeedle',
  'cloudpiercer:cloudfall', 'cloudpiercer:fieldOfEmptyRobes', 'cloudpiercer:stairThatGoesDown', 'cloudpiercer:porterWithTheStove',
  'cloudpiercer:undercliff', 'cloudpiercer:sunkenStream', 'cloudpiercer:townCloudsaddle', 'cloudpiercer:townPinegate',
  'cloudpiercer:townSaddlefields', 'cloudpiercer:townStarsilver', 'cloudpiercer:townSeaward',
  // frostpeak, 25 December 2026
  'frostpeak:nineHundredthStep', 'frostpeak:fieldOfUnreturnedSwords', 'frostpeak:listeningBladeRetreat',
  'frostpeak:courtOfTheKangFamily', 'frostpeak:manWithThePaperUmbrella', 'frostpeak:lowthaw', 'frostpeak:threeBlanketHouse',
  'frostpeak:hollowOfTheXiong', 'frostpeak:painterOfOneMountain', 'frostpeak:monkeysBath', 'frostpeak:eldersLarder',
  'frostpeak:lotusSteps', 'frostpeak:templeOfTheFallingWater', 'frostpeak:redSnow', 'frostpeak:lastchimney', 'frostpeak:fourthWall',
  'frostpeak:blueThroat', 'frostpeak:rocsSill', 'frostpeak:politeToll', 'frostpeak:kiteJump', 'frostpeak:thunderTerrace',
  'frostpeak:doorOfTheFrozenSky', 'frostpeak:sledOfLittleBells', 'frostpeak:thunderFoot', 'frostpeak:thunderCells',
  'frostpeak:thunderIron', 'frostpeak:thunderBells', 'frostpeak:thunderGarden', 'frostpeak:thunderAbbot', 'frostpeak:thunderRods',
  'frostpeak:townFrostmarch', 'frostpeak:townPinewatch', 'frostpeak:townColdforge', 'frostpeak:townWarmwater', 'frostpeak:townSnowmelt',
  // redDust, 25 December 2026
  'redDust:bittersweetVale', 'redDust:compassThatWillNotSettle', 'redDust:hollowReedCamp', 'redDust:lastCoolWell', 'redDust:twinRopes',
  'redDust:ironAbacusHall', 'redDust:zhuoFamilyVinegarCourt', 'redDust:winterFursCamp', 'redDust:arrowOrchard', 'redDust:redOrgan',
  'redDust:honestThieves', 'redDust:dryAqueduct', 'redDust:templeOfUndeliveredLetters', 'redDust:mapMendersRoof',
  'redDust:tombOfTheTollSaint', 'redDust:dustwheelCircle', 'redDust:widowGourdsMelonField', 'redDust:dustDevilsParliament',
  'redDust:fordkeepersRest', 'redDust:underArchMarket', 'redDust:townRedDustCity', 'redDust:townOchreWells', 'redDust:townMapleford',
  'redDust:townKilnrow', 'redDust:townCinnabarCut', 'redDust:townSaltgate', 'redDust:townCaravanRest',
  // kunlun, 25 December 2026
  'kunlun:douIronWoolClan', 'kunlun:unswornHouse', 'kunlun:ropeBasketLibrary', 'kunlun:shrineToWhoeverIsNext', 'kunlun:wellDiggersHouse',
  'kunlun:backPracticeCourt', 'kunlun:woodThatLiesDown', 'kunlun:westDoor', 'kunlun:struckTable', 'kunlun:sealedAbode',
  'kunlun:nightWinch', 'kunlun:boneShelf', 'kunlun:ramWithTheMedicineBag', 'kunlun:brineSpring', 'kunlun:townRamstone',
  'kunlun:townHornfold', 'kunlun:townUnderfall', 'kunlun:townSeafoot',
  // ghostlightFens, 25 December 2026
  'ghostlightFens:hallOfLevelWater', 'ghostlightFens:marketOfTheSnuffedLamp', 'ghostlightFens:whitepan', 'ghostlightFens:eelward',
  'ghostlightFens:conventOfWrittenNames', 'ghostlightFens:warmPan', 'ghostlightFens:barrowThatFloats', 'ghostlightFens:dryFoot',
  'ghostlightFens:unlitQuarter', 'ghostlightFens:craneFlats', 'ghostlightFens:candleCellar', 'ghostlightFens:reedWalkersLine',
  'ghostlightFens:grandfatherPeatsFarm', 'ghostlightFens:studyOnElevenPosts', 'ghostlightFens:paperProcession',
  'ghostlightFens:townLampwick', 'ghostlightFens:townPaleford', 'ghostlightFens:townTallowEnd', 'ghostlightFens:townLastLight',
  // southernWilds, 25 December 2026
  'southernWilds:tentsOfLongGrass', 'southernWilds:herdersCount', 'southernWilds:brokenOathCove', 'southernWilds:drumHoles',
  'southernWilds:shellbackStrand', 'southernWilds:hallOfSharedBreath', 'southernWilds:rootSagesTree', 'southernWilds:silentSawyard',
  'southernWilds:upperleaf', 'southernWilds:cordsEnd', 'southernWilds:galleryOfHands', 'southernWilds:swallowingGreen',
  'southernWilds:honeyglassBank', 'southernWilds:walkingGrove', 'southernWilds:barrowOfTheWoodsBride', 'southernWilds:honeyHunters',
  'southernWilds:oysterRacks', 'southernWilds:townRedcordWatch', 'southernWilds:townCordhaven', 'southernWilds:townReedmere',
  // venomJungle, 25 December 2026
  'venomJungle:rustwater', 'venomJungle:envoysTomb', 'venomJungle:haft', 'venomJungle:thornfold', 'venomJungle:windmaneFlats',
  'venomJungle:ninthJarHouse', 'venomJungle:ropewater', 'venomJungle:oldHundredPoisonsHut', 'venomJungle:stranglerCourt',
  'venomJungle:greenEye', 'venomJungle:lastDryBed', 'venomJungle:loomTrees', 'venomJungle:leechDoctorsOfTanglehouse',
  'venomJungle:greenEar', 'venomJungle:verdigrisCut', 'venomJungle:templeOfTheKindSerpent', 'venomJungle:stillWood',
  'venomJungle:highLoosetop', 'venomJungle:saltFrogFarm', 'venomJungle:hundredDrips', 'venomJungle:tombWithItsDoorOutside',
  'venomJungle:mothMarket', 'venomJungle:walkingMedicineCart', 'venomJungle:glowingRain', 'venomJungle:beastGate',
  'venomJungle:beastCamp', 'venomJungle:beastKennels', 'venomJungle:beastTrack', 'venomJungle:beastJars', 'venomJungle:beastTrees',
  'venomJungle:beastHead', 'venomJungle:beastPerch', 'venomJungle:townNineleaf', 'venomJungle:townFernwater', 'venomJungle:townMistpen',
  'venomJungle:townSaltvine',
];

/**
 * The days whose words they have said yes to, by their ids (living/drafts/events.ts, read in docs/world-plan/read/livingWorld.md).
 * One goes into the game only with a yes to its place as well.
 */
export const APPROVED_EVENTS: string[] = [
  // azureFoothills, 25 December 2026
  'riddleStreet', 'kilnDay', 'weighDay',
  // willowmere, 25 December 2026
  'raceDay', 'ricePackets', 'waterLamps',
  // blackwindMarsh, 25 December 2026
  'stakeRace', 'emptyFerry', 'reedmoorMarket',
  // thousandIsles, 25 December 2026
  'launchDay', 'classRace', 'pearlMorning',
  // leviathanCoast, 25 December 2026
  'frameDay', 'crewAboard', 'fishMorning',
  // emberWastes, 25 December 2026
  'contestDay', 'leavingMorning', 'firstLeaf',
  // fallenBattlefield, 25 December 2026
  'sweepingDay', 'quarrelDay', 'oneCake',
  // mirageSands, 25 December 2026
  'newYearTent', 'shadowNight', 'chessDay',
  // soulValley, 25 December 2026
  'lanternRest', 'smallNamesDay', 'sheetDay',
  // cloudpiercer, 25 December 2026
  'highNinth', 'stormGuests', 'ropeWalk',
  // frostpeak, 25 December 2026
  'longNight', 'thawBet', 'scrubDay',
  // redDust, 25 December 2026
  'wheelDay', 'pullDay', 'moonInTheWell',
  // kunlun, 25 December 2026
  'firstShearing', 'trunkRun', 'redPaper',
  // ghostlightFens, 25 December 2026
  'weddingTable', 'longestNight',
  // southernWilds, 25 December 2026
  'lampsBelow', 'wrestlingDay', 'harbourDay',
  // venomJungle, 25 December 2026
  'goatCount', 'bridgeNight', 'newRope',
];
/** The lands whose hearsay they have said yes to. What is said of a place goes into the game only with a yes to that place as well. */
export const APPROVED_RUMOURS: string[] = [
  // azureFoothills, 25 December 2026
  'azureFoothills',
  // willowmere, 25 December 2026
  'willowmere',
  // blackwindMarsh, 25 December 2026
  'blackwindMarsh',
  // thousandIsles, 25 December 2026
  'thousandIsles',
  // leviathanCoast, 25 December 2026
  'leviathanCoast',
  // emberWastes, 25 December 2026
  'emberWastes',
  // fallenBattlefield, 25 December 2026
  'fallenBattlefield',
  // mirageSands, 25 December 2026
  'mirageSands',
  // soulValley, 25 December 2026
  'soulValley',
  // cloudpiercer, 25 December 2026
  'cloudpiercer',
  // frostpeak, 25 December 2026
  'frostpeak',
  // redDust, 25 December 2026
  'redDust',
  // kunlun, 25 December 2026
  'kunlun',
  // ghostlightFens, 25 December 2026
  'ghostlightFens',
  // southernWilds, 25 December 2026
  'southernWilds',
  // venomJungle, 25 December 2026
  'venomJungle',
];

/** The kinds of building (rooms/uses.ts: "inn", "home" and the rest) whose words the owner has read and said yes to. */
export const APPROVED_ROOMS: string[] = [
  // All kinds, 25 December 2026
  'herbs', 'shop', 'stall', 'smithy', 'inn', 'teahouse', 'auction', 'office', 'hall', 'arena', 'shrine', 'library', 'sect', 'home',
  'farm', 'barn', 'cavern', 'alchemist', 'refinery', 'talismanShop', 'formationShop', 'beastShop', 'armourer', 'weaponShop', 'appraiser',
  'clinic', 'bank', 'strongroom', 'antiques', 'eatery', 'brewery', 'tailor', 'jeweller', 'joinery', 'potter', 'paperShop', 'guild',
  'bounty', 'courier', 'ferryOffice', 'shipyard', 'fishShop', 'property', 'academy', 'chamber', 'pavilion', 'exam', 'discipline',
  'clanhall', 'garden', 'stable', 'nursery', 'bathhouse',
];
export const approvedRooms = (all: RoomKind[] = ROOM_KINDS, approved: string[] = APPROVED_ROOMS): RoomKind[] => all.filter((k) => approved.includes(k.id));

/**
 * Of the definitions of the houses, those that these kinds lead to, and those that these lead to in their turn. A book that teaches
 * the topic of a land is among them, and close.ts lets it out with that land.
 */
export function defsFor(kinds: RoomKind[], all: Defs = ROOM_DEFS): Defs {
  const out = emptyDefs();
  for (let text = JSON.stringify(kinds), grew = true; grew;) {
    grew = false;
    for (const k of DEF_LISTS) for (const d of all[k] as { id: string }[]) if (!(out[k] as { id: string }[]).includes(d) && text.includes(JSON.stringify(d.id))) { (out[k] as unknown[]).push(d); text += JSON.stringify(d); grew = true; }
  }
  return out;
}
/** One land as its writer left it. `broken`: why a file of it could not be read at all. */
export interface LandDraft { land: string; spots: Spot[]; tasks: Task[]; broken: string[] }

/** One file of the second layer. `broken`: why it could not be read at all. */
export interface MoreDraft { file: string; more: More[]; broken: string[] }
/** New words for places whose second layer they have read already (more/waiting/, docs/world-plan/finish/WORDS*.md), group by group. */
export const APPROVED_WAITING: string[] = ['lentInTheHills', 'fiveThingsTold', 'nightInTheStable', 'rodAndNet', 'stripInTheWindow', 'eelSupper', 'throughTheDoor', 'twineOnTheNail', 'supperOfRazors', 'lettingOut', 'boxInTheVault', 'atHerFeet', 'lampsOfTheGuests', 'shardThatSweats', 'postsAsYouLike', 'lowestStep', 'gateIsOpen', 'offTheCart', 'ownBeastInThePens', 'sluiceIsTold', 'priceInSilk', 'lampOfBone', 'theGoodColumn', 'lentAndUseful', 'redWindfall', 'loadTheCart', 'dressTheStone', 'fieldLunch', 'greyToWhite', 'doorInLine', 'riders', 'redSnowInWinter', 'vinegarToOrder', 'ironShoes', 'mirrorKnows'];
const WAITING: Record<string, () => Promise<unknown>> = import.meta.glob(['./more/waiting/*.ts', '!./more/waiting/*.test.ts', '!./more/waiting/lay.ts']);
const MORE: Record<string, () => Promise<unknown>> = import.meta.glob(['./more/*.ts', '!./more/*.test.ts']);
/** The second layer as its writers leave it: `export const MORE: More[]` in each file. */
let read: Promise<MoreDraft[]> | null = null;
/** Read once: a script asks again after the server that reads them has closed. */
export const loadMore = (): Promise<MoreDraft[]> => (read ??= readMore());
async function readMore(): Promise<MoreDraft[]> {
  const out: MoreDraft[] = [];
  for (const [path, load] of Object.entries(MORE).sort(([a], [b]) => a.localeCompare(b))) {
    const file = path.slice(path.lastIndexOf('/') + 1, -'.ts'.length);
    try {
      const { MORE: more } = (await load()) as { MORE?: More[] };
      out.push(Array.isArray(more) ? { file, more, broken: [] } : { file, more: [], broken: [`more/${file}.ts has no list called MORE`] });
    } catch (e) { out.push({ file, more: [], broken: [`more/${file}.ts cannot be read: ${e instanceof Error ? e.message : String(e)}`] }); }
  }
  return withWaiting(out, (await Promise.all(Object.values(WAITING).map((load) => load() as Promise<{ WAITING?: Waiting[] }>))).flatMap((x) => x.WAITING ?? []), APPROVED_WAITING);
}
/** Each group that has a yes, laid over the file that has its place. A yes to nothing, or a place that no file has, is said aloud. */
export function withWaiting(files: MoreDraft[], waiting: Waiting[], yes: string[]): MoreDraft[] {
  const said = waiting.filter((w) => yes.includes(w.id)), has = (f: MoreDraft, id: string): boolean => f.more.some((m) => m.id === id);
  const lost = [...yes.filter((id) => !waiting.some((w) => w.id === id)), ...said.flatMap((w) => w.more.filter((m) => !files.some((f) => has(f, m.id))).map((m) => `${w.id} (${m.id})`))];
  if (lost.length) throw new Error(`approved in APPROVED_WAITING, and found nowhere: ${lost.join(', ')}`);
  return said.length ? files.map((f) => ({ ...f, more: layOver(f.more, said.map((w) => ({ ...w, more: w.more.filter((m) => has(f, m.id)) })), yes) })) : files;
}
/** Every land with its second layer laid over it. A place's new activities go to the file that has the place. */
export function mergeDrafts(drafts: LandDraft[], more: MoreDraft[]): LandDraft[] {
  const by = new Map(more.flatMap((m) => m.more).map((m) => [m.id, m]));
  return drafts.map((d) => ({ ...d, spots: d.spots.map((x) => withMore(x, by.get(x.id))), tasks: [...d.tasks, ...d.spots.flatMap((x) => by.get(x.id)?.tasks ?? [])] }));
}
/** The definitions that may ship: those of places with both their yeses. */
export const approvedDefs = (more: More[], approved: string[] = APPROVED, second: string[] = APPROVED_MORE): Defs => defsOf(more.filter((m) => approved.includes(m.id) && second.includes(m.id)));

type Files = Record<string, () => Promise<unknown>>;
const SPOTS: Files = import.meta.glob(['./lands/*.ts', '!./lands/*.test.ts']);
const TASKS: Files = import.meta.glob(['../tasks/lands/*.ts', '!../tasks/lands/*.test.ts']);
const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1, -'.ts'.length);
/** RED_DUST_SPOTS for redDust. */
const listName = (land: string, what: string): string => `${land.replace(/([A-Z])/g, '_$1').toUpperCase()}_${what}`;

/**
 * Every land that has a file. One that cannot be read keeps nobody else from being read. The activities of the two first lands
 * were written before their places (tasks/drafts.ts), and count as those lands' own.
 */
export async function loadDrafts(): Promise<LandDraft[]> {
  const lands = new Map<string, LandDraft>();
  const of = (land: string): LandDraft => {
    if (!lands.has(land)) lands.set(land, { land, spots: [], tasks: [], broken: [] });
    return lands.get(land)!;
  };
  const read = async (files: Files, what: 'SPOTS' | 'TASKS', keep: (d: LandDraft, all: never[]) => void) => {
    for (const [path, load] of Object.entries(files)) {
      const land = nameOf(path);
      const d = of(land);
      try {
        const all = ((await load()) as Record<string, unknown>)[listName(land, what)];
        if (Array.isArray(all)) keep(d, all as never[]);
        else d.broken.push(`${path.replace(/^\.\.?\//, '')} has no list called ${listName(land, what)}`);
      } catch (e) {
        d.broken.push(`${path.replace(/^\.\.?\//, '')} cannot be read: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  };
  await read(SPOTS, 'SPOTS', (d, all) => { d.spots = all; });
  await read(TASKS, 'TASKS', (d, all) => { d.tasks = all; });
  for (const d of lands.values()) {
    const own = new Set(d.tasks.map((t) => t.id));
    d.tasks = [...d.tasks, ...DRAFTS.filter((t) => t.land === d.land && !own.has(t.id))];
  }
  return [...lands.values()].sort((a, b) => a.land.localeCompare(b.land));
}

/** The place a task belongs to, from its id: "redDust:someWell.rope" is done at "redDust:someWell". */
export const placeOf = (task: string): string => task.slice(0, task.lastIndexOf('.'));

export interface Shipped { spots: Spot[]; tasks: Task[]; tunes: Tune[]; flute: string }
/** What may ship of these: approved places, what is done there, and the tunes they answer. */
export const approvedOf = (all: { spots: Spot[]; tasks: Task[]; tunes?: Tune[]; more?: More[] }, approved: string[] = APPROVED, second: string[] = APPROVED_MORE): Shipped => ({
  spots: all.spots.filter((x) => approved.includes(x.id)).map((x) => withMore(x, second.includes(x.id) ? all.more?.find((m) => m.id === x.id) : undefined)),
  tasks: [...all.tasks.filter((t) => approved.includes(placeOf(t.id))), ...(all.more ?? []).filter((m) => approved.includes(m.id) && second.includes(m.id)).flatMap((m) => m.tasks ?? [])],
  tunes: (all.tunes ?? TUNES).filter((t) => approved.includes(t.place)),
  flute: approved.includes(placeOf(FLUTE)) ? FLUTE : '',
});
