import type { BaseElement, Modifier, ModifierKey } from './types';

/**
 * The Daos (the owner's list, Roadmap stage 4): eighty-four, in four categories (eighty-two, then the Whip and the Fan in stage 42). Elemental, rooted in
 * nature and its forces; Conceptual, abstract principles and states; Cosmological, the structure of
 * the universe; Specialized, a weapon, craft or discipline. The first two kinds a cultivator can
 * reach for from the start; the Conceptual open when the self is severed (Spirit Severing), the
 * Cosmological only to an immortal (Earth Immortal), and each later kind is slower to comprehend.
 *
 * Every Dao grows by contemplation, and most also by doing what they are about (systems/dao.ts,
 * feedDaos): the Spear Dao by fighting with a spear, Alchemy by brewing, Ice by meditating in
 * Frostpeak, Karma by deeds. The eight that came first (Sword, Body Refinement, the five elements and
 * Lightning) keep their ids, so everyone's progress carries over.
 */

export type DaoCategory = 'elemental' | 'conceptual' | 'cosmological' | 'specialized';

export type DaoId =
  // Elemental
  | 'fire' | 'water' | 'earth' | 'wood' | 'metal' | 'wind' | 'lightning' | 'ice' | 'snow' | 'mist' | 'cloud' | 'rain' | 'stone' | 'sand' | 'crystal' | 'magma' | 'light' | 'darkness'
  // Conceptual
  | 'life' | 'death' | 'creation' | 'destruction' | 'karma' | 'fate' | 'fortune' | 'balance' | 'order' | 'chaos' | 'truth' | 'illusion' | 'dream' | 'wisdom' | 'emotion' | 'desire' | 'freedom' | 'oblivion' | 'eternity' | 'samsara'
  // Cosmological
  | 'heaven' | 'primordial' | 'origin' | 'time' | 'space' | 'spacetime' | 'void' | 'infinity' | 'yin' | 'yang' | 'taiji' | 'sun' | 'moon' | 'star' | 'constellation' | 'gravity' | 'celestialCycle' | 'world' | 'astral' | 'tribulation'
  // Specialized ('strength' is the Dao of Body Refinement, kept under its first id)
  | 'sword' | 'saber' | 'spear' | 'bow' | 'staff' | 'whip' | 'fan' | 'fist' | 'palm' | 'shield' | 'alchemy' | 'forging' | 'formation' | 'talisman' | 'medicine' | 'poison' | 'beastTaming' | 'puppet' | 'gu' | 'soul' | 'blood' | 'strength' | 'music' | 'painting' | 'calligraphy' | 'cooking';

export interface DaoDef {
  id: DaoId;
  name: string;
  icon: string;
  category: DaoCategory;
  element: BaseElement | null;
  description: string;
  perLevel: Modifier[];
  passiveSource: string;
}

export interface DaoCategoryDef {
  id: DaoCategory;
  name: string;
  description: string;
  /** The realm its Daos can first be contemplated at. */
  opensAt: number;
  /** The realm each level opens at (index = target level). */
  levelRealmReq: number[];
  /**
   * The insight to fill the bar for the next level from `level`. The Elemental and Specialized keep
   * the eight's own bars; the Conceptual and Cosmological have their own, paced for the realms they
   * open in: a Conceptual Dao's first level about three hours of contemplation at Spirit Severing,
   * a Cosmological's about half a day at Earth Immortal, each level half as long again as the last.
   */
  bar: (level: number) => number;
  /** Mastering every Dao of the category, in the immortal realms: a bonus of its own (Dao Mastery). */
  set: { name: string; modifiers: Modifier[] };
}

/** The realm each level of an Elemental or Specialized Dao opens at (index = target level). */
export const DAO_LEVEL_REALM_REQ = [0, 0, 0, 1, 2, 2, 3, 4, 5, 6];

/** Insight needed to fill the bar for the NEXT level from `level`, for an Elemental or Specialized Dao. */
export function insightToNext(level: number): number {
  return insightForLevel(level + 1) - insightForLevel(level);
}

/** Total insight needed to reach `level`. */
export function insightForLevel(level: number): number {
  if (level <= 0) return 0;
  return (120 * (Math.pow(3, level) - 1)) / 2;
}

/** Dao Fruit by the realm it belongs to: Lesser up to Spirit Severing, Greater from Void Refinement, Heavenly from Golden Immortal. */
export function daoFruitFor(realm: number): string {
  return realm >= 12 ? 'dao_fruit_heavenly' : realm >= 6 ? 'dao_fruit_greater' : 'dao_fruit_lesser';
}

/** How many Daos may be lined up to contemplate in turn. */
export const DAO_QUEUE_MAX = 5;

/** The realm the Cosmological Daos open at, and the immortal realms begin: Earth Immortal. */
export const GREAT_DAO_REALM = 9;
/** The realm the Conceptual Daos open at: Spirit Severing. */
export const CONCEPT_DAO_REALM = 5;

