import { an } from '../engine/numText';
import type { GameState } from '../engine/state';
import { professionCap } from './skills';
import { levelFromXp } from '../engine/xp';
import { beastKillsKey, beastLevelFromXp } from './beasts';
import { VOW_FROM_LIFE } from './legacy';
import { REGION_MAP } from './map';
import { REGIONS } from './combat';
import { NAMED_ROOTS } from './namedRoots';
import { ROOMS } from './abode';
import { SANCTUARY, WORLD_STAGES } from './worldGrowth';
import { LANDMARKS, SECRETS } from './explore';
import { FESTIVALS } from './festivals';
import { clanPrestige } from './clan';
import { HUNTING_GROUNDS } from './hunt';
import { RANKED_BY_ID } from './physiqueRanks';
import type { SkillId } from './types';
import { DUNGEONS } from './dungeons';
import { HEAVENLY_COLLECTION, IMMORTAL_COLLECTION, immortalHeldIds } from './treasures';
import { ROUTES } from './routes';
import { RACES } from './races';
import { ALL_DAO_ORDER } from './daos';
import { DAO_IDEAS } from './daoIdeas';
import { ARENA_REALM } from './arena';
import { BODY_REALMS, BODY_TOP } from './bodyRoad';
import { SOUL_RANKS } from './soul';
import { TREE_OF_AGES_STAGE, TREE_STAGES } from './garden';
import { TREASURE_BY_ID } from './treasures';

/** The dungeons with a chaos version: every one but the sealed vaults (roadmap stage 61, Release 3). */
export const CHAOS_DUNGEON_COUNT = DUNGEONS.filter((d) => !d.key).length;
import { realmTitle } from '../data/realms';
import { FIRST_HALLS, MAX_HALL_LEVEL, REPUTATION_TIERS } from './ownSect';
import { DAO_TRIALS } from './daoTrials';
import { SECT_RANKS } from './sects';
import { FISH } from './fishing';
import { SEASON_ORDER, SEASONS } from './time';
import type { SeasonId } from './types';
import { REACTIONS } from './moments';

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
  /** Where its progress is shown in full, for a "Go to" on the Achievements page: a page key and the card to find (ui/focus.ts). */
  where?: { page: string; focus: string; label: string };
  /** What its count reaches over, said beside its progress: this life, every life, your best ever, or all at once. */
  counts?: AchievementCounts;
  /** For a collection: the names still missing, shown until it is earned. */
  missing?: (s: GameState) => string[];
}

export type AchievementCounts = 'life' | 'lives' | 'best' | 'atOnce';
export const COUNTS_LABEL: Record<AchievementCounts, string> = { life: 'this life', lives: 'across lives', best: 'your best ever', atOnce: 'all at once' };

