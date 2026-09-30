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
 * Four rungs spread across the six-colour ramp, so the steps are visibly apart. Pills and gear
 * deliberately share the ladder: a Peak-Grade pill and a Flawless sword are the same colour
 * because they are the same thing - the top of a four-step quality scale.
 */
export const PILL_GRADES: GradeDef[] = [
  { id: 'low', suffix: '_low', name: 'Low-Grade', mult: 0.8, toxicity: 1.3, sellMult: 0.6, color: rank(0, 4) },
  { id: 'mid', suffix: '', name: 'Mid-Grade', mult: 1, toxicity: 1, sellMult: 1, color: rank(1, 4) },
  { id: 'high', suffix: '_high', name: 'High-Grade', mult: 1.25, toxicity: 0.8, sellMult: 1.8, color: rank(2, 4) },
  { id: 'peak', suffix: '_peak', name: 'Peak-Grade', mult: 1.5, toxicity: 0.6, sellMult: 3, color: rank(3, 4) },
];

export const EQUIP_GRADES: GradeDef[] = [
  { id: 'common', suffix: '', name: 'Common', mult: 1, toxicity: 1, sellMult: 1, color: rank(0, 4) },
  { id: 'fine', suffix: '_fine', name: 'Fine', mult: 1.15, toxicity: 1, sellMult: 1.6, color: rank(1, 4) },
  { id: 'superior', suffix: '_superior', name: 'Superior', mult: 1.3, toxicity: 1, sellMult: 2.5, color: rank(2, 4) },
  { id: 'flawless', suffix: '_flawless', name: 'Flawless', mult: 1.5, toxicity: 1, sellMult: 4, color: rank(3, 4) },
];

/** Score thresholds for tiers 1, 2 and 3. */
export const QUALITY_THRESHOLDS = [40, 65, 85];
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
};

export const RUINED_OUTPUT = 'pill_dregs';

// Refinement runes on equipment slots.
export const MAX_REFINEMENT = 9;
export const REFINE_BONUS_PER_LEVEL = 0.08;
export const REFINE_CHANCE = [0.95, 0.9, 0.8, 0.7, 0.55, 0.4, 0.3, 0.2, 0.12];
export const REFINE_DROP_FROM = 5;
export const REFINING_STONE = 'refining_stone';

export function refineCost(level: number): { stones: number; refiningStones: number } {
  return { stones: 25 * (level + 1) * (level + 1), refiningStones: level + 1 };
}