export const DAO_CATEGORIES: DaoCategoryDef[] = [
  {
    id: 'elemental',
    name: 'Elemental',
    description: 'Daos rooted in nature, substances and physical forces.',
    opensAt: 0,
    levelRealmReq: DAO_LEVEL_REALM_REQ,
    bar: insightToNext,
    set: { name: 'The Elements Answer You', modifiers: [{ key: 'attackPct', value: 25 }, { key: 'critChancePct', value: 5 }] },
  },
  {
    id: 'conceptual',
    name: 'Conceptual',
    description: 'Daos governing abstract principles, states and experiences.',
    opensAt: CONCEPT_DAO_REALM,
    levelRealmReq: [0, 5, 5, 6, 6, 7, 8, 9, 10, 11],
    bar: (level) => 60_000 * Math.pow(1.5, level),
    set: { name: 'The Concepts Laid Bare', modifiers: [{ key: 'insightPct', value: 30 }, { key: 'luckFlat', value: 10 }] },
  },
  {
    id: 'cosmological',
    name: 'Cosmological',
    description: 'Daos governing the structure and workings of the universe.',
    opensAt: GREAT_DAO_REALM,
    // Their last two levels open a realm sooner (Max4): all nine at Unity at Immortal Venerate, so the
    // set's cultivation and tribulation resistance help the last breakthrough, not arrive after it.
    levelRealmReq: [0, 9, 10, 11, 12, 13, 14, 15, 15, 16],
    bar: (level) => 400_000 * Math.pow(1.5, level),
    set: { name: 'Heaven and Earth in Your Palm', modifiers: [{ key: 'cultivationPct', value: 50 }, { key: 'tribulationResistPct', value: 25 }] },
  },
  {
    id: 'specialized',
    name: 'Specialized',
    description: 'Daos cultivated through a weapon, a craft, a discipline or a technique.',
    opensAt: 0,
    levelRealmReq: DAO_LEVEL_REALM_REQ,
    bar: insightToNext,
    set: {
      name: 'Ten Thousand Arts Mastered',
      modifiers: [{ key: 'craftQualityFlat', value: 5 }, { key: 'skillSpeedPct', value: 20 }, { key: 'attackSpeedPct', value: 10 }],
    },
  },
];

export const DAO_CATEGORY_BY_ID: Record<DaoCategory, DaoCategoryDef> = Object.fromEntries(DAO_CATEGORIES.map((c) => [c.id, c])) as Record<DaoCategory, DaoCategoryDef>;

const CONTEMPLATION = 'Contemplation alone';

/**
 * One Dao: its category, its bonus a level, and what feeds it. A combat stat's flat bonus is worth
 * a great deal at Qi Refining and nothing later (Zyrteq, of the Dao of Earth), so each also gives a
 * share of the stat a level, which holds its worth at every realm.
 */
function d(id: DaoId, category: DaoCategory, name: string, icon: string, description: string, perLevel: [ModifierKey, number][], passiveSource = CONTEMPLATION, element: BaseElement | null = null): DaoDef {
  return { id, category, name, icon, description, perLevel: perLevel.map(([key, value]) => ({ key, value })), passiveSource, element };
}

