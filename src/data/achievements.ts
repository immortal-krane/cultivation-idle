import type { GameState } from '../engine/state';
import { professionCap } from './skills';
import { levelFromXp } from '../engine/xp';
import { beastLevelFromXp } from './beasts';
import { LANDMARKS, SECRETS } from './explore';
import { FESTIVALS } from './festivals';
import { clanPrestige } from './clan';
import { HUNTING_GROUNDS } from './hunt';
import { RANKED_BY_ID } from './physiqueRanks';
import type { SkillId } from './types';
import { DUNGEONS } from './dungeons';

/** The dungeons with a chaos version: every one but the sealed vaults (roadmap stage 61, Release 3). */
export const CHAOS_DUNGEON_COUNT = DUNGEONS.filter((d) => !d.key).length;
import { realmTitle } from '../data/realms';
import { FIRST_HALLS, MAX_HALL_LEVEL, REPUTATION_TIERS } from './ownSect';
import { DAO_TRIALS } from './daoTrials';
import { SECT_RANKS } from './sects';

// Achievements. See docs/SPEC.md (M7) §3.

export type AchievementCategory = 'cultivation' | 'dao' | 'combat' | 'artisan' | 'abode' | 'sect' | 'fortune' | 'legacy';

export const ACHIEVEMENT_CATEGORIES: { id: AchievementCategory; name: string; icon: string }[] = [
  { id: 'cultivation', name: 'Cultivation', icon: '🧘' },
  { id: 'dao', name: 'Dao', icon: '☯️' },
  { id: 'combat', name: 'Combat', icon: '⚔️' },
  { id: 'artisan', name: 'Artisan', icon: '⚒️' },
  { id: 'abode', name: 'Abode & Companions', icon: '🏡' },
  { id: 'sect', name: 'Your Sect', icon: '⛰️' },
  { id: 'fortune', name: 'Fortune & Karma', icon: '🍀' },
  { id: 'legacy', name: 'Legacy', icon: '♾️' },
];

/** The rank of your body (data/physiqueRanks.ts): a Mortal's when nothing else is said. */
function bodyRank(s: GameState): number {
  return RANKED_BY_ID[s.player.physique ?? '']?.rank ?? 1;
}

export interface AchievementDef {
  id: string;
  name: string;
  icon: string;
  category: AchievementCategory;
  description: string;
  imprints: number;
  /** Current value and target; unlocked when value ≥ target. */
  progress: (s: GameState) => [number, number];
  /**
   * The title it earns (data/titles.ts), worn beside your name: one name, or one for a man and one
   * for a woman. Most achievements earn none; a title is for a deed worth being known by.
   */
  title?: string | [string, string];
  /**
   * What it cannot be earned without, for the Heavenly Ranking's achievement ceiling
   * (data/heavenlyRanking.ts, achievementCeiling; migration 025 holds the same): `lives`, the life
   * it can first be earned in (the ranking's count, the first life being 1); `realm`, the realm a
   * first life must stand at, since a realm never falls within a life.
   */
  needs?: { lives?: number; realm?: number };
}

const stat = (s: GameState, key: string) => s.stats[key] ?? 0;
/** The kings of the hunting grounds, and how many you have brought down on foot. */
const KINGS = HUNTING_GROUNDS.flatMap((g) => (g.king ? [g.king] : []));
const kingsHunted = (s: GameState) => KINGS.filter((id) => stat(s, `hunted_${id}`) > 0).length;
const skillLevels = (s: GameState) =>
  (Object.keys(s.skills) as SkillId[]).map((k) => levelFromXp(s.skills[k].xp, professionCap(s.player.realm)));
const highestRealm = (s: GameState) => Math.max(s.player.realm, s.legacy.highestRealm);
const daoLevels = (s: GameState) => Object.values(s.daos).map((d) => d.level);
const hallLevels = (s: GameState) => Object.values(s.ownSect.halls).reduce((sum, n) => sum + n, 0);
const allies = (s: GameState) => Object.values(s.ownSect.relations ?? {}).filter((r) => r.pact === 'ally').length;
const GRAND_ELDER = SECT_RANKS.findIndex((r) => r.name === 'Grand Elder');
const SECT_ANCESTOR = SECT_RANKS.findIndex((r) => r.name === 'Sect Ancestor');
/** Every hall of your sect at its full height. */
const ALL_HALLS = FIRST_HALLS.length * MAX_HALL_LEVEL;
/** The first six halls' levels, each counted to five: grounds and new halls do not move the goal. */
const firstHallLevels = (s: GameState) => FIRST_HALLS.reduce((sum, id) => sum + Math.min(MAX_HALL_LEVEL, s.ownSect.halls[id] ?? 0), 0);

function a(
  id: string, name: string, icon: string, category: AchievementCategory, imprints: number, description: string,
  progress: (s: GameState) => [number, number], title?: AchievementDef['title'],
): AchievementDef {
  return { id, name, icon, category, imprints, description, progress, ...(title ? { title } : {}) };
}

