import type { BaseElement, Modifier } from './types';

/** The eight Daos of the mortal realms. */
export type BaseDaoId = 'sword' | 'strength' | 'metal' | 'wood' | 'water' | 'fire' | 'earth' | 'lightning';
/** The Great Daos that open in the immortal realms (below, GREAT_DAO_ORDER). */
export type GreatDaoId = 'space' | 'time' | 'karma' | 'lifeDeath' | 'void' | 'illusion' | 'wind' | 'ice';
export type DaoId = BaseDaoId | GreatDaoId;

export interface DaoDef {
  id: DaoId;
  name: string;
  icon: string;
  element: BaseElement | null;
  description: string;
  perLevel: Modifier[];
  passiveSource: string;
  /** One of the Great Daos of the immortal realms: slower, and open only from GREAT_DAO_REALM. */
  great?: true;
}

/** How a Great Dao grows: by contemplation alone. */
const GREAT_PASSIVE = 'Contemplation alone, from Earth Immortal: nothing else in the world teaches it';

export const DAOS: Record<DaoId, DaoDef> = {
  sword: { id: 'sword', name: 'Dao of the Sword', icon: '🗡️', element: null, description: 'One edge that cuts through all things.', perLevel: [{ key: 'attackPct', value: 2 }], passiveSource: 'Slaying foes on the Sword path' },
  strength: { id: 'strength', name: 'Dao of Strength', icon: '💪', element: null, description: 'The body is the vessel of the Dao.', perLevel: [{ key: 'maxHpPct', value: 2 }], passiveSource: 'Slaying foes on the Body path' },
  metal: { id: 'metal', name: 'Dao of Metal', icon: '⚔️', element: 'metal', description: 'Sharpness, severance, righteousness.', perLevel: [{ key: 'critChancePct', value: 1 }], passiveSource: 'Mining; circulating Metal qi' },
  wood: { id: 'wood', name: 'Dao of Wood', icon: '🌿', element: 'wood', description: 'Growth that cannot be stopped.', perLevel: [{ key: 'gatherYieldPct', value: 3 }], passiveSource: 'Herb gathering; circulating Wood qi' },
  water: { id: 'water', name: 'Dao of Water', icon: '💧', element: 'water', description: 'The softest thing overcomes the hardest.', perLevel: [{ key: 'qiRegenFlat', value: 0.5 }], passiveSource: 'Circulating Water qi' },
  fire: { id: 'fire', name: 'Dao of Fire', icon: '🔥', element: 'fire', description: 'Refinement through destruction.', perLevel: [{ key: 'preserveChancePct', value: 2 }], passiveSource: 'Alchemy; circulating Fire qi' },
  earth: { id: 'earth', name: 'Dao of Earth', icon: '⛰️', element: 'earth', description: 'The mountain does not move.', perLevel: [{ key: 'physiqueFlat', value: 2 }], passiveSource: 'Mining; circulating Earth qi' },
  lightning: { id: 'lightning', name: 'Dao of Lightning', icon: '⚡', element: null, description: 'The punishment of heaven, understood.', perLevel: [{ key: 'tribulationResistPct', value: 4 }], passiveSource: 'Surviving tribulation bolts' },
  // The Great Daos (Roadmap stage 4, the owner's design: "the three thousand Daos"). An immortal
  // looks up from the eight and sees how many more there are. Each is comprehended only by
  // contemplation, slowly (GREAT_BAR_BASE), its levels opening one realm at a time.
  space: { id: 'space', name: 'Dao of Space', icon: '🌌', element: null, description: 'Distance is a habit the world has. You can break it.', perLevel: [{ key: 'evasionFlat', value: 4 }, { key: 'attackSpeedPct', value: 2 }], passiveSource: GREAT_PASSIVE, great: true },
  time: { id: 'time', name: 'Dao of Time', icon: '⏳', element: null, description: 'The river every life is carried down, seen from its bank.', perLevel: [{ key: 'cultivationPct', value: 4 }, { key: 'lifespanFlat', value: 40 }], passiveSource: GREAT_PASSIVE, great: true },
  karma: { id: 'karma', name: 'Dao of Karma', icon: '☸️', element: null, description: 'Every deed is a thread, and every thread is pulled.', perLevel: [{ key: 'luckFlat', value: 2 }, { key: 'lootChancePct', value: 3 }], passiveSource: GREAT_PASSIVE, great: true },
  lifeDeath: { id: 'lifeDeath', name: 'Dao of Life and Death', icon: '🌗', element: null, description: 'The door both ways, and the hand on its latch.', perLevel: [{ key: 'lifestealPct', value: 1.5 }, { key: 'maxHpPct', value: 3 }], passiveSource: GREAT_PASSIVE, great: true },
  void: { id: 'void', name: 'Dao of the Void', icon: '🕳️', element: null, description: 'What is there when nothing is, and it is not nothing.', perLevel: [{ key: 'qiShieldFlat', value: 15 }, { key: 'soulDefenseFlat', value: 5 }], passiveSource: GREAT_PASSIVE, great: true },
  illusion: { id: 'illusion', name: 'Dao of Illusion', icon: '🎭', element: null, description: 'The world is what it is believed to be. Be believed.', perLevel: [{ key: 'evasionFlat', value: 3 }, { key: 'critChancePct', value: 1.5 }], passiveSource: GREAT_PASSIVE, great: true },
  wind: { id: 'wind', name: 'Dao of Wind', icon: '🌪️', element: null, description: 'Nowhere to stand, and so everywhere to go.', perLevel: [{ key: 'attackSpeedPct', value: 3 }, { key: 'accuracyFlat', value: 3 }], passiveSource: GREAT_PASSIVE, great: true },
  ice: { id: 'ice', name: 'Dao of Ice', icon: '❄️', element: null, description: 'Stillness made sharp enough to cut.', perLevel: [{ key: 'qiRegenFlat', value: 2 }, { key: 'attackPct', value: 2 }], passiveSource: GREAT_PASSIVE, great: true },
};