const stat = (s: GameState, key: string) => s.stats[key] ?? 0;
/** Craftsman's Estate: the abode's crafting rooms. */
const ESTATE_ROOMS = ROOMS.filter((r) => ['alchemyRoom', 'forge', 'herbGarden', 'puppetWorkshop'].includes(r.id));
/** The Inner World stage a world must reach for Ground to Stand On. */
const HABITABLE = 2;
/** Whether any world you have grown (kept through every life) has reached this stage. */
const grownTo = (s: GameState, stage: number) => Object.values(s.legacy.worlds ?? {}).some((w) => w.stage >= stage);
/** Treasures in Tune: the fewest attunement places that count. */
export const TUNE_SLOTS = 3;
/** Named roots found, in any life (legacy.rootsFound). */
const rootsFound = (s: GameState) => s.legacy.rootsFound ?? [];
/** Lamps in the Firmament: worlds of the game's own Daos lit. */
export const LAMPS = 8;
/** Three Ways to Get There: the most martial paths any one dungeon was cleared on. */
function mostPathsOneDungeon(s: GameState): number {
  const per = new Map<string, number>();
  for (const [key, n] of Object.entries(s.stats)) {
    if (!n || !key.startsWith('dungeonPath_')) continue;
    const dungeon = key.slice('dungeonPath_'.length).split('|')[0];
    per.set(dungeon, (per.get(dungeon) ?? 0) + 1);
  }
  return Math.max(0, ...per.values());
}
/** A Worthy Companion: foes brought down with one beast at your side. */
const WORTHY_KILLS = 1000;
/** Every Shore: the map's regions set foot in, this life and every life before (legacy.marks.regions). */
const shoresVisited = (s: GameState) => new Set([...(s.legacy.marks?.regions ?? []), ...s.map.visited].filter((id) => REGION_MAP.some((r) => r.id === id)));
/** The realm the last of the map's regions opens at: no first life sets foot in all of them sooner. */
const SHORES_REALM = Math.max(...REGION_MAP.map((r) => r.realmReq));
/** The Routes finished in any life (legacy.routes.done): a first life's is stored as 0, so asked by presence. */
const routesDone = (s: GameState) => ROUTES.filter((r) => s.legacy.routes?.done?.[r.id] !== undefined).length;
/** The races found in the world, not chosen at birth (data/races.ts, `find`). */
export const FOUND_RACES = RACES.filter((r) => r.find);
/** The most ideas understood in any one Dao, in any life (legacy.daoIdeas). */
const mostIdeas = (s: GameState) => Math.max(0, ...ALL_DAO_ORDER.map((id) => s.legacy.daoIdeas?.[id]?.length ?? 0));
/** The Heavenly Ranking's places held in any life, and the twenty that can be found (ranks 5 to 24). */
const heavenlyHeld = (s: GameState, ids: readonly string[]) => ids.filter((id) => s.legacy.heavenlyTreasures.includes(id));
const FINDABLE_HEAVENLY = HEAVENLY_COLLECTION.slice(4);
const FIRST_BENEATH_HEAVEN = HEAVENLY_COLLECTION[0];
/** The Immortal Ranking's places held in any life (Treasures Under Immortal). */
const immortalHeld = (s: GameState) => immortalHeldIds(s.legacy.immortalTreasures, s.treasures.owned);
/** The lowest realm any Immortal place needs: none is found or subdued sooner. */
const IMMORTAL_REALM = Math.min(...IMMORTAL_COLLECTION.map((id) => TREASURE_BY_ID[id]?.realmReq ?? 0));
const treasureName = (id: string) => TREASURE_BY_ID[id]?.name ?? id;
/** Heavenly Demon: a Demon at Nascent Soul or higher, deep in the Demonic band (data/sects.ts, alignmentOf: −30). */
export const HEAVENLY_DEMON_REALM = 4;
export const HEAVENLY_DEMON_KARMA = -60;
const LAST_BODY = BODY_REALMS[BODY_TOP - 1];
const LAST_SOUL = SOUL_RANKS[SOUL_RANKS.length - 1];
// The Tree of Ages, as it was earned before the tree grew past it (the progression rework).
const LAST_TREE = TREE_STAGES[TREE_OF_AGES_STAGE];
const IDEAS_IN_A_DAO = Math.min(...ALL_DAO_ORDER.map((id) => DAO_IDEAS[id]?.length ?? 5));
/** The kings of the hunting grounds, and how many you have brought down on foot. */
const KINGS = HUNTING_GROUNDS.flatMap((g) => (g.king ? [g.king] : []));
/** Fish caught in any life (a lifelong count), or in this life's fish book (saves from before that count). */
const fishCaught = (s: GameState, id: string) => stat(s, `caught_${id}`) > 0 || Object.values(s.fishing?.book ?? {}).some((seen) => seen.includes(id));
/** Whether a harvest has been brought in by hand in this season, in any life (Game.harvest). */
const handHarvestedIn = (s: GameState, season: SeasonId) => stat(s, `handHarvest_${season}`) > 0;
const fishKnown = (s: GameState) => FISH.filter((f) => fishCaught(s, f.id)).length;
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
  // From the waiting lists of the achievement audit (docs/ACHIEVEMENT-AUDIT-STATUS.md), stage 69.
  statA('pastThePeak', 'Past the Peak', '🗻', 'cultivation', 10, 'Find the tenth layer of a realm that the manuals never named.', 'tenthLayersFound', 1),
  statA('leftBehind', 'What They Left Behind', '🧑‍🏫', 'legacy', 8, 'Go back to the disciple you left in a past life.', 'disciplesVisited', 1),
  statA('beastCameBack', 'The Beast That Came Back', '🥚', 'legacy', 8, 'Find the beast you kept waiting for you in a new life.', 'beastsReturned', 1),
  statA('outAndHome', 'Out and Home Again', '⛵', 'fortune', 8, 'Bring ten ships home from other worlds.', 'expeditionsHome', 10),
  statA('clashOfIdeas', 'A Clash of Ideas', '🗣️', 'dao', 8, 'Out-reason a companion in a debate on a Dao five times.', 'debatesWon', 5),
  a('elementsTalk', 'Elements in Conversation', '🌈', 'combat', 10, 'Find every reaction the elements make with each other in a fight.', (s) => [s.fights?.reactions.length ?? 0, REACTIONS.length]),
  statA('oneBreath', 'One Breath from Death', '💀', 'combat', 8, 'Bring down a boss with a twentieth of your life or less left.', 'bossNarrowWins', 1),
  statA('restraint', 'Skilled Restraint', '🤲', 'combat', 8, 'Win twenty-five fights while holding back.', 'heldBackWins', 25),
  a('fishBook', 'Keeper of the Fish Book', '🐟', 'artisan', 10, 'Catch every kind of fish in the world’s waters.', (s) => [fishKnown(s), FISH.length]),
  statA('twoBloods', 'Two Bloods, One Egg', '🧬', 'artisan', 8, 'Hatch a beast of two bloods.', 'crossesHatched', 1),
  // The last of the achievement audit's waiting list that the game can count (2026-12-10).
  statA('madeByHand', 'Made from Mortal Hands', '🔥', 'artisan', 8, 'Refine a Nascent Treasure with your own hands.', 'nascentRefined', 1),
  needing({ lives: VOW_FROM_LIFE }, statA('harderByChoice', 'Harder by Choice', '👁️', 'legacy', 10, 'Keep the Vow of the Hunted Life to the end of the life it was sworn for.', 'huntedVowsKept', 1)),
  needing({ lives: 2 }, statA('handsRemember', 'Hands Still Remember', '🛠️', 'legacy', 6, 'Begin a new life with a craft kept in your hands from the last.', 'handsCarried', 1)),
  statA('wordOfWard', 'Word of the Ward', '🛡️', 'combat', 8, 'Land fifty finishers through a guard your arts held open.', 'openedFinishers', 50),
  statA('rightCounter', 'With the Right Counter', '🛑', 'combat', 8, 'Break fifty heavy blows in their wind-up.', 'blowsBroken', 50),
  statA('duetOfBlades', 'Duet of Blades', '⚔️', 'combat', 8, 'Land a hundred combos: two arts in the order that joins them.', 'combosLanded', 100),
  a('worthyCompanion', 'A Worthy Companion', '🐾', 'abode', 8, `Bring down ${WORTHY_KILLS.toLocaleString('en-US')} foes with one beast at your side.`, (s) => [Math.max(0, ...s.beasts.owned.map((b) => stat(s, beastKillsKey(b.uid)))), WORTHY_KILLS]),
  // The audit's waiting list, on the owner's go-ahead for the recommended rules (2026-12-10).
  a('rootReborn', 'Root Reborn', '🌱', 'cultivation', 6, 'Find a named root by the deed that wakes it.', (s) => [Math.min(1, rootsFound(s).length), 1]),
  a('fiveToOne', 'Five Returned to One', '☯️', 'cultivation', 12, 'Find the Chaos Root: all five elements returned to one.', (s) => [rootsFound(s).includes('chaos') ? 1 : 0, 1]),
  a('atlasOfRoots', 'An Atlas of Roots', '📜', 'legacy', 15, `Find all ${NAMED_ROOTS.length} named roots, over any of your lives.`, (s) => [NAMED_ROOTS.filter((r) => rootsFound(s).includes(r.id)).length, NAMED_ROOTS.length]),
  a('formOwn', 'A Form of Your Own', '🌀', 'combat', 8, 'Change a Perfected art into a form of its own.', (s) => [Math.max(stat(s, 'formsLearned'), s.player.learnedTechniques.filter((id) => id.startsWith('form:')).length), 1]),
  a('lampsFirmament', 'Lamps in the Firmament', '🏮', 'dao', 10, `Light ${LAMPS} worlds of the Three Thousand: ${LAMPS} of the game’s Daos to Dao Seed.`, () => [0, LAMPS]), // counted in engine/systems/achievements.ts (a load cycle otherwise)
  a('threeRoadsOneLife', 'Three Roads, One Life', '🔱', 'cultivation', 10, `In one life, reach ${realmTitle(4)}, ${BODY_REALMS[3].name} and ${SOUL_RANKS[3].name}.`, (s) => [(s.player.realm >= 4 ? 1 : 0) + ((s.bodyRoad?.realm ?? 0) >= 4 ? 1 : 0) + ((s.soul?.rank ?? 0) >= 4 ? 1 : 0), 3]),
  a('threeWays', 'Three Ways to Get There', '🚪', 'combat', 8, 'Clear one dungeon on three different martial paths.', (s) => [mostPathsOneDungeon(s), 3]),
  statA('worthyDeed', 'A Worthy Deed', '🎖️', 'cultivation', 8, 'Break through five times with the deed your realm’s peak asked done.', 'deedBreakthroughs', 5),
  statA('heavenPrepared', 'Heaven Came Prepared', '🧿', 'cultivation', 8, 'Live through a tribulation storm with your wards brought to their full share.', 'wardedStorms', 1),
  a('craftsmansEstate', 'Craftsman’s Estate', '🏺', 'abode', 10, `Raise every crafting room of your abode to its top level: ${ESTATE_ROOMS.map((r) => r.name).join(', ')}.`, (s) => [ESTATE_ROOMS.filter((r) => (s.abode.rooms[r.id] ?? 0) >= r.maxLevel).length, ESTATE_ROOMS.length]),
  // The seasons are the calendar's own (data/time.ts): counted by hand alone, since a field set to harvest itself passes through all four with nobody there.
  a('ringOfSeasons', 'The Ring of Four Seasons', '🍂', 'artisan', 8, 'Bring in a harvest with your own hands in spring, in summer, in autumn and in winter. A field that harvests itself does not count.', (s) => [SEASON_ORDER.filter((x) => handHarvestedIn(s, x)).length, SEASON_ORDER.length]),
  a('groundToStand', 'Ground to Stand On', '🏞️', 'dao', 8, `Grow a world of the Three Thousand to ${WORLD_STAGES[HABITABLE]}.`, (s) => [grownTo(s, HABITABLE) ? 1 : 0, 1]),
  a('universeOwn', 'A Universe of One’s Own', '🌌', 'dao', 15, `Grow a world of the Three Thousand to ${WORLD_STAGES[SANCTUARY]}, its last stage.`, (s) => [grownTo(s, SANCTUARY) ? 1 : 0, 1]),
  a('treasuresInTune', 'Treasures in Tune', '🎐', 'fortune', 10, `Fill every attunement place, ${TUNE_SLOTS} or more, with treasures of one element.`, () => [0, 1]), // counted in engine/systems/achievements.ts (a load cycle otherwise)
  needing({ realm: SHORES_REALM }, a('everyShore', 'Every Shore', '🗺️', 'fortune', 10, 'Set foot in every region of the map, over any of your lives.', (s) => [shoresVisited(s).size, REGION_MAP.length])),
  a('lightningBody', 'Lightning-Tempered', '⚡', 'cultivation', 5, 'Reach 10 stacks of Lightning Refinement.', (s) => [s.player.lightningRefinement, 10]),
  statA('boltsInPerson', 'Dancing with Lightning', '🌩️', 'cultivation', 6, 'Live through 100 tribulation bolts, counted over every storm of every life.', 'boltsSurvived', 100),
  // Seclusion settles the heart (HEART_SETTLE_PER_DAY) toward 100 but never quite to it.
  a('stillHeart', 'Still Heart', '🪷', 'cultivation', 5, 'Settle your Dao Heart to 95.', (s) => [Math.floor(s.player.daoHeart), 95]),
  // The body's ranks (data/physiqueRanks.ts) and the forged bodies' last grade (data/physiques.ts).
  a('bodyHeaven', 'Heaven-Bodied', '🌤️', 'cultivation', 4, 'Have a body of the Heaven rank.', (s) => [bodyRank(s), 5]),
  a('bodyKing', 'A Body Fit for a King', '👑', 'cultivation', 5, 'Raise your body to the King rank.', (s) => [bodyRank(s), 6]),
  a('bodyImmortal', 'Immortal Flesh', '🌸', 'cultivation', 8, 'Raise your body to the Immortal rank.', (s) => [bodyRank(s), 9]),
  a('bodyTranscendent', 'Beyond the Body', '⭕', 'cultivation', 15, 'Raise your body to the Transcendent rank.', (s) => [bodyRank(s), 13]),
  a('forgedGrade6', 'Wholly Reforged', '🔨', 'cultivation', 6, 'Temper a forged body to Grade 6.', (s) => [Math.max(0, ...s.physique.bodies.map((b) => b.stage)), 6]),
  // The three Routes (roadmap stage 64, data/routes.ts), one for each road: kept for every life.
  a('threeRoads', 'Three Roads Walked', '🛤️', 'cultivation', 15, `Finish all ${ROUTES.length} Routes, the Qi, Body and Soul roads' own, in any of your lives.`, (s) => [routesDone(s), ROUTES.length]),
  a('temperedRoad', 'The Tempered Road', '🗿', 'cultivation', 15, `Reach ${LAST_BODY.name}, the last realm of the Body Road, in any life.`, (s) => [Math.max(s.legacy.bodyRoad?.highest ?? 0, s.bodyRoad?.realm ?? 0) >= BODY_TOP ? 1 : 0, 1]),
  a('wholeSelf', 'The Whole Self', '🕯️', 'cultivation', 15, `Raise your soul to ${LAST_SOUL.name}, the last rank of the Soul Road.`, (s) => [(s.soul?.rank ?? 0) >= LAST_SOUL.rank ? 1 : 0, 1]),
  statA('seclusionServed', 'Weathered in Seclusion', '🚪', 'cultivation', 3, 'Serve a closed-door seclusion to its end, without leaving early.', 'seclusionsServed', 1),
  a('heartDemons', 'Heart-Demon Queller', '👹', 'cultivation', 5, 'Overcome 5 heart demons.', (s) => [s.heartDemon.trials - s.heartDemon.failures, 5]),

  // Dao
  a('daoInitiate', 'Glimpse of the Dao', '☯️', 'dao', 2, 'Reach Dao level 3.', (s) => [Math.max(0, ...daoLevels(s)), 3]),
  a('daoAdept', 'Walking the Dao', '🌗', 'dao', 5, 'Reach Dao level 6.', (s) => [Math.max(0, ...daoLevels(s)), 6]),
  a('daoMaster', 'One with the Dao', '🌕', 'dao', 10, 'Reach Dao level 9.', (s) => [Math.max(0, ...daoLevels(s)), 9]),
  a('manyDaos', 'Myriad Paths', '🕸️', 'dao', 5, 'Reach level 3 in four different Daos.', (s) => [daoLevels(s).filter((l) => l >= 3).length, 4]),
  // The five ideas of a Dao (systems/daoIdeas.ts): kept for every life. The fifth opens at Earth Immortal.
  needing({ realm: 9 }, a('daoWhole', 'A Dao Made Whole', '☯️', 'dao', 10, `Understand all ${IDEAS_IN_A_DAO} ideas of one Dao.`, (s) => [mostIdeas(s), IDEAS_IN_A_DAO])),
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
  statA('gateHeld10', 'Bulwark of the Towns', '🏯', 'combat', 5, 'Repel ten invasions, yourself or through a warden you set at the gate. The same town counts again.', 'invasionsRepelled', 10),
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
  // The Arena (data/arena.ts), on the Martial Stage from Core Formation. Its tallies are this life's.
  needing({ realm: ARENA_REALM }, a('gauntletBells', 'Bells of the Gauntlet', '🔔', 'combat', 6, 'Come through all five bouts of the Arena Gauntlet.', (s) => [Math.min(1, s.arena?.gauntlets ?? 0), 1])),
  needing({ realm: ARENA_REALM }, a('wardHome', 'Bring Them Home', '🛡️', 'combat', 6, 'Win the Arena Ward with the junior beside you still standing.', (s) => [Math.min(1, s.arena?.wards ?? 0), 1])),
  statA('secretRealms10', 'At Home in the Ruins', '🏛️', 'combat', 6, 'Clear secret realms to their final floor 10 times.', 'secretRealmClears', 10),

  // Artisan
  a('skill20', 'Apprentice', '🔰', 'artisan', 2, 'Reach level 20 in any skill.', (s) => [Math.max(...skillLevels(s)), 20]),
  a('skill50', 'Master Artisan', '🎖️', 'artisan', 6, 'Reach level 50 in any skill.', (s) => [Math.max(...skillLevels(s)), 50]),
  a('totalLevels', 'Jack of All Trades', '🧰', 'artisan', 6, 'Reach a total skill level of 250.', (s) => [skillLevels(s).reduce((x, y) => x + y, 0), 250]),
  statA('actions1k', 'Diligent', '🔁', 'artisan', 2, 'Complete 1,000 skill actions.', 'skillActions', 1000),
  statA('actions10k', 'Tireless', '⏳', 'artisan', 5, 'Complete 10,000 skill actions.', 'skillActions', 10000),
  a('perfection', 'Perfection', '✨', 'artisan', 3, 'Craft a Peak-Grade pill or Flawless gear.', (s) => [Object.keys(s.stats).some((k) => k.startsWith('quality_') && (k.endsWith('_3') || k.endsWith('_4')) && s.stats[k] > 0) ? 1 : 0, 1]),
  a('beyondPeak', 'Beyond Peak', '🌟', 'artisan', 8, 'Craft a Heaven-Grade pill or Mythic gear.', (s) => [Object.keys(s.stats).some((k) => k.startsWith('quality_') && k.endsWith('_4') && s.stats[k] > 0) ? 1 : 0, 1]),
  // A grade above the top, made by a master's hand (systems/fineCraft.ts).
  statA('firstMasterpiece', 'The First Masterpiece', '🏺', 'artisan', 6, 'Make a masterpiece, a grade above the finest an ordinary batch reaches.', 'masterpieces', 1),
  statA('pillStorm', 'Thunder in the Furnace', '⛈️', 'artisan', 4, 'Let a pill’s own tribulation pass through your cauldron and leave more pills behind.', 'pillStormsStood', 1),
  statA('unionSeal', 'The Union Seal', '🔏', 'artisan', 4, 'Pass a craft union’s exam and earn its hallmark.', 'unionExamsPassed', 1),
  a('blankNoLonger', 'A Blank No Longer', '📄', 'artisan', 3, 'Find a hidden recipe.', (s) => [Math.min(1, s.legacy.hiddenFound?.length ?? 0), 1]),
  a('inventionOwn', 'An Invention of Your Own', '💡', 'artisan', 5, 'Invent an elixir of your own, kept for every life after.', (s) => [Math.min(1, s.legacy.inventions?.length ?? 0), 1]),
  statA('riverInPalm', 'River in the Palm', '🐟', 'artisan', 3, 'Catch a spirit fish.', 'spiritFishCaught', 1),
  statA('harvests', 'Green Fingers', '🌾', 'artisan', 2, 'Harvest 100 spirit fields.', 'harvests', 100),
  a('refine5', 'Tempered Steel', '💎', 'artisan', 3, 'Refine a piece of equipment to +5.', (s) => [Math.max(...Object.values(s.refinement)), 5]),
  a('refine15', 'Runes Without End', '🔱', 'artisan', 6, 'Refine a piece of equipment to +15, the deepest the runes go.', (s) => [Math.max(...Object.values(s.refinement)), 15]),

  // Abode & companions
  statA('abode5', 'Home in the Mountains', '🏡', 'abode', 2, 'Build or expand cave abode rooms 5 times.', 'roomUpgrades', 5),
  statA('abode25', 'Grand Abode', '🏰', 'abode', 5, 'Build or expand cave abode rooms 25 times.', 'roomUpgrades', 25),
  statA('firstBeast', 'Hatchling', '🐣', 'abode', 2, 'Hatch a spirit beast.', 'beastsHatched', 1),
  statA('beastEvolved', 'A Second Shape', '🦋', 'abode', 5, 'Evolve a spirit beast into its second form.', 'beastsEvolved', 1),
  a('sameBoughs', 'Beneath the Same Boughs', '🌳', 'abode', 8, `Grow the spirit tree into the ${LAST_TREE.name}.`, (s) => [Math.min(s.legacy.spiritTree?.growth ?? 0, LAST_TREE.growth), LAST_TREE.growth]),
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
  // A player's suggestion (2026-12-10): a Demon who rises high and walks deep in the dark. Nascent Soul is
  // where a first life's cultivator is first known abroad; −60 is twice the Demonic band's edge (−30).
  needing({ realm: HEAVENLY_DEMON_REALM }, a('heavenlyDemon', 'Heavenly Demon', '👹', 'fortune', 6,
    `As one of the Demon race, stand at ${realmTitle(HEAVENLY_DEMON_REALM)} or higher with karma of −${-HEAVENLY_DEMON_KARMA} or lower.`,
    (s) => [s.player.race === 'demon' && s.player.realm >= HEAVENLY_DEMON_REALM && s.player.karma <= HEAVENLY_DEMON_KARMA ? 1 : 0, 1])),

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
  statA('terrorStilled', 'A Terror Stilled', '🐾', 'combat', 4, 'Track down and slay the terror stalking a region.', 'terrorsSlain', 1),
  // Heaven and Earth Treasures (data/treasures.ts): every place of the Heavenly Ranking, held at least
  // once in any life, kept in the legacy (systems/treasures.ts, recordHeavenlyTreasure). No treasure is
  // found or subdued below Foundation, so a first life cannot have it sooner.
  {
    ...needing({ realm: 2 }, a('treasuresUnderHeaven', 'Treasures Under Heaven', '💠', 'fortune', 25,
      `Hold all ${HEAVENLY_COLLECTION.length} treasures of the Heavenly Ranking at least once, across your lives: found, bought or led to, or climbed into by devouring or tempering.`,
      (s) => [HEAVENLY_COLLECTION.filter((id) => s.legacy.heavenlyTreasures.includes(id)).length, HEAVENLY_COLLECTION.length])),
    where: { page: 'treasures', focus: 'treasures:heavenly', label: 'See the Heavenly Ranking' },
  },
  // The same for the Immortal Ranking (data/treasures.ts, IMMORTAL_COLLECTION), kept in legacy.immortalTreasures.
  {
    ...needing({ realm: IMMORTAL_REALM }, a('treasuresUnderImmortal', 'Treasures Under Immortal', '🌌', 'fortune', 25,
      `Hold all ${IMMORTAL_COLLECTION.length} treasures of the Immortal Ranking at least once, across your lives: found, bought or led to, or climbed into by devouring or tempering.`,
      (s) => [immortalHeld(s).length, IMMORTAL_COLLECTION.length])),
    where: { page: 'treasures', focus: 'treasures:immortal', label: 'See the Immortal Ranking' },
  },
  {
    ...needing({ realm: 2 }, a('twentyFound', 'The Twenty Found', '🔶', 'fortune', 12,
      `Hold all ${FINDABLE_HEAVENLY.length} treasures of the Heavenly Ranking that can be found (ranks 5 to 24) at least once, across your lives.`,
      (s) => [heavenlyHeld(s, FINDABLE_HEAVENLY).length, FINDABLE_HEAVENLY.length])),
    where: { page: 'treasures', focus: 'treasures:heavenly', label: 'See the Heavenly Ranking' },
  },
  needing({ realm: 2 }, a('firstBeneathHeaven', 'First Beneath Heaven', '🔥', 'fortune', 15,
    `Grow a treasure into the ${treasureName(FIRST_BENEATH_HEAVEN)}, first of the Heavenly Ranking. It is never found, only devoured into.`,
    (s) => [heavenlyHeld(s, [FIRST_BENEATH_HEAVEN]).length, 1])),
  statA('merchants', 'Known on the Road', '🐫', 'fortune', 3, 'Buy 20 lots from the travelling merchants.', 'merchantBuys', 20),
  statA('townsThanks', 'The Town’s Thanks', '📋', 'fortune', 2, 'Finish a request from a town’s board and be paid for it.', 'requestsDone', 1),
  statA('teahouseHeard', 'What the Teahouse Heard', '🍵', 'fortune', 2, 'Follow a rumour that turns out true.', 'rumoursTrue', 1),
  a('bondSworn', 'A Bond Sworn', '🍶', 'fortune', 3, 'Swear kinship with a close friend.', (s) => [Math.min(1, s.circle?.sworn?.length ?? 0), 1]),
  // Festivals of the calendar (data/festivals.ts)
  statA('festivalGoer', 'Festival-Goer', '🏮', 'fortune', 2, 'Keep the rite in three festival seasons. The same festival in a new year counts again.', 'festivalsKept', 3),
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
  a('allHalls', 'The Mountain Complete', '🏯', 'sect', 10, 'Raise each of your sect’s first six halls to level 5.', (s) => [firstHallLevels(s), ALL_HALLS]),
  a('fullHall', 'A Full Hall', '👥', 'sect', 6, 'Have 20 disciples in your sect at once.', (s) => [s.ownSect.disciples.length, 20]),
  a('discipleSevering', 'A Sect of Masters', '🧘', 'sect', 5, 'Have a sect disciple reach Spirit Severing.', (s) => [Math.max(-1, ...s.ownSect.disciples.map((d) => d.realm)) >= 5 ? 1 : 0, 1]),
  a('greatSect', 'Among the Great', '🏮', 'sect', 6, `Make your sect ${an(REPUTATION_TIERS[3].name)}.`, (s) => [s.ownSect.reputation, REPUTATION_TIERS[3].min]),
  a('dominantSect', 'The Region Follows', '🌄', 'sect', 10, `Make your sect ${an(REPUTATION_TIERS[4].name)}.`, (s) => [s.ownSect.reputation, REPUTATION_TIERS[4].min]),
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
  statA('companionsMet', 'Kindred Spirits', '🌸', 'fortune', 3, 'Meet a wandering cultivator six times, counted over all your lives. One met again in a new life counts again.', 'companionsMet', 6),
  statA('daoVow', 'Dao Companion', '💞', 'fortune', 5, 'Swear the Dao vow with a companion.', 'daoVows', 1),
  statA('dualCultivation', 'Two Rivers, One Sea', '☯️', 'fortune', 4, 'Dual cultivate for 10 hours.', 'dualCultivationSec', 36000),
  a('eternalVow', 'Eternal Vow', '♾️', 'fortune', 10, 'Reach bond level 10 with your Dao companion.', (s) => [
    s.companions.partner ? Math.min(10, Math.floor(Math.sqrt(s.companions.bond / 60)) + 1) : 0,
    10,
  ]),

  // Legacy
  needing({ lives: 2 }, a('rebirth', 'The Wheel Turns', '☸️', 'legacy', 5, 'Complete a life and be reborn.', (s) => [s.legacy.lives, 1])),
  needing({ lives: 6 }, a('samsara', 'Samsara', '♾️', 'legacy', 15, 'Be reborn five times.', (s) => [s.legacy.lives, 5])),
  // The races found in the world (data/races.ts), each by its own deed.
  a('faceBeyondGate', 'A Face Beyond the Gate', '🎭', 'legacy', 4, 'Find a race out in the world, beyond the four open at birth.', () => [0, 1]), // counted in engine/systems/achievements.ts
  a('manyForms', 'Many Forms of Life', '🧬', 'legacy', 12, `Find all ${FOUND_RACES.length} races that are found in the world rather than chosen at birth.`, () => [0, FOUND_RACES.length]), // counted in engine/systems/achievements.ts (a load cycle otherwise)
  statA('ancientHand', 'An Ancient Hand', '🪦', 'legacy', 4, 'Open the grave of one of your past lives and take what it kept.', 'gravesOpened', 1),
  a('codex100', 'Collector', '📚', 'legacy', 3, 'Discover 100 items in the codex.', (s) => [Object.keys(s.codex.items).length, 100]),
  a('codex250', 'Encyclopedist', '📜', 'legacy', 8, 'Discover 250 items in the codex.', (s) => [Object.keys(s.codex.items).length, 250]),
  a('achievements25', 'Accomplished', '🏅', 'legacy', 5, 'Unlock 25 other achievements.', (s) => [Object.keys(s.legacy.achievements).filter((k) => k !== 'achievements25').length, 25]),
  a('achievements60', 'Storied', '📖', 'legacy', 10, 'Unlock 60 other achievements.', (s) => [Object.keys(s.legacy.achievements).filter((k) => k !== 'achievements60').length, 60]),

  // The Dao trials (data/daoTrials.ts): each a title, kept through every life.
  ...DAO_TRIALS.map((t) => a(`daoTrial_${t.id}`, t.name, '⚖️', 'dao', 10, `Pass the ${t.name}: ${t.rule.charAt(0).toLowerCase()}${t.rule.slice(1)}`, (s) => [(s.legacy.daoTrials ?? []).includes(t.id) ? 1 : 0, 1])),
  a('fourTrials', 'Four Trials, One Name', '⚖️', 'dao', 15, `Pass all ${DAO_TRIALS.length} Dao Trials.`, (s) => [DAO_TRIALS.filter((t) => (s.legacy.daoTrials ?? []).includes(t.id)).length, DAO_TRIALS.length]),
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
  heavenlyDemon: 'Heavenly Demon',
  wayfarer: 'Wayfarer',
  everyRoad: 'Walker of Every Road',
  nothingHidden: 'Seeker of Secrets',
  treasuresUnderHeaven: 'Bearer of the Twenty-Four',
  treasuresUnderImmortal: 'Bearer of the Sixteen',
  // Legacy
  samsara: 'Wheel-Turner',
  codex250: 'Encyclopedist',
  achievements60: 'Storied',
  // The Dao trials
  ...Object.fromEntries(DAO_TRIALS.map((t) => [`daoTrial_${t.id}`, t.title])),
};

