import { pinChair, tickPassives } from './systems/legacyPassive';
import { noteHealed } from './systems/imprintBody';
import * as impBody from './systems/imprintBody';
import * as impLife from './systems/imprintLife';
import * as impExtra from './systems/imprintExtras';
import * as impDao from './systems/imprintDao';
import * as impCraft from './systems/imprintCraft';
import * as impFortune from './systems/imprintFortune';
import * as merchantsSys from './systems/merchants';
import * as riddleSys from './systems/daoRiddle';
import * as cultivationSys from './systems/cultivation';
import type { FateFamily } from '../data/imprints';
import { tickSeasonWarning, tickWeather } from './systems/weather';
import { setBloodMode, spendPearl } from './systems/karmaRings';
import type { BloodMode, PearlUse } from '../data/karmaRings';
import { WOUNDS } from '../data/aroundFights';
import { heldShare, seeDoctor, woundHealRate } from './systems/aroundFights';
import { setSecondBelt, setSecondPath } from './systems/secondPath';
import { learnForm, writeSlip } from './systems/artForms';
import type { FormKind } from '../data/artForms';
import { faceHunters, tickJealousy } from './systems/jealousy';
import { applyStanding, setStanding } from './systems/standing';
import { toggleRemindMe } from './systems/reminders';
import { autoFetters, hideFromHeaven, standUnfettered, strikeFetter } from './systems/fetters';
import { stageRequirement } from '../data/realms';
import { startByHand, stopByHand, tendByHand, tickByHand } from './systems/handcraft';
import { letPillStormPass, pushHand, standPillStorm } from './systems/fineCraft';
import { brewInvention, setWorkedIn } from './systems/refined';
import { startStudy, stopStudy, tickStudy, type StudyMode } from './systems/study';
import { experiment } from './systems/hiddenRecipes';
import { leaveToAge, takeOut } from './systems/ageing';
import { buyFromUnion, joinUnion, sitExam } from './systems/unions';
import { plantTree, setCanopy, setRootCrop, setWorldroot } from './systems/garden';
import type { CanopyShade, WorldrootSpec } from '../data/garden';
import { learnLaw, useLaw, wearLaw } from './systems/daoLaws';
import type { DaoLawId } from '../data/daoLaws';
import { emptyPond, stockPond, tickPond } from './systems/fishing';
import { planBatch, queueFeeders, queuePlan } from './systems/batchPlan';
import { sendGatherers } from './systems/puppetGather';
import { deleteRoutine, loadPlanned, planRoutine, rememberJob, removeRestock, saveRoutine, setRestock } from './systems/routines';
import { forgeAffix, mergeAllWeapons, mergeWeapons } from './systems/gearForge';
import { letEchoRest } from './systems/lifeEchoes';
import { createArt, nameOwnDao } from './systems/createdArts';
import type { ArtTrade } from '../data/createdArts';
import { faceAllChallenges, faceChallenge } from './systems/challenges';
import { layDownBody, specialiseBody } from './systems/physique';
import { awayQueue, queueBefore, type AwayQueue } from './systems/awayQueue';
import { editJob, finishJob, jobName, type JobEdit, moveEarlier, moveJob, unqueueMany, setIdleActivity, startIdle, queueWaiting, queueCraft, queueDungeon, queueFight, queueRunning, queueTimed, requeue, resumeAfterRoad, startOrWait, tickQueue, unqueue } from './systems/activityQueue';
import { abilityValue, atUnity } from './systems/daoAbilities';
import type { DaoAbilitySlot } from '../data/daoAbilities';
import { abilitySlotCount, setAbilitySlot, setSideJob, stepAhead, tickDaoUtility } from './systems/daoAbilities';
import { beltSize, climbLadder, giveBeingPart, makeBeing, startVoidWalk, swearPact, unbind, unwrite, walkHome, walkOn } from './systems/beyondPath';
import { fightBout, type SectEntry } from './systems/sectBouts';
import { campaign, type CampaignResult } from './systems/lowerRealms';
import type { RoomKey } from '../data/abodeRooms';
import { clearTheWay, deleteLayout, moveFurniture, placeFurniture, resetRoom, saveLayout, setOutLayout, storeFurniture } from './systems/furniture';
import { MONSTERS, PATHS, REGIONS, TECHNIQUES } from '../data/combat';
import { techniqueReached, woundBlocker } from './systems/combat';
import type { PaceId } from '../data/cycles';
import { DAOS, type DaoId, DAO_AUTO_THRESHOLDS, DAO_QUEUE_MAX } from '../data/daos';
import { MANUALS, STARTER_MANUALS } from '../data/manuals';
import { seasonStart } from '../data/rankedStart';
import type { SeclusionFocus } from '../data/seclusion';
import { SKILL_ACTIONS } from '../data/skills';
import { MARTIAL_PATHS, type EquipSlot, type MartialPathId, type PathId, type RootGrade, type SkillId } from '../data/types';
import { computeTotals, pathLevel } from './modifiers';
import { newSeed } from './rng';
import { clearStorage, exportString, importString, loadFromStorage, saveToStorage } from './save';
import { addStat, BIO_MAX, createInitialState, type Blow, type GameContext, type GameState, type GearSetParts, type GlyphHolder, type LogEntry, type LogKind, type ModifierTotals, type TimedActivity, type IdleActivity, type ArtRule } from './state';
import { activityKey, activityLabel, awayStory, stretchKind, stretchTotals, waitingReason, WORK_STRETCHES_MAX, type StretchKind, type WorkStretch } from './systems/away';
import { ITEMS } from '../data/items';
import { createCharacter, renameCharacter, type CharacterOptions } from './systems/character';
import { forceAdvance, guideQi, setPace, setRoute, tickCirculation, type GuideResult } from './systems/circulation';
import { setCourting } from './systems/peak';
import { playScene, tickPeak } from './systems/peak';
import { acceptGuard, askMasterToPrepare, prepareDisciple, tickGuard } from './systems/breakthroughCircle';
import { setCoreSteady, setLineageDuty, setProjection, tickCoreSteady, tickDuty, tickProjection } from './systems/quietRealms';
import { spendOnCraft, spendOnDao, spendOnQi, tickEnlightenment } from './systems/enlightenment';
import { tradeWithFriend } from './systems/friendship';
import { buyFromExchange, digCache } from './systems/caches';
import { partWays } from './systems/travellers';
import { maskShut } from './systems/maskFace';
import { autoPlay, playStoryCraft, playStoryFight, type StoryFightResult } from './systems/storyPlay';
import type { Stance } from '../data/storyPlay';
import { chooseBeat, currentBeat, dismissBeat, markRead, rollOrigin, storyForExistingSave, tickStory, worldRemembers } from './systems/story';
import { awakenByWeapon, isPathAwakened, learnAllReachedArts, learnReachedArts, newCombatState, pauseDungeon, resumeBlocker, resumeDungeon, startDungeon, stopAfterThisRun, tickCombat } from './systems/combat';
import { attemptBreakthrough, finishStorm, manualCompatibility, stormBolt, tickCultivation, type BreakthroughOutcome } from './systems/cultivation';
import { favourAtOnce } from './systems/favours';
import { tickExpeditions, sendExpedition } from './systems/expeditions';
import { setSanctuary } from './systems/sanctuaries';
import { laterRuleAct, type LaterRuleAct, assignSteward, recallSteward, chooseLand, makeWorldOffering, redirectVent, releaseTide, restoreMonument, startTending, storeTide, tickTending } from './systems/worldGrowth';
import { attemptDaoBreakthrough, attemptUniqueBreakthrough, contemplateBlocker, takeUniqueDao, tickContemplation, tickDaos, tickUniqueComprehension, uniqueDaoDef } from './systems/dao';
import { attemptBreach, cancelAssault, startAssault, startRefine, cancelRefine, setRefineLowest } from './systems/gates';
import { dismissOpportunity, expireOpportunities, resolveOpportunity, tickOpportunities, type OpportunityResult } from './systems/opportunities';
import { abandonBody, attemptTrial, beginForging, canTemper, focusOwnBody, focusRoad, fuseBodies, setNextBody, tickTempering } from './systems/physique';
import { attemptAscent, chooseAscent, CORE_BODY } from './systems/ascent';
import {
  awakenBloodline,
  beginTrial,
  chooseBloodline,
  foundBloodline,
  blendBloodline,
  ROAD_BODY,
  runTrialOut,
  setRoadKeep,
  setStance,
  setTrialPills,
  takeBath,
  tickBodyRoad,
  togglePractise,
  treatInjury,
  trialGuard,
  trialTakePill,
} from './systems/bodyRoad';
import type { StanceId } from '../data/bodyRoad';
import type { GearSet, GuardQuality, PaperTrigger, QueueJob, RoutineJob, VesselKind } from './state';
import { buyTreasureLead, dropTreasureLead, setWanted } from './systems/treasureLeads';
import { attemptRefining, startRefining, tickRefining } from './systems/dantianRefining';
import { defendTown, tickInvasion, setTownWarden } from './systems/invasion';
import { abdicate, answerPretender, setAnswerAway, claimThrone, growTown, raiseInnerLand, tickArcs } from './systems/arcs';
import type { PhaseId } from '../data/arcs';
import { buyAndCut, buyGhostLot, challengeMaster, fightArena, openGrave, openSeal, sealInheritance, tickFinds, waitOnMaster } from './systems/finds';
import { deliverRequest, dropRequest, dropRumour, fightTerror, listenInTeahouse, takeRequest, tickWilds } from './systems/wilds';
import { markTidesSeen, tickHeaven } from './systems/heavensWill';
import { buyFromOwnShelf, disbandSect, expandSectGrounds, giveToDisciple, holdBanquet, setGateRoot, setHerdCore, setSectGate, takeElite, takeTerms, type PeaceTerm } from './systems/ownSect';
import { holdSectTournament, type SectTournamentReport } from './systems/sectTournament';
import { promoteDisciple } from './systems/lineage';
import { pickBonusFriend } from './systems/friendship';
import { chooseDomainDao } from './systems/domain';
import { challengeUpper, tickUpperSlab, type UpperOutcome } from './systems/upperSlab';
import { answerAsk, declineAsk, startOuting, tickCompanionAsks } from './systems/companionAsks';
import { sendComfort, spendIdleHour, swearKin, tickCircle } from './systems/circle';
import { buyBlackLot, dropHeroRequest, faceNemesis, finishHeroRequest, makeMask, takeHeroRequest, tickNemesis, tickRenown, wearMask } from './systems/renown';
import { tickCast } from './systems/cast';
import { reportTask, spar, takeTrial, tickMasterBond } from './systems/masterBond';
import { attemptSoulTrial, chooseAnchor, chooseMemory, lightIncense, mendSoul, nurtureBlocker, reachWithSoul, scoutWithSoul, setBodyMethod, setImprint, setKeptArt, setPalaceArt, setSoulDeep, setSoulMethod, setSoulReserve, steadySoul, tickSoul } from './systems/soul';
import { attemptTrial as attemptSupremeTrialStep, beltSupremeArt, type TrialResult } from './systems/supreme';
import { chooseVessel, holdOre, hurryEmbers, inscribe, pullRoots, reforgeVessel, rehearse, sendSwarm, setDragonForBosses, setPackmate, setPearlsForStorms, takeRoot, type SwarmPart } from './systems/races';
import { plotCount as racePlotCount } from './systems/farming';
import { artFitsPath, comprehendSixPaths } from './systems/sixPaths';
import { bulkStop, comprehendAllScrolls, splitPill, eatUntilFull, equipItem, itemCount, readManual, rememberGear, sellItem, setTalismanSlot, unequipSlot, useItem, wearPathGear } from './systems/inventory';
import { ALL_PARTS, addGoal, deleteGearSet, removeGoal, saveGearSet, setGearSetPart, setMissing, setWorn, snapshotSet } from './systems/presets';
import type { FireMode } from '../data/crafting';
import type { ToolKind } from '../data/types';
import { equipTool, setFireMode, setQualityCap, unequipTool } from './systems/crafting';
import { clearPlot, fertilize, harvest, plant, plantEmpty, tickFarming } from './systems/farming';
import { applyFormationPreset, clearFormations, deleteFormationPreset, fillFormations, installFormation, layOut, removeFormation, saveFormationPreset, tickFormations } from './systems/formations';
import { attemptRefine } from './systems/refinement';
import { inscribeGlyph } from './systems/enchanting';
import type { RoomId } from '../data/abode';
import type { Gender } from '../data/pronouns';
import { checkAchievements } from './systems/achievements';
import { checkHarmonyDeeds } from './systems/harmony';
import { checkDisciplines, chooseDiscipline, setDisciplineDown } from './systems/disciplines';
import { awakenNamedRoot, bindWorldseed, checkNamedRoots, chooseOrigin, chooseStar, onManualChanged, tickNamedRoots, twinFreeSwitch } from './systems/namedRoots';
import type { NamedRootId } from '../data/namedRoots';
import { noteSecretBodies } from './systems/secretBodies';
import { graspIdea } from './systems/daoIdeas';
import { beginRiddle, guessRiddle, leaveRiddle, type RiddleMark } from './systems/daoRiddle';
import { tearDownPath } from './systems/cultivation';
import { lifespanNotice } from './systems/goals';
import { claimTrial } from './systems/trials';
import { earnHallReward, payHallGift, setHallLevel } from './systems/sectHall';
import { carryChoose, type CarryChoice } from './systems/carry';
import type { IncenseAnswer } from '../data/carry';
import { answerIncense, readLetter, retargetAlmanac, setAsideSeed, visitDisciple } from './systems/carryVisits';
import { setHunt } from './systems/fortuneMarks';
import { buyPerk, checkLifespan, chooseEcho, chooseHandsKept, chooseVow, endLife, rebirthState, voluntaryCheck, burnLife, drawEssence, turnHourglass } from './systems/legacy';
import { beginTutorial, markAnnounced, markIntroSeen, PROLOGUE_INTRO, seedTutorial } from './systems/tutorial';
import {
  dissolveBond as dissolveCompanionBond,
  giveGift,
  meetInPerson as meetCompanionInPerson,
  proposeVow as swearVow,
  setDualCultivation,
  setDistance,
  spendTime,
  tickCompanions,
} from './systems/companions';
import { relocate, upgradeRoom, tickAbode, expandGrounds, setAbodeGuard, defendAbode, setRaidAnswerer } from './systems/abode';
import { runArena, type ArenaRun, type ArenaTrial, type WardStance } from './systems/arena';
import { cancelOrder, placeOrder, resumeOrder, tickStandingOrder } from './systems/standingOrder';
import { commitRoute, descend, recast, resumeRoute, standFrame, suspendRoute, tickRoutes } from './systems/routes';
import type { DemonTrick, LanternAnswer, RouteId } from '../data/routes';
import { bindBeast, chooseKeptBeast, companionSlotCount, deleteBeastLayout, evolveBeast, loadBeastLayout, saveBeastLayout, feedBeast, findBeast, moveBeast, renameBeast, partPair, placeEgg, releaseBeast, removeEgg, setCompanion, setHunting, setPair, swapPair, tickBeasts, waitingEggLine } from './systems/beasts';
import { attuneMansion, castReading, rerollFortune } from './systems/divination';
import { consign, passLot, placeBid, tickAuction, type BidResult } from './systems/auction';
import { answerDemon } from './systems/heartDemon';
import { answerMoment, emerge, enterSeclusion, faceWall, holdBreath, inSeclusion, resumeBreath, setSeclusionRepeat, tickSeclusion, type EmergeReport } from './systems/seclusion';
import {
  askGuidance,
  callFavour,
  dismissDisciple,
  leaveMaster,
  takeDisciple,
  takeMaster,
  readChapter,
  setAtSide,
  spendTimeWithDisciple,
  giveToLineageDisciple,
  teach,
  tickLineage,
} from './systems/lineage';
import { purge, tickResistance } from './systems/resistance';
import { answerChallenge, challenge, challengeAll, placeBet, tickStele, withdrawBet, type ChallengeAllOutcome, type ChallengeAnswer, type DuelOutcome } from './systems/stele';
import { tickRivalChase, type DuelResult } from './systems/rivals';
import { bindNatal, releaseNatal, temperNatal } from './systems/natal';
import { setAutoBuffPause, tickAutoBuffs, toggleAutoBuff } from './systems/autoBuffs';
import { renameWeapon } from './systems/lifeMarks';
import { askForWord, offerGift } from './systems/lordNod';
import { followRoad, meetWanderer, pickGlint, reachHiddenPlace } from './systems/roads';
import { faceCaster, offerCores, tickCurse } from './systems/curse';
import { answerRiddle, keepRite, rowRace, tickFestivals } from './systems/festivals';
import { belowBlocker } from './systems/worldBelow';
import { challengeCultivator, setRanked, type RankingEntry } from './systems/heavenlyRanking';
import { giftSent, receiveGift } from './systems/gifts';
import { payReceipt, type Receipt } from './systems/receipts';
import { handIn, roleStrength } from './systems/sectWork';
import { strikeCalamity, type CalamityStrike } from './systems/heavenBoss';
import type { CalamityForm } from '../data/heavenBoss';
import type { ExpeditionRole } from '../data/sectWork';
import { beginEpoch, chooseShape, giveToEpoch, remakeShape, tickUniverse, type ProjectWorkId } from './systems/universe';
import type { UniverseKey } from '../data/universe';
import { claimTerritory, collectLandTribute, cutThread, defendTerritory, dissolveLaw, enterRift, fuseLaw, giveLecture, growCaveHeaven, issueEdict, recruitGuard, sendOnCampaign, setAvatar, strengthenThread, tickAvatar, welcomeBack, writeArt, type Edict } from './systems/immortal';
import { chooseSupreme, forgeGear, quickenTime, raiseSupreme, rewritePhysique, rewriteRace, rewriteRoot, seatThrone, setDefy, shapeRealm, type OwnRealmDesign, type Quickening, writeName } from './systems/beyond';
import type { RaceId } from '../data/races';
import { borrowShape, drawFromWell, faceChaosStorm, receiveTribute, rewritePrinciples, type Tribute } from './systems/beyondOrigin';
import type { GiftKind } from '../data/gifts';
import { buyTown, contestTown, decideOnChild, rentTown, foundClan, giveToChild, moveSeat, nameChild, sendCaravan, setCaravanAgain, setChildDuty, spendTimeWithChild, teachChild, tickClan } from './systems/clan';
import type { CaravanSize, ChildDuty } from '../data/clan';
import { sendToGathering, type GatheringResult } from './systems/discipleGathering';
import { bankFavour, callFavourOf, chooseOwnNature, setHeld, type FavourKind } from './systems/natures';
import { NATURE_BY_ID } from '../data/natures';
import { runOpenTournament, type OpenTournamentReport } from './systems/openTournament';
import { refineGu, releaseGu, tickGu, refineUpward } from './systems/gu';
import { isTravelling, teleportTo, tickTravel, travelTo } from './systems/map';
import { claimSecret, gatherSpot, reachLandmark } from './systems/explore';
import { noteChoice, noteMet, noteRead, noteStamp, setDoing, takeStep, type KnownDoing } from './systems/known';
import { friendlyBout, gainAt, type Gain, type Sparring } from './systems/knownGain';
import { giveForStep, payForWork, type Given, type WorkPay } from './systems/knownGive';
import type { BlessingId, CraftId, HoneyId, LeftKind } from '../data/steamCrafts';
import { blessAt, tieCord } from './systems/blessing';
import type { BoatChange } from './systems/kept';
import { leaveThere, moveHive, takeLeft, type LeaveOpts } from './systems/leftThere';
import { deliver, type Order } from './systems/orders';
import { beginCraft, gatherRaw, makePiece } from './systems/steamCraft';
import { betterBoat, drinkCup, eatAtHome, fillCup, fitBoat, putInChest, sleepAt, takeBoat, takeFromChest, takeHouse, type BedAt } from './systems/steamHome';
import { castByHand, huntTarget, kill as huntKill, strike as huntStrike, struck as huntStruck, type HandArt, type HandBlow } from './systems/hunt';
import { cutDown, leaveRaid, meetRaid, raidStrike, raidStruck, raidTarget } from './systems/raid';
import { answerRequest, sendOnErrand, setErrandRepeat } from './systems/sectLife';
import { isProfileStatus } from '../data/profileStatus';
import { buyFromMerchant, layOutStalls } from './systems/merchants';
import { declareWar, endAlliance, makePeace, proposeAlliance, sendGift, strikeAt } from './systems/diplomacy';
import type { ErrandKind } from '../data/sectLife';
import type { TournamentTier } from '../data/sects';
import { buyFromMarket, dine, drinkTea, sellJunk, sellJunkToPedlar, sellToMarket, toggleJunk, toggleLock } from './systems/settlement';
import { assaultVein, sectMight, tickVeins, type AssaultResult } from './systems/veins';
import type { StakeKind } from '../data/stele';
import type { Duty } from '../data/ownSect';
import type { Alignment } from '../data/sects';
import type { Element as SpiritElement } from '../data/types';
import { nextFloat } from './rng';
import {
  collectPending as collectSectPending,
  expelDisciple,
  foundSect,
  inheritSect,
  graduateDisciple,
  setDuty,
  tickOwnSect,
  upgradeHall,
} from './systems/ownSect';
import { deletePuppetLayout, fillEmptyWorkers, installWorker, loadPuppetLayout, recallWorkers, removeWorker, savePuppetLayout, setCombatPuppet, setApprentice as setApprenticeSys, setWorkerAction, tickPuppets } from './systems/puppets';
import {
  attune,
  devour,
  devourMany,
  findTreasure,
  refineNascent,
  slotCount,
  subdue,
  tickSpiritVein,
  type DevourResult,
  type SubdueResult,
  setDailyTemper,
  temperTreasure,
  tickDailyTemper,
  toggleTreasureHold,
  toggleTreasureLock,
} from './systems/treasures';
import {
  abandonMission,
  acceptMission,
  buySectItem,
  studyScripture,
  upgradePavilion,
  claimMission,
  joinSect,
  leaveSect,
  rankTrial,
  promote,
  rerollMissions,
  runTournament,
  tickSect,
  type TournamentReport,
  awaitingAcceptance as missionAwaitsAcceptance,
  missionLocked,
  missionProgress as missionDone,
} from './systems/sect';
import { announceRealms, checkRealmClosing, chooseFloor, enterSecretRealm, enterWithSeal, realmFightBlocker } from './systems/secretRealm';
import { fightWarBattle, tickSectWar, type WarBattleResult } from './systems/sectWar';
import { assaultWorldBoss, claimWorldBoss, tickWorldBoss, type WorldBossAssault } from './systems/worldBoss';
import { canPerform, tickSkill } from './systems/skills';
import { calendar, checkDailyReset, claimDailyTask, claimDailyTasks, dailyRewardText, nextMidnight, tickTime } from './systems/time';
import { plantArray, raiseTreasure, stormBoltTotal, type StormStrike, type TribulationReport } from './systems/tribulation';
import { titleEarned } from '../data/titles';
import { startDaoTrial, startTruthTrial } from './systems/daoTrials';
import type { DaoTrialId } from '../data/daoTrials';
import { DUNGEON_BY_ID } from '../data/dungeons';
import { toggleFavourite } from './systems/presets';
import { wallClock } from './clock';
import { stepMemoClose, stepMemoForget, stepMemoOpen } from './stepMemo';

export const TICK_SEC = 0.05;
/** The step time away is caught up in while a fight is going on. */
export const OFFLINE_STEP_SEC = 0.25;
/**
 * The step for the rest of time away: meditation, crafting and the like carry their spare time from
 * one step to the next, so a coarser step gives the same result for half the work (a day away on a
 * late cultivator took about twelve seconds to load; an audit, 2026-11-19). Fights stay at the finer
 * step: a foe that appears partway through a step is given the whole of it, so the coarser the step
 * the more is killed (measured, three hours on the developer's save: 6,369 kills ticking live, 6,813
 * at a quarter second, 7,338 at a half).
 */
export const OFFLINE_CALM_STEP_SEC = 0.5;

/** Time away being caught up (Game.startCatchUp): run it in slices, and see how far it has come. */
export interface CatchUpRun {
  /** Real seconds away, and how many of them are counted. */
  seconds: number;
  simulated: number;
  /** Run for about this long; true once it is all done and the away report written. */
  advance: (budgetMs: number) => boolean;
  fraction: () => number;
}
export const MAX_OFFLINE_SEC = 24 * 3600;
/** Gaps longer than this are treated as offline time and summarised. */
export const OFFLINE_THRESHOLD_SEC = 60;
const LOG_LIMIT = 200;
/** How many of the Chronicle's lines repeating finds (LogKind `find`) may hold once it is full. */
const FIND_ROOM = 50;
const MANUAL_SWITCH_LOSS = 0.1;

/** A stretch of real time in plain words, to the nearest minute, hour or day: "5 minutes", "3 hours", "2 days". */
function realTimeWords(sec: number): string {
  const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  const minutes = Math.round(sec / 60);
  if (minutes < 60) return count(Math.max(1, minutes), 'minute');
  const hours = Math.round(sec / 3600);
  return hours < 48 ? count(hours, 'hour') : count(Math.round(sec / 86_400), 'day');
}