const statA = (id: string, name: string, icon: string, category: AchievementCategory, imprints: number, description: string, key: string, target: number, title?: AchievementDef['title']) =>
  a(id, name, icon, category, imprints, description, (s) => [stat(s, key), target], title);

const realmA = (id: string, realm: number, imprints: number, icon: string, title?: AchievementDef['title']): AchievementDef => ({
  ...a(id, realmTitle(realm), icon, 'cultivation', imprints, `Reach ${realmTitle(realm)} in any life.`, (s) => [highestRealm(s) >= realm ? 1 : 0, 1], title),
  needs: { realm },
});
/** An achievement with what it cannot be earned without (AchievementDef.needs). */
const needing = (needs: AchievementDef['needs'], def: AchievementDef): AchievementDef => ({ ...def, needs });


const LIST: AchievementDef[] = [
  // Cultivation
  realmA('realmQi', 1, 2, '🌬️'),
  realmA('realmFoundation', 2, 4, '🏛️'),
  realmA('realmCore', 3, 8, '🌕'),
  realmA('realmNascent', 4, 15, '👶'),
  // The higher realms. Small beside what a life that climbs them earns (REALM_IMPRINTS), which is
  // the point: these mark the climb, they do not pay for it.
  realmA('realmSevering', 5, 20, '✂️'),
  realmA('realmVoid', 6, 22, '🌫️'),
  realmA('realmIntegration', 7, 25, '🫀'),
  realmA('realmAscension', 8, 28, '🪽'),
  realmA('realmEarthImmortal', 9, 32, '⛰️'),
  realmA('realmHeavenImmortal', 10, 36, '☁️'),
  realmA('realmTrueImmortal', 11, 40, '🌟'),
  realmA('realmGoldenImmortal', 12, 45, '🏵️'),
  realmA('realmImmortalLord', 13, 50, '👑'),
  realmA('realmImmortalKing', 14, 55, '🐉'),
  realmA('realmImmortalEmperor', 15, 60, '🌞'),
  realmA('realmImmortalVenerate', 16, 65, '🪷'),
  realmA('realmDaoAncestor', 17, 80, '☯️'),
  // Past Dao Ancestor (data/realms.ts, BEYOND), the realms open so far.
  realmA('realmDaoSovereign', 18, 85, '🀄'),
  realmA('realmDaoEmperor', 19, 90, '🏯'),
  realmA('realmDaoSupreme', 20, 95, '⛰️'),
  realmA('realmHeavenlyTranscendent', 21, 100, '🌩️'),
  realmA('realmFateSevering', 22, 105, '🧵'),
  realmA('realmEternalSovereign', 23, 110, '⌛'),
  realmA('realmPrimordialMonarch', 24, 115, '🔥'),
  realmA('realmPrimordialEmperor', 25, 120, '🏺'),
  realmA('realmChaosSovereign', 26, 125, '🌀'),
  realmA('realmChaosEmperor', 27, 130, '⚖️'),
  realmA('realmChaosSupreme', 28, 135, '🌪️'),
  realmA('realmOriginLord', 29, 140, '⛲'),
  realmA('realmOriginSovereign', 30, 145, '📝'),
  realmA('realmOriginEmperor', 31, 150, '🌠'),
  realmA('realmGenesisSupreme', 32, 155, '⚒️'),
  realmA('realmBoundlessTranscendent', 33, 160, '🚪'),
  realmA('realmEternalOrigin', 34, 165, '👥'),
  realmA('realmNamelessOne', 35, 170, '⬛'),
  realmA('realmVoidWalker', 36, 175, '🕳️'),
  realmA('realmAbyssalOrigin', 37, 180, '⚫'),
  realmA('realmUnboundExistence', 38, 185, '🪢'),
  realmA('realmBeyondCreation', 39, 190, '🗿'),
  realmA('realmTheUnwritten', 40, 195, '✒️'),
  realmA('realmTrueEternity', 41, 200, '♾️'),
  a('heavenlyFoundation', 'Heavenly Dao Foundation', '🏵️', 'cultivation', 6, 'Establish a Heavenly Dao Foundation.', (s) => [s.player.foundationGrade === 'heavenly' ? 1 : 0, 1]),
  a('flawlessCore', 'Flawless', '💛', 'cultivation', 10, 'Condense a Flawless Golden Core.', (s) => [s.player.coreGrade === 'flawless' ? 1 : 0, 1]),
  statA('cycles1k', 'Turning the Wheel', '🌀', 'cultivation', 2, 'Complete 1,000 qi cycles.', 'cycles', 1000),
  statA('cycles10k', 'Ten Thousand Revolutions', '♾️', 'cultivation', 5, 'Complete 10,000 qi cycles.', 'cycles', 10000),
  statA('resonance100', 'In Harmony', '🎐', 'cultivation', 2, 'Guide qi into resonance 100 times.', 'resonances', 100),
  statA('acupoints10', 'Open Channels', '📍', 'cultivation', 2, 'Open 10 minor acupoints.', 'acupointsOpened', 10),
  statA('firstGate', 'Gatebreaker', '🚪', 'cultivation', 4, 'Breach a Heavenly Gate.', 'gatesOpened', 1),
  statA('fourGates', 'Half of Heaven', '⛩️', 'cultivation', 8, 'Breach 4 Heavenly Gates.', 'gatesOpened', 4),
  statA('tribulation', 'Struck by Heaven', '🌩️', 'cultivation', 5, 'Survive a heavenly tribulation.', 'tribulationsSurvived', 1),
  statA('heavenDefied', 'Heaven Defied', '⚡', 'cultivation', 10, 'Strike back at a tribulation and stand through it to the end.', 'heavensDefied', 1),
  statA('primordialForged', 'Tempered Before Heaven', '🔨', 'artisan', 10, 'Temper a piece of gear in primordial qi as far as it goes.', 'primordialForgedFull', 1),
  statA('ownRealmCleared', 'Maker of Realms', '🏺', 'combat', 10, 'Conquer a secret realm of your own making.', 'ownRealmClears', 1),
  statA('chaosTamed', 'Peril Tamer', '👹', 'abode', 10, 'Hatch one of the beasts of chaos.', 'chaosBeastsHatched', 1),
  statA('voidDeep', 'The Far End of the Gaps', '🕳️', 'combat', 10, 'Walk twenty gaps out from the world in one walk, and come home.', 'voidDepthBanked', 20),
  statA('pactSworn', 'Read the Small Print', '🤝', 'cultivation', 8, 'Swear a pact in the abyss.', 'pactsSworn', 1),
  statA('beingWhole', 'Made by Hand', '🗿', 'abode', 12, 'Give the being you made all five of its parts.', 'beingParts', 5),
  statA('thingUnwritten', 'That Never Happened', '✒️', 'cultivation', 10, 'Unwrite something that happened to you.', 'thingsUnwritten', 1),
  statA('ladderHundred', 'A Hundred Rungs', '♾️', 'combat', 15, 'Climb a hundred rungs of the endless ladder.', 'ladderRungs', 100),
  statA('peoplesTribute', 'Worshipped', '🙇', 'sect', 10, 'Receive the tribute of your universe’s peoples seven times.', 'tributesReceived', 7),
  statA('chaosStormBeaten', 'The Storm Answered', '🌪️', 'cultivation', 10, 'Beat the Chaos Tribulation in a fight.', 'chaosTribulationsBeaten', 1),
  statA('originWellDrawn', 'From the First Spring', '⛲', 'fortune', 10, 'Draw from the Origin Well ten times.', 'wellDraws', 10),
  statA('principleRewritten', 'Author of the World', '📝', 'dao', 10, 'Rewrite the principles the world runs on.', 'principlesRewritten', 1),
  statA('shapeRemade', 'Unmade and Remade', '🕳️', 'legacy', 10, 'Unmake an epoch of your universe and make it again.', 'shapesRemade', 1),
  statA('acrossUniverses', 'A Guest in Other Worlds', '🌐', 'fortune', 10, 'Walk into a friend’s universe and bring something of it back.', 'universesVisited', 1),
  needing({ lives: 4, realm: 34 }, a('echoesBeside', 'Never Alone', '👥', 'combat', 10, 'Reach Eternal Origin with three past lives to fight beside you.', (s) => [s.player.realm >= 34 ? Math.min(3, s.legacy.pastLives.length) : 0, 3])),
  statA('nameWritten', 'Written into the Dao', '✍️', 'dao', 25, 'Write your name into the Dao.', 'namesWritten', 1),
  statA('riftCleared', 'Through the Rift', '🕳️', 'combat', 8, 'Fight through a Void Rift to its warden.', 'riftsCleared', 1),
  statA('avatarWork', 'Two of You', '👤', 'artisan', 8, 'Let your avatar gather a thousand times.', 'avatarActions', 1000),
  statA('lecturer', 'The Hall Was Full', '📜', 'dao', 8, 'Lecture on a Dao seven times.', 'lecturesGiven', 7),
  statA('caveHeavenWhole', 'A World at Home', '🏞️', 'abode', 12, 'Grow your cave heaven as large as an abode can hold.', 'caveHeavenWhole', 1),
  statA('threadCut', 'Loose Ends', '✂️', 'fortune', 8, 'Cut a karmic thread.', 'threadsCut', 1),
  statA('lawFused', 'Lawgiver', '⚖️', 'dao', 12, 'Fuse two mastered Daos into a Law.', 'lawsFused', 1),
  statA('goldenBody', 'Undying', '🛡️', 'combat', 8, 'Live through a killing blow on your golden body.', 'goldenBodySaves', 1),
  statA('territoryHeld', 'Lord of the Land', '👑', 'sect', 10, 'Meet the immortals who come for your territory, and send them home.', 'territoryDefended', 1),
  statA('retinueFull', 'A Court of Three', '🛡️', 'sect', 10, 'Raise a retinue of three immortal guards.', 'guardsRaised', 3),
  statA('edictIssued', 'By Imperial Decree', '📯', 'fortune', 8, 'Issue an edict.', 'edictsIssued', 1),
  statA('artWritten', 'An Art of One’s Own', '✒️', 'dao', 15, 'Write an art of your own.', 'artsWritten', 1),
  a('lightningBody', 'Lightning-Tempered', '⚡', 'cultivation', 5, 'Reach 10 stacks of Lightning Refinement.', (s) => [s.player.lightningRefinement, 10]),
  statA('boltsInPerson', 'Dancing with Lightning', '🌩️', 'cultivation', 6, 'Live through 100 tribulation bolts out in the world, on your own feet.', 'boltsSurvived', 100),
  // Seclusion settles the heart (HEART_SETTLE_PER_DAY) toward 100 but never quite to it.
  a('stillHeart', 'Still Heart', '🪷', 'cultivation', 5, 'Settle your Dao Heart to 95.', (s) => [Math.floor(s.player.daoHeart), 95]),
  // The body's ranks (data/physiqueRanks.ts) and the forged bodies' last grade (data/physiques.ts).
  a('bodyHeaven', 'Heaven-Bodied', '🌤️', 'cultivation', 4, 'Have a body of the Heaven rank.', (s) => [bodyRank(s), 5]),
  a('bodyKing', 'A Body Fit for a King', '👑', 'cultivation', 5, 'Raise your body to the King rank.', (s) => [bodyRank(s), 6]),
  a('bodyImmortal', 'Immortal Flesh', '🌸', 'cultivation', 8, 'Raise your body to the Immortal rank.', (s) => [bodyRank(s), 9]),
  a('bodyTranscendent', 'Beyond the Body', '⭕', 'cultivation', 15, 'Raise your body to the Transcendent rank.', (s) => [bodyRank(s), 13]),
  a('forgedGrade6', 'Wholly Reforged', '🔨', 'cultivation', 6, 'Temper a forged body to Grade 6.', (s) => [Math.max(0, ...s.physique.bodies.map((b) => b.stage)), 6]),
  a('heartDemons', 'Heart-Demon Queller', '👹', 'cultivation', 5, 'Overcome 5 heart demons.', (s) => [s.heartDemon.trials - s.heartDemon.failures, 5]),

  // Dao
  a('daoInitiate', 'Glimpse of the Dao', '☯️', 'dao', 2, 'Reach Dao level 3.', (s) => [Math.max(0, ...daoLevels(s)), 3]),
  a('daoAdept', 'Walking the Dao', '🌗', 'dao', 5, 'Reach Dao level 6.', (s) => [Math.max(0, ...daoLevels(s)), 6]),
  a('daoMaster', 'One with the Dao', '🌕', 'dao', 10, 'Reach Dao level 9.', (s) => [Math.max(0, ...daoLevels(s)), 9]),
  a('manyDaos', 'Myriad Paths', '🕸️', 'dao', 5, 'Reach level 3 in four different Daos.', (s) => [daoLevels(s).filter((l) => l >= 3).length, 4]),
  statA('daoBreakthroughs', 'Bottlenecks Broken', '🔨', 'dao', 3, 'Break through 10 Dao bottlenecks.', 'daoBreakthroughs', 10),

  // Combat
  statA('kills100', 'Blooded', '🗡️', 'combat', 1, 'Slay 100 foes.', 'kills', 100),
  statA('kills1k', 'Slayer', '⚔️', 'combat', 3, 'Slay 1,000 foes.', 'kills', 1000),
  statA('kills10k', 'Sea of Corpses', '💀', 'combat', 6, 'Slay 10,000 foes.', 'kills', 10000),
  statA('aboveRealm', 'Fighting Above Your Realm', '🐉', 'combat', 4, 'Slay a foe of a higher realm than your own.', 'killsAboveRealm', 1),
  statA('dungeon1', 'Delver', '🏯', 'combat', 2, 'Clear a dungeon.', 'dungeonClears', 1),
  statA('dungeon50', 'Dungeon Lord', '👑', 'combat', 5, 'Clear 50 dungeons.', 'dungeonClears', 50),
  // Chaos dungeons (roadmap stage 61, Release 3): a dungeon's harder version, opened after ten clears.
  statA('chaos1', 'Into the Chaos', '🌀', 'combat', 4, 'Clear the chaos version of a dungeon.', 'chaosClears', 1),
  statA('chaosAll', 'Chaos Walked', '🌀', 'combat', 15, `Clear the chaos version of every dungeon (${CHAOS_DUNGEON_COUNT}).`, 'chaosDungeons', CHAOS_DUNGEON_COUNT),
  // Invasions (systems/invasion.ts): a town held against a beast tide or a demon incursion.
  statA('gateHeld', 'Held the Gate', '🛡️', 'combat', 2, 'Hold a town against an invasion.', 'invasionsRepelled', 1),
  statA('gateHeld10', 'Bulwark of the Towns', '🏯', 'combat', 5, 'Hold ten towns against invasions.', 'invasionsRepelled', 10),
  statA('worldBossGold', 'Mountain-Slayer', '🥇', 'combat', 6, 'Earn a gold share of a world boss.', 'worldBoss_gold', 1),
  statA('tournament', 'Champion of the Sect', '🏆', 'combat', 3, 'Win a sect tournament.', 'tournamentsWon', 1),
  statA('secretRealmClear', 'Heir of the Ancients', '🌌', 'combat', 5, 'Clear a secret realm to its final floor.', 'secretRealmClears', 1),
  statA('inheritance', 'Worthy Successor', '📿', 'combat', 5, 'Win an inheritance trial.', 'inheritancesWon', 1),
  statA('innerChampion', 'Inner Champion', '🥈', 'combat', 4, 'Win an Inner Tournament.', 'innerTournamentsWon', 1),
  statA('elderChampion', 'Peerless', '🥇', 'combat', 8, 'Win an Elder Tournament, final bout and all.', 'elderTournamentsWon', 1),
  statA('duels10', 'Crossed Blades', '🤺', 'combat', 2, 'Win 10 duels, on the Martial Stage or against an elder.', 'duelsWon', 10),
  statA('duels50', 'Duelist', '⚔️', 'combat', 5, 'Win 50 duels.', 'duelsWon', 50),
  // The slabs (the Martial Stage pass): the First Name taken and held, and the Upper Slab climbed.
  a('firstName', 'First Name', '📜', 'combat', 4, 'Stand first on the Ranking Stele.', (s) => [s.stele.bestRank === 1 ? 1 : 0, 1]),
  statA('firstNameHeld', 'Unmoved', '🗿', 'combat', 6, 'Hold the First Name on the stele for a month.', 'steleFirstDays', 30),
  a('upperTen', 'One of the Ten', '🔟', 'combat', 6, 'Reach the Ten on the Upper Slab.', (s) => [(s.upperSlab?.best ?? 99) <= 10 ? 1 : 0, 1]),
  a('upperFirst', 'First Under Heaven', '☁️', 'combat', 10, 'Stand first on the Upper Slab.', (s) => [(s.upperSlab?.best ?? 99) === 1 ? 1 : 0, 1]),
  statA('secretRealms10', 'At Home in the Ruins', '🏛️', 'combat', 6, 'Clear secret realms to their final floor 10 times.', 'secretRealmClears', 10),

  // Artisan
  a('skill20', 'Apprentice', '🔰', 'artisan', 2, 'Reach level 20 in any skill.', (s) => [Math.max(...skillLevels(s)), 20]),
  a('skill50', 'Master Artisan', '🎖️', 'artisan', 6, 'Reach level 50 in any skill.', (s) => [Math.max(...skillLevels(s)), 50]),
  a('totalLevels', 'Jack of All Trades', '🧰', 'artisan', 6, 'Reach a total skill level of 250.', (s) => [skillLevels(s).reduce((x, y) => x + y, 0), 250]),
  statA('actions1k', 'Diligent', '🔁', 'artisan', 2, 'Complete 1,000 skill actions.', 'skillActions', 1000),
  statA('actions10k', 'Tireless', '⏳', 'artisan', 5, 'Complete 10,000 skill actions.', 'skillActions', 10000),
  a('perfection', 'Perfection', '✨', 'artisan', 3, 'Craft a Peak-Grade pill or Flawless gear.', (s) => [Object.keys(s.stats).some((k) => k.startsWith('quality_') && (k.endsWith('_3') || k.endsWith('_4')) && s.stats[k] > 0) ? 1 : 0, 1]),
  a('beyondPeak', 'Beyond Peak', '🌟', 'artisan', 8, 'Craft a Heaven-Grade pill or Mythic gear.', (s) => [Object.keys(s.stats).some((k) => k.startsWith('quality_') && k.endsWith('_4') && s.stats[k] > 0) ? 1 : 0, 1]),
  statA('harvests', 'Green Fingers', '🌾', 'artisan', 2, 'Harvest 100 spirit fields.', 'harvests', 100),
  a('refine5', 'Tempered Steel', '💎', 'artisan', 3, 'Refine a piece of equipment to +5.', (s) => [Math.max(...Object.values(s.refinement)), 5]),
  a('refine15', 'Runes Without End', '🔱', 'artisan', 6, 'Refine a piece of equipment to +15, the deepest the runes go.', (s) => [Math.max(...Object.values(s.refinement)), 15]),

  // Abode & companions
  statA('abode5', 'Home in the Mountains', '🏡', 'abode', 2, 'Build or expand cave abode rooms 5 times.', 'roomUpgrades', 5),
  statA('abode25', 'Grand Abode', '🏰', 'abode', 5, 'Build or expand cave abode rooms 25 times.', 'roomUpgrades', 25),
  statA('firstBeast', 'Hatchling', '🐣', 'abode', 2, 'Hatch a spirit beast.', 'beastsHatched', 1),
  a('sovereignBeast', 'Beast Sovereign', '🦁', 'abode', 6, 'Raise a beast to level 40.', (s) => {
    const cap = levelFromXp(s.skills.beastTaming.xp, professionCap(s.player.realm));
    return [Math.max(0, ...s.beasts.owned.map((b) => beastLevelFromXp(b.xp, cap))), 40];
  }),
  statA('puppets1k', 'Strings Attached', '🪆', 'abode', 3, 'Have puppets complete 1,000 tasks.', 'puppetActions', 1000),
  statA('stargazer', 'Stargazer', '🔭', 'abode', 3, 'Attune star mansions 10 times.', 'mansionAttunements', 10),

  // Fortune & karma
  statA('opportunities10', 'Seizer of Chances', '🍀', 'fortune', 2, 'Resolve 10 opportunities.', 'opportunitiesResolved', 10),
  statA('opportunities50', 'Child of Fortune', '🌈', 'fortune', 5, 'Resolve 50 opportunities.', 'opportunitiesResolved', 50),
  statA('sectMissions', 'Loyal Disciple', '🏯', 'fortune', 4, 'Complete 50 sect missions.', 'sectMissions', 50),
  a('righteous', 'Righteous Path', '😇', 'fortune', 4, 'Reach +100 karma, the most heaven counts.', (s) => [s.player.karma, 100]),
  a('demonic', 'Demonic Path', '😈', 'fortune', 4, 'Reach −100 karma, the least heaven counts.', (s) => [-s.player.karma, 100]),

  // Walking the world (docs/SPEC.md (M19), M19.5)
  a('wayfarer', 'Wayfarer', '🗺️', 'fortune', 3, 'Find 12 landmarks, walking the regions yourself.', (s) => [s.walk.landmarks.length, 12]),
  a('everyRoad', 'Every Road Walked', '🧭', 'fortune', 8, `Find all ${LANDMARKS.length} landmarks.`, (s) => [s.walk.landmarks.length, LANDMARKS.length]),
  a('treasureSeeker', 'Treasure Seeker', '🔍', 'fortune', 3, 'Find 6 of the secrets hidden in the regions.', (s) => [s.walk.secrets.length, 6]),
  a('nothingHidden', 'Nothing Stays Hidden', '🗝️', 'fortune', 8, `Find all ${SECRETS.length} secrets.`, (s) => [s.walk.secrets.length, SECRETS.length]),
  statA('pickedByHand', 'Picked by Hand', '🌿', 'artisan', 2, 'Gather from 50 spots by hand.', 'spotsGathered', 50),
  statA('hunter', 'Hunter', '🏹', 'combat', 3, 'Bring down 25 monsters by hand, out in the wilds.', 'huntKills', 25),
  a('regicide', 'Regicide', '👑', 'combat', 5, 'Bring down a region’s king by hand, in its lair.', (s) => [Math.min(1, kingsHunted(s)), 1]),
  a('everyThrone', 'Every Throne Empty', '🗡️', 'combat', 12, `Bring down all ${KINGS.length} kings by hand.`, (s) => [kingsHunted(s), KINGS.length]),
  statA('hunter250', 'Scourge of the Wilds', '🐺', 'combat', 6, 'Bring down 250 monsters by hand.', 'huntKills', 250),
  statA('artsByHand', 'Arts in Hand', '🔥', 'combat', 3, 'Cast 100 arts by hand in the hunt.', 'artsByHand', 100),
  statA('merchants', 'Known on the Road', '🐫', 'fortune', 3, 'Buy 20 lots from the travelling merchants.', 'merchantBuys', 20),
  // Festivals of the calendar (data/festivals.ts)
  statA('festivalGoer', 'Festival-Goer', '🏮', 'fortune', 2, 'Keep the rite of three festivals.', 'festivalsKept', 3),
  a('everyFestival', 'Keeper of the Calendar', '🧧', 'fortune', 8, `Hold the keepsake of all ${FESTIVALS.length} festivals.`, (s) => [s.festivals.keepsakes.length, FESTIVALS.length], 'Keeper of the Calendar'),
  statA('boatRace', 'First Across the River', '🐉', 'fortune', 2, 'Win the Dragon Boat race.', 'boatRacesWon', 1),
  // The Heavenly Ranking (data/heavenlyRanking.ts)
  statA('knownUnderHeaven', 'Known Under Heaven', '☯️', 'combat', 4, 'Win 10 duels against other players on the Heavenly Ranking.', 'playerDuelsWon', 10),
  statA('openHanded', 'Open-Handed', '🎁', 'fortune', 3, 'Send 30 gifts to friends.', 'giftsSent', 30),
  // Your universe (data/universe.ts): kept in the legacy, so these count every life's epochs.
  a('firstEpoch', 'Let There Be Light', '🌅', 'legacy', 6, 'Shape the first epoch of your own universe.', (s) => [Math.min(1, s.legacy.universe.epoch), 1]),
  a('universeWhole', 'Maker of a World', '🌌', 'legacy', 15, 'Shape all nine epochs of your universe.', (s) => [s.legacy.universe.epoch, 9], 'Maker of a World'),
  a('secondUniverseWhole', 'A World Beside the World', '🌠', 'legacy', 15, 'Shape all six epochs of your second universe.', (s) => [s.legacy.universe2.epoch, 6]),
  // Your clan (data/clan.ts)
  statA('firstChild', 'A Child of Your Own', '👶', 'abode', 3, 'Raise a child with your Dao companion.', 'childrenBorn', 1),
  statA('townTaken', 'Banners Over the Gate', '🏯', 'sect', 5, 'Take a town from a sect for your clan.', 'townsTaken', 1),
  a('clanOfTheAge', 'A Clan of the Age', '🏮', 'sect', 10, 'Raise your clan’s prestige to 200.', (s) => [Math.min(200, clanPrestige(s)), 200], ['Clan Patriarch', 'Clan Matriarch']),

  // Your sect (docs/SPEC.md, stage 3)
  a('sectFounded', 'A Mountain of Your Own', '⛰️', 'sect', 5, 'Found a sect of your own.', (s) => [s.ownSect.founded ? 1 : 0, 1]),
  a('halls10', 'Builder of Halls', '🏗️', 'sect', 4, 'Raise your sect’s halls 10 levels in all.', (s) => [hallLevels(s), 10]),
  a('allHalls', 'The Mountain Complete', '🏯', 'sect', 10, 'Raise every hall of your sect to its full height.', (s) => [firstHallLevels(s), ALL_HALLS]),
  a('fullHall', 'A Full Hall', '👥', 'sect', 6, 'Have 20 disciples in your sect at once.', (s) => [s.ownSect.disciples.length, 20]),
  a('discipleSevering', 'A Sect of Masters', '🧘', 'sect', 5, 'Have a sect disciple reach Spirit Severing.', (s) => [Math.max(-1, ...s.ownSect.disciples.map((d) => d.realm)) >= 5 ? 1 : 0, 1]),
  a('greatSect', 'Among the Great', '🏮', 'sect', 6, `Make your sect a ${REPUTATION_TIERS[3].name}.`, (s) => [s.ownSect.reputation, REPUTATION_TIERS[3].min]),
  a('dominantSect', 'The Region Follows', '🌄', 'sect', 10, `Make your sect a ${REPUTATION_TIERS[4].name}.`, (s) => [s.ownSect.reputation, REPUTATION_TIERS[4].min]),
  a('raids10', 'The Gate Holds', '🛡️', 'sect', 4, 'Turn back 10 raids on your sect.', (s) => [s.ownSect.raidsWon, 10]),
  statA('raidersCut', 'Wall of the Mountain', '🗻', 'sect', 6, 'Cut down 50 raiders at your gate yourself.', 'raidersCut', 50),
  statA('errands', 'Sent Out, Come Home', '📯', 'sect', 3, 'Have your disciples come back from 25 errands.', 'errandsDone', 25),
  a('alliances', 'Sworn Allies', '🤝', 'sect', 4, 'Be allied with two of the old sects at once.', (s) => [allies(s), 2]),
  statA('warWon', 'They Sued for Peace', '🏴', 'sect', 6, 'Win a war against one of the old sects.', 'warsWon', 1),
  statA('graduates', 'Lineage Unbroken', '🎓', 'sect', 5, 'Send 3 of your own disciples to join your sect.', 'disciplesGraduated', 3),
  a('grandElder', 'Grand Elder', '🧓', 'sect', 6, 'Rise to Grand Elder in one of the old sects.', (s) => [s.sect.id ? s.sect.rank : 0, GRAND_ELDER]),
  // The ranks past Nascent Soul, and the founder's inheritance (the Sects pass).
  a('sectAncestor', 'Sect Ancestor', '🏯', 'sect', 10, 'Rise to Sect Ancestor, the last rank of an old sect.', (s) => [s.sect.id ? s.sect.rank : 0, SECT_ANCESTOR]),
  a('founderHeir', 'Heir of the Founder', '📜', 'sect', 8, 'Win your sect’s founding inheritance.', (s) => [Object.keys(s.supreme.owned).some((id) => id.startsWith('sect_')) ? 1 : 0, 1]),

  // Dao companions
  statA('companionsMet', 'Kindred Spirits', '🌸', 'fortune', 3, 'Meet all six wandering cultivators.', 'companionsMet', 6),
  statA('daoVow', 'Dao Companion', '💞', 'fortune', 5, 'Swear the Dao vow with a companion.', 'daoVows', 1),
  statA('dualCultivation', 'Two Rivers, One Sea', '☯️', 'fortune', 4, 'Dual cultivate for 10 hours.', 'dualCultivationSec', 36000),
  a('eternalVow', 'Eternal Vow', '♾️', 'fortune', 10, 'Reach bond level 10 with your Dao companion.', (s) => [
    s.companions.partner ? Math.min(10, Math.floor(Math.sqrt(s.companions.bond / 60)) + 1) : 0,
    10,
  ]),

  // Legacy
  needing({ lives: 2 }, a('rebirth', 'The Wheel Turns', '☸️', 'legacy', 5, 'Complete a life and be reborn.', (s) => [s.legacy.lives, 1])),
  needing({ lives: 6 }, a('samsara', 'Samsara', '♾️', 'legacy', 15, 'Be reborn five times.', (s) => [s.legacy.lives, 5])),
  a('codex100', 'Collector', '📚', 'legacy', 3, 'Discover 100 items in the codex.', (s) => [Object.keys(s.codex.items).length, 100]),
  a('codex250', 'Encyclopedist', '📜', 'legacy', 8, 'Discover 250 items in the codex.', (s) => [Object.keys(s.codex.items).length, 250]),
  a('achievements25', 'Accomplished', '🏅', 'legacy', 5, 'Unlock 25 other achievements.', (s) => [Object.keys(s.legacy.achievements).filter((k) => k !== 'achievements25').length, 25]),
  a('achievements60', 'Storied', '📖', 'legacy', 10, 'Unlock 60 other achievements.', (s) => [Object.keys(s.legacy.achievements).filter((k) => k !== 'achievements60').length, 60]),

  // The Dao trials (data/daoTrials.ts): each a title, kept through every life.
  ...DAO_TRIALS.map((t) => a(`daoTrial_${t.id}`, t.name, '⚖️', 'dao', 10, `Pass the ${t.name}: ${t.rule.charAt(0).toLowerCase()}${t.rule.slice(1)}`, (s) => [(s.legacy.daoTrials ?? []).includes(t.id) ? 1 : 0, 1])),
];

