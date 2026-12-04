import type { Modifier } from './types';

// Before and after the fight (roadmap stage 61, Release 2; docs/STAGE-61-FIGHTS-PLAN.md): the pressure
// of a greater realm, holding back against a lesser foe, a dangerous foe sensed before it comes, and
// wounds that outlast a fight. engine/systems/aroundFights.ts reads these.

// ── The pressure of a greater realm ───────────────────────────────

/** Seconds a foe a realm above you presses on you as the fight begins, for each realm between (to three). */
export const PRESSURE_SEC_PER_REALM = 3;
export const PRESSURE_MAX_REALMS = 3;
/** While pressed, your strikes and your arts' cooldowns run at this share of their pace. */
export const PRESSURE_PACE = 0.6;
/** A Dao Heart at this or above shrugs the pressure off; at the floor and below, it is felt whole. */
export const PRESSURE_HEART_SHRUG = 90;
export const PRESSURE_HEART_FLOOR = 30;

// ── Holding back ──────────────────────────────────────────────────

/**
 * Held back, you fight a lesser foe at its measure: a little stronger than it, as one of its own realm
 * at the peak would be. Your blows land for less and its blows on you count for more, by the same
 * share, so the fight is about as long and as close as a fair one.
 */
export const HOLD_EDGE = 1.5;
/** A win held back teaches more insight, and a rare drop comes more often. Never more spirit stones. */
export const HOLD_INSIGHT_MULT = 2;
export const HOLD_RARE_MULT = 2;

// ── Sensing danger ────────────────────────────────────────────────

/**
 * Your Spiritual Sense against what a cultivator of the foe's realm has from realm alone (sense.ts,
 * senseMargin): at this margin or more, a dangerous foe is felt a moment before it comes.
 */
export const SENSE_DANGER_MARGIN = 0;
/** Seconds its first blow is held back, felt coming. */
export const SENSE_DANGER_HOLD_SEC = 2;

// ── Wounds that outlast a fight ───────────────────────────────────

export type WoundId = 'poisoned' | 'coldQi' | 'crackedMeridians' | 'soulScar';

export interface WoundDef {
  id: WoundId;
  name: string;
  icon: string;
  /** What it slows, in a few words. */
  slows: string;
  modifiers: Modifier[];
  /** The pills made by Alchemy that end it (data/items.ts, pill.cleanse). */
  pills: string[];
}

/** A wound from a fight lost heals in this many seconds; resting heals it faster. */
export const WOUND_SEC = 3 * 3600;
/** A fight won at death's door leaves a lighter one. */
export const WOUND_NARROW_SEC = 1.5 * 3600;
/** Meditating, in seclusion or idle, a wound heals this much faster. */
export const WOUND_REST_MULT = 2;
/** Poisoned: this share of the vitality that returns by itself, at rest or in a fight. */
export const POISON_HEAL_SHARE = 0.5;
/** Cracked meridians: arts cost this much more qi. */
export const CRACKED_COST_PCT = 25;
/** A soul scar: Spiritual Sense lowered by this share. */
export const SOUL_SCAR_SENSE_PCT = 15;
/** A town doctor's fee, by realm: spirit stones for every wound at once. */
export const doctorFee = (realm: number) => Math.round(15 * Math.pow(3, realm));

export const WOUNDS: Record<WoundId, WoundDef> = {
  poisoned: { id: 'poisoned', name: 'Poisoned', icon: '🧪', slows: 'vitality returns half as fast', modifiers: [], pills: ['body_tempering_pill'] },
  coldQi: { id: 'coldQi', name: 'Cold Qi', icon: '❄️', slows: 'qi gathers a quarter slower', modifiers: [{ key: 'qiRegenPct', value: -25 }], pills: ['spirit_condensing_pill'] },
  crackedMeridians: { id: 'crackedMeridians', name: 'Cracked Meridians', icon: '💢', slows: `arts cost ${CRACKED_COST_PCT}% more qi`, modifiers: [], pills: ['meridian_mending_pill', 'blood_jade_rebirth_pill'] },
  soulScar: { id: 'soulScar', name: 'Soul Scar', icon: '👁️', slows: `Spiritual Sense ${SOUL_SCAR_SENSE_PCT}% lower`, modifiers: [], pills: ['still_soul_pill'] },
};

export const WOUND_IDS = Object.keys(WOUNDS) as WoundId[];

/** The wound a foe leaves: a soul blow scars the soul, water and ice chill the qi, wood poisons, the rest crack meridians. */
export function woundFrom(foe: { damageType: string; element?: string | null }): WoundId {
  if (foe.damageType === 'soul') return 'soulScar';
  if (foe.element === 'water' || foe.element === 'ice') return 'coldQi';
  if (foe.element === 'wood') return 'poisoned';
  return 'crackedMeridians';
}

// ── Battle advice ─────────────────────────────────────────────────

/** Advice is on by default below this realm (Foundation Establishment), off from it. */
export const ADVICE_UNTIL_REALM = 3;