export interface OfflineSummary {
  seconds: number;
  simulatedSeconds: number;
  cultivation: number;
  cycles: number;
  insight: number;
  stagesGained: number;
  items: Record<string, number>;
  skillXp: Partial<Record<SkillId, number>>;
  pathXp: Partial<Record<PathId, number>>;
  spiritStones: number;
  kills: number;
  deviations: number;
  opportunities: number;
  defeated: boolean;
  /** The same absence as a short passage (systems/away.ts): built from the facts measured here. */
  story: string[];
  /** What you were doing, stretch by stretch, and why each ended (systems/away.ts, WorkStretch). */
  work: WorkStretch[];
  /** The absence in seconds of each kind: work, filling in, waiting, stopped (roadmap stage 52). */
  workTotals?: Record<StretchKind, number>;
  /** The queue across the absence, for the report's first line (systems/awayQueue.ts); null with no queue. */
  queue?: AwayQueue | null;
  /**
   * Nothing in it needs you (no queue to speak of, no defeat, no deviation, no life running out): told
   * in a line over the page rather than a window, with the full report a press away.
   */
  quiet?: boolean;
}

/**
 * The Chronicle lines from an absence worth retelling in its story, best first: what you learned
 * or unlocked, then rare finds, then achievements. Stage-by-stage advances are left out, because the
 * story already says where you started and where you are now.
 */
const AWAY_ROUTINE = /advance to|base holds firm|fills|settles|stabilize|A new day dawns|Daily task/i;
// A puppet's finds were never part of the story (they come all day); your own and a monster's are.
const PUPPET_FIND = /^Your .+ turns up /;
const awayScore = (e: LogEntry) =>
  e.kind === 'realm' ? 3 : e.kind === 'loot' || (e.kind === 'find' && !PUPPET_FIND.test(e.text)) ? 2 : e.kind === 'success' && e.text.startsWith('Achievement') ? 1 : 0;
/** A Chronicle line that explains why a stretch of work ended. */
const isStretchReason = (e: LogEntry) => e.kind === 'warning' || e.kind === 'danger' || /^Queue:|stopped|ran out|out of/i.test(e.text);
/** Most moment lines kept during one catch-up (the log itself keeps 200; this is only the report's own list). */
const AWAY_CAPTURE_MAX = 20000;
function awayMoments(entries: LogEntry[]): string[] {
  const score = awayScore;
  const lines = entries
    .filter((e) => score(e) > 0 && !AWAY_ROUTINE.test(e.text))
    .sort((a, b) => score(b) - score(a) || b.id - a.id)
    .map((e) => e.text);
  // A month's purse paid three times over a long absence was told three times, word for word: the
  // same line is told once, with how many times it happened.
  const counts = new Map<string, number>();
  for (const t of lines) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].map(([t, n]) => (n > 1 ? `${t.replace(/[.!]$/, '')} (×${n})` : t));
}

export class Game implements GameContext {
  state: GameState;
  readonly storageKey: string;
  offlineSummary: OfflineSummary | null = null;
  /**
   * The wall clock as the catch-up replays it: set while time away is simulated, null otherwise.
   * Systems that run on real hours (invasions) read it, so a fight begun before closing the game is
   * judged by when it would have ended, not by the hour you came back.
   */
  private replayClock: number | null = null;
  tribulationReport: TribulationReport | null = null;
  /**
   * The last few blows of the fight, newest last, each stamped with when it landed, for the battle
   * screen to animate. Kept short: a long offline catch-up simulates thousands of blows at once,
   * and only the last handful could ever be shown. Never saved.
   */
  blows: (Blow & { id: number; at: number })[] = [];
  private blowSeq = 0;
  /** The last press of Guide Qi, for the page's feedback; `point` is the acupoint a resonance landed on. Not saved. */
  lastGuide: { result: GuideResult['result']; at: number; point?: string } | null = null;
  lastOpportunity: OpportunityResult | null = null;
  tournamentReport: TournamentReport | null = null;
  lastWorldBossAssault: WorldBossAssault | null = null;
  lastWarBattle: WarBattleResult | null = null;
  /** Called after every local save (used for cloud sync). */
  /** Called after every save to this device; `ok` false when it could not be written. */
  onSaved: ((state: GameState, ok: boolean) => void) | null = null;
  /** The last save to this device failed (storage full or blocked): the UI says so until one works. */
  saveFailed = false;
  /** When this device last kept the save (epoch ms), for Settings' save status; null before the first. */
  lastSavedAt: number | null = null;
  private cache: ModifierTotals | null = null;

  /** What a mask sets aside (systems/maskFace.ts): refused, and said why, while it is worn. */
  private maskShuts(what: Parameters<typeof maskShut>[1]): boolean {
    const why = maskShut(this.state, what);
    if (why) this.log(`🎭 ${why}`, 'warning');
    return !!why;
  }
  private listeners = new Set<() => void>();
  private version = 0;
  private logSeq = 0;
  /**
   * Lines the away report needs, collected as they are written during a catch-up. The saved log keeps
   * only the last 200, so a long absence would lose its early moments if the report read the log after.
   */
  private awayCapture: { moments: LogEntry[]; why: string | null } | null = null;
  /** The wall clock at the last real-time tick, for announcing realm openings once (not saved). */
  private lastRealTick: number | null = null;

  constructor(state: GameState, storageKey: string) {
    this.state = state;
    this.storageKey = storageKey;
    this.logSeq = state.log.reduce((max, e) => Math.max(max, e.id), 0);
    // Before anything reads the state: an existing save is marked as having already been shown
    // everything it has earned, so the update does not greet it with a wall of reveals.
    seedTutorial(state);
  }

  /** Load the local save for this key (or start fresh) and catch up on time away. */
  static load(storageKey: string, now = wallClock(), seed = newSeed()): Game {
    const saved = loadFromStorage(storageKey);
    return Game.fromState(saved ?? createInitialState(seed, now), storageKey, now);
  }

  /**
   * `deferCatchUp`: leave the time away for the caller to catch up in slices (startCatchUp), then
   * call settleAfterAway (the session does, so its loading screen keeps moving).
   */
  static fromState(state: GameState, storageKey: string, now = wallClock(), opts: { deferCatchUp?: boolean } = {}): Game {
    const game = new Game(state, storageKey);
    if (state.created) {
      // A full level whose qi a manual switch had scattered (setManual, Laughterer 2026-11-12): it is
      // full by the game's own reckoning, so its bar is filled again.
      if (state.circulation.phase === 'stabilize') {
        const req = stageRequirement(state.player.realm, state.player.stage);
        if (state.player.cultivation < req) state.player.cultivation = req;
      }
      // Arts a save had earned but was never given, from before they arrived at a breakthrough.
      learnAllReachedArts(game);
      // A save from before the story: an origin, and what is already behind it.
      if (!state.story.origin) state.story = storyForExistingSave(state);
      // A favour that acts at once, called before it did anything (it was marked and never read):
      // honoured now, so the player who asked what Elder Ku's favour did gets what it said.
      const masterId = state.lineage.masterId;
      if (state.lineage.favourArmed && masterId && (masterId === 'nineStarArchivist' || masterId === 'reedmoorButcher')) {
        const done = favourAtOnce(game, masterId);
        if (done) game.log(`The favour you called in is kept at last. ${done}`, 'realm');
      }
      // A storm faced in person and left behind (the game closed under it) strikes out in full.
      if (state.storm) {
        game.log('The storm you left was still waiting. Its last bolts strike in full.', 'warning');
        const strike = finishStorm(game);
        if (strike?.report) game.tribulationReport = strike.report;
      }
      if (!opts.deferCatchUp) {
        game.catchUp(now);
        game.settleAfterAway(now);
      }
    } else {
      state.lastUpdate = now;
    }
    return game;
  }

  // ── GameContext ────────────────────────────────────────
  mods(): ModifierTotals {
    return (this.cache ??= computeTotals(this.state));
  }

  invalidate(): void {
    this.cache = null;
    stepMemoForget();
  }

  blow(b: Blow): void {
    // Held back, a blow of yours lands for its share (combat.ts, dealDirect): the number shown is what
    // the foe lost, not what the blow would have done (LanOP, 2026-12-10).
    if (b.kind === 'strike') b = { ...b, amount: Math.round(b.amount * heldShare(this.state)) };
    this.blows.push({ ...b, id: ++this.blowSeq, at: wallClock() });
    if (this.blows.length > 24) this.blows.splice(0, this.blows.length - 24);
  }

  log(text: string, kind: LogKind = 'info'): void {
    const entry: LogEntry = { id: ++this.logSeq, time: wallClock(), text, kind };
    this.state.log.push(entry);
    const cap = this.awayCapture;
    if (cap) {
      if (awayScore(entry) > 0 && !AWAY_ROUTINE.test(text) && cap.moments.length < AWAY_CAPTURE_MAX) cap.moments.push(entry);
      if (isStretchReason(entry)) cap.why = text;
    }
    // Over the limit, the oldest line goes. Repeating finds have a quarter of the scroll: past that
    // a new find pushes out the oldest find, so a puppet turning up the same herb all hour cannot
    // push a warning or a breakthrough off it.
    while (this.state.log.length > LOG_LIMIT) {
      const crowded = kind === 'find' && this.state.log.reduce((n, e) => n + (e.kind === 'find' ? 1 : 0), 0) > FIND_ROOM;
      this.state.log.splice(crowded ? this.state.log.findIndex((e) => e.kind === 'find') : 0, 1);
    }
  }

  // ── Subscription (useSyncExternalStore) ────────────────
  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getVersion = (): number => this.version;