const LIST: DaoDef[] = [
  // ── Elemental ─────────────────────────────────────────────────────
  d('fire', 'elemental', 'Dao of Fire', '🔥', 'Refinement through destruction.', [['preserveChancePct', 2]], 'Alchemy; circulating Fire qi', 'fire'),
  d('water', 'elemental', 'Dao of Water', '💧', 'The softest thing overcomes the hardest.', [['qiRegenFlat', 0.5], ['qiRegenPct', 3]], 'Circulating Water qi; cooking; the Leviathan Coast', 'water'),
  d('earth', 'elemental', 'Dao of Earth', '⛰️', 'The mountain does not move.', [['physiqueFlat', 2], ['physiquePct', 3]], 'Mining; formations; circulating Earth qi', 'earth'),
  d('wood', 'elemental', 'Dao of Wood', '🌿', 'Growth that cannot be stopped.', [['gatherYieldPct', 3]], 'Herb gathering; woodcutting; farming; circulating Wood qi', 'wood'),
  d('metal', 'elemental', 'Dao of Metal', '⚔️', 'Sharpness, severance, righteousness.', [['critChancePct', 1]], 'Mining; forging; circulating Metal qi', 'metal'),
  d('wind', 'elemental', 'Dao of Wind', '🌪️', 'Nowhere to stand, and so everywhere to go.', [['attackSpeedPct', 2]], 'Meditating in the Azure Cloud Foothills'),
  d('lightning', 'elemental', 'Dao of Lightning', '⚡', 'The punishment of heaven, understood.', [['tribulationResistPct', 4]], 'Surviving tribulation bolts; talismans'),
  d('ice', 'elemental', 'Dao of Ice', '❄️', 'Stillness made sharp enough to cut.', [['qiShieldFlat', 6], ['qiShieldPct', 3]], 'Meditating on Frostpeak'),
  d('snow', 'elemental', 'Dao of Snow', '🌨️', 'Everything covered, nothing lost.', [['maxHpPct', 1.5]], 'Meditating on Frostpeak'),
  d('mist', 'elemental', 'Dao of Mist', '🌫️', 'There, and not to be held.', [['evasionFlat', 2], ['evasionPct', 2]], 'Meditating in the Blackwind Marsh'),
  d('cloud', 'elemental', 'Dao of Clouds', '☁️', 'Formless, and carrying the whole sky.', [['maxQiFlat', 25], ['maxQiPct', 3]], 'Meditating in the Azure Cloud Foothills or on the coast'),
  d('rain', 'elemental', 'Dao of Rain', '🌧️', 'What falls gives back to everything below.', [['hpRegenFlat', 1], ['hpRegenPct', 0.5]], 'Meditating in the Blackwind Marsh'),
  d('stone', 'elemental', 'Dao of Stone', '🪨', 'Patience a thousand years thick.', [['maxHpFlat', 40], ['maxHpPct', 2]], 'Mining'),
  d('sand', 'elemental', 'Dao of Sand', '🏜️', 'Ten thousand grains, and every one in its place.', [['accuracyFlat', 2], ['accuracyPct', 2]], 'Meditating in the Ember Wastes'),
  d('crystal', 'elemental', 'Dao of Crystal', '💎', 'Order frozen clear enough to see through.', [['purityCapFlat', 1]], CONTEMPLATION),
  d('magma', 'elemental', 'Dao of Magma', '🌋', 'The earth’s blood, moving.', [['attackPct', 1.5]], 'Meditating in the Ember Wastes'),
  d('light', 'elemental', 'Dao of Light', '☀️', 'What shows everything else.', [['insightPct', 1.5]], 'Meditating by day'),
  d('darkness', 'elemental', 'Dao of Darkness', '🌑', 'What everything else was before it was shown.', [['lifestealPct', 0.5]], 'Meditating by night; the Soul Valley'),

  // ── Conceptual (from Spirit Severing) ─────────────────────────────
  d('life', 'conceptual', 'Dao of Life', '🌱', 'The door one way, held open.', [['maxHpPct', 3]], 'Farming'),
  d('death', 'conceptual', 'Dao of Death', '💀', 'The door the other way, and its quiet.', [['attackPct', 2.5]], 'Slaying foes; the Battlefield of Fallen Gods'),
  d('creation', 'conceptual', 'Dao of Creation', '✨', 'To make what was not there.', [['craftQualityFlat', 1]], 'Crafting things of the highest quality'),
  d('destruction', 'conceptual', 'Dao of Destruction', '💥', 'To unmake what was.', [['critChancePct', 1.5]], 'Striking at world bosses'),
  d('karma', 'conceptual', 'Dao of Karma', '☸️', 'Every deed is a thread, and every thread is pulled.', [['luckFlat', 2]], 'Deeds that move your karma'),
  d('fate', 'conceptual', 'Dao of Fate', '🧵', 'The thread you were spun with, and its knots.', [['lootChancePct', 3]], 'Resolving opportunities; divination'),
  d('fortune', 'conceptual', 'Dao of Fortune', '🍀', 'What comes to those who are ready for it.', [['opportunityChancePct', 4]], 'Resolving opportunities'),
  d('balance', 'conceptual', 'Dao of Balance', '⚖️', 'Neither side, and so both.', [['stabilityPct', 3]], CONTEMPLATION),
  d('order', 'conceptual', 'Dao of Order', '📐', 'Everything in its place, and a place for everything.', [['accuracyFlat', 4], ['accuracyPct', 3]], CONTEMPLATION),
  d('chaos', 'conceptual', 'Dao of Chaos', '🌀', 'Before the places were made.', [['attackSpeedPct', 2]], CONTEMPLATION),
  d('truth', 'conceptual', 'Dao of Truth', '👁️', 'What is so, whatever is said.', [['insightPct', 3]], CONTEMPLATION),
  d('illusion', 'conceptual', 'Dao of Illusion', '🎭', 'The world is what it is believed to be. Be believed.', [['evasionFlat', 4], ['evasionPct', 3]], CONTEMPLATION),
  d('dream', 'conceptual', 'Dao of Dreams', '💤', 'The other life, lived every night.', [['heartDemonResist', 3]], 'Overcoming heart demons'),
  d('wisdom', 'conceptual', 'Dao of Wisdom', '📜', 'Knowing what to do with what you know.', [['pathXpPct', 4]], 'Closed-door seclusion'),
  d('emotion', 'conceptual', 'Dao of Emotion', '💗', 'What moves the heart, and what the heart moves.', [['turbulenceDecayPct', 4]], 'Time with your Dao companion'),
  d('desire', 'conceptual', 'Dao of Desire', '🍷', 'Wanting, and what wanting makes.', [['lootChancePct', 2]], 'Gifts to the people you know'),
  d('freedom', 'conceptual', 'Dao of Freedom', '🕊️', 'No master but the road.', [['evasionFlat', 3], ['evasionPct', 2.5]], 'Travelling the world'),
  d('oblivion', 'conceptual', 'Dao of Oblivion', '🕯️', 'What is forgotten cannot be hurt.', [['soulDefenseFlat', 4], ['soulDefensePct', 3]], CONTEMPLATION),
  d('eternity', 'conceptual', 'Dao of Eternity', '♾️', 'What does not end.', [['lifespanFlat', 30]], CONTEMPLATION),
  d('samsara', 'conceptual', 'Dao of Samsara', '🪷', 'Reincarnation, and the wheel every life turns on.', [['cultivationPct', 2]], 'Contemplation, a quarter faster for every life you have lived'),

  // ── Cosmological (from Earth Immortal) ────────────────────────────
  d('heaven', 'cosmological', 'Dao of Heaven', '🌤️', 'The will above the world, and its law.', [['tribulationResistPct', 5], ['cultivationPct', 3]], 'Breaking through to a new realm'),
  d('primordial', 'cosmological', 'Primordial Dao', '🥚', 'Before heaven and earth were told apart.', [['maxQiFlat', 80], ['qiRegenFlat', 2], ['maxQiPct', 4], ['qiRegenPct', 4]], 'Secret realms'),
  d('origin', 'cosmological', 'Dao of Origin', '🌰', 'Where every road begins.', [['cultivationPct', 4], ['stabilityPct', 3]], 'Secret realms'),
  d('time', 'cosmological', 'Dao of Time', '⌛', 'The river every life is carried down, seen from its bank.', [['cultivationPct', 4], ['lifespanFlat', 40]], CONTEMPLATION),
  d('space', 'cosmological', 'Dao of Space', '🌌', 'Distance is a habit the world has. You can break it.', [['evasionFlat', 4], ['attackSpeedPct', 2], ['evasionPct', 3]], 'Travelling the world'),
  d('spacetime', 'cosmological', 'Dao of Spacetime', '🕳️', 'The river and its banks, one thing.', [['attackSpeedPct', 3], ['evasionFlat', 3], ['evasionPct', 2.5]], CONTEMPLATION),
  d('void', 'cosmological', 'Dao of the Void', '⚫', 'What is there when nothing is, and it is not nothing.', [['qiShieldFlat', 15], ['soulDefenseFlat', 5], ['qiShieldPct', 4], ['soulDefensePct', 3]], CONTEMPLATION),
  d('infinity', 'cosmological', 'Dao of Infinity', '➰', 'More, always, and no end to the more.', [['maxQiFlat', 100], ['maxHpPct', 2], ['maxQiPct', 4]], CONTEMPLATION),
  d('yin', 'cosmological', 'Dao of Yin', '🌘', 'The shade, the still, the receiving.', [['soulDefenseFlat', 5], ['qiRegenFlat', 2], ['soulDefensePct', 3], ['qiRegenPct', 3]], 'Meditating by night'),
  d('yang', 'cosmological', 'Dao of Yang', '🌔', 'The light, the moving, the giving.', [['attackPct', 3], ['hpRegenFlat', 3], ['hpRegenPct', 0.75]], 'Meditating by day'),
  d('taiji', 'cosmological', 'Dao of Yin–Yang', '☯️', 'The two turning about one centre, each the other’s root.', [['cultivationPct', 3], ['stabilityPct', 4]], CONTEMPLATION),
  d('sun', 'cosmological', 'Dao of the Sun', '🌞', 'The fire that lights every other.', [['attackPct', 3], ['maxHpPct', 2]], 'Meditating by day'),
  d('moon', 'cosmological', 'Dao of the Moon', '🌙', 'The borrowed light that rules the tides.', [['critChancePct', 2], ['evasionFlat', 3], ['evasionPct', 2.5]], 'Meditating by night'),
  d('star', 'cosmological', 'Dao of the Stars', '⭐', 'Ten thousand lamps, each a world away.', [['luckFlat', 3], ['insightPct', 3]], 'Attuning star mansions; divination'),
  d('constellation', 'cosmological', 'Dao of the Constellations', '🔭', 'The shapes the stars make, and what they mean.', [['lootChancePct', 4], ['luckFlat', 2]], 'Attuning star mansions'),
  d('gravity', 'cosmological', 'Dao of Gravity', '🪐', 'What holds everything to everything else.', [['physiqueFlat', 4], ['qiShieldFlat', 10], ['physiquePct', 4], ['qiShieldPct', 3]], CONTEMPLATION),
  d('celestialCycle', 'cosmological', 'Dao of the Celestial Cycle', '🔄', 'Seasons, ages, and the wheel of heaven.', [['cultivationPct', 3], ['hpRegenFlat', 2], ['hpRegenPct', 0.5]], CONTEMPLATION),
  d('world', 'cosmological', 'Dao of the World', '🌏', 'A world, held whole in the mind.', [['maxHpPct', 3], ['gatherYieldPct', 5]], CONTEMPLATION),
  d('astral', 'cosmological', 'Astral Dao', '🌠', 'The paths the spirit walks between the stars.', [['insightPct', 3], ['soulDefenseFlat', 4], ['soulDefensePct', 3]], CONTEMPLATION),
  d('tribulation', 'cosmological', 'Dao of Heavenly Tribulation', '🌩️', 'Heaven’s judgement, taken in and understood.', [['tribulationResistPct', 8], ['attackPct', 2]], 'Surviving tribulation bolts'),

  // ── Specialized ───────────────────────────────────────────────────
  d('sword', 'specialized', 'Dao of the Sword', '🗡️', 'One edge that cuts through all things.', [['attackPct', 2]], 'Slaying foes on the Jian path'),
  d('saber', 'specialized', 'Dao of the Saber', '🔪', 'One edge, and all the weight behind it.', [['critChancePct', 1]], 'Slaying foes on the Dao (saber) path'),
  d('spear', 'specialized', 'Dao of the Spear', '🔱', 'The straightest line between you and an end.', [['accuracyFlat', 3], ['accuracyPct', 2]], 'Slaying foes on the Qiang path'),
  d('bow', 'specialized', 'Dao of the Bow', '🏹', 'Drawn, held, and let go at the only moment.', [['attackSpeedPct', 1.5]], CONTEMPLATION),
  d('staff', 'specialized', 'Dao of the Staff', '🦯', 'A long reach and a firm stand.', [['qiShieldFlat', 6], ['qiShieldPct', 2]], 'Slaying foes on the Gun path'),
  // The Whip and the Fan joined the game's own Daos in roadmap stage 42, release 2 (the owner, 2026-11-15).
  d('whip', 'specialized', 'Dao of the Whip', '🪢', 'No line to block, and the crack at the end of it.', [['attackSpeedPct', 1], ['critChancePct', 0.5]], 'Slaying foes on the Bian path'),
  d('fan', 'specialized', 'Dao of the Fan', '🪭', 'Opened, a shield; closed, a blade; waved, the wind.', [['evasionFlat', 2], ['evasionPct', 1.5], ['maxQiPct', 1.5]], 'Slaying foes on the Shan path'),
  d('fist', 'specialized', 'Dao of the Fist', '👊', 'Nothing between you and the world but your hand.', [['attackPct', 1.5]], 'Slaying foes on the Quan path'),
  d('palm', 'specialized', 'Dao of the Palm', '🖐️', 'The open hand that strikes inward.', [['soulDefenseFlat', 2], ['soulDefensePct', 2]], CONTEMPLATION),
  d('shield', 'specialized', 'Dao of the Shield', '🛡️', 'What stands so that others need not.', [['qiShieldFlat', 10], ['qiShieldPct', 3]], CONTEMPLATION),
  d('alchemy', 'specialized', 'Dao of Alchemy', '⚗️', 'Ten thousand herbs, and one pill true to all of them.', [['craftQualityFlat', 0.5]], 'Alchemy'),
  d('forging', 'specialized', 'Dao of Forging', '⚒️', 'Fire, metal and patience, beaten into one.', [['preserveChancePct', 1.5]], 'Forging'),
  d('formation', 'specialized', 'Dao of Formations', '🔯', 'The world arranged to do what you ask of it.', [['stabilityPct', 2]], 'Formations; fighting with formations'),
  d('talisman', 'specialized', 'Dao of Talismans', '📃', 'A stroke of the brush that holds a storm.', [['craftQualityFlat', 0.4]], 'Talisman crafting'),
  d('medicine', 'specialized', 'Dao of Medicine', '🌼', 'Knowing what heals, and how much.', [['hpRegenFlat', 1.5], ['hpRegenPct', 0.5]], 'Herb gathering'),
  d('poison', 'specialized', 'Dao of Poison', '☠️', 'Knowing what harms, and how little.', [['toxicityThreshold', 3]], 'Slaying foes on the Poison path; the Myriad Venom Jungle'),
  d('beastTaming', 'specialized', 'Dao of Beast Taming', '🐾', 'Two minds, one will.', [['skillXpPct', 2]], 'Beast taming'),
  d('puppet', 'specialized', 'Dao of Puppetry', '🪆', 'A body given a borrowed will.', [['skillSpeedPct', 1.5]], 'Puppetry'),
  d('gu', 'specialized', 'Dao of Gu', '🐛', 'Lives kept inside your own, and fed.', [['skillXpPct', 1.5]], 'Feeding your Gu'),
  d('soul', 'specialized', 'Dao of the Soul', '👻', 'What looks out through your eyes.', [['soulDefenseFlat', 3], ['soulDefensePct', 2]], 'Slaying foes on the Soul path; tempering your sense; the Soul Valley'),
  d('blood', 'specialized', 'Dao of Blood', '🩸', 'The river inside, and its heat.', [['bloodQiGainPct', 4]], 'Tempering your body; the Battlefield of Fallen Gods'),
  d('strength', 'specialized', 'Dao of Body Refinement', '💪', 'The body is the vessel of the Dao.', [['maxHpPct', 2]], 'Tempering your body; slaying foes on the Quan path'),
  d('music', 'specialized', 'Dao of Music', '🎵', 'A note held true moves the qi that hears it.', [['stabilityPct', 1.5]], CONTEMPLATION),
  d('painting', 'specialized', 'Dao of Painting', '🎨', 'A mountain on silk, and the mountain moves.', [['insightPct', 1]], CONTEMPLATION),
  d('calligraphy', 'specialized', 'Dao of Calligraphy', '🖌️', 'A character that means what it says.', [['craftQualityFlat', 0.3]], 'Talisman crafting'),
  d('cooking', 'specialized', 'Dao of Cooking', '🍲', 'Fire, water and the right moment.', [['skillSpeedPct', 1.5]], 'Spirit cuisine'),
];