/** What each newer deed's count reaches over (the achievement audit, 2026-12-06), said on the Achievements page. */
const COUNTS_OF: Record<string, AchievementCounts> = {
  treasuresUnderHeaven: 'lives', treasuresUnderImmortal: 'lives', twentyFound: 'lives', firstBeneathHeaven: 'lives',
  threeRoads: 'lives', daoWhole: 'lives', temperedRoad: 'best', wholeSelf: 'life', seclusionServed: 'lives',
  gauntletBells: 'life', wardHome: 'life',
  firstMasterpiece: 'lives', pillStorm: 'lives', unionSeal: 'lives', blankNoLonger: 'lives', inventionOwn: 'lives', riverInPalm: 'lives',
  beastEvolved: 'lives', sameBoughs: 'lives', terrorStilled: 'lives',
  townsThanks: 'lives', teahouseHeard: 'lives', bondSworn: 'life',
  faceBeyondGate: 'lives', manyForms: 'lives', ancientHand: 'lives', fourTrials: 'lives',
  outAndHome: 'lives', clashOfIdeas: 'lives', elementsTalk: 'lives', restraint: 'lives', fishBook: 'lives',
  madeByHand: 'lives', harderByChoice: 'lives', handsRemember: 'lives', wordOfWard: 'lives', rightCounter: 'lives', duetOfBlades: 'lives',
  worthyCompanion: 'lives', everyShore: 'lives',
  rootReborn: 'lives', fiveToOne: 'lives', atlasOfRoots: 'lives', formOwn: 'lives', lampsFirmament: 'best', threeRoadsOneLife: 'life', threeWays: 'lives',
  groundToStand: 'lives', universeOwn: 'lives', treasuresInTune: 'life', worthyDeed: 'lives', heavenPrepared: 'lives', craftsmansEstate: 'life', ringOfSeasons: 'lives',
};

