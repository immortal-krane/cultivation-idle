import { rank } from './palette';
import type { SkillId, ToolKind } from './types';

// Craft quality, fire modes and refinement runes. See docs/SPEC.md (M2) §2–3.

export interface GradeDef {
  id: string;
  /** Item id suffix ('' = the base item). */
  suffix: string;
  name: string;
  mult: number;
  toxicity: number;
  sellMult: number;
  color: string;
}

/**
 * Index = quality tier (0..3).
 *
 * Five rungs spread across the six-colour ramp, so the steps are visibly apart. Pills and gear
 * deliberately share the ladder: a Peak-Grade pill and a Flawless sword are the same colour
 * because they are the same thing - the top of a four-step quality scale.
 */
export const PILL_GRADES: GradeDef[] = [
  { id: 'low', suffix: '_low', name: 'Low-Grade', mult: 0.8, toxicity: 1.3, sellMult: 0.6, color: rank(0, 5) },
  { id: 'mid', suffix: '', name: 'Mid-Grade', mult: 1, toxicity: 1, sellMult: 1, color: rank(1, 5) },
  { id: 'high', suffix: '_high', name: 'High-Grade', mult: 1.25, toxicity: 0.8, sellMult: 1.8, color: rank(2, 5) },
  { id: 'peak', suffix: '_peak', name: 'Peak-Grade', mult: 1.5, toxicity: 0.6, sellMult: 3, color: rank(3, 5) },
  // Past Peak (the owner's promise; the Professions pass, 2026-10-19): a master's best work, with a top
  // furnace and flame, a mastered recipe and some luck. No shop sells it.
  { id: 'heaven', suffix: '_heaven', name: 'Heaven-Grade', mult: 1.8, toxicity: 0.45, sellMult: 5, color: rank(4, 5) },
];

export const EQUIP_GRADES: GradeDef[] = [
  { id: 'common', suffix: '', name: 'Common', mult: 1, toxicity: 1, sellMult: 1, color: rank(0, 5) },
  { id: 'fine', suffix: '_fine', name: 'Fine', mult: 1.15, toxicity: 1, sellMult: 1.6, color: rank(1, 5) },
  { id: 'superior', suffix: '_superior', name: 'Superior', mult: 1.3, toxicity: 1, sellMult: 2.5, color: rank(2, 5) },
  { id: 'flawless', suffix: '_flawless', name: 'Flawless', mult: 1.5, toxicity: 1, sellMult: 4, color: rank(3, 5) },
  { id: 'mythic', suffix: '_mythic', name: 'Mythic', mult: 1.75, toxicity: 1, sellMult: 6.5, color: rank(4, 5) },
];

/**
 * Talismans, arrays, dishes and puppets (Stage 15, "Masters of every craft"): the same five rungs as
 * gear, the plain one the item as it always was, each better one stronger by the same share.
 */
export const CRAFT_GRADES: GradeDef[] = [
  { id: 'plain', suffix: '', name: 'Plain', mult: 1, toxicity: 1, sellMult: 1, color: rank(0, 5) },
  { id: 'fine', suffix: '_fine', name: 'Fine', mult: 1.15, toxicity: 1, sellMult: 1.6, color: rank(1, 5) },
  { id: 'exquisite', suffix: '_exquisite', name: 'Exquisite', mult: 1.3, toxicity: 1, sellMult: 2.5, color: rank(2, 5) },
  { id: 'masterwork', suffix: '_masterwork', name: 'Masterwork', mult: 1.5, toxicity: 1, sellMult: 4, color: rank(3, 5) },
  { id: 'heavenMade', suffix: '_heavenmade', name: 'Heaven-Made', mult: 1.75, toxicity: 1, sellMult: 6.5, color: rank(4, 5) },
];

/**
 * A grade above the top (roadmap stage 58): only a masterpiece reaches it (engine/systems/fineCraft.ts),
 * never a quality roll. Kept off the five-rung ladders above, so every ladder still reads low to high
 * in its own colours; it is a mark like a named weapon's, in the top colour.
 */
export const MASTERPIECE_GRADES = {
  pill: { id: 'masterpiece', suffix: '_masterpiece', name: 'Masterpiece', mult: 2.1, toxicity: 0.35, sellMult: 9, color: rank(4, 5) },
  equip: { id: 'masterpiece', suffix: '_masterpiece', name: 'Masterpiece', mult: 2, toxicity: 1, sellMult: 9, color: rank(4, 5) },
  craft: { id: 'masterpiece', suffix: '_masterpiece', name: 'Masterpiece', mult: 2, toxicity: 1, sellMult: 9, color: rank(4, 5) },
} satisfies Record<string, GradeDef>;