export const DAOS: Record<DaoId, DaoDef> = Object.fromEntries(LIST.map((x) => [x.id, x])) as Record<DaoId, DaoDef>;

/** Every Dao, by category in the list's order. */
export const ALL_DAO_ORDER: DaoId[] = LIST.map((x) => x.id);

/**
 * The eight that came first (Sword, Body Refinement, the five elements and Lightning): what the
 * unique Daos fuse from, and where insight with no Dao of its own goes when none has begun.
 */
export const DAO_ORDER: DaoId[] = ['sword', 'strength', 'metal', 'wood', 'water', 'fire', 'earth', 'lightning'];

export const daoCategory = (id: DaoId): DaoCategoryDef => DAO_CATEGORY_BY_ID[DAOS[id].category];

/** What meditating in each region teaches beyond your manual's element (systems/circulation.ts). */
export const REGION_DAOS: Record<string, DaoId[]> = {
  azureFoothills: ['wind', 'cloud'],
  blackwindMarsh: ['mist', 'rain'],
  emberWastes: ['magma', 'sand'],
  frostpeak: ['ice', 'snow'],
  leviathanCoast: ['water', 'cloud'],
  soulValley: ['darkness', 'soul'],
  venomJungle: ['poison', 'wood'],
  fallenBattlefield: ['blood', 'death'],
  willowmere: ['rain', 'wood'],
  redDust: ['earth', 'karma'],
  kunlun: ['stone', 'wind'],
  mirageSands: ['sand', 'illusion'],
  thousandIsles: ['water', 'freedom'],
  ghostlightFens: ['yin', 'mist'],
  cloudpiercer: ['heaven', 'cloud'],
  southernWilds: ['wood', 'beastTaming'],
};