  emit(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  // ── Simulation ─────────────────────────────────────────
  step(dt: number, offline = false): void {
    // Lookups asked many times a step remember their answer for the step alone (engine/stepMemo.ts).
    stepMemoOpen();
    try {
      this.stepOnce(dt, offline);
    } finally {
      stepMemoClose();
    }
  }

  private stepOnce(dt: number, offline: boolean): void {
    const s = this.state;
    // These five ran unguarded, so one of them throwing ended every tick (an audit, 2026-11-25).
    this.guard('buffs', () => {
      let expired = false;
      // Without End: while you are away a pill waits. It does not run down, and it gives nothing
      // either. It once kept working with its clock stopped, so an hour's pill fed a whole absence
      // and closing the game was the best way to play (hentaiko and others, 2026-12-05).
      const waits = offline && atUnity(s, 'eternity');
      let turned = false;
      for (const b of s.buffs) {
        if (b.kind !== 'pill' || !!b.asleep === waits) continue;
        if (waits) b.asleep = true;
        else delete b.asleep;
        turned = true;
      }
      if (turned) this.invalidate();
      for (const b of s.buffs) {
        if (b.kind === 'state') continue;
        if (b.asleep) continue;
        // Cannot Be Hurt: injuries heal faster.
        // A fight's wound heals faster at rest (roadmap stage 61, Release 2).
        const rest = b.kind === 'injury' && b.id in WOUNDS ? woundHealRate(s) : 1;
        b.remainingSec -= b.kind === 'injury' ? dt * (1 + abilityValue(s, 'oblivion') / 100) * rest : dt;
        if (b.remainingSec <= 0) expired = true;
      }
      if (expired) {
        for (const b of s.buffs) if (b.kind !== 'state' && b.kind !== 'technique' && b.remainingSec <= 0) this.log(`${b.name} has faded.`, 'info');
        // Scars into Scripture remembers a wound healed by time (systems/imprintBody.ts).
        for (const b of s.buffs) if (b.kind === 'injury' && b.remainingSec <= 0) noteHealed(s, b.id);
        // What a spent buff leaves behind (a demonic pill's price): an injury, in its place.
        const left = s.buffs.filter((b) => b.kind !== 'state' && b.remainingSec <= 0 && b.after).map((b) => b.after!);
        s.buffs = s.buffs.filter((b) => b.kind === 'state' || b.remainingSec > 0);
        for (const a of left) {
          s.buffs = s.buffs.filter((b) => b.id !== a.id);
          s.buffs.push({ id: a.id, name: a.name, kind: 'injury', modifiers: a.modifiers, remainingSec: a.durationSec });
          this.log(`${a.name}: the price comes due.`, 'warning');
        }
        this.invalidate();
      }
    });

    const beforeSec = this.state.time.worldSec;
    this.guard('tickTime', () => tickTime(this, dt, offline));
    // The day before a season turns, a word on what it brings (roadmap stage 57).
    this.guard('seasonWarning', () => tickSeasonWarning(this, beforeSec));
    this.guard('weather', () => tickWeather(this, beforeSec));
    this.guard('layOutStalls', () => layOutStalls(s));
    this.guard('tickDaoUtility', () => tickDaoUtility(this, dt, offline));
    this.guard('autoRiddle', () => riddleSys.autoRiddle(this));
    this.guard('checkLifespan', () => checkLifespan(this));
    // After death the world keeps turning, but the cultivator does not.
    if (s.legacy.ending) {
      // An epoch underway is part of the world: it goes on taking shape between lives.
      this.guard('tickUniverse', () => tickUniverse(this, dt));
      s.playSec += dt;
      return;
    }
    this.guard('tickCultivation', () => tickCultivation(this, dt));
    this.guard('tickAutoBuffs', () => tickAutoBuffs(this));
    this.guard('tickCirculation', () => tickCirculation(this, dt));
    // An awake named root's heat, tide, levels and deliveries keep time with the world (systems/namedRoots.ts).
    this.guard('tickNamedRoots', () => tickNamedRoots(this));
    this.guard('tickPeak', () => tickPeak(this));
    this.guard('tickCoreSteady', () => tickCoreSteady(this, dt));
    this.guard('tickProjection', () => tickProjection(this, dt));
    this.guard('tickDuty', () => tickDuty(this));
    this.guard('tickGuard', () => tickGuard(this, dt));
    this.guard('tickEnlightenment', () => tickEnlightenment(this, dt, offline, this.replayClock ?? wallClock()));
    this.guard('tickDaos', () => tickDaos(this, dt));
    this.guard('tickOpportunities', () => tickOpportunities(this, dt));
    this.guard('tickFarming', () => tickFarming(this, dt));
    this.guard('tickStudy', () => tickStudy(this));
    this.guard('tickPond', () => tickPond(this));
    this.guard('tickFormations', () => tickFormations(this, dt));
    this.guard('tickBeasts', () => tickBeasts(this, dt));
    this.guard('tickUniverse', () => tickUniverse(this, dt));
    this.guard('tickPuppets', () => tickPuppets(this, dt));
    this.guard('tickAvatar', () => tickAvatar(this, dt));
    this.guard('tickAbode', () => tickAbode(this));
    this.guard('tickImprintExtras', () => {
      impExtra.tickHeirloom(this);
      tickPassives(this);
    });
    this.guard('tickCompanions', () => tickCompanions(this, dt));
    this.guard('tickSect', () => tickSect(this, this.replayClock ?? wallClock()));
    this.guard('tickOwnSect', () => tickOwnSect(this, s.lastUpdate));
    this.guard('tickAuction', () => tickAuction(this));
    this.guard('tickStandingOrder', () => tickStandingOrder(this));
    this.guard('tickRoutes', () => tickRoutes(this));
    this.guard('tickInvasion', () => tickInvasion(this, this.replayClock ?? wallClock()));
    this.guard('tickWilds', () => tickWilds(this));
    this.guard('tickFinds', () => tickFinds(this));
    this.guard('tickArcs', () => tickArcs(this));
    this.guard('tickHeaven', () => tickHeaven(this, this.replayClock ?? wallClock()));
    this.guard('tickJealousy', () => tickJealousy(this, dt));
    this.guard('tickSeclusion', () => tickSeclusion(this));
    this.guard('tickLineage', () => tickLineage(this));
    this.guard('tickResistance', () => tickResistance(this));
    this.guard('tickRivalChase', () => tickRivalChase(this));
    this.guard('tickCurse', () => tickCurse(this));
    this.guard('tickClan', () => tickClan(this));
    this.guard('tickStele', () => tickStele(this));
    // Standing answers to prompts that keep coming back (systems/standing.ts, roadmap stage 52).
    if (Object.keys(this.state.standing).length) this.guard('applyStanding', () => applyStanding(this));
    this.guard('tickUpperSlab', () => tickUpperSlab(this));
    this.guard('tickCompanionAsks', () => tickCompanionAsks(this));
    this.guard('tickCircle', () => tickCircle(this));
    this.guard('tickRenown', () => tickRenown(this));
    this.guard('tickNemesis', () => tickNemesis(this));
    this.guard('tickCast', () => tickCast(this));
    this.guard('tickMasterBond', () => tickMasterBond(this));
    this.guard('tickVeins', () => tickVeins(this));
    const onRoad = isTravelling(this.state);
    this.guard('tickTravel', () => tickTravel(this));
    // What waited for the road (a queue, the default activity) starts on arrival, not before.
    if (onRoad && !isTravelling(this.state)) this.guard('arrival', () => resumeAfterRoad(this));
    this.guard('tickGu', () => tickGu(this));
    this.guard('tickSpiritVein', () => tickSpiritVein(this));
    this.guard('tickDailyTemper', () => tickDailyTemper(this));
    // Your worlds: tended by you, by your stewards, and ships coming home (systems/worldGrowth.ts, expeditions.ts).
    this.guard('tickTending', () => tickTending(this, dt));
    this.guard('tickExpeditions', () => tickExpeditions(this));
    // A failed endurance trial's injury heals in real time (systems/bodyRoad.ts).
    this.guard('tickBodyRoad', () => tickBodyRoad(this, dt));
    const queueWasRunning = queueRunning(s);
    const before = s.action?.type;
    const waitingBefore = queueWaiting(s);
    this.guard('the current activity', () => {
      if (s.action?.type === 'skill') tickSkill(this, dt);
      else if (s.action?.type === 'combat' || s.action?.type === 'dungeon' || s.action?.type === 'invasion') tickCombat(this, dt);
      else if (s.action?.type === 'contemplate') tickContemplation(this, dt);
      else if (s.action?.type === 'comprehendUnique') tickUniqueComprehension(this, dt);
      else if (s.action?.type === 'temper') tickTempering(this, dt);
      else if (s.action?.type === 'nurtureSoul') tickSoul(this, dt);
      else if (s.action?.type === 'refineDantian') tickRefining(this, dt);
    });
    // A batch worked by hand at its station cooks beside the main work (systems/handcraft.ts).
    this.guard('tickByHand', () => tickByHand(this, dt));
    this.guard('tickQueue', () => tickQueue(this, dt, queueWasRunning));
    // An activity that stopped by itself (a body tempered as far as it goes, a soul at its peak, a
    // craft out of ingredients) gives way to the default activity, not to nothing. A fight lost, or
    // Stop pressed, is left as it is.
    // (Most systems drop back to plain meditation when they stop; that is the same thing.)
    const stoppedBySelf = !s.action || (s.action.type === 'meditate' && !s.action.queued && !s.action.idle);
    if (stoppedBySelf && before && before !== 'meditate' && before !== 'combat' && before !== 'dungeon' && before !== 'invasion') {
      this.guard('the default activity', () => {
        startIdle(this, waitingBefore && s.activityQueue.length > 0);
        if (s.action && s.action.type !== 'meditate') this.log(`You turn to ${s.action.type === 'temper' ? 'tempering your body' : 'nurturing your soul'}, your default activity.`, 'info');
      });
    }
    s.playSec += dt;
    if (this.replayClock !== null) this.replayClock += dt * 1000;
  }

  /** The parts of the tick that have failed this session, each said once. */
  private failedParts = new Set<string>();

  /**
   * Run one part of the tick, and if it throws, keep the rest going. One part failing on a player's
   * save used to end every tick where it failed: cultivation crawled, gathering stopped and
   * opportunities could not be answered (CannonVulcan, 2026-11-12). The Chronicle says what broke,
   * once, so it can be sent to the developer.
   */
  private guard(part: string, run: () => void): void {
    try {
      run();
    } catch (e) {
      if (this.failedParts.has(part)) return;
      this.failedParts.add(part);
      console.error(`Ascendant Dao: ${part} failed`, e);
      const why = e instanceof Error ? e.message : String(e);
      this.log(`Something went wrong in ${part.replace(/^tick/, '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()}: “${why}”. The rest of the game goes on. Please send this line to the developer.`, 'warning');
    }
  }

  simulate(seconds: number, stepSec: number, offline = false): void {
    let remaining = seconds;
    while (remaining > 0) {
      const dt = Math.min(stepSec, remaining);
      this.step(dt, offline);
      remaining -= dt;
    }
  }

  /** After the time away is caught up: the day's reset, opportunities that lapsed, the real-time systems. */
  settleAfterAway(now: number): void {
    if (!this.state.created) return;
    // A reload right after returning: the report not yet read comes back (idle audit, Phase 3 row 1).
    this.offlineSummary ??= unreadAwayReport(this.storageKey, now);
    checkDailyReset(this, now);
    expireOpportunities(this, now);
    this.tickRealTime(now);
  }

  /**
   * The device's clock, put back or come forward again over time it was put back across. What is
   * still owed is kept in the save (`clockDebtMs`): kept for the session only, a day forward, a look
   * at the game, a day back and a reload was a day's progress as often as wanted (security audit,
   * 2026-12-22). Moves `lastUpdate`; what is left between it and `now` is real time gone by.
   */
  private clockSteps(now: number): void {
    const s = this.state;
    const ms = now - s.lastUpdate;
    if (ms < 0) {
      // The device's clock went back under the game (set by hand, or a large sync). The game used
      // to stand still, saying nothing, until the clock had caught up with where it had been (an
      // audit, 2026-11-26, AD-0021). It goes on from the new time instead: nothing is counted for
      // the gap, and nothing is taken away.
      // Said when it is long enough to be noticed in the time away it holds back (below).
      if (-ms >= OFFLINE_THRESHOLD_SEC * 1000) {
        const gap = realTimeWords(-ms / 1000);
        this.log(`The clock on this device went back ${gap}. The game carries on and nothing is lost, but the next ${gap} you spend away will not be counted.`, 'info');
      }
      s.clockDebtMs = (s.clockDebtMs ?? 0) - ms;
      s.lastUpdate = now;
    } else if ((s.clockDebtMs ?? 0) > 0 && ms > OFFLINE_THRESHOLD_SEC * 1000) {
      // The clock coming forward again over time it was put back across is not time away. Counted,
      // a day back and a day forward would be a day's cultivation for nothing, as often as wanted.
      // Only what is left of the jump once that is made up is caught up. Play while the clock was
      // back is ordinary play, and is counted as it happens.
      const madeUp = Math.min(s.clockDebtMs!, ms);
      s.clockDebtMs! -= madeUp;
      if (s.clockDebtMs! <= 0) delete s.clockDebtMs;
      s.lastUpdate += madeUp;
    }
  }

  /** Called by the UI loop with the wall clock. */
  update(now: number): void {
    const s = this.state;
    if (!s.created) {
      s.lastUpdate = now;
      return;
    }
    if (now === s.lastUpdate) return;
    this.clockSteps(now);
    const ms = now - s.lastUpdate;
    if (ms > OFFLINE_THRESHOLD_SEC * 1000) {
      this.catchUp(now);
    } else {
      if (ms > 0) this.simulate(ms / 1000, TICK_SEC);
      s.lastUpdate = now;
    }
    checkDailyReset(this, now);
    expireOpportunities(this, now);
    this.tickRealTime(now);
    checkAchievements(this, now);
    checkHarmonyDeeds(this);
    checkDisciplines(this);
    checkNamedRoots(this);
    noteSecretBodies(this);
    comprehendSixPaths(this);
    this.emit();
  }

  /** Systems that run on the real-world clock rather than simulated time. */
  tickRealTime(now: number): void {
    tickStory(this);
    // From the first tick of this session onward; a realm already open at load is on the page.
    announceRealms(this, this.lastRealTick ?? now, now);
    this.lastRealTick = now;
    tickWorldBoss(this, now);
    tickSectWar(this, now);
    tickFestivals(this, now);
    checkRealmClosing(this, now);
  }

  catchUp(now: number): void {
    const run = this.startCatchUp(now);
    if (run) while (!run.advance(Infinity));
  }

  /**
   * Time away, caught up a slice at a time (a review, 2026-11-10: a day away took seconds in one
   * piece, and the loading screen stood still the while). `advance` runs for about `budgetMs` and
   * says whether it is done; the away report is written when it is. Null when there is nothing to
   * catch up. `catchUp` runs it all at once, as before.
   */
  startCatchUp(now: number): CatchUpRun | null {
    const s = this.state;
    this.clockSteps(now);
    const seconds = Math.max(0, (now - s.lastUpdate) / 1000);
    s.lastUpdate = now;
    if (seconds < OFFLINE_THRESHOLD_SEC) return null;

    const simulated = Math.min(seconds, MAX_OFFLINE_SEC);
    const stat = (k: string) => s.stats[k] ?? 0;
    const before = {
      cultivation: stat('qiCultivated'),
      cycles: stat('cycles'),
      insight: stat('insightGained'),
      stage: s.player.realm * 100 + s.player.stage,
      bank: { ...s.bank },
      skills: Object.fromEntries(Object.entries(s.skills).map(([k, v]) => [k, v.xp])),
      paths: Object.fromEntries(Object.entries(s.paths).map(([k, v]) => [k, v.xp])),
      stones: s.spiritStones,
      kills: stat('kills'),
      defeats: stat('defeats'),
      deviations: stat('deviations'),
      opportunities: stat('opportunitiesFound'),
      fromRealm: s.player.realm,
      fromStage: s.player.stage,
      action: s.action ? { ...s.action } : null,
      queue: queueBefore(s),
    };

    this.replayClock = now - simulated * 1000;
    const capture: { moments: LogEntry[]; why: string | null } = { moments: [], why: null };
    this.awayCapture = capture;
    // Step by step rather than all at once, to see when the work changed and the Chronicle's word on why.
    const work: WorkStretch[] = [];
    // A change of work, or of what kind of time it is (filling in, waiting), starts a new stretch.
    const stretchKey = () => `${activityKey(s.action)}|${stretchKind(s)}`;
    let key = stretchKey();
    let label = activityLabel(s.action);
    let kind = stretchKind(s);
    let waitingFor = waitingReason(s);
    let since = 0;
    let done = 0;
    let finished = false;
    let sinceClock = 0;
    // The day turns at midnight inside the absence, as it does online, so the work after it counts
    // for the new day's tasks (idle audit, Phase 3 row 1). It used to turn once, at the return.
    let midnight = nextMidnight(now - simulated * 1000);
    const advance = (budgetMs: number): boolean => {
      if (finished) return true;
      const until = performance.now() + budgetMs;
      // One stretch for what is remembered (stepMemo.ts): nobody but the game acts between these steps.
      stepMemoOpen();
      this.replayClock = now - (simulated - done) * 1000;
      try {
        while (done < simulated) {
          const fighting = s.action?.type === 'combat' || s.action?.type === 'dungeon' || s.action?.type === 'invasion' || !!s.storm;
          const dt = Math.min(fighting ? OFFLINE_STEP_SEC : OFFLINE_CALM_STEP_SEC, simulated - done);
          this.step(dt, true);
          // Borrowed Dawn (Imprint Tree): the first hour away, as chosen before leaving.
          if (done < 3600 && done + dt >= 3600) impExtra.borrowDawn(this, stat('qiCultivated') - before.cultivation);
          done += dt;
          sinceClock += dt;
          const at = now - (simulated - done) * 1000;
          if (at >= midnight) {
            checkDailyReset(this, at);
            midnight = nextMidnight(at);
          }
          const now2 = stretchKey();
          if (now2 !== key) {
            work.push({ label, sec: done - since, why: capture.why, kind, waitingFor });
            capture.why = null;
            key = now2;
            label = activityLabel(s.action);
            kind = stretchKind(s);
            waitingFor = waitingReason(s);
            since = done;
          }
          // Checked every so many steps: reading the clock every step costs more than the step.
          if (sinceClock >= 64) {
            sinceClock = 0;
            if (performance.now() >= until) break;
          }
        }
      } finally {
        stepMemoClose();
        this.replayClock = null;
      }
      if (done < simulated) return false;
      this.awayCapture = null;
      finished = true;
      report();
      return true;
    };
    const report = () => {
    // The last stretch is told too now, so the totals cover the whole absence.
    work.push({ label, sec: simulated - since, why: null, kind, waitingFor });
    const totals = stretchTotals(work);
    if (work.length > WORK_STRETCHES_MAX) {
      const rest = work.splice(WORK_STRETCHES_MAX - 1);
      work.push({ label: `${rest.length} more changes, ending with ${rest[rest.length - 1].label.toLowerCase()}`, sec: rest.reduce((t, w) => t + w.sec, 0), why: null, kind: rest[rest.length - 1].kind });
    }

    const items: Record<string, number> = {};
    for (const id of new Set([...Object.keys(before.bank), ...Object.keys(s.bank)])) {
      const diff = (s.bank[id] ?? 0) - (before.bank[id] ?? 0);
      if (diff !== 0) items[id] = diff;
    }
    const skillXp: OfflineSummary['skillXp'] = {};
    for (const [k, v] of Object.entries(s.skills)) {
      const diff = v.xp - before.skills[k];
      if (diff > 0) skillXp[k as SkillId] = diff;
    }
    const pathXp: OfflineSummary['pathXp'] = {};
    for (const [k, v] of Object.entries(s.paths)) {
      const diff = v.xp - before.paths[k];
      if (diff > 0) pathXp[k as PathId] = diff;
    }
    const dying = lifespanNotice(this);
    const queue = awayQueue(this, before.queue);
    const defeated = stat('defeats') > before.defeats;
    const deviations = stat('deviations') - before.deviations;
    this.offlineSummary = {
      queue,
      quiet: !queue && !defeated && deviations === 0 && !dying,
      story: [...(dying ? [`${dying}.`] : []), ...awayStory({
        seconds,
        simulatedSeconds: simulated,
        cycles: stat('cycles') - before.cycles,
        kills: stat('kills') - before.kills,
        items,
        spiritStones: s.spiritStones - before.stones,
        defeated: stat('defeats') > before.defeats,
        from: { realm: before.fromRealm, stage: before.fromStage },
        to: { realm: s.player.realm, stage: s.player.stage },
        action: before.action,
        moments: awayMoments(capture.moments),
      })],
      work,
      workTotals: totals,
      seconds,
      simulatedSeconds: simulated,
      cultivation: stat('qiCultivated') - before.cultivation,
      cycles: stat('cycles') - before.cycles,
      insight: stat('insightGained') - before.insight,
      stagesGained: s.player.realm * 100 + s.player.stage - before.stage,
      items,
      skillXp,
      pathXp,
      spiritStones: s.spiritStones - before.stones,
      kills: stat('kills') - before.kills,
      deviations: stat('deviations') - before.deviations,
      opportunities: stat('opportunitiesFound') - before.opportunities,
      defeated: stat('defeats') > before.defeats,
    };
    keepAwayReport(this.storageKey, this.offlineSummary, now);
    };
    return { seconds, simulated, advance, fraction: () => (simulated > 0 ? done / simulated : 1) };
  }

  /** Today's fortune has been read (or put off): the card goes until tomorrow. */
  drawFortune(): void {
    this.state.daily.drawn = true;
    this.commit();
    this.save();
  }

  dismissOfflineSummary(): void {
    this.offlineSummary = null;
    keepAwayReport(this.storageKey, null);
    this.emit();
  }

  // ── Commands ───────────────────────────────────────────
  private commit(): void {
    this.invalidate();
    this.emit();
  }

  createCharacter(opts: CharacterOptions): void {
    const now = wallClock();
    // The prologue may already have been read, on the creation screen before this cultivator existed.
    const prologueRead = this.state.tutorial.seen.includes(PROLOGUE_INTRO);
    createCharacter(this.state, opts);
    // The manual and layout a life before chose for this one (Imprint Tree, systems/imprintLife.ts).
    impLife.afterBirth(this);
    // The nature chosen with them, if one was (roadmap stage 60); otherwise the Character page asks.
    if (opts.nature) chooseOwnNature(this.state, opts.nature);
    // Each life draws its own origin, and begins its story from the prologue.
    // A life born after the story's end is born into the world it made, and is not told it again.
    this.state.story = { origin: rollOrigin(this.state), seen: prologueRead ? ['p0'] : [], queue: [], choices: {}, world: this.state.legacy.seal ?? null, aside: false, passed: [], company: [], parted: [], talks: 0, talkDay: 0, played: {}, at: {} };
    // A first life starts its introductions over; a later one keeps those already read (audit AD-0138).
    beginTutorial(this.state);
    this.state.lastUpdate = now;
    this.log(`${this.state.player.name} sets foot on the path of cultivation.`, 'realm');
    // The world remembers the life before (roadmap stage 45): how it ended, and the world it left.
    for (const line of worldRemembers(this.state)) this.log(`📜 ${line}`, 'realm');
    // The egg that waits, said on the first day rather than nowhere (idle audit, Phase 3 row 5).
    const egg = waitingEggLine(this.state);
    if (egg) this.log(`🥚 ${egg}`, 'info');
    checkDailyReset(this, now);
    // The first day has the tutorial; the fortune sticks can wait for the second.
    this.state.daily.drawn = true;
    // The opening chapters queued now, so the first thing on screen is the story and not the tour.
    tickStory(this);
    this.commit();
    this.save();
  }

  private stopCombat(): void {
    // A dungeon run left for anything else keeps its place (roadmap stage 40): no entry is lost.
    const left = pauseDungeon(this.state);
    if (left) this.log(`You step out of the ${DUNGEON_BY_ID[left]?.name ?? 'dungeon'}. Your place is kept for when you come back.`, 'info');
    this.state.combat = null;
    this.state.buffs = this.state.buffs.filter((b) => b.kind !== 'technique');
  }

  /**
   * A sealed door is only a real decision if it actually stops you. Every action entry point
   * checks it, rather than relying on the UI to hide the buttons.
   */
  private sealedIn(): boolean {
    if (isTravelling(this.state)) {
      this.log('You are on the road. Wait until you arrive.', 'warning');
      this.emit();
      return true;
    }
    if (!inSeclusion(this.state)) return false;
    this.log('The door is sealed. Break seclusion first if this cannot wait.', 'warning');
    this.emit();
    return true;
  }

  /** One dangerous encounter at a time: no hunt, dungeon or trial while inside a secret realm. */
  private inSecretRealm(): boolean {
    const why = realmFightBlocker(this.state);
    if (!why) return false;
    this.log(why, 'warning');
    this.emit();
    return true;
  }

  meditate(): void {
    // Qi circulates on the road and behind a sealed door alike: nothing stops this.
    this.stopCombat();
    this.state.action = { type: 'meditate' };
    this.commit();
  }

  /** Nurture the soul (systems/soul.ts): it takes the slot meditation would. */
  nurtureSoul(): void {
    if (this.sealedIn() || nurtureBlocker(this.state)) return;
    this.stopCombat();
    this.state.action = { type: 'nurtureSoul' };
    this.commit();
  }

  /** Expand your sect's grounds (systems/ownSect.ts). */
  expandSectGrounds(): boolean {
    const ok = expandSectGrounds(this);
    this.commit();
    return ok;
  }

  /** Go out to meet the invaders at a besieged town (systems/invasion.ts). */
  defendTown(): boolean {
    if (this.sealedIn()) return false;
    const ok = defendTown(this);
    this.commit();
    return ok;
  }

  // ── A world that moves (roadmap stage 57, systems/wilds.ts) ──

  fightTerror(regionId: string): boolean {
    if (this.sealedIn()) return false;
    const ok = fightTerror(this, regionId);
    this.commit();
    return ok;
  }

  listenInTeahouse(): boolean {
    const ok = !!listenInTeahouse(this);
    this.commit();
    return ok;
  }

  dropRumour(id: number): void {
    dropRumour(this, id);
    this.commit();
  }

  takeRequest(townId: string, id: string): boolean {
    const ok = takeRequest(this, townId, id);
    this.commit();
    return ok;
  }

  dropRequest(id: string): void {
    dropRequest(this, id);
    this.commit();
  }

  deliverRequest(id: string): boolean {
    const ok = deliverRequest(this, id);
    this.commit();
    return ok;
  }

  // ── Things to find (roadmap stage 57, Release 3, systems/finds.ts) ──

  buyAndCut(stoneId: string): boolean {
    const ok = !!buyAndCut(this, stoneId);
    this.commit();
    return ok;
  }

  waitOnMaster(regionId: string): boolean {
    const ok = waitOnMaster(this, regionId);
    this.commit();
    return ok;
  }

  challengeMaster(regionId: string): boolean {
    if (this.sealedIn()) return false;
    const ok = !!challengeMaster(this, regionId);
    this.commit();
    return ok;
  }

  openGrave(life: number): boolean {
    const ok = openGrave(this, life);
    this.commit();
    return ok;
  }

  sealInheritance(stones: number): boolean {
    const ok = sealInheritance(this, stones);
    this.commit();
    return ok;
  }

  openSeal(): boolean {
    const ok = openSeal(this);
    this.commit();
    return ok;
  }

  buyGhostLot(lotId: string): boolean {
    const ok = buyGhostLot(this, lotId);
    this.commit();
    return ok;
  }

  fightArena(): boolean {
    if (this.sealedIn()) return false;
    const ok = !!fightArena(this);
    this.commit();
    return ok;
  }

  // ── The long arcs (roadmap stage 57, Release 4, systems/arcs.ts) ──

  growTown(): boolean {
    const ok = growTown(this);
    this.commit();
    return ok;
  }

  claimThrone(kingdomId: string): boolean {
    if (this.sealedIn()) return false;
    const ok = claimThrone(this, kingdomId);
    this.commit();
    return ok;
  }

  answerPretender(): boolean {
    if (this.sealedIn()) return false;
    const ok = answerPretender(this);
    this.commit();
    return ok;
  }

  /** The standing order to answer a pretender yourself if the days run out. */
  setAnswerAway(on: boolean): void {
    setAnswerAway(this, on);
    this.commit();
  }

  abdicate(): void {
    abdicate(this);
    this.commit();
  }

  raiseInnerLand(phase: PhaseId): boolean {
    const ok = raiseInnerLand(this, phase);
    this.commit();
    return ok;
  }

  /** Refine the Foundation or the Golden Core (systems/dantianRefining.ts): it takes the slot meditation would. */
  startRefining(target: 'foundation' | 'core'): void {
    if (this.sealedIn()) return;
    this.stopCombat();
    if (startRefining(this, target)) this.commit();
  }

  attemptRefining(): { ok: boolean; text: string } | null {
    const r = attemptRefining(this);
    this.commit();
    return r;
  }

  attemptSoulTrial(choice: number): { ok: boolean; text: string } {
    const r = attemptSoulTrial(this, choice);
    this.commit();
    return r;
  }

  mendSoul(): boolean {
    const ok = mendSoul(this);
    this.commit();
    return ok;
  }

  setSoulMethod(id: string | null): void {
    setSoulMethod(this, id);
    this.commit();
  }

  /** Sit Deep (paid with Soul Essence) or Still (free) on the Soul Road. */
  setSoulDeep(deep: boolean): void {
    setSoulDeep(this, deep);
    this.commit();
  }

  /** Soul Essence that sittings, seclusion and the Astral Dao never spend below. */
  setSoulReserve(qty: number): void {
    setSoulReserve(this, qty);
    this.commit();
  }

  /** Place a memory in the Sea of Consciousness, at Sea Opening. */
  chooseSoulAnchor(id: string): boolean {
    const ok = chooseAnchor(this, id);
    this.commit();
    this.save();
    return ok;
  }

  /** Light soul-calming incense for the stage of the soul under way. */
  lightIncense(): boolean {
    const ok = lightIncense(this);
    this.commit();
    return ok;
  }

  /** Yang Spirit: the soul walks out to scout a place you have been, once a day. */
  scoutWithSoul(): string | null {
    const r = scoutWithSoul(this);
    this.commit();
    this.save();
    return r;
  }

  /** Soul Palace: the soul art placed at the palace's centre. */
  setSoulPalaceArt(id: string | null): void {
    setPalaceArt(this, id);
    this.commit();
  }

  /** World Soul: reach out into the world for a chance encounter, once a day. */
  reachWithSoul(): boolean {
    const ok = reachWithSoul(this);
    this.commit();
    this.save();
    return ok;
  }

  /** Dao Soul: imprint a Dao on the avatar. */
  setSoulImprint(id: string | null): void {
    setImprint(this, id);
    this.commit();
  }

  /** The Eternal Soul: the art carried through rebirth. */
  setSoulKeptArt(id: string | null): void {
    setKeptArt(this, id);
    this.commit();
    this.save();
  }

  /** Steady the soul with a Soul Nourishing Pill after a failed trial. */
  steadySoul(): boolean {
    const ok = steadySoul(this);
    this.commit();
    return ok;
  }

  /** Choose the trial answer Eternal Memory carries into every life after. */
  chooseSoulMemory(toRank: number, choice: number): boolean {
    const ok = chooseMemory(this, toRank, choice);
    this.commit();
    this.save();
    return ok;
  }

  setBodyMethod(id: string | null): void {
    setBodyMethod(this, id);
    this.commit();
  }

  /** Take a unique Dao as your own, for this life (data/daos.ts). */
  takeUniqueDao(id: string): boolean {
    const ok = takeUniqueDao(this, id);
    this.commit();
    return ok;
  }

  // ── The worlds up close (roadmap stage 42, release 3; systems/worldGrowth.ts) ──

  /** Make the offering for a world's next step. */
  offerToWorld(key: string, region: string): boolean {
    const ok = makeWorldOffering(this, key, region);
    this.commit();
    return ok;
  }

  /** Tend a world whose offering is made. */
  tendWorld(key: string): boolean {
    if (this.sealedIn()) return false;
    this.stopCombat();
    const ok = startTending(this, key);
    if (ok) this.log('You turn your attention to a world of your own, and begin to tend it.', 'info');
    this.commit();
    return ok;
  }

  /** A world's own rule: a vent, a monument, a land or a tide. */
  worldRuleAct(act: { kind: 'vent'; vent: number } | { kind: 'monument'; itemId: string } | { kind: 'land'; land: number } | { kind: 'storeTide' } | { kind: 'releaseTide' } | { kind: LaterRuleAct }, key: string, region: string): boolean {
    const ok =
      act.kind !== 'vent' && act.kind !== 'monument' && act.kind !== 'land' && act.kind !== 'storeTide' && act.kind !== 'releaseTide' ? laterRuleAct(this, key, act.kind)
      : act.kind === 'vent' ? redirectVent(this, key, act.vent)
      : act.kind === 'monument' ? restoreMonument(this, key, act.itemId, region)
      : act.kind === 'land' ? chooseLand(this, key, act.land, region)
      : act.kind === 'storeTide' ? storeTide(this, key, region)
      : releaseTide(this, key);
    this.commit();
    return ok;
  }

  /** Send a disciple to tend a world, or call them back (release 4). */
  setSteward(key: string, region: string, uid: number | null): boolean {
    const ok = uid === null ? recallSteward(this, key) : assignSteward(this, key, uid, region);
    this.commit();
    return ok;
  }

  /** Make a sanctuary active, or rest it (release 4). */
  setSanctuary(key: string, active: boolean): boolean {
    const ok = setSanctuary(this, key, active);
    this.invalidate();
    this.commit();
    return ok;
  }

  /** The map has stamped the tides of Heaven's Will that have begun: it does not stamp them again. */
  seeTides(): void {
    markTidesSeen(this.state);
    this.commit();
  }

  /** Pin a world to the top of The Three Thousand, or unpin it (Aaru). Kept in the save, newest last. */
  pinWorld(key: string, pinned: boolean): void {
    const pins = this.state.legacy.pinnedWorlds.filter((k) => k !== key);
    this.state.legacy.pinnedWorlds = pinned ? [...pins, key] : pins;
    this.commit();
  }

  /** Send a ship from one of your worlds to another (release 4). */
  sendExpedition(from: string, to: string, toRegion: string): boolean {
    const ok = sendExpedition(this, from, to, toRegion);
    this.commit();
    return ok;
  }

  /** Sit in comprehension of your own Dao. */
  comprehendUnique(): void {
    if (this.sealedIn()) return;
    const def = uniqueDaoDef(this.state);
    if (!def) return;
    this.stopCombat();
    this.state.action = { type: 'comprehendUnique' };
    this.log(`You sit in comprehension of the ${def.name}.`, 'info');
    this.commit();
  }

  attemptUniqueBreakthrough(): boolean | null {
    const r = attemptUniqueBreakthrough(this);
    this.commit();
    this.save();
    return r;
  }

  contemplate(daoId: DaoId): void {
    if (!DAOS[daoId] || this.sealedIn()) return;
    const blocked = contemplateBlocker(this.state, daoId);
    if (blocked) {
      this.log(`You cannot contemplate the ${DAOS[daoId].name} now: ${blocked}`, 'warning');
      this.emit();
      return;
    }
    this.stopCombat();
    this.state.action = { type: 'contemplate', daoId };
    this.log(`You sit in contemplation of the ${DAOS[daoId].name}.`, 'info');
    this.commit();
  }

  /** The Daos to contemplate in turn when the one you are on fills or clouds (at most DAO_QUEUE_MAX, no repeats). */
  setDaoQueue(queue: (DaoId | null)[]): void {
    const clean = queue.filter((id): id is DaoId => !!id && !!DAOS[id]);
    this.state.daoQueue = [...new Set(clean)].slice(0, DAO_QUEUE_MAX);
    this.commit();
  }

  /** Let the early Dao levels break through by themselves at this chance or better; 0 turns it off. */
  setDaoAuto(threshold: number): void {
    this.state.daoAuto = DAO_AUTO_THRESHOLDS.includes(threshold) ? threshold : 0;
    this.commit();
  }

  startSkill(actionId: string): void {
    const def = SKILL_ACTIONS[actionId];
    if (!def) return;
    const check = canPerform(this.state, def);
    if (!check.ok) {
      this.log(`Cannot start ${def.name}: ${check.reason}.`, 'warning');
      this.emit();
      return;
    }
    if (this.sealedIn()) return;
    this.stopCombat();
    this.state.action = { type: 'skill', actionId, progressSec: 0 };
    this.commit();
  }

  // ── The activity queue (systems/activityQueue.ts) ──

  /**
   * Jobs were just added. When the queue was empty and you are only resting (meditating, your default
   * activity, or nothing), it starts at once: a batch queued at bedtime sat paused all night, since
   * meditating counted as something started by hand (the whole-game audit, 2026-12-07). A queue that
   * already held jobs keeps its state, so one you paused stays paused, and a craft or fight you started
   * by hand is not taken over.
   */
  private afterQueued(wasEmpty: boolean): void {
    const a = this.state.action;
    const resting = !a || a.type === 'meditate' || ('idle' in a && !!a.idle);
    if (wasEmpty && resting && !this.sealedIn()) this.runQueue();
    else this.commit();
  }

  /** Add a craft to the queue: this recipe, so many times. */
  queueCraft(actionId: string, qty: number, opts: { until?: number; keep?: number; make?: number } = {}): boolean {
    const wasEmpty = this.state.activityQueue.length === 0;
    const ok = queueCraft(this.state, actionId, qty, opts);
    if (ok) {
      rememberJob(this.state, this.state.activityQueue[this.state.activityQueue.length - 1]);
      this.afterQueued(wasEmpty);
    }
    return ok;
  }

  /**
   * Plan and queue a batch whole (systems/batchPlan.ts): the crafts that feed it, counting what the jobs
   * already queued will leave, then the batch. Nothing is added unless all of it fits. Returns the jobs added.
   */
  queueBatchPlan(actionId: string, runs: number, opts: { until?: number; keep?: number; make?: number } = {}): number {
    const wasEmpty = this.state.activityQueue.length === 0;
    const plan = planBatch(this.state, actionId, runs, opts.keep ?? 0);
    const added = queuePlan(this.state, actionId, plan, { qty: opts.until !== undefined ? 1 : runs, ...opts });
    if (added > 0) {
      rememberJob(this.state, this.state.activityQueue[this.state.activityQueue.length - 1]);
      this.afterQueued(wasEmpty);
    }
    return added;
  }

  /** Set your worker puppets to gather what a batch is short of (systems/puppetGather.ts). Returns how many went. */
  gatherForBatch(actionId: string, runs: number, keep: number): number {
    const def = SKILL_ACTIONS[actionId];
    if (!def) return 0;
    const n = sendGatherers(this, planBatch(this.state, actionId, runs, keep), def.name);
    if (n) this.commit();
    return n;
  }

  /**
   * Queue what a stuck craft is missing just before it (the roadmap's stage 52). A queue that was
   * waiting goes on at once with the first of them; a paused one stays paused. Returns how many were added.
   */
  queueFeeders(index: number): number {
    const added = queueFeeders(this.state, index);
    if (added && queueWaiting(this.state)) this.runQueue();
    else if (added) this.commit();
    return added;
  }

  /** Add a fight to the queue: so many kills of this beast. */
  queueFight(regionId: string, monsterId: string, qty: number, opts: { keepHeal?: number; until?: { itemId: string; qty: number }; make?: { itemId: string; qty: number } } = {}): boolean {
    const wasEmpty = this.state.activityQueue.length === 0;
    const ok = queueFight(this.state, regionId, monsterId, qty, opts);
    if (ok) {
      rememberJob(this.state, this.state.activityQueue[this.state.activityQueue.length - 1]);
      this.afterQueued(wasEmpty);
    }
    return ok;
  }

  /** Add dungeon runs to the queue (Kit, 2026-12-06), stopping early as a run started by hand can. */
  queueDungeon(dungeonId: string, runs: number, opts: { keepHeal?: number; until?: { itemId: string; qty: number }; chaos?: boolean } = {}): boolean {
    const wasEmpty = this.state.activityQueue.length === 0;
    const ok = queueDungeon(this.state, dungeonId, runs, opts);
    if (ok) this.afterQueued(wasEmpty);
    return ok;
  }

  // ── Routines, Again and low-stock suggestions (systems/routines.ts, roadmap stage 52) ──

  /** Keep the queue as it is now as routine `index` (a new one past the end). */
  saveRoutine(name: string, index?: number): boolean {
    const ok = saveRoutine(this.state, name, index);
    if (ok) this.commit();
    return ok;
  }

  deleteRoutine(index: number): void {
    deleteRoutine(this.state, index);
    this.commit();
  }

  /** Add a routine's jobs, its supplies worked out afresh, whole or not at all. Returns the jobs added. */
  loadRoutine(index: number): number {
    const r = this.state.routines[index];
    return r ? this.loadJobs(r.jobs) : 0;
  }

  /** Queue again the last craft or fight you queued (the newer when not said). Returns the jobs added. */
  repeatLast(kind?: 'craft' | 'fight'): number {
    const which = kind ?? this.state.lastJobs.last;
    const job = which ? this.state.lastJobs[which] : null;
    if (!job) return 0;
    const added = this.loadJobs([job]);
    const name = jobName({ ...job, made: 0, done: 0, spent: 0 } as unknown as QueueJob);
    this.log(added ? `Queued again: ${name}${added > 1 ? `, with ${added - 1} ${added === 2 ? 'job' : 'jobs'} to supply it` : ''}.` : `${name} could not be queued again now.`, added ? 'info' : 'warning');
    this.emit();
    return added;
  }

  private loadJobs(jobs: RoutineJob[]): number {
    const wasEmpty = this.state.activityQueue.length === 0;
    const added = loadPlanned(this.state, planRoutine(this.state, jobs));
    if (added) {
      if (queueWaiting(this.state)) this.runQueue();
      else this.afterQueued(wasEmpty);
    }
    return added;
  }

  /** The pills ticked for the next breakthrough, kept until you change them (roadmap stage 52). */
  setBreakthroughPicks(ids: string[]): void {
    this.state.breakthroughPicks = ids.filter((id) => !!ITEMS[id]).slice(0, 32);
    this.commit();
  }

  /** What a profession's queue adder opens on next time: the last recipe and amount you added. */
  setLastRecipe(skill: string, last: { actionId: string; mode: 'times' | 'until' | 'make'; qty: number; keep: number }): void {
    if (!SKILL_ACTIONS[last.actionId]) return;
    this.state.lastRecipe = { ...this.state.lastRecipe, [skill]: { ...last } };
    this.commit();
  }

  /** Ask to be reminded when something opens, or take it back. Returns whether it is now asked for. */
  toggleRemindMe(key: string, title: string, at: number): boolean {
    const on = toggleRemindMe(this.state, key, title, at, wallClock());
    this.commit();
    return on;
  }

  /** Set or clear a standing answer (systems/standing.ts). */
  setStanding(key: string, answer: string | null): void {
    setStanding(this.state, key, answer);
    this.commit();
  }

  setRestock(itemId: string, below: number, to: number): boolean {
    const ok = setRestock(this.state, itemId, below, to);
    if (ok) this.commit();
    return ok;
  }

  removeRestock(itemId: string): void {
    removeRestock(this.state, itemId);
    this.commit();
  }

  /** Add an activity to the queue for so many hours, or until it stops by itself (0). */
  queueTimed(activity: TimedActivity, hours: number, daoId?: DaoId): boolean {
    const wasEmpty = this.state.activityQueue.length === 0;
    const ok = queueTimed(this.state, activity, hours, daoId);
    if (ok) this.afterQueued(wasEmpty);
    return ok;
  }

  /**
   * Change a queued job's amounts in place (roadmap stage 52). A job lowered to what it has already
   * done is finished: the one under way moves the queue on, any other just leaves it.
   */
  editQueued(index: number, edit: JobEdit): void {
    const s = this.state;
    const job = s.activityQueue[index];
    if (!job) return;
    const running = index === 0 && queueRunning(s);
    const done = editJob(s, index, edit);
    // The runs under way read their stops from the action, not the job.
    if (running && !done && job.kind === 'dungeon' && s.action?.type === 'dungeon') {
      s.action.runs = Math.max(0, job.qty - job.done - 1);
      s.action.until = job.until && { ...job.until };
      s.action.keepHeal = job.keepHeal;
    }
    if (done && running) finishJob(this, `${jobName(job)} done: its count was lowered to what it had made.`);
    else if (done) s.activityQueue.splice(index, 1);
    this.commit();
  }

  /** Take a job out of the queue. Taking out the one under way moves on to the next. */
  unqueue(index: number): void {
    if (unqueue(this.state, index)) this.carryOnQueue();
    this.commit();
  }

  /** Choose what you do when nothing is scheduled (systems/activityQueue.ts). */
  setIdleActivity(id: IdleActivity): void {
    if (setIdleActivity(this.state, id)) this.commit();
  }

  /** Move a job to another place in the queue; it keeps what it has done. */
  moveQueued(from: number, to: number): void {
    if (moveJob(this.state, from, to)) this.carryOnQueue();
    this.commit();
  }

  /** Take several jobs out of the queue at once. */
  unqueueMany(indices: number[]): void {
    if (unqueueMany(this.state, indices)) this.carryOnQueue();
    this.commit();
  }

  /** Put jobs just taken out back where they stood (systems/activityQueue.ts, requeue). */
  requeue(back: { index: number; job: QueueJob }[]): void {
    if (requeue(this.state, back.map((b) => ({ index: b.index, job: structuredClone(b.job) })))) this.carryOnQueue();
    this.commit();
  }

  /** Move a job one place earlier. */
  moveQueuedEarlier(index: number): void {
    if (moveEarlier(this.state, index)) this.carryOnQueue();
    this.commit();
  }

  /** The job under way is gone from the front: start what is there now, or go back to meditation. */
  private carryOnQueue(): void {
    this.stopCombat();
    startOrWait(this);
  }

  /** Set the queue going, or carry on with it from where it was paused, from its first job that can be done now. */
  runQueue(): void {
    if (this.sealedIn()) return;
    // Too wounded to fight is asked of each fight as it starts (activityQueue.ts, tryStart), so a fight
    // waits while the jobs that can run do, wherever it stands in the queue.
    this.stopCombat();
    startOrWait(this);
    this.commit();
  }

  /** Whether the queue is what you are doing now. */
  queueRunning(): boolean {
    return queueRunning(this.state);
  }

  startCombat(regionId: string, monsterId: string): void {
    if (this.sealedIn() || this.inSecretRealm()) return;
    const region = REGIONS.find((r) => r.id === regionId);
    if (!region?.monsters.includes(monsterId) || !MONSTERS[monsterId]) return;
    const below = belowBlocker(this.state, region);
    if (below) {
      this.log(below, 'warning');
      this.emit();
      return;
    }
    const wounded = woundBlocker(this);
    if (wounded) {
      this.log(wounded, 'warning');
      this.emit();
      return;
    }
    const resource = this.state.combat?.resource ?? 0;
    this.state.action = { type: 'combat', regionId, monsterId };
    this.state.combat = { ...newCombatState(monsterId), resource };
    this.log(`You engage ${MONSTERS[monsterId].name}.`, 'info');
    this.commit();
  }

  /** Enter a dungeon, for `runs` runs or (unset) for as long as you can pay. */
  startDungeon(dungeonId: string, runs?: number, stops: { until?: { itemId: string; qty: number }; keepHeal?: number; chaos?: boolean } = {}): void {
    if (this.sealedIn() || this.inSecretRealm()) return;
    const previous = { action: this.state.action, combat: this.state.combat };
    const left = pauseDungeon(this.state);
    this.stopCombat();
    if (!startDungeon(this, dungeonId, runs, stops)) {
      Object.assign(this.state, previous);
      // Still in the run it was going to leave: no place to keep.
      if (left && this.state.dungeonRecords[left]) this.state.dungeonRecords[left].paused = null;
    }
    this.commit();
  }

  /** Take up a dungeon run where you left it. */
  resumeDungeon(dungeonId: string): void {
    if (this.sealedIn() || this.inSecretRealm()) return;
    const blocked = resumeBlocker(this.state, dungeonId);
    if (blocked) {
      this.log(blocked, 'warning');
      this.emit();
      return;
    }
    this.stopCombat();
    resumeDungeon(this, dungeonId);
    this.commit();
  }

  /** Let go of a dungeon run left part-way: its entry is gone. */
  forgetDungeonRun(dungeonId: string): void {
    const rec = this.state.dungeonRecords[dungeonId];
    if (rec) rec.paused = null;
    this.commit();
  }

  /** Finish the dungeon run under way and enter no more. */
  stopAfterThisRun(): void {
    stopAfterThisRun(this.state);
    this.commit();
  }

  /** Mark or unmark a favourite (systems/presets.ts). */
  toggleFavourite(key: string): void {
    toggleFavourite(this.state, key);
    this.commit();
  }

  /** Keep a Treatise on the Crafts open by itself while a profession is worked. */
  setReadTreatise(on: boolean): void {
    this.state.puppets.readTreatise = on;
    this.commit();
  }

  /** Face a lord of your realm under a Dao trial's rule (systems/daoTrials.ts). */
  startDaoTrial(id: DaoTrialId): void {
    if (this.sealedIn() || this.inSecretRealm()) return;
    this.stopCombat();
    startDaoTrial(this, id);
    this.commit();
  }

  /** One Breath, Two Truths (Imprint Tree): a Dao trial at your realm's gate, for a Dao. */
  startTruthTrial(id: DaoTrialId, dao: DaoId): void {
    if (this.sealedIn() || this.inSecretRealm()) return;
    this.stopCombat();
    startTruthTrial(this, id, dao);
    this.commit();
  }

  stopAction(): void {
    this.stopCombat();
    this.state.action = null;
    this.commit();
  }

  // Circulation
  guide(touch = false): GuideResult {
    const result = guideQi(this, touch);
    if (result.result !== 'none') this.lastGuide = { result: result.result, at: wallClock(), point: result.result === 'resonance' ? result.point : undefined };
    this.emit();
    return result;
  }

  setRoute(routeId: string): void {
    if (setRoute(this, routeId)) this.commit();
  }

  /** Ask for a fiercer storm at the next breakthrough (systems/peak.ts, COURT_STEPS). */
  setCourting(step: number): void {
    if (setCourting(this, step)) this.commit();
  }

  setPace(pace: PaceId): void {
    setPace(this, pace);
    this.commit();
  }

  forceAdvance(): void {
    forceAdvance(this);
    this.commit();
  }

  attemptBreakthrough(pillIds: string[]): BreakthroughOutcome | null {
    const outcome = attemptBreakthrough(this, pillIds);
    if (outcome?.tribulation) this.tribulationReport = outcome.tribulation;
    this.commit();
    this.save();
    return outcome;
  }

  /** The breakthrough, with its tribulation to be faced in person in the walk (Roadmap stage 2). */
  faceTribulation(pillIds: string[]): BreakthroughOutcome | null {
    const outcome = attemptBreakthrough(this, pillIds, true);
    if (outcome?.tribulation) this.tribulationReport = outcome.tribulation;
    this.commit();
    this.save();
    return outcome;
  }

  /** The breakthrough, with its tribulation faced by hand on the Cultivation page (ui/HandStorm.tsx). */
  faceTribulationByHand(pillIds: string[]): BreakthroughOutcome | null {
    const outcome = attemptBreakthrough(this, pillIds, 'hand');
    if (outcome?.tribulation) this.tribulationReport = outcome.tribulation;
    this.commit();
    this.save();
    return outcome;
  }

  /** The next bolt of the storm overhead lands: a graze if you stepped out from under its mark. */
  stormBolt(graze: boolean, at: { x: number; z: number } | null = null): StormStrike | null {
    const strike = stormBolt(this, graze, at);
    if (strike?.report) this.tribulationReport = strike.report;
    this.commit();
    this.save();
    return strike;
  }

  /** Plant your Tribulation Warding Array where you stand, under the storm. */
  plantArray(at: { x: number; z: number }): boolean {
    const ok = plantArray(this, at);
    this.commit();
    return ok;
  }

  /** Raise an attuned treasure against the sky: it takes the next bolt. Its name, or null. */
  raiseTreasure(): string | null {
    const name = raiseTreasure(this);
    this.commit();
    return name;
  }

  /** How many bolts the storm overhead brings in all (0 with none). */
  stormTotal(): number {
    return stormBoltTotal(this);
  }

  /** Walking away from a storm: the rest strikes in full. */
  abandonStorm(): void {
    if (!this.state.storm) return;
    this.log('You turn away from the storm. Heaven does not: the rest of the bolts strike in full.', 'warning');
    const strike = finishStorm(this);
    if (strike?.report) this.tribulationReport = strike.report;
    this.commit();
    this.save();
  }

  dismissTribulation(): void {
    this.tribulationReport = null;
    this.emit();
  }

  // Sects
  joinSect(sectId: string): void {
    if (this.maskShuts('sect')) return;
    joinSect(this, sectId);
    this.commit();
    this.save();
  }

  leaveSect(): void {
    leaveSect(this);
    this.commit();
    this.save();
  }

  promoteInSect(): void {
    if (this.maskShuts('sect')) return;
    promote(this);
    this.commit();
    this.save();
  }

  /** Buy from your own sect's shelves (systems/ownSect.ts). */
  buyFromOwnShelf(itemId: string, times = 1): boolean {
    const ok = buyFromOwnShelf(this, itemId, times);
    this.commit();
    return ok;
  }

  /** Stand a trial of rank against one of your sect's elders (systems/sect.ts). */
  standRankTrial(): { won: boolean; text: string } | null {
    if (this.maskShuts('sect')) return null;
    const r = rankTrial(this);
    this.commit();
    this.save();
    return r;
  }

  /** Take on a perilous sect mission: its day starts now (systems/sect.ts). */
  acceptMission(uid: number): void {
    if (this.maskShuts('sect')) return;
    acceptMission(this, uid);
    this.commit();
  }

  claimMission(uid: number): void {
    if (this.maskShuts('sect')) return;
    claimMission(this, uid);
    this.commit();
    this.save();
  }

  /**
   * Claim every finished mission that only pays (roadmap stage 52), one receipt. Deliveries, which hand
   * over items, stay yours to hand in one by one. Returns how many were claimed.
   */
  claimFinishedMissions(): number {
    if (this.maskShuts('sect')) return 0;
    const ready = this.state.sect.missions.filter((m) => m.type !== 'deliver' && !missionAwaitsAcceptance(m) && missionDone(this.state, m).done);
    let n = 0;
    for (const m of ready) if (claimMission(this, m.uid)) n++;
    if (n) {
      this.commit();
      this.save();
    }
    return n;
  }

  /** Send several disciples on the same errand. Returns who went, and who could not and why. */
  sendSeveralOnErrand(uids: number[], kind: ErrandKind, regionId: string): { sent: number; refused: string[] } {
    let sent = 0;
    const refused: string[] = [];
    for (const uid of uids) {
      const d = this.state.ownSect.disciples.find((x) => x.uid === uid);
      if (sendOnErrand(this, uid, kind, regionId)) sent++;
      else if (d) refused.push(d.name);
    }
    if (sent) this.save();
    this.commit();
    return { sent, refused };
  }

  /**
   * What queueing a mission would add, or null when it cannot be queued (cultivation, a mission
   * already done). A hunt is the kills still owed; a gathering or a delivery is the work that makes
   * what is still short (Kit, 2026-12-05); a dungeon is the clears still owed (Kit, 2026-12-06).
   */
  missionJob(uid: number): { kind: 'fight'; regionId: string; monsterId: string; qty: number } | { kind: 'craft'; actionId: string; qty: number; make: number } | { kind: 'dungeon'; dungeonId: string; qty: number } | null {
    const s = this.state;
    const m = s.sect.missions.find((x) => x.uid === uid);
    if (!m || missionAwaitsAcceptance(m) || missionLocked(s, m)) return null;
    const left = m.qty - missionDone(s, m).value;
    if (left <= 0) return null;
    if (m.type === 'hunt') {
      const region = REGIONS.find((r) => r.monsters.includes(m.target));
      return region ? { kind: 'fight', regionId: region.id, monsterId: m.target, qty: left } : null;
    }
    if (m.type === 'gather' || m.type === 'deliver') {
      const action = Object.values(SKILL_ACTIONS).find((a) => a.outputs[0]?.itemId === m.target);
      if (!action) return null;
      // Make what is still short (players, 2026-12-14): a double haul counts, a ruined batch is made up.
      // `qty` is the runs that is expected to take.
      return { kind: 'craft', actionId: action.id, qty: Math.ceil(left / Math.max(1, action.outputs[0].qty ?? 1)), make: left };
    }
    if (m.type === 'dungeon') return DUNGEON_BY_ID[m.target] ? { kind: 'dungeon', dungeonId: m.target, qty: left } : null;
    return null;
  }

  /** Put a mission's work on the queue, with the crafts that feed it. Returns the jobs added. */
  queueMission(uid: number): number {
    const job = this.missionJob(uid);
    if (!job) return 0;
    if (job.kind === 'fight') return this.queueFight(job.regionId, job.monsterId, job.qty) ? 1 : 0;
    if (job.kind === 'dungeon') return this.queueDungeon(job.dungeonId, job.qty) ? 1 : 0;
    return this.queueBatchPlan(job.actionId, job.qty, { make: job.make });
  }

  abandonMission(uid: number): void {
    abandonMission(this, uid);
    this.commit();
  }

  rerollMissions(): void {
    if (this.maskShuts('sect')) return;
    rerollMissions(this);
    this.commit();
  }

  /** Open the next floor of the Scripture Pavilion. */
  upgradePavilion(): void {
    if (this.maskShuts('sect')) return;
    if (upgradePavilion(this)) this.commit();
  }

  /** Study a scripture the pavilion has on a floor you can reach. */
  studyScripture(key: string): void {
    if (this.maskShuts('sect')) return;
    if (studyScripture(this, key)) this.commit();
  }

  buySectItem(shop: 'treasury' | 'library', itemId: string, times = 1): void {
    if (this.maskShuts('sect')) return;
    buySectItem(this, shop, itemId, times);
    this.commit();
    this.save();
  }

  runTournament(tier: TournamentTier = 'outer'): TournamentReport | null {
    if (this.maskShuts('sect')) return null;
    const report = runTournament(this, wallClock(), tier);
    if (report) this.tournamentReport = report;
    this.commit();
    this.save();
    return report;
  }

  dismissTournament(): void {
    this.tournamentReport = null;
    this.emit();
  }

  // Secret realms
  /** Open a realm with its seal (systems/secretRealm.ts): once a day, whenever you choose. */
  enterWithSeal(realmId: string): void {
    enterWithSeal(this, realmId, wallClock());
    this.commit();
    this.save();
  }

  enterSecretRealm(realmId: string): void {
    enterSecretRealm(this, realmId, wallClock());
    this.commit();
    this.save();
  }

  chooseFloor(choiceId: string): void {
    chooseFloor(this, choiceId, wallClock());
    this.commit();
    this.save();
  }

  // World boss
  assaultWorldBoss(): WorldBossAssault | null {
    const result = assaultWorldBoss(this, wallClock());
    this.lastWorldBossAssault = result;
    this.commit();
    this.save();
    return result;
  }

  claimWorldBoss(): void {
    claimWorldBoss(this);
    this.commit();
    this.save();
  }

  // Sect war
  fightWarBattle(): WarBattleResult | null {
    const result = fightWarBattle(this, wallClock());
    this.lastWarBattle = result;
    this.commit();
    this.save();
    return result;
  }

  // Heavenly Gates
  startAssault(gateId: string): void {
    startAssault(this, gateId);
    this.commit();
  }

  cancelAssault(): void {
    cancelAssault(this);
    this.commit();
  }

  attemptBreach(pillIds: string[]): { success: boolean; chance: number } | null {
    const result = attemptBreach(this, pillIds);
    this.commit();
    this.save();
    return result;
  }

  // Opportunities
  resolveOpportunity(uid: number, choiceId: string): OpportunityResult | null {
    const result = resolveOpportunity(this, uid, choiceId);
    if (result) this.lastOpportunity = result;
    this.commit();
    this.save();
    return result;
  }

  dismissOpportunity(uid: number): void {
    dismissOpportunity(this, uid);
    this.commit();
  }

  /** Let a past life's weapon rest for good (systems/lifeEchoes.ts). */
  letEchoRest(uid: number): boolean {
    const ok = letEchoRest(this.state, uid);
    if (ok) this.commit();
    return ok;
  }

  clearOpportunityResult(): void {
    this.lastOpportunity = null;
    this.emit();
  }

  // Dao
  setDaoAbility(slot: DaoAbilitySlot, index: number, id: DaoId | null): boolean {
    return this.did(setAbilitySlot(this, slot, index, id));
  }

  setDaoSideJob(actionId: string | null): boolean {
    return this.did(setSideJob(this, actionId));
  }

  stepAhead(): boolean {
    return this.did(stepAhead(this));
  }

  attemptDaoBreakthrough(daoId: DaoId, catalystIds: string[]): boolean | null {
    const result = attemptDaoBreakthrough(this, daoId, catalystIds);
    this.commit();
    this.save();
    return result;
  }

  // Acquired physiques (data/physiques.ts): several bodies at once, one tempered at a time.
  beginForging(physiqueId: string): void {
    if (this.sealedIn()) return;
    beginForging(this, physiqueId);
    this.commit();
  }

  /** Fuse two bodies at Grade 3 into one rare body, one a life (data/physiques.ts). */
  fuseBodies(id: string): boolean {
    const ok = fuseBodies(this, id);
    this.commit();
    return ok;
  }

  /** At Grade 6, deepen one bonus of a body a step (systems/physique.ts). */
  specialiseBody(physiqueId: string, key: string): boolean | null {
    const r = specialiseBody(this, physiqueId, key);
    this.commit();
    this.save();
    return r;
  }

  /** At Grade 6, lay a body down: its slot is free and the next body begun starts ahead. */
  layDownBody(physiqueId: string): boolean {
    const r = layDownBody(this, physiqueId);
    this.commit();
    return r;
  }

  abandonBody(physiqueId: string): void {
    abandonBody(this, physiqueId);
    this.commit();
  }

  /** Temper a body: the one named, which becomes the one in focus, or the one already in focus. */
  temper(physiqueId?: string): void {
    if (this.sealedIn()) return;
    if (physiqueId === CORE_BODY) focusOwnBody(this);
    else if (physiqueId === ROAD_BODY) focusRoad(this);
    else if (physiqueId && physiqueId !== this.state.physique.focus && !beginForging(this, physiqueId)) {
      this.emit();
      return;
    }
    const check = canTemper(this);
    if (!check.ok) {
      this.log(`Cannot temper: ${check.reason}.`, 'warning');
      this.emit();
      return;
    }
    this.stopCombat();
    this.state.action = { type: 'temper', progressSec: 0 };
    this.commit();
  }

  // The Body Road (data/bodyRoad.ts, systems/bodyRoad.ts).

  /** Soak in a medicinal bath for the stage of the Body Road under way. */
  takeBath(): boolean {
    const ok = takeBath(this);
    this.commit();
    return ok;
  }

  /** Keep a reserve of a material that the road's sessions never spend. */
  setRoadKeep(itemId: string, qty: number): void {
    setRoadKeep(this, itemId, qty);
    this.commit();
  }

  /** Wear a stance (Mountain, River or Swallow), outside a fight. */
  setStance(id: StanceId | null): boolean {
    const ok = setStance(this, id);
    this.commit();
    return ok;
  }

  /** Choose the bloodline to awaken, at Blood Refining. */
  chooseBloodline(id: string): boolean {
    const ok = chooseBloodline(this, id);
    this.commit();
    this.save();
    return ok;
  }

  /** Practise an inheritance of the body, or set it down (data/bodyRoad.ts). */
  togglePractise(id: string): boolean {
    const ok = togglePractise(this, id);
    this.commit();
    return ok;
  }

  /** Begin a Riddle of the Dao, for yourself or against someone who shares it (roadmap stage 54). */
  beginDaoRiddle(dao: DaoId, against: string | null = null): boolean {
    const ok = beginRiddle(this, dao, against);
    this.commit();
    this.save();
    return ok;
  }

  guessDaoRiddle(picks: number[]): RiddleMark[] | null {
    const marks = guessRiddle(this, picks);
    this.commit();
    this.save();
    return marks;
  }

  leaveDaoRiddle(): void {
    leaveRiddle(this);
    this.commit();
    this.save();
  }

  /** Tear a flawed path down to its first stage, once a life (roadmap stage 54). */
  tearDownPath(): boolean {
    const ok = tearDownPath(this);
    this.commit();
    this.save();
    return ok;
  }

  /** Spend a held enlightenment (roadmap stage 59): on your qi, one Dao, or a craft's ceiling this life. */
  spendInsight(on: { qi: true } | { dao: DaoId } | { craft: SkillId }): boolean {
    const now = this.replayClock ?? wallClock();
    const ok = 'qi' in on ? spendOnQi(this, now) : 'dao' in on ? spendOnDao(this, on.dao, now) : spendOnCraft(this, on.craft, now);
    this.commit();
    this.save();
    return ok;
  }

  /** Others at a breakthrough (roadmap stage 59, release 4): your master's preparation, a disciple's, a friend's watch. */
  askMasterToPrepare(): boolean {
    const ok = askMasterToPrepare(this);
    this.commit();
    this.save();
    return ok;
  }

  prepareDisciple(uid: number): boolean {
    const ok = prepareDisciple(this, uid);
    this.commit();
    this.save();
    return ok;
  }

  acceptGuard(): boolean {
    const ok = acceptGuard(this);
    this.commit();
    this.save();
    return ok;
  }

  /** The three quiet realms' choices (roadmap stage 59, release 4). */
  setCoreSteady(hours: number): boolean {
    const ok = setCoreSteady(this, hours);
    this.commit();
    this.save();
    return ok;
  }

  setProjection(actionId: string | null): boolean {
    const ok = setProjection(this, actionId);
    this.commit();
    this.save();
    return ok;
  }

  /** A disciple of your own lineage set to guard the ward or gather (roadmap stage 59, from Void Refinement). */
  setLineageDuty(uid: number | null, kind: 'ward' | 'gather' = 'gather'): boolean {
    const ok = setLineageDuty(this, uid, kind);
    this.commit();
    this.save();
    return ok;
  }

  /** A breakthrough scene played (roadmap stage 59): so many of its five beats met in time. */
  playScene(hits: number): boolean {
    const ok = playScene(this, hits);
    this.commit();
    this.save();
    return ok;
  }

  /** Understand one of a Dao's five ideas (roadmap stage 54). */
  graspIdea(id: DaoId, index: number): boolean {
    const ok = graspIdea(this, id, index);
    this.commit();
    this.save();
    return ok;
  }

  /** Found a bloodline of your own (roadmap stage 54). */
  foundBloodline(): boolean {
    const ok = foundBloodline(this);
    this.commit();
    this.save();
    return ok;
  }

  blendBloodline(id: string): boolean {
    const ok = blendBloodline(this, id);
    this.commit();
    this.save();
    return ok;
  }

  /** Awaken the bloodline chosen at Blood Refining. */
  awakenBloodline(): boolean {
    const ok = awakenBloodline(this);
    this.commit();
    this.save();
    return ok;
  }

  /** The healing pill an endurance trial brings, and how many. */
  setTrialPills(itemId: string | null, count: number): void {
    setTrialPills(this, itemId, count);
    this.commit();
  }

  /** Face the endurance trial: played by hand, or left to the automatic strategy. */
  beginBodyTrial(played: boolean): boolean {
    const ok = beginTrial(this, played);
    this.commit();
    this.save();
    return ok;
  }

  /** The impact under way lands, met with a guard timed this well. */
  bodyTrialGuard(quality: GuardQuality): void {
    // In a season every guard by hand is a good one, whatever the page says of it (data/rankedStart.ts).
    trialGuard(this, this.state.legacy.seasonal ? 'good' : quality);
    this.commit();
    if (!this.state.bodyRoad.trial) this.save();
  }

  /** Take one of the pills brought, in the middle of the trial. */
  bodyTrialPill(): boolean {
    const ok = trialTakePill(this);
    this.commit();
    return ok;
  }

  /** Let the automatic strategy run the rest of the trial. */
  bodyTrialAuto(): void {
    runTrialOut(this);
    this.commit();
    this.save();
  }

  /** A healing pill taken for a trial's injury. */
  treatInjury(itemId: string): boolean {
    const ok = treatInjury(this, itemId);
    this.commit();
    return ok;
  }

  /** Choose the next rank's physique your own body tempers toward (data/physiqueRanks.ts). */
  chooseAscent(id: string): boolean {
    const ok = chooseAscent(this, id);
    this.commit();
    return ok;
  }

  /** Face the trial into your body's next rank. */
  attemptAscent(): boolean | null {
    const result = attemptAscent(this);
    this.commit();
    this.save();
    return result;
  }

  /** The body tempering moves on to when the one in focus is ready for its trial; null for none. */
  setNextBody(id: string | null): void {
    setNextBody(this, id);
    this.commit();
  }

  /** Widen the abode's grounds: every room can go a level higher (data/abode.ts). */
  expandGrounds(): boolean {
    const ok = expandGrounds(this);
    this.commit();
    return ok;
  }

  /** Set a personal disciple to guard the abode, or nobody. */
  setAbodeGuard(uid: number | null): void {
    setAbodeGuard(this, uid);
    this.commit();
  }

  /** Who answers raiders you have not gone home for: yourself ('self'), a combat puppet, or nobody. */
  setRaidAnswerer(choice: string | null): void {
    setRaidAnswerer(this, choice);
    this.commit();
  }

  /** Refine the blood of what you slay, or stop (systems/karmaRings.ts). */
  setBloodMode(mode: BloodMode): void {
    if (setBloodMode(this, mode)) this.commit();
  }

  /** Swallow a Blood Pearl before a fight, or press it into a wound (systems/karmaRings.ts). */
  spendPearl(use: PearlUse): boolean {
    const ok = spendPearl(this, use);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Post a combat puppet at the town gates, or call it home (systems/invasion.ts). */
  setTownWarden(itemId: string | null): void {
    setTownWarden(this, itemId);
    this.commit();
  }

  /** Go home and face the raiders in your abode. */
  defendAbode(): boolean | null {
    // A sealed door does not stop you meeting what is already inside your own abode: only the road does.
    if (isTravelling(this.state)) {
      this.log('You are on the road. Wait until you arrive.', 'warning');
      this.emit();
      return null;
    }
    const result = defendAbode(this);
    this.commit();
    this.save();
    return result;
  }

  /** Begin refining an open minor acupoint (data/cycles.ts). */
  startRefine(point: string): void {
    startRefine(this, point);
    this.commit();
  }

  cancelRefine(): void {
    cancelRefine(this);
    this.commit();
  }

  setRefineLowest(on: boolean): void {
    setRefineLowest(this, on);
    this.commit();
  }

  /** Refine a held Gu upward: a rank heavier, and stronger (data/gu.ts). */
  refineGuUpward(uid: number): boolean {
    const ok = refineUpward(this, uid);
    this.commit();
    return ok;
  }

  /** Draw years of this life into Life Essence for the life-price pills (data/lifePills.ts). */
  drawEssence(): boolean {
    const ok = drawEssence(this);
    this.commit();
    return ok;
  }

  /** Burn years of this life for a burst of power (data/lifespan.ts). */
  burnLife(id: string): boolean {
    const ok = burnLife(this, id);
    this.commit();
    return ok;
  }

  /** Turn the Hourglass of Borrowed Years: years for a boost, by hand only (systems/legacy.ts). */
  turnHourglass(): boolean {
    const ok = turnHourglass(this);
    this.commit();
    if (ok) this.save();
    return ok;
  }

  /** True while time away is being caught up. */
  catchingUp(): boolean {
    return this.replayClock !== null || this.awayCapture !== null;
  }

  attemptTrial(physiqueId?: string): boolean | null {
    const result = attemptTrial(this, physiqueId ?? this.state.physique.focus);
    this.commit();
    this.save();
    return result;
  }

  claimDaily(index: number): void {
    if (claimDailyTask(this, index)) {
      this.commit();
      this.save();
    }
  }

  /** Claim every finished daily task, with one receipt. Returns the receipt, or null when none was ready. */
  claimAllDaily(): string | null {
    const n = claimDailyTasks(this);
    if (n === 0) return null;
    this.commit();
    this.save();
    return `Claimed ${n} daily ${n === 1 ? 'task' : 'tasks'}: ${dailyRewardText(this.state, n)}.`;
  }

  /** Keep a pill or talisman up while meditating, or stop (systems/autoBuffs.ts). */
  toggleAutoBuff(itemId: string): void {
    if (toggleAutoBuff(this, itemId)) this.commit();
  }

  /** Pause a kept-up pill at a resistance, resuming at full potency, or with null keep it up as before (systems/autoBuffs.ts). */
  setAutoBuffPause(itemId: string, at: number | null): void {
    if (setAutoBuffPause(this, itemId, at)) this.commit();
  }

  /** Use a pill, food or buff talisman. */
  usePill(itemId: string): void {
    useItem(this, itemId);
    this.commit();
  }

  /**
   * Take up to `n` of a pill, one after another. Before each dose it asks what stops a single one
   * (none left, a phase that refuses it, every root already pure) and what stops bulk use (a body
   * that has stopped answering it, toxicity over your limit), worked from the same dose the pill then
   * gives (systems/inventory.ts, pillDose). One line says how it went, and why it stopped. How many were taken.
   */
  usePills(itemId: string, n: number): number {
    const def = ITEMS[itemId];
    if (!def?.pill) return 0;
    let used = 0;
    let why: string | null = null;
    while (used < n) {
      why = bulkStop(this, itemId);
      if (why) break;
      if (!useItem(this, itemId, true)) {
        why = 'it could not be taken';
        break;
      }
      used++;
    }
    const pills = (k: number) => `${k} ${k === 1 ? 'pill' : 'pills'}`;
    if (used === n) this.log(`You take ${used} × ${def.name}.`, 'info');
    else if (used > 0) this.log(`Took ${pills(used)} of ${def.name}. Stopped because ${why}.`, 'warning');
    else this.log(`${def.name} not taken: ${why}.`, 'warning');
    this.commit();
    return used;
  }

  // The found races (roadmap stage 63, systems/races.ts)
  splitPill(itemId: string, qty = 1): number {
    const n = splitPill(this, itemId, qty);
    if (n) this.commit();
    return n;
  }

  hurryEmbers(): boolean {
    const ok = hurryEmbers(this);
    if (ok) this.commit();
    return ok;
  }

  setPackmate(uid: number): boolean {
    const ok = setPackmate(this, uid);
    if (ok) this.commit();
    return ok;
  }

  /** Verdant Spirit: take root beside a field, or pull the roots up (roadmap stage 63). */
  takeRoot(index: number): boolean {
    const ok = takeRoot(this, index, racePlotCount(this.state));
    if (ok) this.commit();
    return ok;
  }

  pullRoots(): void {
    pullRoots(this);
    this.commit();
  }

  /** Stoneborn: hold so many smelts of an ore in the body until the Body Road stage ends. */
  holdOre(oreId: string, loads: number): boolean {
    const ok = holdOre(this, oreId, loads);
    if (ok) this.commit();
    return ok;
  }

  /** Jiaoren: keep the pearls for tribulations, or weave them into a hunt's shields too. */
  setPearlsForStorms(on: boolean): void {
    setPearlsForStorms(this, on);
    this.commit();
  }

  /** Dragonkin: keep a full pearl for a boss. */
  setDragonForBosses(on: boolean): void {
    setDragonForBosses(this, on);
    this.commit();
  }

  /** Dreamborn: rehearse an art on the belt through the next seclusion, or stop. */
  rehearse(artId: string | null): boolean {
    const ok = rehearse(this, artId);
    if (ok) this.commit();
    return ok;
  }

  /** Paper Spirit: inscribe a talisman on the body, with what sets it off. */
  inscribe(itemId: string, trigger: PaperTrigger): boolean {
    const ok = inscribe(this, itemId, trigger);
    if (ok) this.commit();
    return ok;
  }

  /** Awakened Artifact: choose the vessel (once a life), and reforge it. */
  chooseVessel(kind: VesselKind): boolean {
    const ok = chooseVessel(this, kind);
    if (ok) this.commit();
    return ok;
  }

  reforgeVessel(): boolean {
    const ok = reforgeVessel(this);
    if (ok) this.commit();
    return ok;
  }

  /** Gu Spirit: send a share of the swarm out, or call it back. */
  sendSwarm(part: SwarmPart, to: number | string | boolean | null): boolean {
    const ok = sendSwarm(this, part, to);
    if (ok) this.commit();
    return ok;
  }

  // Crafting
  setFireMode(mode: FireMode): void {
    setFireMode(this, mode);
    this.commit();
  }

  equipTool(itemId: string): void {
    equipTool(this, itemId);
    this.commit();
  }

  unequipTool(kind: ToolKind): void {
    unequipTool(this, kind);
    this.commit();
  }

  refine(slot: EquipSlot): boolean | null {
    const result = attemptRefine(this, slot);
    this.commit();
    this.save();
    return result;
  }

  inscribeGlyph(holder: GlyphHolder, socket: number, itemId: string): boolean {
    const done = inscribeGlyph(this, holder, socket, itemId);
    this.commit();
    this.save();
    return done;
  }

  setTalismanSlot(slot: number, itemId: string | null): void {
    setTalismanSlot(this, slot, itemId);
    this.commit();
  }

  // Farming
  plant(plot: number, cropId: string): void {
    plant(this, plot, cropId);
    this.commit();
  }

  /** Plant every empty field with one crop, while the seeds last. Returns how many were planted. */
  plantEmpty(cropId: string): number {
    const n = plantEmpty(this, cropId);
    if (n) this.commit();
    return n;
  }

  /** Your own hand on a field, which the farm's own harvest is not: each season one is brought in is remembered (The Ring of Four Seasons). */
  harvest(plot: number): void {
    if (harvest(this, plot)) addStat(this.state, `handHarvest_${calendar(this.state).season}`);
    this.commit();
  }

  fertilize(plot: number, itemId?: string): void {
    fertilize(this, plot, itemId);
    this.commit();
  }

  /** The pond in the Spirit Spring room (systems/fishing.ts): a pair in, and the young out. */
  stockPond(fishId: string): void {
    if (stockPond(this, fishId)) this.save();
    this.commit();
  }

  emptyPond(keepPair: boolean): void {
    if (emptyPond(this, keepPair) > 0) this.save();
    this.commit();
  }

  /** Plant the spirit tree in the Herb Garden, once for every life (systems/garden.ts). */
  /** The spirit tree past the Tree of Ages (systems/garden.ts): the root crop, the canopy, the Worldroot. */
  setTreeRootCrop(cropId: string): void {
    if (setRootCrop(this, cropId)) this.save();
  }

  setTreeCanopy(shade: CanopyShade): void {
    if (setCanopy(this, shade)) this.save();
  }

  setWorldroot(spec: WorldrootSpec): void {
    if (setWorldroot(this, spec)) this.save();
  }

  /** Inscribe a Dao Law with surplus insight (systems/daoLaws.ts). */
  learnDaoLaw(id: DaoLawId): void {
    if (learnLaw(this, id)) this.save();
    this.commit();
  }

  wearDaoLaw(id: DaoLawId): void {
    if (wearLaw(this, id)) this.save();
    this.commit();
  }

  /** One deed of the worn Law, as its preview says. */
  useDaoLaw(): void {
    if (useLaw(this)) this.save();
    this.commit();
  }

  plantTree(): void {
    if (plantTree(this)) this.save();
    this.commit();
  }

  clearPlot(plot: number): void {
    clearPlot(this, plot);
    this.commit();
  }

  setFarmAuto(auto: boolean): void {
    this.state.farming.auto = auto;
    this.commit();
  }

  // Formations
  saveFormationPreset(index: number, name: string): void {
    if (saveFormationPreset(this.state, index, name)) this.commit();
  }

  deleteFormationPreset(index: number): void {
    deleteFormationPreset(this.state, index);
    this.commit();
  }

  applyFormationPreset(index: number): void {
    if (applyFormationPreset(this, index)) this.commit();
  }

  installFormation(slot: number, itemId: string): void {
    installFormation(this, slot, itemId);
    this.commit();
  }

  removeFormation(slot: number): void {
    removeFormation(this, slot);
    this.commit();
  }

  /** Every disc back to the ring. */
  clearFormations(): void {
    if (clearFormations(this)) this.commit();
  }

  /** Up to `count` discs of one formation into the empty slots. */
  fillFormations(itemId: string, count: number): void {
    if (fillFormations(this, itemId, count)) this.commit();
  }

  setGender(gender: Gender): void {
    this.state.player.gender = gender;
    this.commit();
    this.save();
  }

  /** Wear a title (data/titles.ts) you have earned, or none. */
  setTitle(id: string | null): void {
    if (id !== null && !titleEarned(this.state, id)) return;
    this.state.player.title = id;
    this.commit();
    this.save();
  }

  // Dao companions
  giveCompanionGift(id: string, itemId: string, qty = 1): void {
    const points = giveGift(this, id, itemId, wallClock(), qty);
    if (points !== null) {
      // At a full bond, gifts go on as favours owed (roadmap stage 60).
      if (points > 0) bankFavour(this, id);
      this.save();
    }
    this.commit();
  }

  /** Walking up to a wanderer in the world and introducing yourself (src/world3d). */
  meetInPerson(id: string): void {
    if (meetCompanionInPerson(this, id)) this.save();
    this.commit();
  }

  spendTimeWith(id: string): void {
    if (spendTime(this, id, wallClock()) !== null) {
      bankFavour(this, id);
      this.save();
    }
    this.commit();
  }

  // People with a nature (roadmap stage 60, systems/natures.ts)
  /** Take your own nature, while you have none. */
  chooseOwnNature(ids: string[]): boolean {
    const ok = chooseOwnNature(this.state, ids);
    if (ok) {
      this.log(`You know yourself a little better: ${ids.map((id) => NATURE_BY_ID[id]?.name ?? id).join(' and ')}.`, 'info');
      this.invalidate();
      this.save();
    }
    this.commit();
    return ok;
  }

  /** Call in a favour a friend owes you. */
  callFavourOf(id: string, kind: FavourKind): boolean {
    const ok = callFavourOf(this, id, kind);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Keep someone out of orders given to everyone, or let them back in. */
  holdBack(key: string, on: boolean): void {
    setHeld(this.state, key, on);
    this.save();
    this.commit();
  }

  // Your name in the world (systems/renown.ts, roadmap stage 60, Release 3).
  faceNemesis(): ReturnType<typeof faceNemesis> {
    const r = faceNemesis(this);
    if (r) this.save();
    this.commit();
    return r;
  }

  takeHeroRequest(): boolean {
    return this.did(takeHeroRequest(this));
  }

  finishHeroRequest(): boolean {
    return this.did(finishHeroRequest(this));
  }

  dropHeroRequest(): void {
    dropHeroRequest(this);
    this.save();
    this.commit();
  }

  makeMask(name: string): boolean {
    return this.did(makeMask(this, name));
  }

  wearMask(on: boolean): boolean {
    return this.did(wearMask(this, on));
  }

  buyBlackLot(id: string): boolean {
    return this.did(buyBlackLot(this, id));
  }

  /** Swear kinship with a close friend at a full bond (systems/circle.ts). */
  swearKin(id: string): boolean {
    const ok = swearKin(this, id);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Send words of comfort to a friend in mourning (systems/circle.ts). */
  sendComfort(id: string): boolean {
    const ok = sendComfort(this, id);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Spend an idle hour with someone, or a beast, for nothing but the fun of it (systems/circle.ts). */
  spendIdleHour(key: string, pastimeId: string): string | null {
    const line = spendIdleHour(this, key, pastimeId);
    if (line) this.save();
    this.commit();
    return line;
  }

  proposeVow(id: string): void {
    if (this.maskShuts('vow')) return;
    if (swearVow(this, id)) this.save();
    this.commit();
  }

  dissolveBond(): void {
    dissolveCompanionBond(this, 'You dissolve the vow of your own will.');
    this.commit();
    this.save();
  }

  setDistance(id: string, on: boolean): void {
    setDistance(this, id, on);
    this.commit();
  }

  setDualCultivation(on: boolean): void {
    setDualCultivation(this, on);
    this.commit();
  }

  // Reincarnation
  buyPerk(id: string): void {
    if (buyPerk(this, id)) this.save();
    this.commit();
  }

  /** A gift to your sect hall has been accepted by the server: now pay for it. */
  payHallGift(): void {
    payHallGift(this);
    this.save();
    this.commit();
  }

  /** The server has confirmed a reward from your sect hall. */
  earnHallReward(stones: number): void {
    earnHallReward(this, stones);
    this.save();
    this.commit();
  }

  /** The level of your sect hall, as just read from the server (0 for none). */
  setHallLevel(level: number): void {
    setHallLevel(this, level);
    this.commit();
  }

  /** Give this cultivator a new name (systems/character.ts). */
  renameCharacter(name: string): boolean {
    return this.did(renameCharacter(this, name));
  }

  /** Complete a realm trial whose three tasks are met (systems/trials.ts). */
  claimTrial(realm: number): void {
    if (claimTrial(this, realm)) this.save();
    this.commit();
  }

  /** On the end-of-life screen: the Echo for the coming life, from the third (null for none). */
  /** The Beast That Waits: the beast that comes home hatched next life (null for none). */
  chooseKeptBeast(uid: number | null): void {
    if (chooseKeptBeast(this, uid)) this.save();
    this.commit();
  }

  chooseHandsKept(skill: SkillId, on: boolean): void {
    if (chooseHandsKept(this, skill, on)) this.save();
    this.commit();
  }

  chooseEcho(id: string | null): void {
    if (chooseEcho(this, id)) this.save();
    this.commit();
  }

  /** Choose what the next life carries (systems/carry.ts). */
  carryChoose(choice: CarryChoice): void {
    if (carryChoose(this, choice)) this.save();
    this.commit();
  }

  /** Go to the disciple who kept a task for you, and take up what they kept (systems/carryVisits.ts). */
  /** The Seed Vault (Imprint Tree): register a crop's seed for the next life, or clear it (null). */
  setAsideSeed(itemId: string | null): boolean {
    const ok = setAsideSeed(this, itemId);
    this.commit();
    return ok;
  }

  /** The Empty Chair (Imprint Tree): read the letter a life before left in the abode. */
  readLetter(): string | null {
    const r = readLetter(this);
    this.commit();
    return r;
  }

  /** Traveling Almanac (Imprint Tree): write another material in the almanac, once a realm. */
  retargetAlmanac(itemId: string): boolean {
    const ok = retargetAlmanac(this, itemId);
    this.commit();
    return ok;
  }

  /** The Hunter's List (Imprint Tree): mark one drop of a beast you have defeated, or clear the mark (null). */
  setHunt(mark: { monsterId: string; itemId: string } | null): boolean {
    const ok = setHunt(this, mark);
    this.commit();
    return ok;
  }

  // ── The Imprint rework's choices (systems/imprint*.ts), each refused in a season (rankedAscent.ts) ──

  /** Dao Memory and Qi and Truth: the order their doubled insights go in, kept across lives. */
  setDaoPriority(order: DaoId[]): boolean {
    const ok = impDao.setDaoPriority(this, order);
    this.commit();
    return ok;
  }

  /** Enlightened Soul: the earned ability held from birth, outside the slots. */
  chooseEnlightened(dao: DaoId): boolean {
    const ok = impDao.chooseEnlightened(this, dao);
    this.commit();
    return ok;
  }

  /** One Breath, Two Truths: the two mastered Daos whose stats each life begins with. */
  chooseBreath(first: DaoId, second: DaoId): boolean {
    const ok = impDao.chooseBreath(this, first, second);
    this.commit();
    return ok;
  }

  /** Know Your Demon: an answer prepared for a demon's rematch. */
  prepareAnswer(demon: string): boolean {
    const ok = impDao.prepareAnswer(this, demon);
    this.commit();
    return ok;
  }

  /** Mind over Flesh: whether the barrier rises by itself. */
  setMindAuto(on: boolean): boolean {
    const ok = impBody.setMindAuto(this, on);
    this.commit();
    return ok;
  }

  /** Apprentice's Notebook: the profession whose first recipes learn three times over. */
  chooseNotebook(skill: SkillId): boolean {
    const ok = impCraft.chooseNotebook(this, skill);
    this.commit();
    return ok;
  }

  /** Gather to Order: the ingredient wanted, and how many. */
  setOrder(itemId: string | null, want = 0): boolean {
    const ok = impCraft.setOrder(this, itemId, want);
    this.commit();
    return ok;
  }




  /** Heart of the Furnace: keep the bank rather than burn it on a failure. */
  keepBank(keep: boolean): boolean {
    const ok = cultivationSys.keepBank(this, keep);
    this.commit();
    return ok;
  }

  /** Fork in the Road: the encounter taken. */
  chooseFork(id: string): boolean {
    const ok = impFortune.chooseFork(this, id);
    this.commit();
    return ok;
  }

  /** An Appointment with Fate: the family the next encounter comes from. */
  makeAppointment(family: FateFamily): boolean {
    const ok = impFortune.makeAppointment(this, family);
    this.commit();
    return ok;
  }


  /** Remembered Scriptures and Soul-Bound Abode: what the next life opens with. */
  chooseForNext(what: 'manual' | 'layout', value: string | null): boolean {
    const ok = impLife.chooseForNext(this, what, value);
    this.commit();
    return ok;
  }

  /** Seasoned Meridians: the familiar pill. */
  chooseMeridians(itemId: string): boolean {
    const ok = impLife.chooseMeridians(this, itemId);
    this.commit();
    return ok;
  }


  /** Ageless: the final retreat, taken or let pass. */
  answerRetreat(take: boolean): boolean {
    const ok = impLife.answerRetreat(this, take);
    this.commit();
    return ok;
  }

  /** Incense Across Lifetimes: the rest stop, once a realm. */
  useRestStop(way: 'wounds' | 'supply'): boolean {
    const ok = impLife.useRestStop(this, way);
    this.commit();
    return ok;
  }

  /** Patient Fields: sow again while you cultivate. */
  setReplant(on: boolean): boolean {
    const ok = impLife.setReplant(this, on);
    this.commit();
    return ok;
  }

  /** Borrowed Dawn: how the first hour away is spent. */
  setDawn(way: 'progress' | 'stability'): boolean {
    const ok = impExtra.setDawn(this, way);
    this.commit();
    return ok;
  }


  /** A Third Answer: the day's riddle answers itself, for this Dao. */
  setRiddleAuto(on: boolean, dao?: DaoId): boolean {
    const ok = riddleSys.setRiddleAuto(this, on, dao);
    this.commit();
    return ok;
  }

  /** Dao in the Workshop: an elemental Dao bound to a craft. */
  bindWorkshop(dao: DaoId, skill: string): boolean {
    const ok = impExtra.bindWorkshop(this, dao, skill);
    this.commit();
    return ok;
  }


  /** A Rival Worth Keeping: the sparring partner. */
  /** Smith's Own Bones: pin the body the next life keeps. */
  chooseBones(body: string): boolean {
    const ok = impExtra.chooseBones(this, body);
    this.commit();
    return ok;
  }

  /** The Empty Chair: pin the treasure the next life keeps. */
  pinChair(uid: number): boolean {
    const ok = pinChair(this, uid);
    this.commit();
    return ok;
  }

  markSparPartner(rival: string): boolean {
    const ok = impExtra.markSparPartner(this, rival);
    this.commit();
    return ok;
  }

  /** A Rival Worth Keeping: this realm's spar. */
  spar(): boolean {
    const ok = impExtra.spar(this);
    this.commit();
    return ok;
  }


  /** Master and Apprentice: the recipe set. */
  setApprentice(actionId: string | null): boolean {
    const ok = setApprenticeSys(this, actionId);
    this.commit();
    return ok;
  }

  /** A Collector's Bargain: three trophies for one never had. */
  strikeBargain(boss: string, give: string, get: string): boolean {
    const ok = impExtra.strikeBargain(this, boss, give, get);
    this.commit();
    return ok;
  }


  /** Returning Customer: a listing held at the stall. */
  holdListing(merchant: string, itemId: string): boolean {
    const ok = merchantsSys.holdMerchantListing(this, merchant, itemId);
    this.commit();
    return ok;
  }

  /** Returning Customer: the held listing collected. */
  buyHeld(merchant: string): boolean {
    const ok = merchantsSys.buyHeldListing(this, merchant);
    this.commit();
    return ok;
  }


  /** Incense Across Lifetimes (Imprint Tree): go back to a village or caravan of a life before. */
  answerIncense(answer: IncenseAnswer): boolean {
    const ok = answerIncense(this, answer);
    this.commit();
    return ok;
  }

  visitDisciple(): void {
    if (visitDisciple(this) !== null) this.save();
    this.commit();
  }

  /** On the end-of-life screen: the Vow for the coming life, from the fifth (null for none). */
  chooseVow(id: string | null): void {
    if (chooseVow(this, id)) this.save();
    this.commit();
  }

  /** On the end-of-life screen: the discipline for the coming life, from the second (null for none). */
  chooseDiscipline(id: string | null): void {
    if (chooseDiscipline(this, id)) this.save();
    this.commit();
  }

  /** Set this life's discipline down: the life goes on as any other, and its reward is not earned. */
  setDisciplineDown(): void {
    if (setDisciplineDown(this)) this.save();
    this.commit();
  }

  /** Voluntarily end this life (Foundation Establishment or above). */
  endLife(): void {
    if (!voluntaryCheck(this.state).ok) return;
    endLife(this, 'voluntary');
    this.commit();
    this.save();
  }

  /** Step onto the wheel: begin character creation for the next life. */
  reincarnate(): void {
    // A season cultivator has no creation screen: the season's wheel bears the next life at once.
    if (this.state.legacy.seasonal) return this.turnSeasonWheel();
    const next = rebirthState(this.state);
    if (!next) return;
    this.state = next;
    this.offlineSummary = null;
    keepAwayReport(this.storageKey, null);
    this.tribulationReport = null;
    this.log(`Life ${next.legacy.lives + 1} begins. The wanderer waits at the crossroads once more.`, 'realm');
    this.commit();
    this.save();
  }

  /**
   * A season cultivator steps onto the wheel (data/rankedStart.ts): the next life is born at once, with
   * the season's one fate, the same name, who you are and martial path, and the starter manual that
   * suits the root. No creation screen: in a season there is nothing to choose.
   */
  turnSeasonWheel(): void {
    const old = this.state;
    if (!old.legacy.seasonal || !old.legacy.ending) return;
    const { name, gender, activePath } = old.player;
    const path: MartialPathId = (MARTIAL_PATHS as readonly string[]).includes(activePath) ? (activePath as MartialPathId) : 'jian';
    const next = rebirthState(old);
    if (!next) return;
    this.state = next;
    this.offlineSummary = null;
    keepAwayReport(this.storageKey, null);
    this.tribulationReport = null;
    const { root, physique, luck } = seasonStart();
    const manual = [...STARTER_MANUALS].sort((a, b) => manualCompatibility(root, b).mult - manualCompatibility(root, a).mult)[0];
    this.createCharacter({ name, gender, root, physique, luck, manual: MANUALS[manual] ? manual : STARTER_MANUALS[0], path, race: 'human' });
    this.log(`Life ${next.legacy.lives + 1} of the season begins, born to the same fate as every other.`, 'realm');
    this.commit();
    this.save();
  }

  // Cave abode
  upgradeRoom(id: RoomId): void {
    if (upgradeRoom(this, id)) this.save();
    this.commit();
  }

  relocateAbode(locationId: string): void {
    if (relocate(this, locationId)) this.save();
    this.commit();
  }

  /** Work the batch of `skill` in progress by hand, with how well it went, 0 to 1 (systems/handcraft.ts). */
  tendByHand(skill: SkillId, score: number): { quality: number; double: number } | null {
    const added = tendByHand(this, skill, score);
    if (added !== null) this.save();
    this.commit();
    return added;
  }

  /** Start a batch by hand at its station, worked with how well it went, beside your main work (systems/handcraft.ts). */
  startByHand(actionId: string, score: number): { quality: number; double: number } | null {
    const added = this.sealedIn() ? null : startByHand(this, actionId, score);
    if (added !== null) this.save();
    this.commit();
    return added;
  }

  /** Set the batch by hand down: nothing in it was spent. */
  stopByHand(): void {
    if (stopByHand(this)) this.save();
    this.commit();
  }

  /** Push the batch you worked by hand: more quality and a chance it bursts (systems/fineCraft.ts). */
  pushHand(skill: SkillId): boolean {
    const ok = pushHand(this, skill);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Choose the refined material worked into a craft, or none (systems/refined.ts). */
  setWorkedIn(skill: SkillId, itemId: string | null): void {
    setWorkedIn(this, skill, itemId);
    this.save();
    this.commit();
  }

  /** Brew an elixir from three refined materials, inventing it the first time (systems/refined.ts). */
  brewInvention(ids: string[]): string | null {
    const made = brewInvention(this, ids);
    if (made) this.save();
    this.commit();
    return made;
  }

  /** Put an item on the study desk, to study or take apart (systems/study.ts). */
  startStudy(itemId: string, mode: StudyMode, repeat = false): boolean {
    const ok = startStudy(this, itemId, mode, repeat);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Take the item off the study desk before it is done (systems/study.ts). */
  stopStudy(): void {
    stopStudy(this);
    this.save();
    this.commit();
  }

  /** Put one of anything you hold into the cauldron or wok, to find a hidden recipe (systems/hiddenRecipes.ts). */
  experiment(skill: SkillId, itemId: string): void {
    experiment(this, skill, itemId);
    this.save();
    this.commit();
  }

  /** Leave something to change in the abode (systems/ageing.ts). */
  leaveToAge(slot: number, id: string, weaponId?: string): boolean {
    const ok = leaveToAge(this, slot, id, weaponId);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Take out what was left to change (systems/ageing.ts). */
  takeOutAged(slot: number): void {
    takeOut(this, slot);
    this.save();
    this.commit();
  }

  /** Craft unions (systems/unions.ts): join, sit the year's exam, buy at the union market. */
  joinUnion(skill: SkillId): void {
    if (joinUnion(this, skill)) this.save();
    this.commit();
  }

  sitExam(skill: SkillId): void {
    if (sitExam(this, skill)) this.save();
    this.commit();
  }

  buyFromUnion(skill: SkillId, itemId: string, qty: number): void {
    if (buyFromUnion(this, skill, itemId, qty)) this.save();
    this.commit();
  }

  /** Stand through a Heaven-Grade pill's own tribulation, or let it pass (systems/fineCraft.ts). */
  answerPillStorm(stand: boolean): void {
    if (stand) standPillStorm(this);
    else letPillStormPass(this);
    this.save();
    this.commit();
  }

  // The abode's rooms (systems/furniture.ts)
  placeFurniture(room: RoomKey, itemId: string, x: number, z: number, rot: number, me?: { x: number; z: number }): boolean {
    const ok = placeFurniture(this, room, itemId, x, z, rot, me);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  moveFurniture(room: RoomKey, index: number, x: number, z: number, rot: number, me?: { x: number; z: number }): boolean {
    const ok = moveFurniture(this, room, index, x, z, rot, me);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  storeFurniture(room: RoomKey, index: number): boolean {
    const ok = storeFurniture(this, room, index);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Keep the room as it stands as a named layout (systems/furniture.ts). */
  saveRoomLayout(room: RoomKey, index: number, name: string): void {
    if (saveLayout(this.state, room, index, name)) this.save();
    this.commit();
  }

  deleteRoomLayout(room: RoomKey, index: number): void {
    deleteLayout(this.state, room, index);
    this.save();
    this.commit();
  }

  setOutRoomLayout(room: RoomKey, index: number): void {
    if (setOutLayout(this, room, index)) this.save();
    this.commit();
  }

  /** Opens a walled-in room's way through, yours back in the Storage Ring where they must (systems/furniture.ts). */
  clearTheWay(room: RoomKey): void {
    if (clearTheWay(this, room)) this.save();
    this.commit();
  }

  /** The room as it was built, yours back in the Storage Ring. */
  resetRoom(room: RoomKey): void {
    if (resetRoom(this, room)) this.save();
    this.commit();
  }

  // Beast taming
  // ── Gu cultivation (docs/SPEC.md (M15) §2) ─────────────────────
  refineGu(defId: string): boolean {
    const ok = refineGu(this, defId);
    this.commit();
    return ok;
  }

  releaseGu(uid: number): void {
    releaseGu(this, uid);
    this.commit();
  }

  // ── The region map (docs/SPEC.md (M15) §1) ─────────────────────
  /** Through a teleportation array, at once and at a price (systems/map.ts). */
  teleportTo(regionId: string): boolean {
    const ok = teleportTo(this, regionId);
    this.commit();
    return ok;
  }

  travelTo(regionId: string): boolean {
    const ok = travelTo(this, regionId);
    this.commit();
    return ok;
  }

  // ── Walking a region (docs/SPEC.md (M19), M19.5) ───────────────
  gatherSpot(regionId: string, spot: number): { itemId: string; qty: number }[] | null {
    const got = gatherSpot(this, regionId, spot);
    if (got) this.save();
    this.commit();
    return got;
  }

  reachLandmark(id: string): boolean {
    const ok = reachLandmark(this, id);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  claimSecret(id: string): boolean {
    const ok = claimSecret(this, id);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** What the Steam world is remembered by (systems/known.ts): a book read, somebody spoken with, a step taken at a place. */
  rememberBook(id: string): boolean {
    return this.remembered(noteRead(this.state, id));
  }
  rememberPerson(id: string): boolean {
    return this.remembered(noteMet(this.state, id));
  }
  rememberStep(place: string, step: number): boolean {
    return this.remembered(takeStep(this.state, place, step));
  }
  rememberChoice(place: string, choice: string): boolean {
    return this.remembered(noteChoice(this.state, place, choice));
  }
  /** What they have in hand in the Steam world, or null when it is put down. */
  setDoing(doing: KnownDoing | null): boolean {
    return this.remembered(setDoing(this.state, doing));
  }
  /** Hand these over for the next step at a place: all of them and the step, or nothing. */
  giveForStep(place: string, step: number, items: Given[], onceADay = false): boolean {
    return this.remembered(giveForStep(this, place, step, items, onceADay));
  }
  /** The small pay for a day's work at a place of the Steam world. */
  payForWork(place: string, pay: WorkPay): boolean {
    return this.remembered(payForWork(this, place, pay));
  }
  /** What a place of the Steam world gives that makes somebody stronger, and what came of it (systems/knownGain.ts). */
  gainAt(place: string, gain: Gain): string[] {
    const words = gainAt(this, place, gain);
    this.remembered(words.length > 0);
    return words;
  }
  /** The crafts of the Steam world (systems/steamCraft.ts): taken on by a teacher, a piece made or done, a day's digging. */
  beginCraft(craft: CraftId): boolean {
    return this.remembered(beginCraft(this, craft));
  }
  makePiece(id: string): string[] {
    return this.told(makePiece(this, id));
  }
  gatherRaw(raw: string): boolean {
    return this.remembered(gatherRaw(this, raw));
  }
  /** What is left somewhere to ripen (systems/leftThere.ts). */
  leaveThere(kind: LeftKind, at: string, what: string, opts: LeaveOpts = {}): boolean {
    return this.remembered(leaveThere(this, kind, at, what, opts));
  }
  takeLeft(at: string): string[] {
    return this.told(takeLeft(this, at));
  }
  moveHive(at: string, what: HoneyId): boolean {
    return this.remembered(moveHive(this, at, what));
  }
  /** One blessing at a time (systems/blessing.ts). */
  blessAt(place: string, id: BlessingId): boolean {
    return this.remembered(blessAt(this, place, id));
  }
  tieCord(): boolean {
    return this.remembered(tieCord(this));
  }
  /** A bed, a cup, a table, a chest, a house and a boat (systems/steamHome.ts). The hour is for the world's own sky. */
  sleepAt(where: BedAt): { hour: number } | null {
    const woke = sleepAt(this, where);
    this.remembered(!!woke);
    return woke;
  }
  fillCup(): boolean {
    return this.remembered(fillCup(this));
  }
  drinkCup(): boolean {
    return this.remembered(drinkCup(this));
  }
  eatAtHome(itemId: string): boolean {
    return this.remembered(eatAtHome(this, itemId));
  }
  putInChest(itemId: string): boolean {
    return this.remembered(putInChest(this, itemId));
  }
  takeFromChest(itemId: string): boolean {
    return this.remembered(takeFromChest(this, itemId));
  }
  takeHouse(): boolean {
    return this.remembered(takeHouse(this));
  }
  takeBoat(): boolean {
    return this.remembered(takeBoat(this));
  }
  betterBoat(change: BoatChange): boolean {
    return this.remembered(betterBoat(this, change));
  }
  fitBoat(change: BoatChange): boolean {
    return this.remembered(fitBoat(this, change));
  }
  /** Something carried from one place to another, and the stones paid for it (systems/orders.ts). */
  deliver(order: Order): number {
    const paid = deliver(this, order);
    this.remembered(paid > 0);
    return paid;
  }
  /** The second layer of the Steam world (systems/world/): what one of its files does, written down after it. */
  world<T>(does: (g: GameContext) => T): T {
    const out = does(this);
    this.remembered(true);
    return out;
  }
  private told(words: string[]): string[] {
    this.remembered(words.length > 0);
    return words;
  }
  /** Something had once in a day, a year or another count of the caller's. */
  rememberStamp(name: string, stamp: number): boolean {
    return this.remembered(noteStamp(this.state, name, stamp));
  }
  /** A bout among friends, blow by blow: nobody is hurt and nothing is paid. */
  friendlyBout(who: Sparring, footing = 1): DuelResult {
    const r = friendlyBout(this, who, footing);
    this.remembered(true);
    return r;
  }
  private remembered(ok: boolean): boolean {
    if (ok) this.save();
    this.commit();
    return ok;
  }

  // ── Before and after the fight (roadmap stage 61, Release 2) ─────
  /** Fight foes below your realm at their measure, or at your own. Takes hold from the next foe. */
  setHoldBack(on: boolean): void {
    this.state.holdBack = on;
    this.save();
    this.commit();
  }

  /**
   * A second path from Nascent Soul (roadmap stage 61, Release 3), or none. Choosing one opens the
   * arts its level has already reached; the belt is cleared when the path changes.
   */
  setSecondPath(path: PathId | null): void {
    if (setSecondPath(this, path)) this.save();
    this.commit();
  }

  /** An art on the second belt's place, or that place emptied. */
  setSecondBelt(slot: number, techniqueId: string | null): void {
    if (setSecondBelt(this.state, slot, techniqueId)) this.save();
    this.commit();
  }

  /** Learn a changed form an art offers (systems/artForms.ts); the original is kept. */
  learnForm(baseId: string, kind: FormKind): void {
    if (learnForm(this, baseId, kind)) this.save();
    this.commit();
  }

  /** Write a Perfected art into a jade slip (systems/artForms.ts). */
  writeSlip(artId: string): void {
    if (writeSlip(this, artId)) this.save();
    this.commit();
  }

  /** A town doctor sees to every fight wound, for a fee. */
  seeDoctor(): boolean {
    const ok = seeDoctor(this);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  // ── Hunting by hand (docs/SPEC.md (M19), M19.6) ────────────────
  // Blows are frequent, so they change the state without saving; a kill saves.
  huntStrike(monsterId: string, burst = false): HandBlow | null {
    const r = huntStrike(this, monsterId, burst);
    this.commit();
    return r;
  }

  /**
   * An art from your belt cast by hand (systems/hunt.ts): at a monster of the hunt, a raider at your
   * gate, or at nothing (an art that only heals or strengthens you).
   */
  castArt(slot: number, at: { monsterId: string } | { raider: number } | null): HandArt | null {
    const target = !at ? null : 'raider' in at ? raidTarget(this, at.raider) : huntTarget(this.state, at.monsterId);
    if (at && !target) return null;
    const r = castByHand(this, slot, target);
    this.commit();
    return r;
  }

  /** `foe`: which one struck, so Skin Tempering meets each foe's first blow (systems/hunt.ts). */
  huntStruck(monsterId: string, foe?: string): (HandBlow & { fell: boolean }) | null {
    const r = huntStruck(this, monsterId, foe);
    if (r?.fell) this.save();
    this.commit();
    return r;
  }

  huntKill(monsterId: string): { stones: number; items: { itemId: string; qty: number }[] } | null {
    const r = huntKill(this, monsterId);
    if (r) this.save();
    this.commit();
    return r;
  }

  // ── A raid met at the gate (Roadmap stage 3, systems/raid.ts) ───
  // As in the hunt, blows change the state without saving; a raider cut down, or the end, saves.
  meetRaid(): boolean {
    const ok = meetRaid(this);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  raidStrike(raider: number, burst = false): HandBlow | null {
    const r = raidStrike(this, raider, burst);
    this.commit();
    return r;
  }

  raidStruck(raider: number): (HandBlow & { fell: boolean }) | null {
    const r = raidStruck(this, raider);
    if (r?.fell) this.save();
    this.commit();
    return r;
  }

  raidCut(raider: number): { stones: number; left: number } | null {
    const r = cutDown(this, raider);
    if (r) this.save();
    this.commit();
    return r;
  }

  leaveRaid(): void {
    leaveRaid(this);
    this.commit();
    this.save();
  }

  // ── Spirit vein territory (docs/SPEC.md (M13) §5) ──────────────
  assaultVein(veinId: string): AssaultResult | null {
    const r = assaultVein(this, veinId);
    this.commit();
    return r;
  }

  // ── The Ranking Stele (docs/SPEC.md (M13) §2 and §3) ───────────
  challengeRival(rivalId: string, stake: StakeKind): DuelOutcome | null {
    if (this.maskShuts('stage')) return null;
    const r = challenge(this, rivalId, stake);
    this.commit();
    return r;
  }

  /** Challenge every rival who will take the field, one after another, stopping at the first loss. */
  challengeAllRivals(stake: StakeKind): ChallengeAllOutcome | null {
    if (this.maskShuts('stage')) return null;
    const r = challengeAll(this, stake);
    this.commit();
    return r;
  }

  /** Enter this week's Open Tournament on the Martial Stage and fight it through. */
  enterOpenTournament(): OpenTournamentReport | null {
    if (this.maskShuts('stage')) return null;
    const r = runOpenTournament(this, wallClock());
    if (r) {
      this.commit();
      this.save();
    }
    return r;
  }

  /** Stake stones on one fighter of a bout on the stele's next round. */
  betOnBout(a: string, b: string, on: string, stones: number): boolean {
    const ok = placeBet(this, a, b, on, stones);
    if (ok) this.commit();
    return ok;
  }

  withdrawBet(): boolean {
    const ok = withdrawBet(this);
    if (ok) this.commit();
    return ok;
  }

  answerSteleChallenge(answer: boolean | ChallengeAnswer): DuelOutcome | string | null {
    const r = answerChallenge(this, answer);
    this.commit();
    return r;
  }

  // ── Pill resistance (docs/SPEC.md (M13) §1) ────────────────────
  purgeResistance(): string | null {
    const r = purge(this);
    this.commit();
    return r;
  }

  // ── Master and Disciple (docs/SPEC.md (M11) §3) ────────────────
  takeMaster(masterId: string): boolean {
    const ok = takeMaster(this, masterId);
    this.commit();
    return ok;
  }

  askGuidance(): string | null {
    const r = askGuidance(this);
    this.commit();
    return r;
  }

  callMasterFavour(): string | null {
    const r = callFavour(this);
    this.commit();
    return r;
  }

  leaveMaster(): void {
    leaveMaster(this);
    this.commit();
  }

  takeDisciple(uid: number): boolean {
    const ok = takeDisciple(this, uid);
    this.commit();
    return ok;
  }

  /** Send your disciples to the Gathering of Young Talents (systems/discipleGathering.ts). */
  sendToGathering(): GatheringResult[] | null {
    const r = sendToGathering(this);
    if (r) {
      this.commit();
      this.save();
    }
    return r;
  }

  teachDisciple(uid: number): string | null {
    const r = teach(this, uid);
    this.commit();
    return r;
  }

  dismissDisciple(uid: number): void {
    dismissDisciple(this, uid);
    this.commit();
  }

  /** An afternoon with a disciple of your lineage: closeness, once a day. */
  spendTimeWithDisciple(uid: number): string | null {
    const r = spendTimeWithDisciple(this, uid, wallClock());
    this.commit();
    return r;
  }

  giveToLineageDisciple(uid: number, itemId: string): boolean {
    return this.did(giveToLineageDisciple(this, uid, itemId, wallClock()));
  }

  /** Bring a disciple into your fights, or (null) send them back to their training. */
  setDiscipleAtSide(uid: number | null): boolean {
    const ok = setAtSide(this, uid);
    this.commit();
    return ok;
  }

  /** Read the next chapter of a disciple's story; the last needs a choice. */
  readDiscipleChapter(uid: number, choiceId?: string): string | null {
    const r = readChapter(this, uid, choiceId);
    this.commit();
    return r;
  }

  /** A disciple of your lineage joins the sect you founded (systems/ownSect.ts). */
  graduateDisciple(uid: number): boolean {
    const ok = graduateDisciple(this, uid);
    this.commit();
    return ok;
  }

  // ── Closed-Door Seclusion (docs/SPEC.md (M11) §1) ──────────────
  beginSeclusion(termId: string, focus: SeclusionFocus = 'insight', daoId: DaoId | null = null): boolean {
    const ok = enterSeclusion(this, termId, focus, daoId);
    this.commit();
    return ok;
  }

  /** Seal the same term again as soon as one ends, or not. */
  setSeclusionRepeat(repeat: boolean): void {
    setSeclusionRepeat(this, repeat);
    this.commit();
  }

  /** Answer the moment behind the door. */
  answerMoment(choice: string): void {
    answerMoment(this, choice);
    this.commit();
  }

  /** Facing the Wall (data/seclusion.ts): a sealed term that returns karma to nothing. */
  faceWall(): boolean {
    if (isTravelling(this.state)) return this.sealedIn() && false;
    const ok = faceWall(this);
    this.commit();
    return ok;
  }

  breakSeclusion(): EmergeReport | null {
    const r = emerge(this, true);
    this.commit();
    return r;
  }

  /** Sealed Breath (Imprint Tree): open the door with the term held, once a life. */
  holdBreath(): boolean {
    const ok = holdBreath(this);
    this.commit();
    return ok;
  }

  /** Take a held term up again where it stopped. */
  resumeBreath(): boolean {
    const ok = resumeBreath(this);
    this.commit();
    return ok;
  }

  /** Mirror Answers (Imprint Tree): own what a demon of the last trial said, or change your answer. */
  answerDemon(demon: string, answer: 'own' | 'deny'): boolean {
    const ok = answerDemon(this, demon, answer);
    this.commit();
    return ok;
  }

  dismissHeartDemon(): void {
    this.state.heartDemon.seen = true;
    this.commit();
  }

  dismissSeclusionReport(): void {
    this.state.seclusion.pendingReport = null;
    this.commit();
  }

  // ── Cities and towns (src/data/settlements.ts) ───────────────
  buyGoods(itemId: string, qty = 1): boolean {
    const ok = buyFromMarket(this, itemId, qty);
    this.commit();
    return ok;
  }

  /** Mark or unmark an item as junk, to be sold with the rest at a market. */
  toggleJunk(itemId: string): void {
    toggleJunk(this, itemId);
    this.commit();
  }

  /** Lock or unlock an item in the ring, so it cannot be sold by a slip. */
  toggleLock(itemId: string): void {
    toggleLock(this, itemId);
    this.commit();
  }
  /** Lock or unlock a treasure against being devoured (systems/treasures.ts). */
  toggleTreasureLock(uid: number): void {
    toggleTreasureLock(this, uid);
  }


  sellJunk(): number {
    const paid = sellJunk(this);
    this.commit();
    return paid;
  }

  /** Junk to a pedlar, from the ring, anywhere: half a market's price. */
  sellJunkToPedlar(): number {
    const paid = sellJunkToPedlar(this);
    this.commit();
    return paid;
  }

  sellGoods(itemId: string, qty = 1): boolean {
    const ok = sellToMarket(this, itemId, qty);
    this.commit();
    return ok;
  }

  eatOut(itemId: string): boolean {
    const ok = dine(this, itemId);
    this.commit();
    return ok;
  }

  takeTea(teaId: string): boolean {
    const ok = drinkTea(this, teaId);
    this.commit();
    return ok;
  }

  // ── The Auction House (docs/SPEC.md (M10)) ─────────────────────
  bidOnLot(uid: number, amount: number): BidResult | null {
    const r = placeBid(this, uid, amount);
    this.commit();
    return r;
  }

  passOnLot(uid: number): string | null {
    const r = passLot(this, uid);
    this.commit();
    return r;
  }

  consignItem(itemId: string, qty: number): boolean {
    const ok = consign(this, itemId, qty);
    this.commit();
    return ok;
  }

  // ── Heaven and Earth Treasures (docs/SPEC.md (M9) §1) ──────────
  subdueTreasure(uid: number): SubdueResult | null {
    const r = subdue(this, uid, () => nextFloat(this.state.rng));
    this.commit();
    return r;
  }

  attuneTreasure(slot: number, uid: number | null): void {
    attune(this, slot, uid);
    this.commit();
  }

  /** Face a realm's elite in the Proving Grounds, once a day (systems/challenges.ts). */
  faceChallenge(realm: number): boolean | null {
    const r = faceChallenge(this, realm);
    this.commit();
    this.save();
    return r;
  }

  /** Face every Proving Ground elite still open today (systems/challenges.ts). */
  faceAllChallenges(): { faced: number; won: number } {
    const r = faceAllChallenges(this);
    this.commit();
    this.save();
    return r;
  }

  /** Make an art of your own from two mastered Daos (systems/createdArts.ts). */
  createArt(a: DaoId, b: DaoId, trade: ArtTrade | null = null): string | null {
    const r = createArt(this, a, b, trade);
    this.commit();
    return r;
  }

  /** Name your own Dao, at Dao Ancestor. */
  nameOwnDao(name: string): boolean {
    const r = nameOwnDao(this, name);
    this.commit();
    return r;
  }

  /** Forge a stat (from a material) or a trait into a piece from the ring (systems/gearForge.ts). */
  forgeAffix(itemId: string, kind: 'family' | 'trait', id: string, material: string): string | null {
    const r = forgeAffix(this, itemId, kind, id, material);
    this.commit();
    return r;
  }

  /** Merge two identical weapons: both spent, the merged one given on success. */
  mergeWeapons(itemId: string): boolean | null {
    const r = mergeWeapons(this, itemId);
    this.commit();
    return r;
  }

  /** Merge every pair in the ring at once (systems/gearForge.ts mergeAllPlan), each rolled on its own. */
  mergeAllWeapons(): { tried: number; held: number; made: Record<string, number> } {
    const r = mergeAllWeapons(this);
    this.commit();
    return r;
  }

  /** Feed several treasures to one, each checked again as its turn comes (systems/treasures.ts). */
  devourTreasures(eaterUid: number, foodUids: number[]): { eaten: number; kept: number; duplicates: number; text: string } {
    const r = devourMany(this, eaterUid, foodUids);
    this.commit();
    return r;
  }

  devourTreasure(eaterUid: number, foodUid: number): DevourResult | null {
    const r = devour(this, eaterUid, foodUid);
    this.commit();
    return r;
  }

  refineNascentTreasure(element: SpiritElement): boolean {
    const ok = refineNascent(this, element);
    this.commit();
    return ok;
  }

  /** Attempt the current step of a Supreme Inheritance Art's trial. */
  attemptSupremeTrial(id: string): TrialResult {
    const r = attemptSupremeTrialStep(this, id);
    this.commit();
    return r;
  }

  beltSupreme(id: string | null): void {
    beltSupremeArt(this, id);
    this.commit();
  }

  /** Buy a rumour of a treasure, to be followed by hunting where it points. */
  buyTreasureLead(): boolean {
    const ok = buyTreasureLead(this);
    this.commit();
    return ok;
  }

  dropTreasureLead(index: number): void {
    dropTreasureLead(this, index);
    this.commit();
  }

  /** Mark a treasure as one you are looking for (systems/treasureLeads.ts): leads then only point to those. */
  setTreasureWanted(defId: string, on: boolean): void {
    setWanted(this.state, defId, on);
    this.commit();
  }

  /** Keep a treasure at its rank while it grows, or let it climb again (systems/treasures.ts). */
  toggleTreasureHold(uid: number): void {
    toggleTreasureHold(this, uid);
    this.commit();
  }

  /** Temper one treasure every day, always keeping `keep` cores; null stops (systems/treasures.ts). */
  setDailyTemper(uid: number | null, keep: number): void {
    setDailyTemper(this, uid, keep);
    this.commit();
  }

  /** Temper a treasure with materials, once a day (systems/treasures.ts). */
  temperTreasure(uid: number): DevourResult | null {
    const r = temperTreasure(this, uid);
    if (r) this.save();
    this.commit();
    return r;
  }

  // ── Your own sect (docs/SPEC.md (M9) §2) ───────────────────────
  foundOwnSect(name: string, alignment: Alignment, specialty: string): boolean {
    const ok = foundSect(this, name, alignment, specialty, wallClock());
    this.commit();
    return ok;
  }

  /** Name on the Gate: take up the sect a past life died leading. */
  inheritOwnSect(): boolean {
    const ok = inheritSect(this, wallClock());
    this.commit();
    return ok;
  }

  upgradeSectHall(id: string): boolean {
    const ok = upgradeHall(this, id);
    this.commit();
    return ok;
  }

  setDiscipleDuty(uid: number, duty: Duty): void {
    setDuty(this, uid, duty);
    this.commit();
  }

  /** A banquet for your sect: stones for loyalty (systems/ownSect.ts). */
  holdBanquet(): boolean {
    if (this.maskShuts('ownSect')) return false;
    const ok = holdBanquet(this);
    this.commit();
    return ok;
  }

  /** Your sect's own tournament (systems/sectTournament.ts). */
  holdSectTournament(): SectTournamentReport | null {
    if (this.maskShuts('ownSect')) return null;
    const r = holdSectTournament(this);
    if (r) {
      this.commit();
      this.save();
    }
    return r;
  }

  /** Disband your sect (systems/ownSect.ts). */
  disbandSect(): boolean {
    const ok = disbandSect(this);
    this.commit();
    return ok;
  }

  /** Name the terms of a beaten sect's peace (systems/ownSect.ts). */
  takePeaceTerms(sectId: string, term: PeaceTerm): string | null {
    const r = takeTerms(this, sectId, term, wallClock());
    this.commit();
    return r;
  }

  /** The highest grade a craft may come out at, or none (systems/crafting.ts). */
  setQualityCap(skill: SkillId, cap: number | null): void {
    setQualityCap(this, skill, cap);
    this.commit();
  }

  /** A bout with your master, once a day (systems/masterBond.ts). */
  sparWithMaster(): { won: boolean; text: string } | null {
    const r = spar(this);
    this.commit();
    return r;
  }

  /** Report your master's task done. */
  reportMasterTask(): string | null {
    const r = reportTask(this);
    this.commit();
    return r;
  }

  /** Your master's trial: pass it and leave with their blessing. */
  takeMasterTrial(): { won: boolean; text: string } | null {
    const r = takeTrial(this);
    this.commit();
    return r;
  }

  /** Answer what your companion or a friend asked (systems/companionAsks.ts). */
  answerCompanionAsk(): string | null {
    const r = answerAsk(this);
    this.commit();
    return r;
  }

  declineCompanionAsk(): void {
    declineAsk(this);
    this.commit();
  }

  /** Set out with your Dao companion for a region you know (systems/companionAsks.ts). */
  startOuting(regionId: string): boolean {
    const ok = startOuting(this, regionId);
    this.commit();
    return ok;
  }

  /** Challenge a name above yours on the Upper Slab (systems/upperSlab.ts). */
  challengeUpper(id: string): UpperOutcome | null {
    const r = challengeUpper(this, id);
    this.commit();
    return r;
  }

  /** Count a close friend's bonus first, or stop (systems/friendship.ts). */
  pickBonusFriend(id: string, on: boolean): void {
    pickBonusFriend(this, id, on);
    this.commit();
  }

  /** Shape your Dao Domain from this Dao, or your best (systems/domain.ts). */
  chooseDomainDao(id: string | null): void {
    chooseDomainDao(this, id);
    this.commit();
  }

  /** The food eaten while tempering, and below what share of vitality (systems/physique.ts). */
  setTemperFood(itemId: string | null, thresholdPct: number): void {
    this.state.physique.autoEat = { itemId, thresholdPct: Math.max(10, Math.min(95, Math.round(thresholdPct) || 50)) };
    this.commit();
  }

  /** Open or close your sect's gate to newcomers (systems/ownSect.ts). */
  setSectGate(open: boolean): void {
    setSectGate(this, open);
    this.commit();
  }

  /** Whether what your sect earns goes straight to your ring; turning it on sends what is waiting now. */
  setSectAutoCollect(on: boolean): void {
    this.state.ownSect.autoCollect = on;
    if (on) collectSectPending(this);
    this.commit();
  }

  /** Take a disciple of your sect as your own (systems/lineage.ts). */
  promoteSectDisciple(uid: number): boolean {
    const ok = promoteDisciple(this, uid);
    this.commit();
    return ok;
  }

  expelSectDisciple(uid: number): void {
    expelDisciple(this, uid);
    this.commit();
  }

  /** Your answer to what a disciple has asked (systems/sectLife.ts): what came of it, or null. */
  answerSectRequest(choice: number): string | null {
    const r = answerRequest(this, choice);
    if (r) this.save();
    this.commit();
    return r;
  }

  /** Buy a lot from a travelling merchant in the town where you stand (systems/merchants.ts). */
  buyFromMerchant(merchantId: string, itemId: string): boolean {
    return this.commitAndSave(buyFromMerchant(this, merchantId, itemId));
  }

  // ── Your sect and the old sects (systems/diplomacy.ts) ─────────
  sendSectGift(sectId: string): boolean {
    return this.commitAndSave(sendGift(this, sectId));
  }

  proposeAlliance(sectId: string): boolean {
    return this.commitAndSave(proposeAlliance(this, sectId));
  }

  endAlliance(sectId: string): boolean {
    return this.commitAndSave(endAlliance(this, sectId));
  }

  declareWar(sectId: string): boolean {
    return this.commitAndSave(declareWar(this, sectId));
  }

  makePeace(sectId: string): boolean {
    return this.commitAndSave(makePeace(this, sectId));
  }

  /** Strike at a sect you are at war with, with all your sect can field. */
  strikeAtSect(sectId: string): { won: boolean; text: string } | null {
    const r = strikeAt(this, sectId, sectMight(this.state, this));
    if (r) this.save();
    this.commit();
    return r;
  }

  private commitAndSave(ok: boolean): boolean {
    if (ok) this.save();
    this.commit();
    return ok;
  }

  sendOnErrand(uid: number, kind: ErrandKind, regionId: string): boolean {
    const ok = sendOnErrand(this, uid, kind, regionId);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Whether a disciple sets out on their last errand again by themselves when back (Fordal). */
  setErrandRepeat(uid: number, repeat: boolean): void {
    setErrandRepeat(this.state, uid, repeat);
    this.commit();
  }

  /** The core tier your Beast Garden herds, or null for the band's own (systems/ownSect.ts). */
  setHerdCore(tier: number | null): void {
    setHerdCore(this.state, tier);
    this.commit();
  }

  collectSectIncome(): { stones: number; items: Record<string, number> } | null {
    if (this.maskShuts('ownSect')) return null;
    const r = collectSectPending(this);
    this.commit();
    return r;
  }

  placeEgg(slot: number, eggItem: string): void {
    placeEgg(this, slot, eggItem);
    this.commit();
  }

  removeEgg(slot: number): void {
    removeEgg(this, slot);
    this.commit();
  }

  feedBeast(uid: number, itemId: string, qty = 1): void {
    feedBeast(this, uid, itemId, qty);
    this.commit();
  }

  saveBeastLayout(index: number, name: string): void {
    if (saveBeastLayout(this.state, index, name)) this.commit();
  }

  deleteBeastLayout(index: number): void {
    deleteBeastLayout(this.state, index);
    this.commit();
  }

  /** Lay the pack out as a saved layout; returns what was left out. */
  loadBeastLayout(index: number): string[] {
    const left = loadBeastLayout(this, index);
    this.commit();
    return left;
  }

  setCompanion(slot: number, uid: number | null): void {
    setCompanion(this, slot, uid);
    this.commit();
  }

  /** Send a beast out to hunt for materials, or call it back (systems/beasts.ts, setHunting). */
  setBeastHunting(uid: number, on: boolean): void {
    if (setHunting(this, uid, on)) this.commit();
  }

  releaseBeast(uid: number): void {
    releaseBeast(this, uid);
    this.commit();
    this.save();
  }

  /** Bind a spare beast into one of its own kind (systems/beasts.ts): into exactly `intoUid` when given. */
  bindBeast(uid: number, intoUid?: number): boolean {
    const ok = bindBeast(this, uid, intoUid);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Put two beasts of one kind in the pen to breed (roadmap stage 56). */
  setPair(a: number, b: number): boolean {
    const ok = setPair(this, a, b);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** The beast takes its evolved form, for good (roadmap stage 56). */
  evolveBeast(uid: number): boolean {
    const ok = evolveBeast(this, uid);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  // ── Routes (roadmap stage 64, systems/routes.ts) ──
  commitRoute(id: RouteId): boolean {
    const ok = commitRoute(this, id);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  suspendRoute(id: RouteId): boolean {
    const ok = suspendRoute(this, id);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  resumeRoute(id: RouteId): boolean {
    const ok = resumeRoute(this, id);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  recastCore(): { ok: boolean; cost: number } | null {
    const r = recast(this);
    if (r) this.save();
    this.commit();
    return r;
  }

  standFrame(): { stood: boolean; blows: number; of: number } | null {
    const r = standFrame(this);
    if (r) this.save();
    this.commit();
    return r;
  }

  descendLantern(answer: LanternAnswer): { lit: boolean; trick: DemonTrick } | null {
    const r = descend(this, answer);
    if (r) this.save();
    this.commit();
    return r;
  }

  /** A trial of the Arena on the Martial Stage, once a day each (stage 66, systems/arena.ts). */
  runArena(trial: ArenaTrial, stance?: WardStance): ArenaRun | null {
    const run = runArena(this, trial, stance);
    if (run) this.save();
    this.commit();
    return run;
  }

  /** The merchants' standing order for an immortal material (stage 66, systems/standingOrder.ts). */
  placeStandingOrder(itemId: string): boolean {
    const ok = placeOrder(this, itemId);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  cancelStandingOrder(): void {
    cancelOrder(this);
    this.save();
    this.commit();
  }

  resumeStandingOrder(): boolean {
    const ok = resumeOrder(this);
    if (ok) this.save();
    this.commit();
    return ok;
  }

  /** Turn the pair in the pen round, keeping its progress toward the next egg (stage 66). */
  swapPair(): void {
    if (swapPair(this)) this.save();
    this.commit();
  }

  partPair(): void {
    partPair(this);
    this.commit();
    this.save();
  }

  // Puppetry
  installWorker(slot: number, itemId: string): void {
    installWorker(this, slot, itemId);
    this.commit();
  }

  removeWorker(slot: number): void {
    removeWorker(this, slot);
    this.commit();
  }

  /** Every worker puppet back to the ring. */
  recallWorkers(): void {
    if (recallWorkers(this)) this.commit();
  }

  setWorkerAction(slot: number, actionId: string | null): void {
    setWorkerAction(this, slot, actionId);
    this.commit();
  }

  setCombatPuppet(itemId: string | null, slot = 0): void {
    setCombatPuppet(this, itemId, slot);
    this.commit();
  }

  /** Keep the worker slots as a named layout (systems/puppets.ts). */
  savePuppetLayout(index: number, name: string): void {
    if (savePuppetLayout(this.state, index, name)) this.commit();
  }

  deletePuppetLayout(index: number): void {
    deletePuppetLayout(this.state, index);
    this.commit();
  }

  /** Lay the worker slots out as a saved layout; returns what was left out. */
  loadPuppetLayout(index: number): string[] {
    const left = loadPuppetLayout(this, index);
    this.commit();
    return left;
  }

  /** Fill every empty worker slot with the puppet in `from`, on the same task. */
  fillEmptyWorkers(from: number): { filled: number; short: number } {
    const r = fillEmptyWorkers(this, from);
    this.commit();
    return r;
  }

  /** Move a beast one place earlier (-1) or later (1) on the beast page (systems/beasts.ts). */
  moveBeast(uid: number, dir: -1 | 1): void {
    if (moveBeast(this.state, uid, dir)) this.commit();
  }

  /** A name of your own for a beast; an empty one gives it back its kind's. */
  renameBeast(uid: number, name: string): void {
    if (renameBeast(this, uid, name)) this.commit();
  }

  // Divination
  attuneMansion(id: string): void {
    if (attuneMansion(this, id)) this.save();
    this.commit();
  }

  rerollFortune(): void {
    if (rerollFortune(this, wallClock()) !== null) this.save();
    this.commit();
  }

  equip(itemId: string): void {
    equipItem(this, itemId);
    awakenByWeapon(this, itemId);
    rememberGear(this.state);
    this.commit();
  }

  /** Offer beast cores to draw a curse out (systems/curse.ts). */
  offerCurseCores(): boolean {
    const ok = offerCores(this);
    if (ok) this.commit();
    return ok;
  }

  // The Heavenly Ranking (systems/heavenlyRanking.ts)
  /** Join or leave the ranking. The page publishes or withdraws you (platform/heavenlyRanking.ts). */
  setRanked(on: boolean): void {
    setRanked(this, on);
    this.commit();
    this.save();
  }

  /** Duel another player's cultivator by the build they published. */
  challengeCultivator(e: RankingEntry, me: { userId: string; slot: number } | null): ReturnType<typeof challengeCultivator> {
    return this.did(challengeCultivator(this, e, me, wallClock()));
  }

  /** A gift from a friend, opened on the server: what it holds, by your realm (systems/gifts.ts). */
  receiveGift(kind: GiftKind, line: number, from: string): string {
    const said = receiveGift(this, kind, line, from, wallClock());
    this.commit();
    this.save();
    return said;
  }

  /**
   * Server receipts paid into this save, each once (systems/receipts.ts), and the save written: what
   * each said, and whether the save was written, so the caller settles them only then.
   */
  payReceipts(receipts: Receipt[]): { said: string[]; saved: boolean } {
    const now = wallClock();
    const said = receipts.map((r) => payReceipt(this, r, now)).filter((x): x is string => x !== null);
    this.commit();
    return { said, saved: this.saveNow() };
  }

  /** A strike on Heaven's Calamity, fought here (systems/heavenBoss.ts); the server counts its points. */
  strikeCalamity(form: CalamityForm): CalamityStrike | null {
    const r = strikeCalamity(this, form);
    if (r) {
      this.commit();
      this.save();
    }
    return r;
  }

  /** What this cultivator brings to a place in a sect expedition, 0 to 1 (systems/sectWork.ts). */
  roleStrength(role: ExpeditionRole): number {
    return roleStrength(this, role);
  }

  /** Pieces the server counted toward the sect hall's weekly order: out of storage, and saved. */
  handInToOrder(itemId: string, qty: number): void {
    handIn(this, itemId, qty);
    this.commit();
    this.save();
  }

  /** A gift sent to a friend, for the count. */
  giftSent(): void {
    giftSent(this);
    this.commit();
  }

  // The realms past Dao Ancestor (systems/beyond.ts)
  seatThrone(ids: DaoId[]): boolean {
    return this.did(seatThrone(this, ids, wallClock()));
  }

  chooseSupremeDao(id: DaoId): boolean {
    return this.did(chooseSupreme(this, id));
  }

  raiseSupremeDao(): boolean {
    return this.did(raiseSupreme(this));
  }

  setDefyHeaven(on: boolean): boolean {
    return this.did(setDefy(this, on));
  }

  rewriteFateRace(race: RaceId): boolean {
    return this.did(rewriteRace(this, race));
  }

  /** Wakes a found named root for this life (data/namedRoots.ts). */
  awakenNamedRoot(id: NamedRootId): boolean {
    return this.did(awakenNamedRoot(this, id));
  }

  /** Binds an awake Worldseed Root to one of your worlds grown to Habitable. */
  bindWorldseed(key: string): boolean {
    return this.did(bindWorldseed(this, key));
  }

  /** Turns an awake Starfall Root to a constellation. */
  chooseStar(id: string): boolean {
    return this.did(chooseStar(this, id));
  }

  /** Chooses the element an awake Returning Origin Root carries back. */
  chooseOrigin(el: string): boolean {
    return this.did(chooseOrigin(this, el));
  }

  rewriteFateRoot(): boolean {
    return this.did(rewriteRoot(this));
  }

  rewriteFatePhysique(id: string): boolean {
    return this.did(rewritePhysique(this, id));
  }

  stepOutsideTime(kind: Quickening): boolean {
    return this.did(quickenTime(this, kind, wallClock()));
  }

  temperInPrimordialQi(slot: EquipSlot): boolean {
    return this.did(forgeGear(this, slot));
  }

  shapeOwnRealm(design: OwnRealmDesign): boolean {
    return this.did(shapeRealm(this, design));
  }

  askTribute(kind: Tribute): boolean {
    return this.did(receiveTribute(this, kind, wallClock()));
  }

  faceChaosTribulation(): boolean {
    return this.did(!!faceChaosStorm(this, wallClock()));
  }

  drawOriginWell(): boolean {
    return this.did(drawFromWell(this));
  }

  setPrinciples(ids: string[]): boolean {
    return this.did(rewritePrinciples(this, ids, wallClock()));
  }

  remakeEpoch(which: UniverseKey, index: number, shapeId: string): boolean {
    return this.did(remakeShape(this, which, index, shapeId, wallClock()));
  }

  bringBackShape(friend: string, shapeId: string): boolean {
    return this.did(borrowShape(this, friend, shapeId, wallClock()));
  }

  /** The Path Beyond the Dao (systems/beyondPath.ts). */
  setOutIntoTheGaps(): boolean {
    return this.did(startVoidWalk(this));
  }

  walkOnIntoTheGaps() {
    const r = walkOn(this);
    if (r) this.commit();
    return r;
  }

  walkHomeFromTheGaps(): boolean {
    return this.did(walkHome(this));
  }

  swearPact(id: string | null): boolean {
    return this.did(swearPact(this, id));
  }

  untieRule(what: 'technique' | 'treasure' | 'companion'): boolean {
    return this.did(unbind(this, what));
  }

  makeBeing(name: string, icon: string): boolean {
    return this.did(makeBeing(this, name, icon));
  }

  giveBeingPart(itemId: string): boolean {
    return this.did(giveBeingPart(this, itemId));
  }

  unwrite(what: 'failure' | 'curse'): boolean {
    return this.did(unwrite(this, what));
  }

  climbLadder() {
    const r = climbLadder(this);
    if (r) this.commit();
    return r;
  }

  writeNameInDao(dao: DaoId, name: string): boolean {
    return this.did(writeName(this, dao, name));
  }

  // The immortal realms' own things (systems/immortal.ts)
  stepIntoRift(): boolean {
    return this.did(!!enterRift(this, wallClock()));
  }

  setAvatarWork(actionId: string | null): boolean {
    return this.did(setAvatar(this, actionId));
  }

  lectureOn(dao: DaoId): boolean {
    return this.did(giveLecture(this, dao, wallClock()));
  }

  growCaveHeaven(): boolean {
    return this.did(growCaveHeaven(this, wallClock()));
  }

  pullThread(rivalId: string, cut: boolean): boolean {
    return this.did(cut ? cutThread(this, rivalId, wallClock()) : strengthenThread(this, rivalId, wallClock()));
  }

  fuseLaw(a: DaoId, b: DaoId): boolean {
    return this.did(fuseLaw(this, a, b));
  }

  dissolveLaw(index: number): boolean {
    return this.did(dissolveLaw(this, index));
  }

  claimTerritory(): boolean {
    return this.did(claimTerritory(this, wallClock()));
  }

  collectLandTribute(): boolean {
    return this.did(collectLandTribute(this, wallClock()));
  }

  defendTerritory(): boolean {
    return this.did(!!defendTerritory(this, wallClock()));
  }

  recruitGuard(): boolean {
    return this.did(recruitGuard(this));
  }

  sendGuard(i: number): boolean {
    return this.did(sendOnCampaign(this, i));
  }

  welcomeGuard(i: number): boolean {
    return this.did(welcomeBack(this, i));
  }

  issueEdict(kind: Edict): boolean {
    return this.did(issueEdict(this, kind, wallClock()));
  }

  writeArt(name: string, daos: DaoId[]): boolean {
    return this.did(writeArt(this, name, daos, wallClock()));
  }

  // Your universe (systems/universe.ts)
  beginEpoch(which: UniverseKey = 'first'): boolean {
    return this.did(beginEpoch(this, which));
  }

  /** Give one of the three works to the epoch underway (systems/universe.ts). */
  giveToEpoch(which: UniverseKey, id: ProjectWorkId): boolean {
    return this.did(giveToEpoch(this, which, id));
  }

  chooseUniverseShape(shapeId: string, which: UniverseKey = 'first'): boolean {
    return this.did(chooseShape(this, shapeId, which));
  }

  // Your family and clan (systems/clan.ts)
  private did<T>(r: T): T {
    if (r) {
      this.commit();
      this.save();
    }
    return r;
  }

  decideOnChild(): boolean {
    return this.did(decideOnChild(this));
  }

  nameChild(uid: number, name: string): boolean {
    return this.did(nameChild(this, uid, name));
  }

  teachChild(uid: number): boolean {
    return this.did(teachChild(this, uid, wallClock()));
  }

  giveToChild(uid: number, itemId: string): boolean {
    return this.did(giveToChild(this, uid, itemId, wallClock()));
  }

  giveToDisciple(uid: number, itemId: string): boolean {
    return this.did(giveToDisciple(this, uid, itemId, wallClock()));
  }

  takeElite(sectId: string, index: number): boolean {
    return this.did(takeElite(this, sectId, index, wallClock()));
  }

  setGateRoot(root: RootGrade | null): void {
    setGateRoot(this, root);
    this.commit();
  }

  spendTimeWithChild(uid: number): boolean {
    return this.did(spendTimeWithChild(this, uid, wallClock()));
  }

  setChildDuty(uid: number, duty: ChildDuty, townId: string | null = null): boolean {
    return this.did(setChildDuty(this, uid, duty, townId));
  }

  foundClan(townId: string, name: string): boolean {
    return this.did(foundClan(this, townId, name));
  }

  moveClanSeat(townId: string): boolean {
    return this.did(moveSeat(this, townId));
  }

  sendCaravan(townId: string, size: CaravanSize, escortUid: number | null, again = false): boolean {
    return this.did(sendCaravan(this, townId, size, escortUid, again === true));
  }

  /** Whether a caravan on the road sets out again when it comes home (systems/clan.ts). */
  setCaravanAgain(id: number, on: boolean): boolean {
    return this.did(setCaravanAgain(this, id, on));
  }

  marchOnLowerRealm(): CampaignResult | null {
    const r = campaign(this);
    this.commit();
    this.save();
    return r;
  }

  fightSectBout(them: SectEntry, mine: { userId: string; slot: number } | null): { won: boolean; text: string } | null {
    const r = fightBout(this, them, mine, wallClock());
    this.commit();
    this.save();
    return r;
  }

  buyTown(townId: string): boolean {
    return this.did(buyTown(this, townId));
  }

  rentTown(townId: string): boolean {
    return this.did(rentTown(this, townId));
  }

  // Heaven's Jealousy and its fetters (systems/jealousy.ts, fetters.ts; roadmap stage 52)
  faceHunters(): ReturnType<typeof faceHunters> {
    const r = faceHunters(this);
    this.commit();
    return r;
  }

  strikeFetter(): boolean {
    return this.did(strikeFetter(this));
  }

  hideFromHeaven(): boolean {
    return this.did(hideFromHeaven(this));
  }

  standUnfettered(): boolean {
    return this.did(standUnfettered(this));
  }

  autoFetters(): boolean {
    return this.did(autoFetters(this));
  }

  castReading(id: string): string | null {
    const r = castReading(this, id, wallClock());
    this.commit();
    return r;
  }

  contestTown(townId: string): ReturnType<typeof contestTown> {
    return this.did(contestTown(this, townId, wallClock()));
  }

  // Festivals of the calendar (systems/festivals.ts)
  /** Keep the day's rite of the festival on now. */
  keepFestivalRite(): string | null {
    const said = keepRite(this, wallClock());
    if (said) {
      this.commit();
      this.save();
    }
    return said;
  }

  /** Guess the riddle on today's lantern. */
  guessRiddle(riddleId: string, answer: string): boolean | null {
    const right = answerRiddle(this, riddleId, answer, wallClock());
    if (right !== null) {
      this.commit();
      this.save();
    }
    return right;
  }

  /** Row in the Dragon Boat race, with the strokes pulled in time. */
  rowBoatRace(strokes: number): { place: number; purse: number } | null {
    const r = rowRace(this, strokes, wallClock());
    if (r) {
      this.commit();
      this.save();
    }
    return r;
  }

  /** Face whoever laid the curse on you. */
  faceCurseCaster(): DuelResult | null {
    const r = faceCaster(this);
    if (r) {
      this.commit();
      this.save();
    }
    return r;
  }

  /** Bind a piece of gear as your natal treasure (systems/natal.ts). */
  bindNatal(itemId: string): boolean {
    const ok = bindNatal(this, itemId);
    if (ok) this.commit();
    return ok;
  }

  /** Read or use a rare find that opens a road (systems/roads.ts). */
  followRoad(itemId: string): string | null {
    const said = followRoad(this, itemId);
    if (said) this.commit();
    return said;
  }

  /** Pick up today's glint in the walk. */
  pickGlint(regionId: string): string | null {
    const got = pickGlint(this, regionId);
    if (got) this.commit();
    return got;
  }

  /** Speak with today's traveller in the walk: their encounter's uid, to answer there. */
  meetWanderer(regionId: string): number | null {
    const uid = meetWanderer(this, regionId);
    if (uid !== null) this.commit();
    return uid;
  }

  /** Reach a hidden place a map marked, in the walk. */
  reachHiddenPlace(id: string): boolean {
    const ok = reachHiddenPlace(this, id);
    if (ok) this.commit();
    return ok;
  }

  /** Win a lord's acknowledgement with a gift of your crafts (systems/lordNod.ts). */
  offerLordGift(): boolean {
    const ok = offerGift(this);
    if (ok) this.commit();
    return ok;
  }

  /** Ask someone close to vouch for you to the lords of your realm. */
  askLordWord(voucherId: string): boolean {
    const ok = askForWord(this, voucherId);
    if (ok) this.commit();
    return ok;
  }

  /** Give a weapon that has earned a name a name of your own (systems/lifeMarks.ts). */
  renameWeapon(itemId: string, name: string): boolean {
    const ok = renameWeapon(this, itemId, name);
    if (ok) this.commit();
    return ok;
  }

  /** Let a natal treasure go: the bond is empty again (systems/natal.ts). */
  releaseNatal(bond: number): boolean {
    const ok = releaseNatal(this, bond);
    if (ok) this.commit();
    return ok;
  }

  /** Temper your natal treasure one realm nearer your own. */
  temperNatal(bond = 0): boolean {
    const ok = temperNatal(this, bond);
    if (ok) this.commit();
    return ok;
  }

  unequip(slot: EquipSlot): void {
    unequipSlot(this, slot);
    rememberGear(this.state);
    this.commit();
  }

  /** Eat a food until vitality is full. */
  eatUntilFull(itemId: string): number {
    const n = eatUntilFull(this, itemId);
    this.commit();
    return n;
  }

  sell(itemId: string, qty: number): void {
    sellItem(this, itemId, qty);
    this.commit();
  }

  readManual(itemId: string): void {
    readManual(this, itemId);
    this.commit();
  }

  /** Every unread scroll in the ring, read at once. */
  comprehendAllScrolls(): void {
    if (comprehendAllScrolls(this)) this.commit();
  }

  /** Switching your main method costs a portion of current stage progress. */
  setManual(manualId: string): void {
    const p = this.state.player;
    if (!p.learnedManuals.includes(manualId) || p.manual === manualId) return;
    // Only while the level is filling: once it is full the qi is set into the base, and a stabilizing
    // level cannot take more, so what a switch scattered could never come back and the bar ran down
    // toward nothing with every switch (Laughterer, 2026-11-12).
    // An awake Yin–Yang Twin Root changes between fire and water methods without scattering any (systems/namedRoots.ts).
    if (this.state.circulation.phase === 'accumulate' && !twinFreeSwitch(this.state, p.manual, manualId)) p.cultivation -= p.cultivation * MANUAL_SWITCH_LOSS;
    p.manual = manualId;
    onManualChanged(this, manualId);
    this.log(`You reverse your qi circulation to follow the ${MANUALS[manualId].name}.`, 'info');
    this.commit();
  }

  /** A scene passed by unshown, read from the Codex: it counts as read now (roadmap stage 45). */
  readPassedStory(beatId: string): void {
    if (!markRead(this.state, beatId)) return;
    this.commit();
    this.save();
  }

  /** Part ways with someone from the story who travels with you (systems/travellers.ts). */
  partWays(id: string): void {
    if (partWays(this, id)) this.save();
    this.commit();
  }

  /** Fight the scene's foe in a stance, or let it play itself out (systems/storyPlay.ts). */
  playStoryFight(stance: Stance | null): StoryFightResult | null {
    const b = currentBeat(this.state);
    const r = b ? playStoryFight(this, b.id, stance) : null;
    this.commit();
    this.save();
    return r;
  }

  /** The scene's craft test, scored 0 to 1 at the fire. */
  playStoryCraft(score: number): boolean | null {
    const b = currentBeat(this.state);
    const r = b ? playStoryCraft(this, b.id, score) : null;
    this.commit();
    this.save();
    return r;
  }

  /** Read the story beat on screen and go on (systems/story.ts). */
  dismissStoryBeat(): void {
    // A scene's play never stands in the way: moved on from, it plays itself out.
    const b = currentBeat(this.state);
    if (b) autoPlay(this, b.id);
    dismissBeat(this);
    this.commit();
    this.save();
  }

  chooseStory(choiceId: string, route?: RouteId): boolean {
    const b = currentBeat(this.state);
    if (b) autoPlay(this, b.id);
    const ok = chooseBeat(this, choiceId, route);
    this.commit();
    this.save();
    return ok;
  }

  /** A week's trade with a friend (systems/friendship.ts). */
  tradeWithFriend(id: string): boolean {
    const ok = tradeWithFriend(this, id);
    this.commit();
    return ok;
  }

  setActivePath(path: PathId): void {
    const p = this.state.player;
    if (p.activePath === path || !isPathAwakened(this.state, path)) return;
    // Put down the belt you were using, and pick up the one you left on this path.
    p.loadouts[p.activePath] = [...p.loadout];
    rememberGear(this.state);
    p.activePath = path;
    // And the gear you last wore on it, if you still have it.
    if (wearPathGear(this, path)) this.log(`You change into the gear you fight with on ${PATHS[path].name}.`, 'info');
    const saved = p.loadouts[path] ?? [];
    const known = new Set(p.learnedTechniques);
    p.loadout = p.loadout.map((_, i) => {
      const id = saved[i] ?? null;
      if (!id) return null;
      const t = TECHNIQUES[id];
      // A technique can be forgotten or out-levelled between visits; drop only those.
      if (!t || !artFitsPath(t, path) || !known.has(id)) return null;
      return (t.sixPath ? techniqueReached(this.state, t) : pathLevel(this.state, path) >= t.pathLevel) ? id : null;
    });
    // A path taken up for the first time, or after a breakthrough, has arts already waiting.
    const belted = new Set(p.loadout);
    for (const t of learnReachedArts(this.state, path)) {
      this.log(`You work out ${t.name}.`, 'realm');
      const free = p.loadout.indexOf(null);
      if (free >= 0 && !belted.has(t.id)) {
        p.loadout[free] = t.id;
        belted.add(t.id);
      }
    }
    if (this.state.combat) this.state.combat.resource = 0;
    this.log(`You focus on ${PATHS[path].name}.`, 'info');
    this.commit();
  }

  /**
   * Move a technique up or down the belt.
   *
   * Order is not cosmetic: techniques cast in slot order, so an earlier slot gets first call on the
   * path's resource and can leave a later one permanently unable to afford itself. Reordering is
   * therefore a real decision, and it deserves to be one action rather than two edits that pass
   * through a broken intermediate state.
   */
  moveLoadoutSlot(from: number, to: number): void {
    const p = this.state.player;
    if (from === to) return;
    const size = beltSize(this.state);
    if (from < 0 || from >= size || to < 0 || to >= size) return;
    const belt = [...p.loadout];
    const [moved] = belt.splice(from, 1);
    belt.splice(to, 0, moved ?? null);
    p.loadout = belt;
    p.loadouts[p.activePath] = [...belt];
    this.commit();
  }

  /** Put a technique in the first empty slot, or report that there is none. */
  beltTechnique(techniqueId: string): boolean {
    const p = this.state.player;
    if (p.loadout.includes(techniqueId)) return true;
    const slot = p.loadout.indexOf(null);
    if (slot < 0) return false;
    this.setLoadoutSlot(slot, techniqueId);
    return p.loadout[slot] === techniqueId;
  }

  /** The report of the last fight lost has been read. */
  dismissDefeat(): void {
    this.state.lastDefeat = null;
    this.commit();
  }

  /** When an art is cast (systems/combat.ts, ruleAllows); 'always' takes the rule off. */
  setArtRule(techniqueId: string, rule: ArtRule): void {
    if (!TECHNIQUES[techniqueId]) return;
    const rules = (this.state.player.artRules ??= {});
    const t = TECHNIQUES[techniqueId];
    const healsOnly = (!!t.healPctMaxHp && !t.damageMult) || t.beastArt === 'mend';
    // A heal otherwise waits until you are hurt (combat.ts, techniqueReady); choosing "whenever ready" must stick for it.
    if (rule.when === 'always' && healsOnly) rules[techniqueId] = { when: 'always' };
    else if (rule.when === 'always') delete rules[techniqueId];
    else rules[techniqueId] = { when: rule.when, ...(rule.value !== undefined ? { value: Math.max(0, Math.min(rule.when === 'stacks' ? 999 : 100, Math.round(rule.value))) } : {}) };
    this.commit();
  }

  setLoadoutSlot(slot: number, techniqueId: string | null): void {
    const p = this.state.player;
    if (slot < 0 || slot >= beltSize(this.state)) return;
    if (techniqueId) {
      const t = TECHNIQUES[techniqueId];
      if (!t || !p.learnedTechniques.includes(techniqueId) || !artFitsPath(t, p.activePath)) return;
      if (!techniqueReached(this.state, t)) return;
      p.loadout = p.loadout.map((id) => (id === techniqueId ? null : id));
    }
    p.loadout[slot] = techniqueId;
    p.loadouts[p.activePath] = [...p.loadout];
    this.commit();
  }

  /** Keep the gear and belt you have on as a named set (systems/presets.ts). */
  /** Turn one part of a set on or off: what changing into it will change. */
  setGearSetPart(index: number, part: keyof GearSetParts, on: boolean): void {
    setGearSetPart(this.state, index, part, on);
    this.commit();
  }

  saveGearSet(index: number, name: string, parts?: GearSetParts): void {
    if (saveGearSet(this.state, index, name, parts)) this.commit();
  }

  deleteGearSet(index: number): void {
    deleteGearSet(this.state, index);
    this.commit();
  }

  /**
   * Change into a set: its path, then each piece of gear you still hold, then its arts. Anything it
   * asks for that you no longer have is left as it is, and named, rather than failing the lot.
   */
  wearGearSet(index: number): void {
    const set = this.state.gearSets[index];
    if (!set) return;
    // Changing sets the ordinary way is changing by hand: nothing to put back any more.
    this.state.gearBefore = null;
    this.wearSet(set);
  }

  /**
   * Wear a set for what you are about to do (roadmap stage 52): what you had on in the parts it
   * changes is kept, and Put back returns to it until you change gear some other way.
   */
  wearGearSetFor(index: number): void {
    const set = this.state.gearSets[index];
    if (!set || setWorn(this.state, set)) return;
    const before = snapshotSet(this.state, 'what you had on', set.parts ?? ALL_PARTS);
    this.wearSet(set);
    this.state.gearBefore = { name: set.name, set: before };
    this.commit();
  }

  /** Put back what you had on before wearing a set for an activity. */
  putBackGear(): void {
    const before = this.state.gearBefore;
    if (!before) return;
    this.state.gearBefore = null;
    this.wearSet(before.set);
  }

  private wearSet(set: GearSet): void {
    const parts = set.parts ?? ALL_PARTS;
    const missing = setMissing(this.state, set);
    // The path comes with the gear and the arts, which are the path's; a set of only a title leaves it.
    if ((parts.gear || parts.belt) && this.state.player.activePath !== set.path) this.setActivePath(set.path);
    if (parts.gear) {
      for (const slot of ['weapon', 'robe', 'treasure'] as const) {
        const id = set.gear[slot];
        if (id === this.state.equipment[slot]) continue;
        if (!id) unequipSlot(this, slot);
        else if (itemCount(this.state, id) > 0) equipItem(this, id);
      }
      rememberGear(this.state);
    }
    if (parts.belt && this.state.player.activePath === set.path) {
      const known = new Set(this.state.player.learnedTechniques);
      set.belt.forEach((id, i) => this.setLoadoutSlot(i, id && known.has(id) ? id : null));
    }
    // Beasts and treasures slot by slot, as far as the slots you have now go; one gone since leaves its slot empty.
    if (parts.beasts) {
      set.beasts?.forEach((uid, i) => {
        if (i < companionSlotCount(this.state)) setCompanion(this, i, uid !== null && findBeast(this.state, uid) ? uid : null);
      });
    }
    if (parts.treasures) {
      set.treasures?.forEach((uid, i) => {
        if (i < slotCount(this.state)) attune(this, i, uid !== null && findTreasure(this.state, uid)?.subdued ? uid : null);
      });
    }
    // A title you have since lost is left off; friends no longer close drop out of the pick on their own.
    if (parts.title && (set.title === null || titleEarned(this.state, set.title))) this.state.player.title = set.title;
    if (parts.friends) this.state.companions.bonusPick = [...set.friends];
    // Each Dao ability where the set had it, as far as your slots and Daos allow now (systems/daoAbilities.ts).
    if (parts.daos && set.daos) {
      // The whole component, not only the slots the set names: every slot you hold is emptied first, so a
      // shorter set, or one saved before a slot opened, leaves the rest bare. A set with no daos field is left alone (above).
      const held = abilitySlotCount(this.state);
      for (const slot of ['combat', 'utility'] as const) {
        for (let i = 0; i < held; i++) setAbilitySlot(this, slot, i, null);
        set.daos[slot].forEach((id, i) => {
          if (id) setAbilitySlot(this, slot, i, id);
        });
      }
    }
    if (parts.formation && set.formation) layOut(this, set.formation, `${set.name}'s formation`);
    this.log(`You change into ${set.name}.${missing.length ? ` Missing: ${missing.join(', ')}.` : ''}`, missing.length ? 'warning' : 'info');
    this.commit();
  }

  /** Put the story aside, or take it up again: while aside, no scene comes up on its own. */
  setStoryAside(aside: boolean): void {
    this.state.story.aside = aside;
    this.commit();
  }

  /** Dig up a buried cache in the land you are walking (systems/caches.ts). */
  digCache(regionId: string, i: number): { itemId: string; qty: number }[] | null {
    const got = digCache(this, regionId, i);
    if (got) this.save();
    this.commit();
    return got;
  }

  /** Spend Jade Tallies at the Tally Exchange. */
  buyFromExchange(itemId: string): void {
    if (buyFromExchange(this, itemId)) this.save();
    this.commit();
  }

  /** The cultivator's story in the player's own words (the Character page). */
  setBio(text: string): void {
    const bio = text.replace(/\r\n?/g, '\n').slice(0, BIO_MAX).trimEnd();
    if (bio === this.state.player.bio) return;
    this.state.player.bio = bio;
    this.commit();
    this.save();
  }

  /** Choose the profile status (a number in data/profileStatus.ts), or null for none. Anything else is refused. */
  setProfileStatus(index: number | null): boolean {
    if (index !== null && !isProfileStatus(index)) return false;
    if (index === this.state.player.profileStatus) return true;
    this.state.player.profileStatus = index;
    this.commit();
    this.save();
    return true;
  }

  /** Track a goal: so many of an item, in the sidebar. */
  addGoal(itemId: string, qty: number): void {
    if (addGoal(this.state, itemId, qty)) this.commit();
  }

  removeGoal(index: number): void {
    removeGoal(this.state, index);
    this.commit();
  }

  setAutoHeal(itemId: string | null, thresholdPct: number): void {
    // An unreadable number keeps the threshold it had: Math.min and Math.max let NaN straight through.
    const pct = Number.isFinite(thresholdPct) ? Math.max(5, Math.min(95, thresholdPct)) : this.state.autoHeal.thresholdPct;
    this.state.autoHeal = { ...this.state.autoHeal, itemId, thresholdPct: pct };
    this.commit();
  }

  // ── Persistence ────────────────────────────────────────
  save(): void {
    this.saveNow();
  }

  /** Write the save to this device. Whether it was written (false when there is nothing to save yet). */
  saveNow(): boolean {
    if (!this.state.created) return false;
    const ok = saveToStorage(this.state, this.storageKey);
    if (ok) this.lastSavedAt = wallClock();
    // Said once when it starts failing and once when it works again, not every fifteen seconds.
    if (ok === this.saveFailed) {
      this.saveFailed = !ok;
      this.emit();
    }
    this.onSaved?.(this.state, ok);
    return ok;
  }

  exportSave(): string {
    return exportString(this.state);
  }

  /** Replace the running state (import string or cloud save). */
  replaceState(state: GameState): void {
    this.state = state;
    seedTutorial(state);
    this.logSeq = state.log.reduce((max, e) => Math.max(max, e.id), 0);
    this.offlineSummary = null;
    keepAwayReport(this.storageKey, null);
    this.tribulationReport = null;
    this.commit();
    this.save();
  }

  importSave(str: string): void {
    const state = importString(str);
    state.lastUpdate = wallClock();
    this.replaceState(state);
  }

  /** The player has read a batch of reveals. They never come back. */
  acknowledgeReveals(keys: string[]): void {
    markAnnounced(this.state, keys);
    this.commit();
    this.save();
  }

  /** The player has read a page's own introduction. */
  dismissIntro(key: string): void {
    markIntroSeen(this.state, key);
    this.commit();
    this.save();
  }

  /** Stop explaining. Nothing re-locks; the cards simply stop appearing. */
  setGuidance(on: boolean): void {
    this.state.tutorial.off = !on;
    this.commit();
    this.save();
  }

  /** Show every page's introduction again, for a player who turned guidance back on. */
  replayIntros(): void {
    this.state.tutorial.seen = [];
    this.state.tutorial.off = false;
    this.commit();
    this.save();
  }

  /** Walk the opening again, from the Guide's Show me around (the Foundations audit, 8 Dec 2026). */
  replayOpening(): void {
    this.state.tutorial.opened = false;
    this.commit();
    this.save();
  }

  /** The opening sequence has been played (or skipped). */
  finishOpening(): void {
    this.state.tutorial.opened = true;
    this.commit();
    this.save();
  }

  hardReset(seed = newSeed()): void {
    clearStorage(this.storageKey);
    this.state = createInitialState(seed, wallClock());
    this.offlineSummary = null;
    keepAwayReport(this.storageKey, null);
    this.tribulationReport = null;
    this.commit();
  }

  dispose(): void {
    this.listeners.clear();
    this.onSaved = null;
  }
}

/** How long an unread away report waits for a reload in the same tab. */
const AWAY_REPORT_KEPT_MS = 60 * 60 * 1000;

/**
 * The away report kept in the tab's session storage until it is read, so a phone that reloads the tab
 * right after the return does not lose it and its "why it stopped". Not in the save: it is about this
 * return only, and a device that comes back later writes its own.
 */
function keepAwayReport(storageKey: string, summary: OfflineSummary | null, at = 0): void {
  try {
    const store = globalThis.sessionStorage;
    if (!store) return;
    if (summary) store.setItem(`${storageKey}:away-unread`, JSON.stringify({ at, summary }));
    else store.removeItem(`${storageKey}:away-unread`);
  } catch {
    // Storage full or barred: the report is shown as before, only not kept.
  }
}

function unreadAwayReport(storageKey: string, now: number): OfflineSummary | null {
  try {
    const raw = globalThis.sessionStorage?.getItem(`${storageKey}:away-unread`);
    if (!raw) return null;
    const kept = JSON.parse(raw) as { at: number; summary: OfflineSummary };
    return now - kept.at <= AWAY_REPORT_KEPT_MS ? kept.summary : null;
  } catch {
    return null;
  }
}