/**
 * Score thresholds for tiers 1 to 4. The fourth, past Peak, sits where a maxed crafter with the best
 * furnace and flame on a gentle fire reaches it about two times in three, and steady fire one in three.
 */
export const QUALITY_THRESHOLDS = [40, 65, 85, 150];

/** Every profession level is worth a little in its own work (XjoeCZ; farming already did this). */
export const LEVEL_SPEED_PCT = 0.2;
export const LEVEL_YIELD_PCT = 0.2;
export const LEVEL_QUALITY = 0.05;
/** At this much comprehension of a recipe it is made two at a time (XjoeCZ: ways to work faster). */
export const MASTERED_COMPREHENSION = 50;
/** A craft in the queue (systems/activityQueue.ts) is made at most this many times. */
export const CRAFT_JOB_MAX = 9999;
export const QUALITY_BASE = 30;

export type FireMode = 'gentle' | 'steady' | 'fierce';

export const FIRE_MODES: Record<FireMode, { name: string; quality: number; timeMult: number; ruinChance: number; description: string }> = {
  gentle: { name: 'Gentle', quality: 12, timeMult: 1.35, ruinChance: 0, description: 'Low, even heat. Slow but refined.' },
  steady: { name: 'Steady', quality: 0, timeMult: 1, ruinChance: 0, description: 'The heat most masters keep.' },
  fierce: { name: 'Fierce', quality: -12, timeMult: 0.7, ruinChance: 0.15, description: 'Roaring heat. Fast, crude, and batches may be ruined.' },
};

/** Which crafts roll quality, and which tool they use. */
export const QUALITY_SKILLS: Partial<Record<SkillId, ToolKind>> = {
  alchemy: 'furnace',
  forging: 'hammer',
  talismans: 'brush',
  formations: 'compass',
  cuisine: 'wok',
  puppetry: 'knife',
};

/**
 * The crafts worked over a fire, which a flame helps. The others (a brush, a compass, a knife) have
 * no flame to add, so their own tools count for as much as a furnace and a flame together, and the
 * pace of the work stands where the fire's heat does.
 */
export const FIRE_SKILLS = new Set<SkillId>(['alchemy', 'forging', 'cuisine']);

/** The fire modes as a craft without a fire names them: the pace of the work. */
export const PACE_NAMES: Record<FireMode, { name: string; description: string }> = {
  gentle: { name: 'Careful', description: 'Every stroke checked twice. Slow but refined.' },
  steady: { name: 'Steady', description: 'The pace most masters keep.' },
  fierce: { name: 'Hurried', description: 'Fast and rough, and a batch may be spoiled.' },
};

/** The grades a craft's work comes out in: pills, gear, or the other crafts' ladder. */
export function gradesForSkill(skill: SkillId): GradeDef[] {
  return skill === 'alchemy' ? PILL_GRADES : skill === 'forging' ? EQUIP_GRADES : CRAFT_GRADES;
}

/** A fire mode's name for this craft: the heat over a fire, the pace at a bench. */
export function modeName(skill: SkillId, mode: FireMode): string {
  return FIRE_SKILLS.has(skill) ? FIRE_MODES[mode].name : PACE_NAMES[mode].name;
}

export const RUINED_OUTPUT = 'pill_dregs';

// Refinement runes on equipment slots.
// Past +9 (ElOP: more refinement), six more runes to +15, each as strong as the first nine and far
// harder to make hold: the chance falls to a few in a hundred before a forger's level, and a failure
// still drops a level. Each wants twice the refining stones and ten times the spirit stones.
export const MAX_REFINEMENT = 15;
export const REFINE_BONUS_PER_LEVEL = 0.08;
export const REFINE_CHANCE = [0.95, 0.9, 0.8, 0.7, 0.55, 0.4, 0.3, 0.2, 0.12, 0.09, 0.07, 0.05, 0.04, 0.03, 0.02];
export const REFINE_DROP_FROM = 5;
/** The first of the deep runes, past the old ceiling of +9. */
export const DEEP_REFINEMENT = 9;
export const REFINING_STONE = 'refining_stone';

export function refineCost(level: number): { stones: number; refiningStones: number } {
  const deep = level >= DEEP_REFINEMENT;
  return { stones: 25 * (level + 1) * (level + 1) * (deep ? 10 : 1), refiningStones: (level + 1) * (deep ? 2 : 1) };
}