/** What meditating by day teaches, and by night. */
export const DAY_DAOS: DaoId[] = ['light', 'sun', 'yang'];
export const NIGHT_DAOS: DaoId[] = ['darkness', 'moon', 'yin'];

/** The Dao of Samsara comes this much faster to contemplation for every life already lived. */
export const SAMSARA_PER_LIFE = 0.25;

/** The Daos of a category, in order. */
export const daosIn = (category: DaoCategory): DaoId[] => ALL_DAO_ORDER.filter((id) => DAOS[id].category === category);

export const DAO_LEVEL_NAMES = [
  'Unawakened',
  'Glimpse',
  'Initial Insight',
  'Minor Comprehension',
  'Major Comprehension',
  'Profound Insight',
  'Dao Seed',
  'Dao Intent',
  'Dao Domain',
  'Unity with the Dao',
];

export const MAX_DAO_LEVEL = 9;

/** Base comprehension chance to break INTO each level (index = target level). */
export const DAO_BREAKTHROUGH_CHANCE = [0, 0.9, 0.7, 0.5, 0.35, 0.25, 0.18, 0.12, 0.08, 0.05];
/** Dao Barriers: these levels cannot be broken without at least one catalyst. */
export const DAO_BARRIER_LEVELS = [3, 6, 9];
/**
 * Breaking through by itself (O_foR_LiL_olD; the owner: only the earlier levels): a Dao at its
 * bottleneck breaks into levels up to this one on its own once its chance is at least the share you
 * chose, with no catalyst. Never a Dao Barrier, and never the later levels, which stay a choice.
 */
