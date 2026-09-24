import type { BaseElement, Modifier } from './types';

export type DaoId = 'sword' | 'strength' | 'metal' | 'wood' | 'water' | 'fire' | 'earth' | 'lightning';

export interface DaoDef {
  id: DaoId;
  name: string;
  icon: string;
  element: BaseElement | null;
  description: string;
  perLevel: Modifier[];
  passiveSource: string;
}

export const DAOS: Record<DaoId, DaoDef> = {
  sword: { id: 'sword', name: 'Dao of the Sword', icon: '🗡️', element: null, description: 'One edge that cuts through all things.', perLevel: [{ key: 'attackPct', value: 2 }], passiveSource: 'Slaying foes on the Sword path' },
  strength: { id: 'strength', name: 'Dao of Strength', icon: '💪', element: null, description: 'The body is the vessel of the Dao.', perLevel: [{ key: 'maxHpPct', value: 2 }], passiveSource: 'Slaying foes on the Body path' },
  metal: { id: 'metal', name: 'Dao of Metal', icon: '⚔️', element: 'metal', description: 'Sharpness, severance, righteousness.', perLevel: [{ key: 'critChancePct', value: 1 }], passiveSource: 'Mining; circulating Metal qi' },
  wood: { id: 'wood', name: 'Dao of Wood', icon: '🌿', element: 'wood', description: 'Growth that cannot be stopped.', perLevel: [{ key: 'gatherYieldPct', value: 3 }], passiveSource: 'Herb gathering; circulating Wood qi' },
  water: { id: 'water', name: 'Dao of Water', icon: '💧', element: 'water', description: 'The softest thing overcomes the hardest.', perLevel: [{ key: 'qiRegenFlat', value: 0.5 }], passiveSource: 'Circulating Water qi' },
  fire: { id: 'fire', name: 'Dao of Fire', icon: '🔥', element: 'fire', description: 'Refinement through destruction.', perLevel: [{ key: 'preserveChancePct', value: 2 }], passiveSource: 'Alchemy; circulating Fire qi' },
  earth: { id: 'earth', name: 'Dao of Earth', icon: '⛰️', element: 'earth', description: 'The mountain does not move.', perLevel: [{ key: 'physiqueFlat', value: 2 }], passiveSource: 'Mining; circulating Earth qi' },
  lightning: { id: 'lightning', name: 'Dao of Lightning', icon: '⚡', element: null, description: 'The punishment of heaven, understood.', perLevel: [{ key: 'tribulationResistPct', value: 4 }], passiveSource: 'Surviving tribulation bolts' },
};

export const DAO_ORDER: DaoId[] = ['sword', 'strength', 'metal', 'wood', 'water', 'fire', 'earth', 'lightning'];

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