/** The eight Daos of the mortal realms, in their order. Passive insight feeds only these. */
export const DAO_ORDER: DaoId[] = ['sword', 'strength', 'metal', 'wood', 'water', 'fire', 'earth', 'lightning'];

/** The Great Daos, in their order (data above). */
export const GREAT_DAO_ORDER: DaoId[] = ['space', 'time', 'karma', 'lifeDeath', 'void', 'illusion', 'wind', 'ice'];

/** Every Dao, the eight first. */
export const ALL_DAO_ORDER: DaoId[] = [...DAO_ORDER, ...GREAT_DAO_ORDER];

/** The realm the Great Daos open at: Earth Immortal. */
export const GREAT_DAO_REALM = 9;

/**
 * A Great Dao's bar: GREAT_BAR_BASE insight for its first level, GREAT_BAR_GROWTH times more for
 * each after. Paced against the eight, whose last level takes about a day and a half of
 * contemplation in the realm it opens: at Earth Immortal the first level takes about half a day,
 * the ninth, at Dao Ancestor, about a week, and all nine about three weeks (at luck 50, before any
 * insight bonus). A multiple of the eight's own bars was tried first and was over in a minute.
 */
export const GREAT_BAR_BASE = 400_000;
export const GREAT_BAR_GROWTH = 1.5;

/** The realm each Great Dao level opens at (index = target level): Earth Immortal to Dao Ancestor. */
export const GREAT_LEVEL_REALM_REQ = [0, 9, 10, 11, 12, 13, 14, 15, 16, 17];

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
export const DAO_FAIL_INSIGHT_LOSS = 0.25;
export const DAO_CONFUSION_SEC = 600;

/**
 * The realm you must have reached before a Dao level will open to you (index = target level).
 * Comprehension is not something you can simply grind: a Foundation Establishment cultivator can
 * understand a great deal, but the Dao Seed is not available to them at any price.
 */
export const DAO_LEVEL_REALM_REQ = [0, 0, 0, 1, 2, 2, 3, 4, 5, 6];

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

/** Insight needed to fill the bar for the NEXT level from `level`. */
export function insightToNext(level: number): number {
  return insightForLevel(level + 1) - insightForLevel(level);
}

/** The bar for the next level of this Dao: a Great Dao's its own (GREAT_BAR_BASE above). */
export function daoInsightBar(id: DaoId, level: number): number {
  return DAOS[id].great ? GREAT_BAR_BASE * Math.pow(GREAT_BAR_GROWTH, level) : insightToNext(level);
}

/** The realm a level of this Dao opens at. */
export function daoLevelRealmReq(id: DaoId, level: number): number {
  return (DAOS[id].great ? GREAT_LEVEL_REALM_REQ : DAO_LEVEL_REALM_REQ)[level] ?? 0;
}