export const DAO_AUTO_MAX_LEVEL = 5;
export const DAO_AUTO_THRESHOLDS = [0.9, 0.7, 0.5];
export const DAO_FAIL_INSIGHT_LOSS = 0.25;
export const DAO_CONFUSION_SEC = 600;

/** Comprehension inside a level runs 0 to 100. */
export const DAO_PERCENT_MAX = 100;

/**
 * Every tenth of a level pays out immediately, so a long climb is not a flat wait. A Dao at level 3
 * and 40% is worth 3.4 levels of its modifiers.
 */
export const DAO_TENTH = 10;

export function daoEffectiveLevel(level: number, percent: number): number {
  const tenths = Math.floor(Math.max(0, Math.min(DAO_PERCENT_MAX, percent)) / DAO_TENTH);
  return level + tenths / 10;
}

/** The bar for the next level of this Dao, by its category (DAO_CATEGORIES). */
export function daoInsightBar(id: DaoId, level: number): number {
  return daoCategory(id).bar(level);
}

/** The realm a level of this Dao opens at, by its category. */
export function daoLevelRealmReq(id: DaoId, level: number): number {
  return daoCategory(id).levelRealmReq[level] ?? 0;
}

/** Whether this Dao can be contemplated at all yet: its category open to your realm. */
export function daoOpen(realm: number, id: DaoId): boolean {
  return realm >= daoCategory(id).opensAt;
}

