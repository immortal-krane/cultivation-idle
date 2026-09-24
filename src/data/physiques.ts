import type { BaseElement, ItemQty, Modifier } from './types';

// Acquired physiques: forged through tempering. Innate physiques live in roots.ts. See docs/M1_5_SPEC.md §4.

export interface AcquiredPhysiqueDef {
  id: string;
  name: string;
  icon: string;
  methodName: string;
  description: string;
  /** Minimum realm to attempt each stage's trial. */
  stageRealms: [number, number, number];
  /** Consumed every tempering session. */
  materials: ItemQty[];
  /** Progress needed to reach each stage's trial. */
  progressNeeded: [number, number, number];
  fullModifiers: Modifier[];
}

export const ACQUIRED_PHYSIQUES: AcquiredPhysiqueDef[] = [
  {
    id: 'ironBone',
    name: 'Iron Bone Body',
    icon: '🦴',
    methodName: 'Iron Bone Refining Art',
    description: 'Bones soaked in beast marrow and hammered with qi until they ring like iron.',
    stageRealms: [1, 1, 2],
    materials: [{ itemId: 'boar_tusk', qty: 1 }, { itemId: 'iron_ore', qty: 2 }, { itemId: 'body_tempering_pill', qty: 1 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'physiqueFlat', value: 40 }, { key: 'maxHpPct', value: 20 }],
  },
  {
    id: 'jadeMeridian',
    name: 'Jade Meridian Body',
    icon: '💚',
    methodName: 'Jade Meridian Sutra',
    description: 'Meridians lined with jade essence: smooth, cool, and nearly impossible to tear.',
    stageRealms: [1, 2, 2],
    materials: [{ itemId: 'spirit_jade', qty: 2 }, { itemId: 'frost_orchid', qty: 1 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'stabilityPct', value: 25 }, { key: 'turbulenceDecayPct', value: 40 }, { key: 'acupointChancePct', value: 8 }],
  },
  {
    id: 'swordMarrow',
    name: 'Sword Marrow Body',
    icon: '🗡️',
    methodName: 'Sword Marrow Refinement',
    description: 'Sword intent is driven into the marrow until the whole body becomes a blade.',
    stageRealms: [2, 2, 3],
    materials: [{ itemId: 'black_iron', qty: 1 }, { itemId: 'scorch_iron', qty: 1 }, { itemId: 'serpent_gall', qty: 2 }],
    progressNeeded: [40, 80, 160],
    fullModifiers: [{ key: 'swordIntentGainPct', value: 80 }, { key: 'critChancePct', value: 8 }, { key: 'attackPct', value: 10 }],
  },
  {
    id: 'thunderTempered',
    name: 'Thunder-Tempered Body',
    icon: '⚡',
    methodName: 'Thunder Body Scripture',
    description: 'Bathed in lightning again and again until heaven’s wrath feels like rain.',
    stageRealms: [2, 3, 3],
    materials: [{ itemId: 'thunder_crystal', qty: 1 }, { itemId: 'thunderwood_bark', qty: 2 }],
    progressNeeded: [40, 80, 160],
    fullModifiers: [{ key: 'tribulationResistPct', value: 25 }, { key: 'maxHpPct', value: 15 }],
  },
  {
    id: 'goldenBlood',
    name: 'Golden Blood Body',
    icon: '🩸',
    methodName: 'Golden Blood Transformation',
    description: 'Mortal blood is burned away drop by drop and replaced with molten gold.',
    stageRealms: [3, 3, 4],
    materials: [{ itemId: 'dragon_blood_grass', qty: 1 }, { itemId: 'beast_core_3', qty: 1 }, { itemId: 'golden_essence_ore', qty: 1 }],
    progressNeeded: [50, 100, 200],
    fullModifiers: [{ key: 'maxHpPct', value: 35 }, { key: 'bloodQiGainPct', value: 80 }, { key: 'hpRegenFlat', value: 10 }],
  },
];

export const ACQUIRED_BY_ID: Record<string, AcquiredPhysiqueDef> = Object.fromEntries(ACQUIRED_PHYSIQUES.map((p) => [p.id, p]));

export const PHYSIQUE_STAGE_NAMES = ['Unformed', 'Initial Tempering', 'Minor Completion', 'Great Completion'];
export const STAGE_BONUS_FRACTION = [0, 0.3, 0.6, 1];
export const TRIAL_CHANCE: [number, number, number] = [0.6, 0.4, 0.25];
export const TEMPER_SESSION_SEC = 20;
export const TEMPER_HP_DRAIN_PCT = 6;
export const TEMPER_MIN_HP_PCT = 30;
export const TRIAL_FAIL_PROGRESS_KEPT = 0.5;

/**
 * Spirit roots that can awaken into an innate physique, if heaven is feeling generous. See
 * docs/M14_SPEC.md. The root must contain every element listed, and the roll is deliberately
 * cruel: this is meant to be the thing you tell people about, not a plan.
 */
export interface RootAwakeningDef {
  physiqueId: string;
  requires: BaseElement[];
  /** Base chance when a tempering moment comes, before luck. */
  chance: number;
  omen: string;
}

export const ROOT_AWAKENINGS: RootAwakeningDef[] = [
  {
    physiqueId: 'nineYangBody',
    requires: ['fire'],
    chance: 0.02,
    omen: 'The lightning goes into your blood instead of through it, and stays there, burning.',
  },
  {
    physiqueId: 'frostYinBody',
    requires: ['water'],
    chance: 0.02,
    omen: 'Your meridians run cold and clear, and the heat of the strike simply does not reach you.',
  },
  {
    physiqueId: 'innateSwordBody',
    requires: ['metal'],
    chance: 0.018,
    omen: 'Something in your bones takes an edge, the way a blade takes one on a stone.',
  },
  {
    physiqueId: 'myriadPoisonBody',
    requires: ['wood', 'water'],
    chance: 0.012,
    omen: 'Everything that should have killed you settles instead, and makes itself at home.',
  },
  {
    physiqueId: 'spiritPupil',
    requires: ['metal', 'wood', 'water', 'fire', 'earth'],
    chance: 0.03,
    omen: 'Five elements turning at once tear something open behind your eyes, and you can see the qi.',
  },
];

/** Luck pushes the roll, but never far. A Heavenly root is not a guarantee of anything. */
export function awakeningChance(base: number, luck: number): number {
  return Math.min(0.15, base * (0.5 + luck / 50));
}
