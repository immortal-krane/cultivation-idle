import { guUnlocked } from '../engine/systems/gu';
import type { GameState } from '../engine/state';
import { GU_UNLOCK_TAMING_LEVEL } from './gu';
import { FOUND_REALM_REQ } from './ownSect';
import { TAKE_DISCIPLE_REALM } from './lineage';
import { pathSupplyFirst } from './pathSupply';
import { realmStageName, realmTitle } from './realms';
import { SKILLS } from './skills';
import type { SkillId } from './types';

/**
 * What the player can see, and when.
 *
 * The sidebar used to open with thirty-one entries across eight groups, every one of them
 * available from the first breath. That is the whole of the game handed over before the player has
 * done anything at all, and it is the reason the first thing people said about this game was that
 * there is too much of it.
 *
 * So the game reveals itself instead. One page at the start; the rest arrive as the cultivator
 * earns them, each announced with a sentence saying what it is and a sentence saying what to do
 * there first. Nothing is cut — the game is exactly as large as it was — but it arrives at the
 * speed somebody can absorb it.
 *
 * Two rules keep this from becoming a cage:
 *
 * 1. **A reveal is permanent.** `announced` in TutorialState records every key ever opened, and
 *    `isUnlocked` consults it before it consults the condition. Rebirth resets your realm to zero;
 *    it must not also take back the map. See `rebirthState`, which carries tutorial state forward.
 * 2. **A page is never revealed empty.** A profession arrives only when at least one of its
 *    recipes is actually performable, which `unlocks.test.ts` checks against the recipe data
 *    rather than trusting the numbers written here.
 */

export type PageKey =
  | 'cultivation'
  | 'character'
  | 'settings'
  | 'guide'
  | 'legal'
  | 'combat'
  | 'bank'
  | 'meridians'
  | 'techniques'
  | 'world'
  | 'dao'
  | 'galaxy'
  | 'sect'
  | 'physique'
  | 'opportunities'
  | 'abode'
  | 'martial'
  | 'daoists'
  | 'achievements'
  | 'codex'
  | 'companions'
  | 'lineage'
  | 'clan'
  | 'universe'
  | 'treasures'
  | 'seclusion'
  | 'soul'
  | 'legacy'
  | 'gu'
  | 'ownSect'
  | 'overview'
  | `skill:${SkillId}`;

export interface Unlock {
  key: PageKey;
  /** The name the announcement uses. Kept in step with the sidebar label. */
  name: string;
  /**
   * What opens it. `null` is "from the first breath".
   *
   * Conditions must be monotonic within a life — something that becomes true and stays true.
   * `isUnlocked` makes them monotonic across lives as well by remembering what has opened.
   */
  when: ((s: GameState) => boolean) | null;
  /** How the requirement reads to a player who has not met it. */
  requirement: string;
  /** One sentence: what this place is for. */
  blurb: string;
  /** One sentence: the first thing to do once you are there. */
  first: string;
  /**
   * When its arrival is worth a card. The page opens by `when` and stays reachable in the sidebar;
   * this only holds back the announcement until it means something (the Three Thousand waits for a
   * Dao you have begun, so it introduces itself from that Dao). Unset: announced on opening.
   */
  announceWhen?: (s: GameState) => boolean;
  /** The first thing for this cultivator in particular, where it differs; null keeps `first`. Read through `firstStep`. */
  firstFor?: (s: GameState) => string | null;
  /**
   * Pages that must already be open before this one can be.
   *
   * Some conditions are not reachable except through another page: the Martial Stage wants you in
   * a sect, and the only place to join one is the Sects page. Writing that down makes the ordering
   * a rule the code enforces rather than an ordering the table happens to have. `isUnlocked`
   * walks it, and `unlocks.test.ts` proves there are no cycles.
   */
  needs?: PageKey[];
}

