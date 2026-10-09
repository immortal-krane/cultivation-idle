import type { GameState } from '../engine/state';
import { levelFromXp } from '../engine/xp';
import { beastLevelFromXp } from './beasts';
import { LANDMARKS, SECRETS } from './explore';
import { HUNTING_GROUNDS } from './hunt';
import { REALMS } from './realms';
import type { SkillId } from './types';
import { realmTitle } from '../data/realms';

// Achievements. See docs/SPEC.md (M7) §3.

export type AchievementCategory = 'cultivation' | 'dao' | 'combat' | 'artisan' | 'abode' | 'fortune' | 'legacy';

export const ACHIEVEMENT_CATEGORIES: { id: AchievementCategory; name: string; icon: string }[] = [
  { id: 'cultivation', name: 'Cultivation', icon: '🧘' },
  { id: 'dao', name: 'Dao', icon: '☯️' },
  { id: 'combat', name: 'Combat', icon: '⚔️' },
  { id: 'artisan', name: 'Artisan', icon: '⚒️' },
  { id: 'abode', name: 'Abode & Companions', icon: '🏡' },
  { id: 'fortune', name: 'Fortune & Karma', icon: '🍀' },
  { id: 'legacy', name: 'Legacy', icon: '♾️' },
];

export interface AchievementDef {
  id: string;
  name: string;
  icon: string;
  category: AchievementCategory;
  description: string;
  imprints: number;
  /** Current value and target; unlocked when value ≥ target. */
  progress: (s: GameState) => [number, number];
}

const stat = (s: GameState, key: string) => s.stats[key] ?? 0;
/** The kings of the hunting grounds, and how many you have brought down on foot. */
const KINGS = HUNTING_GROUNDS.flatMap((g) => (g.king ? [g.king] : []));
const kingsHunted = (s: GameState) => KINGS.filter((id) => stat(s, `hunted_${id}`) > 0).length;
const skillLevels = (s: GameState) =>
  (Object.keys(s.skills) as SkillId[]).map((k) => levelFromXp(s.skills[k].xp, REALMS[s.player.realm].skillCap));
const highestRealm = (s: GameState) => Math.max(s.player.realm, s.legacy.highestRealm);
const daoLevels = (s: GameState) => Object.values(s.daos).map((d) => d.level);

function a(
  id: string, name: string, icon: string, category: AchievementCategory, imprints: number, description: string,
  progress: (s: GameState) => [number, number],
): AchievementDef {
  return { id, name, icon, category, imprints, description, progress };
}

const statA = (id: string, name: string, icon: string, category: AchievementCategory, imprints: number, description: string, key: string, target: number) =>
  a(id, name, icon, category, imprints, description, (s) => [stat(s, key), target]);

const realmA = (id: string, realm: number, imprints: number, icon: string) =>
  a(id, realmTitle(realm), icon, 'cultivation', imprints, `Reach ${realmTitle(realm)} in any life.`, (s) => [highestRealm(s) >= realm ? 1 : 0, 1]);