/** The collections: what is still missing, by name (Many Forms of Life's is set in engine/systems/achievements.ts). */
const MISSING_OF: Record<string, (s: GameState) => string[]> = {
  treasuresUnderHeaven: (s) => HEAVENLY_COLLECTION.filter((id) => !s.legacy.heavenlyTreasures.includes(id)).map(treasureName),
  treasuresUnderImmortal: (s) => { const held = immortalHeld(s); return IMMORTAL_COLLECTION.filter((id) => !held.includes(id)).map(treasureName); },
  twentyFound: (s) => FINDABLE_HEAVENLY.filter((id) => !s.legacy.heavenlyTreasures.includes(id)).map(treasureName),
  threeRoads: (s) => ROUTES.filter((r) => s.legacy.routes?.done?.[r.id] === undefined).map((r) => r.name),
  fourTrials: (s) => DAO_TRIALS.filter((t) => !(s.legacy.daoTrials ?? []).includes(t.id)).map((t) => t.name),
  elementsTalk: (s) => REACTIONS.filter((r) => !(s.fights?.reactions ?? []).includes(r.id)).map((r) => r.name),
  fishBook: (s) => FISH.filter((f) => !fishCaught(s, f.id)).map((f) => f.name),
  craftsmansEstate: (s) => ESTATE_ROOMS.filter((r) => (s.abode.rooms[r.id] ?? 0) < r.maxLevel).map((r) => r.name),
  ringOfSeasons: (s) => SEASON_ORDER.filter((x) => !handHarvestedIn(s, x)).map((x) => SEASONS[x].name),
  atlasOfRoots: (s) => NAMED_ROOTS.filter((r) => !rootsFound(s).includes(r.id)).map((r) => r.name),
  everyShore: (s) => { const been = shoresVisited(s); return REGION_MAP.filter((r) => !been.has(r.id)).map((r) => REGIONS.find((x) => x.id === r.id)?.name ?? r.id); },
};

export const ACHIEVEMENTS: AchievementDef[] = LIST.map((d) => ({
  ...d,
  ...(TITLE_OF[d.id] ? { title: TITLE_OF[d.id] } : {}),
  ...(COUNTS_OF[d.id] ? { counts: COUNTS_OF[d.id] } : {}),
  ...(MISSING_OF[d.id] ? { missing: MISSING_OF[d.id] } : {}),
}));

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((x) => [x.id, x]));