/** Skill pages share a shape, so they are written once rather than twelve times. */
function profession(
  id: SkillId,
  when: Unlock['when'],
  requirement: string,
  blurb: string,
  first: string,
  needs?: PageKey[],
): Unlock {
  // A path that fights with what it makes is told the first step of its own supply (data/pathSupply.ts).
  return { key: `skill:${id}`, name: SKILLS[id].name, when, requirement, blurb, first, needs, firstFor: (s) => pathSupplyFirst(s, id) };
}

/** The first step this page suggests to this cultivator: their path's own where it has one. */
export function firstStep(u: Unlock, s: GameState): string {
  return u.firstFor?.(s) ?? u.first;
}

const realm = (n: number) => (s: GameState) => s.player.realm >= n;
const realmStage = (r: number, st: number) => (s: GameState) => s.player.realm > r || (s.player.realm === r && s.player.stage >= st);
/**
 * How a stage requirement reads, written from the stage names themselves. These were written by
 * hand as "third stage" for stage index 3, which is Level 4: every one of them was a stage behind
 * the rule, and once the next-goal line began quoting them it sent players to the wrong stage.
 */
const stageText = (r: number, st: number) => `Reach ${realmStageName(r, st)}`;
const stat = (key: string, n: number) => (s: GameState) => (s.stats[key] ?? 0) >= n;

/**
 * Every page, in the order it arrives.
 *
 * The order of this array IS the reveal order. Announcements come out in it, and the test asserts
 * that nothing depends on something further down.
 */