const OPEN_AT_REALM: DaoId[][] = [];

/** Every Dao whose category is open at this realm, in the Dao order. Kept, since every kill asks. */
export function openDaos(realm: number): readonly DaoId[] {
  return (OPEN_AT_REALM[realm] ??= ALL_DAO_ORDER.filter((id) => daoOpen(realm, id)));
}

/**
 * Your own Dao (the unique Daos, below) at the level each immortal realm asks before you may break
 * into it: taken and at its first level for Earth Immortal, one level more for each realm after, to
 * its ninth for Dao Ancestor. Each is already open to you in the realm below (UNIQUE_LEVEL_REALM_REQ).
 * Zero below the immortal realms.
 */
export function ownDaoRequirement(targetRealm: number): number {
  // One level more each immortal rank, to the most there is at Dao Ancestor; past it, no higher.
  return targetRealm >= GREAT_DAO_REALM ? Math.min(MAX_DAO_LEVEL, targetRealm - (GREAT_DAO_REALM - 1)) : 0;
}

/**
 * The other road through that gate (O_foR_LiL_olD; the owner, 2026-11-06): enough Daos at Unity stand in
 * for your own Dao. Three for its first level, and one more for each level after it, eleven at its ninth.
 */
export function unityInPlaceOfOwn(ownLevel: number): number {
  return ownLevel > 0 ? ownLevel + 2 : 0;
}

/**
 * Dao Mastery (the owner's design: in the immortal realms, the more Daos you master the stronger you
 * are). From Earth Immortal, every Dao at Unity, your own among them, adds to attack, vitality and
 * cultivation, each a little more than the last: 1% for the first, 0.05% more for each after, so
 * ten give 12.3% and all eighty-three about 254%. Mastering every Dao of a category adds that
 * category's own bonus as well (DAO_CATEGORIES, `set`).
 */
export const MASTERY_STEP_PCT = 1;
export const MASTERY_GROWTH_PCT = 0.05;
export const MASTERY_KEYS = ['attackPct', 'maxHpPct', 'cultivationPct'] as const;

export function masteryBonusPct(mastered: number): number {
  return Math.round((mastered * MASTERY_STEP_PCT + (MASTERY_GROWTH_PCT * mastered * (mastered - 1)) / 2) * 10) / 10;
}

export function daoLevelFromInsight(insight: number): number {
  let level = 0;
  while (level < MAX_DAO_LEVEL && insight >= insightForLevel(level + 1)) level++;
  return level;
}

export const CONTEMPLATION_BASE_PER_SEC = 1;
export const EPIPHANY_BASE_CHANCE_PER_SEC = 1 / 1800;
export const EPIPHANY_MULT = 40;

// ── Unique Daos (docs/SPEC.md, "Grades, unique Daos, and the price of help") ─────────────────────────────────────────────────
//
// Past Unity with the Dao, two Daos a cultivator has taken all the way fuse into one of their own:
// Fire and Wood become Ash and Rebirth, the Sword and Lightning the Heaven-Splitting Edge. A
// cultivator takes ONE, for the rest of that life (a new life chooses again), and climbs its own
// nine levels, each worth far more than a level of either Dao it came from. Its levels open only in
// the high realms, and it is fed by every insight the mastered Daos can no longer hold.

export interface UniqueDaoDef {
  id: string;
  name: string;
  /** Its name in brush. */
  han: string;
  /** The two Daos, both at level 9, it is fused from. */
  parents: [DaoId, DaoId];
  description: string;
  perLevel: Modifier[];
}