/**
 * The titles (data/titles.ts): which achievement earns which, read as "the …" ("the Kingslayer").
 * For a deed worth being known by, not for every milestone. Two names: a man's, then a woman's.
 */
const TITLE_OF: Record<string, AchievementDef['title']> = {
  // Cultivation
  realmDaoAncestor: 'Ascendant',
  flawlessCore: 'Flawless Core',
  fourGates: 'Gatebreaker',
  tribulation: 'Heaven-Defier',
  lightningBody: 'Lightning-Tempered',
  boltsInPerson: 'Lightning Dancer',
  stillHeart: 'Still Heart',
  bodyTranscendent: 'Transcendent',
  heartDemons: 'Heart-Demon Queller',
  // Dao
  daoMaster: 'One with the Dao',
  manyDaos: 'Walker of Myriad Paths',
  // Combat
  kills10k: 'Sea of Corpses',
  aboveRealm: 'Realm-Defier',
  dungeon50: 'Dungeon Lord',
  chaosAll: 'Chaos-Walker',
  worldBossGold: 'Mountain-Slayer',
  tournament: 'Sect Champion',
  elderChampion: 'Peerless',
  duels50: 'Duelist',
  secretRealmClear: 'Heir of the Ancients',
  inheritance: 'Worthy Successor',
  hunter: 'Hunter',
  hunter250: 'Scourge of the Wilds',
  regicide: 'Kingslayer',
  firstName: 'First Name',
  firstNameHeld: 'Unmoved',
  upperTen: 'One of the Ten',
  upperFirst: 'First Under Heaven',
  everyThrone: 'Bane of Kings',
  // Artisan
  skill50: 'Master Artisan',
  totalLevels: 'Jack of All Trades',
  perfection: 'Flawless Hand',
  beyondPeak: 'Heaven-Handed',
  // Abode & companions
  sovereignBeast: 'Beast Sovereign',
  puppets1k: 'Puppeteer',
  stargazer: 'Stargazer',
  eternalVow: 'Eternally Bound',
  // Your sect
  sectFounded: 'Sect Founder',
  fullHall: ['Patriarch', 'Matriarch'],
  allHalls: 'Master of the Mountain',
  dominantSect: 'Sect Sovereign',
  raidersCut: 'Wall of the Mountain',
  warWon: 'Warlord',
  graduates: 'Grandmaster',
  grandElder: 'Grand Elder',
  // Fortune & karma
  opportunities50: 'Child of Fortune',
  righteous: 'Righteous Paragon',
  demonic: 'Demonic Overlord',
  wayfarer: 'Wayfarer',
  everyRoad: 'Walker of Every Road',
  nothingHidden: 'Seeker of Secrets',
  // Legacy
  samsara: 'Wheel-Turner',
  codex250: 'Encyclopedist',
  achievements60: 'Storied',
  // The Dao trials
  ...Object.fromEntries(DAO_TRIALS.map((t) => [`daoTrial_${t.id}`, t.title])),
};

export const ACHIEVEMENTS: AchievementDef[] = LIST.map((d) => (TITLE_OF[d.id] ? { ...d, title: TITLE_OF[d.id] } : d));

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((x) => [x.id, x]));