/**
 * Your own Dao (the unique Daos, below) at the level each immortal realm asks before you may break
 * into it: taken and at its first level for Earth Immortal, one level more for each realm after, to
 * its ninth for Dao Ancestor. Each is already open to you in the realm below (UNIQUE_LEVEL_REALM_REQ).
 * Zero below the immortal realms.
 */
export function ownDaoRequirement(targetRealm: number): number {
  return targetRealm >= GREAT_DAO_REALM ? targetRealm - (GREAT_DAO_REALM - 1) : 0;
}

/**
 * Dao Mastery (the owner's design: in the immortal realms, the more Daos you master the stronger you
 * are). From Earth Immortal, every Dao at Unity, your own among them, adds to attack, vitality and
 * cultivation, each one more than the last: the first 1%, the second 2% more, and so on, so n
 * mastered Daos give n(n + 1)/2 %. All seventeen: +153%.
 */
export const MASTERY_STEP_PCT = 1;
export const MASTERY_KEYS = ['attackPct', 'maxHpPct', 'cultivationPct'] as const;

export function masteryBonusPct(mastered: number): number {
  return ((mastered * (mastered + 1)) / 2) * MASTERY_STEP_PCT;
}

/** Total insight needed to reach `level`. */
export function insightForLevel(level: number): number {
  if (level <= 0) return 0;
  return (120 * (Math.pow(3, level) - 1)) / 2;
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
  { id: 'immovableMountain', name: 'Dao of the Immovable Mountain', han: '不动', parents: ['strength', 'earth'], description: 'The body becomes the mountain, and the mountain does not fall.', perLevel: [{ key: 'maxHpPct', value: 3 }, { key: 'physiqueFlat', value: 4 }, { key: 'qiShieldFlat', value: 8 }] },
  { id: 'burningBlood', name: 'Dao of Burning Blood', han: '焚血', parents: ['strength', 'fire'], description: 'Blood set alight and kept alight: every wound feeds the fire.', perLevel: [{ key: 'bloodQiGainPct', value: 8 }, { key: 'attackPct', value: 2 }, { key: 'maxHpPct', value: 2 }] },
  { id: 'endlessSpring', name: 'Dao of Endless Spring', han: '生生', parents: ['wood', 'water'], description: 'Life that returns faster than anything can take it.', perLevel: [{ key: 'hpRegenFlat', value: 3 }, { key: 'cultivationPct', value: 3 }, { key: 'lifespanFlat', value: 15 }] },
  { id: 'ashRebirth', name: 'Dao of Ash and Rebirth', han: '涅槃', parents: ['fire', 'wood'], description: 'What burns comes back, and comes back stronger.', perLevel: [{ key: 'maxHpPct', value: 2 }, { key: 'hpRegenFlat', value: 2 }, { key: 'preserveChancePct', value: 3 }] },
  { id: 'yinYang', name: 'Dao of Yin and Yang', han: '阴阳', parents: ['water', 'fire'], description: 'Fire and water turning about one centre, each the other’s root.', perLevel: [{ key: 'cultivationPct', value: 4 }, { key: 'stabilityPct', value: 4 }, { key: 'insightPct', value: 3 }] },
  { id: 'coldMoon', name: 'Dao of the Cold Moon', han: '寒月', parents: ['metal', 'water'], description: 'A blade of moonlight: clear, cold, and exactly where it means to be.', perLevel: [{ key: 'critChancePct', value: 1.5 }, { key: 'soulDefenseFlat', value: 4 }, { key: 'qiRegenFlat', value: 1 }] },
  { id: 'goldAndStone', name: 'Dao of Gold and Stone', han: '金石', parents: ['earth', 'metal'], description: 'Every vein in the earth answers you, and gives up what it holds.', perLevel: [{ key: 'gatherYieldPct', value: 5 }, { key: 'preserveChancePct', value: 2 }, { key: 'physiqueFlat', value: 3 }] },
  { id: 'tribulationFire', name: 'Dao of Heavenly Tribulation Fire', han: '劫火', parents: ['lightning', 'fire'], description: 'The fire heaven throws at you, taken in and thrown back.', perLevel: [{ key: 'tribulationResistPct', value: 6 }, { key: 'attackPct', value: 2.5 }] },
  { id: 'boundlessSea', name: 'Dao of the Boundless Sea', han: '沧海', parents: ['water', 'earth'], description: 'Qi as deep as the sea and as hard to empty.', perLevel: [{ key: 'maxQiFlat', value: 60 }, { key: 'qiRegenFlat', value: 1.5 }, { key: 'qiShieldFlat', value: 10 }] },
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