export const UNLOCKS: Unlock[] = [
  // ── From the first breath ────────────────────────────
  {
    key: 'cultivation',
    name: 'Qi Cultivation',
    when: null,
    requirement: '',
    blurb: 'Where you sit and draw qi into yourself. Everything else in this world is downstream of it.',
    first: 'Press Meditate and let it run. You do not have to watch.',
  },
  {
    key: 'character',
    name: 'Character',
    when: null,
    requirement: '',
    blurb: 'Your own sheet: root, physique, luck, and every number the rest of the game reads from.',
    first: 'Look at your spiritual root. It decides which elements come easily to you.',
  },
  {
    key: 'settings',
    name: 'Settings',
    when: null,
    requirement: '',
    blurb: 'Saving, loading, and the switches for sound and notifications.',
    first: 'Nothing, yet. Your progress is already saved as you play.',
  },
  {
    key: 'guide',
    name: 'Guide',
    when: null,
    requirement: '',
    blurb: 'The beginner’s guide: how the game works, the world, and the people in it.',
    first: 'Read Getting started.',
  },
  { key: 'legal', name: 'Policies', when: null, requirement: '', blurb: 'The privacy and terms pages.', first: '' },

  // ── The first hour ───────────────────────────────────
  {
    key: 'bank',
    name: 'Storage Ring',
    when: (s) => Object.keys(s.bank).length > 0,
    requirement: 'Come into possession of anything at all',
    blurb: 'Everything you own, in one ring. Sell at a market in The World, or junk to a pedlar from here.',
    first: 'Check what you are carrying. Items you cannot use yet are still worth stones.',
  },
  {
    key: 'combat',
    name: 'Combat',
    when: stat('cycles', 3),
    requirement: 'Complete three qi cycles',
    blurb: 'Hunting grounds, and the beasts in them. Killing things is the fastest way to materials.',
    first: 'Fight the weakest beast on the list. Your health recovers on its own between fights.',
  },
  profession(
    'herbGathering',
    stat('cycles', 3),
    'Complete three qi cycles',
    'Picking spirit herbs. The first profession, and the feedstock for every pill you will ever swallow.',
    'Start on Spirit Grass and leave it running while you read something else.',
  ),

  // ── Body Tempering: one at a time, so the first half hour has something new in it (they all came
  // at the 24th minute, after nothing at all; players of other idle games leave in that stretch).
  {
    key: 'techniques',
    needs: ['combat'],
    name: 'Techniques',
    when: realmStage(0, 3),
    requirement: stageText(0, 3),
    blurb: 'What you actually do in a fight. Four go into your loadout at a time.',
    first: 'Put a technique in each of your four slots before your next fight.',
  },
  profession(
    'mining',
    realmStage(0, 5),
    stageText(0, 5),
    'Ore and spirit stone shards, straight out of the rock.',
    'Mine Spirit Copper. Forging will want all of it later.',
  ),
  {
    key: 'meridians',
    name: 'Meridians',
    when: realmStage(0, 7),
    requirement: stageText(0, 7),
    blurb: 'The channels qi moves through, and the acupoints along them. Opening one is permanent.',
    first: 'Open your first acupoint. They get costlier, so early ones are the best value you will ever get.',
  },

  // ── Qi Refining ──────────────────────────────────────
  {
    key: 'world',
    name: 'The World',
    when: realm(1),
    requirement: `Reach ${realmTitle(1)}`,
    blurb: 'The map, the towns on it, and everything the calendar is doing to your luck today.',
    first: 'Travel to the nearest town and look at what its market sells.',
  },
  {
    key: 'overview',
    name: 'Overview',
    when: realmStage(1, 2),
    requirement: stageText(1, 2),
    blurb: 'One page that says where you stand: what you are doing, what comes next, the queue, and anything waiting for you.',
    first: 'Look at what is waiting for you. Each line leads to the page where it is done.',
  },
  {
    key: 'dao',
    name: 'Dao',
    when: realmStage(1, 3),
    requirement: stageText(1, 3),
    blurb: 'Contemplating a principle rather than practising a skill. Slow, permanent, and it touches everything.',
    first: 'Pick one Dao and contemplate it. Spreading yourself across several is how you end up with none.',
  },
  {
    // The galaxy of the Three Thousand (roadmap stage 42), opened with the Dao page: the owner chose
    // that every player sees it fill, not only those who reach Dao Ancestor.
    key: 'galaxy',
    name: 'The Three Thousand',
    when: realmStage(1, 3),
    requirement: stageText(1, 3),
    blurb: 'Every Dao there is, each a world in one galaxy. Yours light their worlds as you come to understand them, in every life.',
    first: 'Find the world of a Dao you are contemplating, and see what it takes to light it.',
    // Foundations audit (8 Dec 2026): Dao, the galaxy and Alchemy arrived as one card at Qi Refining
    // Level 4. The galaxy is told once a Dao is under way, so it has a world of yours to point at.
    announceWhen: (s) => Object.values(s.daos).some((d) => (d?.level ?? 0) > 0 || (d?.percent ?? 0) > 0),
    needs: ['dao'],
  },
  {
    key: 'sect',
    name: 'Sects',
    when: realmStage(1, 5),
    requirement: stageText(1, 5),
    blurb: 'The great sects of this world: join one for its missions and library, and live by what it asks in return.',
    first: 'Read the three alignments before you join. Leaving one costs you.',
  },
  {
    key: 'martial',
    needs: ['sect'],
    name: 'Martial Stage',
    // Alongside the Sects page, not after joining one. The stele and the rivals are yours whether
    // or not you ever take a sect's robes, and the bouts tab says so when it is closed to you.
    when: realmStage(1, 5),
    requirement: stageText(1, 5),
    blurb: 'Rivals and the ranking stele: cultivators of this world, not other players. Your standing among them, and every bout you are owed.',
    first: 'Look at where you stand on the stele, then challenge the name directly above you.',
  },
  {
    // The real players, on a page of their own (ElOP: the online features apart from the Martial
    // Stage, whose rivals and slabs are the game's own people). Opens with it.
    key: 'daoists',
    needs: ['martial'],
    name: 'Fellow Daoists',
    when: realmStage(1, 5),
    requirement: stageText(1, 5),
    blurb: 'Other players: the Heavenly Ranking and its duels, by realm, and your friends and the gifts between you.',
    first: 'Look at the ranking for your own realms, and give your friend code to someone you play with.',
  },
  profession(
    'alchemy',
    realmStage(1, 3),
    stageText(1, 3),
    'Turning herbs into pills. Breakthrough pills are the difference between a realm that takes days and one that takes weeks.',
    'Brew the cheapest recipe repeatedly until your comprehension of it fills.',
    ['skill:herbGathering'],
  ),

  // ── Late Qi Refining ─────────────────────────────────
  // The climb from Level 6 to Foundation used to be an hour with nothing new, followed by ten pages
  // at once (docs/PACING_REPORT.md). The pages that need nothing from Foundation arrive one level at
  // a time on the way up instead, and Foundation's own arrivals are spread over its first levels.
  {
    key: 'achievements',
    name: 'Achievements',
    // A record, not a tool: nothing in it is needed sooner. It opened at Qi Refining Level 7, the eleventh of
    // thirteen pages in a realm that lasts half an hour, while Foundation's last four stages opened
    // nothing (the December 2026 audit, docs/REALM_PACING.md). Achievements are earned from the start.
    when: realmStage(2, 5),
    requirement: stageText(2, 5),
    blurb: 'A long list of things worth doing, most of which you will do by accident.',
    first: 'Skim it once for the ones you are close to. Then forget it.',
  },
  {
    key: 'codex',
    name: 'Codex',
    // Fills itself in from the first item seen; the page is somewhere to look things up, so it can wait for
    // Foundation's quiet back half (see Achievements above).
    when: realmStage(2, 6),
    requirement: stageText(2, 6),
    blurb: 'Everything you have ever seen: items, beasts, techniques. It fills itself in.',
    first: 'Nothing. Come here when you want to know whether a thing exists.',
  },
  {
    key: 'physique',
    name: 'Body · Physique',
    when: realmStage(1, 7),
    requirement: stageText(1, 7),
    blurb: 'Your body, which climbs thirteen ranks from Mortal to Transcendent, and the bodies you forge beside it.',
    first: 'Choose the Tempered physique that suits you and temper your own body toward it.',
  },
  {
    key: 'abode',
    name: 'Cave Abode',
    when: realmStage(1, 8),
    requirement: stageText(1, 8),
    blurb: 'Your own mountain: rooms that improve while you are elsewhere, and somewhere to put beasts.',
    first: 'Upgrade one room. The spirit gathering array pays for itself first.',
  },

  // ── Foundation Establishment ─────────────────────────
  {
    key: 'opportunities',
    name: 'Opportunities',
    when: stat('opportunitiesFound', 1),
    requirement: 'Have fortune find you once',
    blurb: 'Chance encounters that arrive on their own and expire if you leave them sitting.',
    first: 'Read the whole choice before you pick. Some of these bite.',
  },
  profession(
    'woodcutting',
    // The bow and the puppeteer make what they fight with out of wood, from the first day (roadmap stage 41).
    (s) => realm(2)(s) || s.player.activePath === 'gong' || s.player.activePath === 'kuilei' || s.player.activePath === 'hua' || s.player.activePath === 'shu',
    `Reach ${realmTitle(2)}`,
    'Spirit wood, for talismans, puppets and everything with a handle.',
    'Fell whatever your level allows and stockpile it. Two later professions eat it.',
  ),
  profession(
    'forging',
    // An archer makes arrows here from the first day (roadmap stage 41); everybody else from Foundation.
    (s) => realm(2)(s) || s.player.activePath === 'gong',
    `Reach ${realmTitle(2)}`,
    'Weapons and armour, made rather than bought. Better than anything on a shelf.',
    'Forge a weapon one tier above what you are holding.',
    ['skill:mining'],
  ),
  {
    key: 'treasures',
    name: 'Treasures',
    when: realm(2),
    requirement: `Reach ${realmTitle(2)}`,
    blurb: 'Heaven and Earth treasures: rare, willful, and useless until you subdue them.',
    first: 'Subdue whatever you are holding before you try to use it.',
  },
  profession(
    'farming',
    realmStage(2, 1),
    stageText(2, 1),
    'Growing herbs instead of walking around looking for them.',
    'Plant every plot. An empty plot is doing nothing for you.',
  ),
  profession(
    'cuisine',
    realmStage(2, 1),
    stageText(2, 1),
    'Spirit food. Buffs that last, and the only thing restaurants in town want to buy.',
    'Cook whatever buffs the thing you are currently grinding.',
  ),
  {
    key: 'soul',
    name: 'Soul Cultivation',
    when: realmStage(3, 0),
    requirement: `Reach ${realmTitle(3)}`,
    blurb: 'The third cultivation, beside qi and the body: the Soul Road, eighteen soul realms, sat with in stillness or paid for with Soul Essence.',
    first: 'Sit with it, Still for free or Deep with Soul Essence. It takes the slot meditation would, so choose when.',
  },
  {
    key: 'seclusion',
    name: 'Seclusion',
    when: realmStage(2, 2),
    requirement: stageText(2, 2),
    blurb: 'Sealing the door for a set number of days and doing nothing else. The world moves on without you.',
    first: 'Read what a term costs before you commit. You cannot come out early for free.',
  },

  // ── Other people, and the long game ──────────────────
  {
    key: 'companions',
    name: 'Dao Companion',
    when: realmStage(2, 3),
    requirement: stageText(2, 3),
    blurb: 'Courting somebody, and eventually cultivating alongside them. A bond gives real numbers.',
    first: 'Give a gift to somebody whose tastes you already know.',
  },
  {
    key: 'lineage',
    name: 'Master & Disciples',
    when: realmStage(2, 4),
    requirement: stageText(2, 4),
    blurb: 'Who taught you, and who you teach. Disciples grow under your hand, fight beside you and bring you what they find.',
    // Taking a disciple waits for Nascent Soul (canTakeDisciples); a master is what you can find now.
    first: `Find a master and ask for guidance. Disciples of your own come at ${realmTitle(TAKE_DISCIPLE_REALM)}.`,
  },
  {
    key: 'clan',
    name: 'Clan',
    // With a Dao companion there is a family to raise; from the peak of Core Formation the page shows how.
    when: (s) => !!s.companions.partner || realmStage(3, 3)(s),
    requirement: `A Dao companion, or ${realmStageName(3, 3)}`,
    blurb: 'The children you raise with your Dao companion, the clan they grow into, its trading house, and the towns it takes from the sects.',
    first: 'With your companion, decide to raise a child.',
  },
  {
    key: 'universe',
    name: 'Universe',
    // Once any life has stood at Dao Ancestor, the universe it began is there in every life after.
    when: (s) => s.player.realm >= 17 || s.legacy.highestRealm >= 17 || s.legacy.universe.epoch > 0 || s.legacy.universe.begun || s.legacy.universe2.epoch > 0 || s.legacy.universe2.begun,
    requirement: `Reach ${realmTitle(17)}`,
    blurb: 'At Dao Ancestor, a world of your own: nine epochs of genesis, each shaped by the Daos you have mastered, and kept through every life after.',
    first: 'Begin the First Light.',
  },

  // ── Core Formation and beyond ────────────────────────
  // Core Formation used to hand over nine pages in the one breakthrough, and then nothing new opened
  // for the rest of the climb (docs/REALM_PACING.md, the December 2026 audit). They now arrive across
  // its four stages, the ones the next storms lean on first: Soul Cultivation, Talisman Crafting and
  // Legacy on arrival; Formations and Beast Taming at the middle stage; Divination and Enchanting at
  // the late stage; Puppetry and the Clan at the peak. A page already opened stays open.
  profession(
    'talismans',
    // A painter and a calligrapher make their brushes, paper and ink here from the first day (roadmap stage 41).
    (s) => realm(3)(s) || s.player.activePath === 'hua' || s.player.activePath === 'shu',
    `Reach ${realmTitle(3)}`,
    'Paper talismans: single-use, powerful, and the answer to a fight you would otherwise lose.',
    'Make a stack before a dungeon rather than after one.',
    ['skill:woodcutting'],
  ),
  profession(
    'beastTaming',
    realmStage(3, 1),
    stageText(3, 1),
    'Eggs, incubators and spirit beasts that fight beside you.',
    'Put an egg in every incubator you own. They hatch while you are away.',
  ),
  profession(
    'formations',
    realmStage(3, 1),
    stageText(3, 1),
    'Arrays you place around yourself or your abode, each one a standing modifier.',
    'Slot a formation in your abode first. That one runs permanently.',
  ),
  profession(
    'divination',
    realmStage(3, 2),
    stageText(3, 2),
    'Reading fate. Tells you what the day is good for before you spend it.',
    'Read the day before you attempt a breakthrough, not after.',
  ),
  // Roadmap stage 58, Release 4: a quiet craft for a new cultivator, whose spirit fish feed the
  // kitchen and the pond.
  profession(
    'fishing',
    realm(1),
    `Reach ${realmTitle(1)}`,
    'Five waters and the bait you make. Which bait takes which fish is learned by trying.',
    'Make Spirit Worms, then fish Cloudrest Stream with them.',
    ['skill:herbGathering'],
  ),
  profession(
    'puppetry',
    // A puppeteer works here from the first day (roadmap stage 41); everybody else from the peak of Core Formation.
    (s) => realmStage(3, 3)(s) || s.player.activePath === 'kuilei',
    stageText(3, 3),
    'Building things that act on your behalf. Expensive, and they do not tire.',
    'Build the cheapest puppet and see what it does with a day.',
    ['skill:woodcutting'],
  ),
  profession(
    'enchanting',
    realmStage(3, 2),
    stageText(3, 2),
    'Glyphs set into your weapon, robe and treasure. They stay with the slot, whatever you wear there.',
    'Inscribe a Glyph of Keen Edge and set it in your weapon.',
    ['skill:forging'],
  ),
  {
    key: 'legacy',
    needs: ['cultivation'],
    name: 'Legacy',
    when: (s) => s.legacy.lives > 0 || s.player.realm >= 3,
    requirement: `Reach ${realmTitle(3)}`,
    blurb: 'What carries past death. Dao Imprints buy permanent advantages for every life after this one.',
    first: 'Read the perks now so you know what this life is earning towards.',
  },

  // ── Conditional, and already gated by their own rules ─
  {
    key: 'gu',
    needs: ['skill:beastTaming'],
    name: 'Gu Cultivation',
    when: (s) => guUnlocked(s),
    // What actually opens it (systems/gu.ts, guUnlocked). It said "Find the Gu inheritance", which
    // is nothing in the game, and a player looking at the next goal thought Gu was far off.
    requirement: `Raise Beast Taming to level ${GU_UNLOCK_TAMING_LEVEL}`,
    blurb: 'Raising Gu worms. They are alive, they get hungry, and they die if you forget them.',
    first: 'Keep what your Gu eat in your storage ring: unfed, they go dormant.',
  },
  {
    key: 'ownSect',
    needs: ['sect'],
    name: 'My Sect',
    when: (s) => s.ownSect.founded || s.player.realm >= FOUND_REALM_REQ,
    requirement: 'Reach the realm at which a sect will follow you',
    blurb: 'Founding your own sect: halls, disciples, and an income that arrives without you.',
    first: 'Found it. The first hall is cheap and everything else builds on it.',
  },
];

export const UNLOCK_BY_KEY: Record<string, Unlock> = Object.fromEntries(UNLOCKS.map((u) => [u.key, u]));