export const ACHIEVEMENTS: AchievementDef[] = [
  // Cultivation
  realmA('realmQi', 1, 2, '🌬️'),
  realmA('realmFoundation', 2, 4, '🏛️'),
  realmA('realmCore', 3, 8, '🌕'),
  realmA('realmNascent', 4, 15, '👶'),
  a('heavenlyFoundation', 'Heavenly Dao Foundation', '🏵️', 'cultivation', 6, 'Establish a Heavenly Dao Foundation.', (s) => [s.player.foundationGrade === 'heavenly' ? 1 : 0, 1]),
  a('flawlessCore', 'Flawless', '💛', 'cultivation', 10, 'Condense a Flawless Golden Core.', (s) => [s.player.coreGrade === 'flawless' ? 1 : 0, 1]),
  statA('cycles1k', 'Turning the Wheel', '🌀', 'cultivation', 2, 'Complete 1,000 qi cycles.', 'cycles', 1000),
  statA('cycles10k', 'Ten Thousand Revolutions', '♾️', 'cultivation', 5, 'Complete 10,000 qi cycles.', 'cycles', 10000),
  statA('resonance100', 'In Harmony', '🎐', 'cultivation', 2, 'Guide qi into resonance 100 times.', 'resonances', 100),
  statA('acupoints10', 'Open Channels', '📍', 'cultivation', 2, 'Open 10 minor acupoints.', 'acupointsOpened', 10),
  statA('firstGate', 'Gatebreaker', '🚪', 'cultivation', 4, 'Breach a Heavenly Gate.', 'gatesOpened', 1),
  statA('fourGates', 'Half of Heaven', '⛩️', 'cultivation', 8, 'Breach 4 Heavenly Gates.', 'gatesOpened', 4),
  statA('tribulation', 'Struck by Heaven', '🌩️', 'cultivation', 5, 'Survive a heavenly tribulation.', 'tribulationsSurvived', 1),
  a('lightningBody', 'Lightning-Tempered', '⚡', 'cultivation', 5, 'Reach 10 stacks of Lightning Refinement.', (s) => [s.player.lightningRefinement, 10]),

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
  statA('worldBossGold', 'Mountain-Slayer', '🥇', 'combat', 6, 'Earn a gold share of a world boss.', 'worldBoss_gold', 1),
  statA('tournament', 'Champion of the Sect', '🏆', 'combat', 3, 'Win a sect tournament.', 'tournamentsWon', 1),
  statA('secretRealmClear', 'Heir of the Ancients', '🌌', 'combat', 5, 'Clear a secret realm to its final floor.', 'secretRealmClears', 1),
  statA('inheritance', 'Worthy Successor', '📿', 'combat', 5, 'Win an inheritance trial.', 'inheritancesWon', 1),

  // Artisan
  a('skill20', 'Apprentice', '🔰', 'artisan', 2, 'Reach level 20 in any skill.', (s) => [Math.max(...skillLevels(s)), 20]),
  a('skill50', 'Master Artisan', '🎖️', 'artisan', 6, 'Reach level 50 in any skill.', (s) => [Math.max(...skillLevels(s)), 50]),
  a('totalLevels', 'Jack of All Trades', '🧰', 'artisan', 6, 'Reach a total skill level of 250.', (s) => [skillLevels(s).reduce((x, y) => x + y, 0), 250]),
  statA('actions1k', 'Diligent', '🔁', 'artisan', 2, 'Complete 1,000 skill actions.', 'skillActions', 1000),
  statA('actions10k', 'Tireless', '⏳', 'artisan', 5, 'Complete 10,000 skill actions.', 'skillActions', 10000),
  a('perfection', 'Perfection', '✨', 'artisan', 3, 'Craft an item of the highest quality.', (s) => [Object.keys(s.stats).some((k) => k.startsWith('quality_') && k.endsWith('_3') && s.stats[k] > 0) ? 1 : 0, 1]),
  statA('harvests', 'Green Fingers', '🌾', 'artisan', 2, 'Harvest 100 spirit fields.', 'harvests', 100),
  a('refine5', 'Tempered Steel', '💎', 'artisan', 3, 'Refine a piece of equipment to +5.', (s) => [Math.max(...Object.values(s.refinement)), 5]),

  // Abode & companions
  statA('abode5', 'Home in the Mountains', '🏡', 'abode', 2, 'Build or expand cave abode rooms 5 times.', 'roomUpgrades', 5),
  statA('abode25', 'Grand Abode', '🏰', 'abode', 5, 'Build or expand cave abode rooms 25 times.', 'roomUpgrades', 25),
  statA('firstBeast', 'Hatchling', '🐣', 'abode', 2, 'Hatch a spirit beast.', 'beastsHatched', 1),
  a('sovereignBeast', 'Beast Sovereign', '🦁', 'abode', 6, 'Raise a beast to level 40.', (s) => {
    const cap = levelFromXp(s.skills.beastTaming.xp, REALMS[s.player.realm].skillCap);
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

  // Dao companions
  statA('companionsMet', 'Kindred Spirits', '🌸', 'fortune', 3, 'Meet all six wandering cultivators.', 'companionsMet', 6),
  statA('daoVow', 'Dao Companion', '💞', 'fortune', 5, 'Swear the Dao vow with a companion.', 'daoVows', 1),
  statA('dualCultivation', 'Two Rivers, One Sea', '☯️', 'fortune', 4, 'Dual cultivate for 10 hours.', 'dualCultivationSec', 36000),
  a('eternalVow', 'Eternal Vow', '♾️', 'fortune', 10, 'Reach bond level 10 with your Dao companion.', (s) => [
    s.companions.partner ? Math.min(10, Math.floor(Math.sqrt(s.companions.bond / 60)) + 1) : 0,
    10,
  ]),

  // Legacy
  a('rebirth', 'The Wheel Turns', '☸️', 'legacy', 5, 'Complete a life and be reborn.', (s) => [s.legacy.lives, 1]),
  a('samsara', 'Samsara', '♾️', 'legacy', 15, 'Be reborn five times.', (s) => [s.legacy.lives, 5]),
  a('codex100', 'Collector', '📚', 'legacy', 3, 'Discover 100 items in the codex.', (s) => [Object.keys(s.codex.items).length, 100]),
  a('codex250', 'Encyclopedist', '📜', 'legacy', 8, 'Discover 250 items in the codex.', (s) => [Object.keys(s.codex.items).length, 250]),
  a('achievements25', 'Accomplished', '🏅', 'legacy', 5, 'Unlock 25 other achievements.', (s) => [Object.keys(s.legacy.achievements).filter((k) => k !== 'achievements25').length, 25]),
];

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((x) => [x.id, x]));