export const UNIQUE_DAOS: UniqueDaoDef[] = [
  { id: 'heavenSplitting', name: 'Dao of the Heaven-Splitting Edge', han: '裂天', parents: ['sword', 'lightning'], description: 'An edge that cuts the sky that judges you.', perLevel: [{ key: 'attackPct', value: 3 }, { key: 'critChancePct', value: 1.5 }, { key: 'tribulationResistPct', value: 3 }] },
  { id: 'myriadBlades', name: 'Dao of Myriad Blades Returning', han: '万剑', parents: ['sword', 'metal'], description: 'Ten thousand swords, and every one of them yours.', perLevel: [{ key: 'attackPct', value: 3 }, { key: 'critChancePct', value: 2 }, { key: 'swordIntentGainPct', value: 10 }] },
  { id: 'immovableMountain', name: 'Dao of the Immovable Mountain', han: '不动', parents: ['strength', 'earth'], description: 'The body becomes the mountain, and the mountain does not fall.', perLevel: [{ key: 'maxHpPct', value: 3 }, { key: 'physiqueFlat', value: 4 }, { key: 'qiShieldFlat', value: 8 }, { key: 'physiquePct', value: 3 }, { key: 'qiShieldPct', value: 3 }] },
  { id: 'burningBlood', name: 'Dao of Burning Blood', han: '焚血', parents: ['strength', 'fire'], description: 'Blood set alight and kept alight: every wound feeds the fire.', perLevel: [{ key: 'bloodQiGainPct', value: 8 }, { key: 'attackPct', value: 2 }, { key: 'maxHpPct', value: 2 }] },
  { id: 'endlessSpring', name: 'Dao of Endless Spring', han: '生生', parents: ['wood', 'water'], description: 'Life that returns faster than anything can take it.', perLevel: [{ key: 'hpRegenFlat', value: 3 }, { key: 'cultivationPct', value: 3 }, { key: 'lifespanFlat', value: 15 }, { key: 'hpRegenPct', value: 0.5 }] },
  { id: 'ashRebirth', name: 'Dao of Ash and Rebirth', han: '涅槃', parents: ['fire', 'wood'], description: 'What burns comes back, and comes back stronger.', perLevel: [{ key: 'maxHpPct', value: 2 }, { key: 'hpRegenFlat', value: 2 }, { key: 'preserveChancePct', value: 3 }, { key: 'hpRegenPct', value: 0.5 }] },
  { id: 'yinYang', name: 'Dao of Water and Fire', han: '水火', parents: ['water', 'fire'], description: 'Fire and water turning about one centre, each the other’s root.', perLevel: [{ key: 'cultivationPct', value: 4 }, { key: 'stabilityPct', value: 4 }, { key: 'insightPct', value: 3 }] },
  { id: 'coldMoon', name: 'Dao of the Cold Moon', han: '寒月', parents: ['metal', 'water'], description: 'A blade of moonlight: clear, cold, and exactly where it means to be.', perLevel: [{ key: 'critChancePct', value: 1.5 }, { key: 'soulDefenseFlat', value: 4 }, { key: 'qiRegenFlat', value: 1 }, { key: 'soulDefensePct', value: 3 }, { key: 'qiRegenPct', value: 3 }] },
  { id: 'goldAndStone', name: 'Dao of Gold and Stone', han: '金石', parents: ['earth', 'metal'], description: 'Every vein in the earth answers you, and gives up what it holds.', perLevel: [{ key: 'gatherYieldPct', value: 5 }, { key: 'preserveChancePct', value: 2 }, { key: 'physiqueFlat', value: 3 }, { key: 'physiquePct', value: 3 }] },
  // Lightning and the Spear (players, 2026-11-21): a thrust that arrives as the bolt does.
  { id: 'thunderSpear', name: 'Dao of the Thunder-Piercing Spear', han: '雷枪', parents: ['spear', 'lightning'], description: 'A thrust that arrives with the bolt, before the guard can rise.', perLevel: [{ key: 'attackPct', value: 2.5 }, { key: 'attackSpeedPct', value: 1.5 }, { key: 'critChancePct', value: 1 }] },
  { id: 'tribulationFire', name: 'Dao of Heavenly Tribulation Fire', han: '劫火', parents: ['lightning', 'fire'], description: 'The fire heaven throws at you, taken in and thrown back.', perLevel: [{ key: 'tribulationResistPct', value: 6 }, { key: 'attackPct', value: 2.5 }] },
  { id: 'boundlessSea', name: 'Dao of the Boundless Sea', han: '沧海', parents: ['water', 'earth'], description: 'Qi as deep as the sea and as hard to empty.', perLevel: [{ key: 'maxQiFlat', value: 60 }, { key: 'qiRegenFlat', value: 1.5 }, { key: 'qiShieldFlat', value: 10 }, { key: 'maxQiPct', value: 3 }, { key: 'qiRegenPct', value: 3 }, { key: 'qiShieldPct', value: 3 }] },
  { id: 'myriadGrowth', name: 'Dao of Myriad Growth', han: '万物', parents: ['wood', 'earth'], description: 'Everything that grows grows for you, and grows well.', perLevel: [{ key: 'farmingSpeedPct', value: 8 }, { key: 'gatherYieldPct', value: 4 }, { key: 'craftQualityFlat', value: 1 }] },
];

export const UNIQUE_DAO_BY_ID: Record<string, UniqueDaoDef> = Object.fromEntries(UNIQUE_DAOS.map((d) => [d.id, d]));

/** Each unique level is three times the insight of the same level of an ordinary Dao. */
export const UNIQUE_INSIGHT_MULT = 3;

/** The realm each unique level opens at (index = target level): Void Refinement to Immortal Venerate. */
export const UNIQUE_LEVEL_REALM_REQ = [0, 6, 7, 8, 9, 10, 11, 12, 14, 16];

/** Chance to break into each unique level, before luck and Dao Heart. */
export const UNIQUE_BREAKTHROUGH_CHANCE = [0, 0.6, 0.5, 0.4, 0.3, 0.25, 0.2, 0.15, 0.1, 0.08];

export const UNIQUE_LEVEL_NAMES = [
  'Fused',
  'First Understanding',
  'Settled Understanding',
  'Deep Understanding',
  'Own Principle',
  'Principle Made Law',
  'Law Made Domain',
  'Domain Without Edge',
  'Heaven Answers',
  'Your Dao',
];
