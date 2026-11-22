import { withShares } from './flatShares';
import { ELEMENT_COLOR } from './palette';
import type { BaseElement, Element, Modifier, PhysiqueDef, RootGrade } from './types';

export const BASE_ELEMENTS: BaseElement[] = ['metal', 'wood', 'water', 'fire', 'earth'];

export const ELEMENT_INFO: Record<Element, { name: string; icon: string; color: string }> = {
  metal: { name: 'Metal', icon: '⚔️', color: ELEMENT_COLOR.metal },
  wood: { name: 'Wood', icon: '🌿', color: ELEMENT_COLOR.wood },
  water: { name: 'Water', icon: '💧', color: ELEMENT_COLOR.water },
  fire: { name: 'Fire', icon: '🔥', color: ELEMENT_COLOR.fire },
  earth: { name: 'Earth', icon: '⛰️', color: ELEMENT_COLOR.earth },
  lightning: { name: 'Lightning', icon: '⚡', color: ELEMENT_COLOR.lightning },
  ice: { name: 'Ice', icon: '❄️', color: ELEMENT_COLOR.ice },
  wind: { name: 'Wind', icon: '🌪️', color: ELEMENT_COLOR.wind },
};

/** Overcoming cycle: key overcomes value. */
export const OVERCOMES: Record<BaseElement, BaseElement> = {
  wood: 'earth',
  earth: 'water',
  water: 'fire',
  fire: 'metal',
  metal: 'wood',
};

/** Generating cycle: key generates (feeds) value. */
export const GENERATES: Record<BaseElement, BaseElement> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
};

export const VARIANT_BASE: Record<'lightning' | 'ice' | 'wind', BaseElement> = {
  lightning: 'metal',
  ice: 'water',
  wind: 'wood',
};

export const ROOT_GRADES: Record<
  RootGrade,
  { name: string; mult: number; tribulationMult: number; weight: number; description: string }
> = {
  // A Heavenly or Variant Root's heavier lightning is a step of the heavens' disfavour now (systems/disfavour.ts), shown before every storm.
  heavenly: { name: 'Heavenly Root', mult: 3.0, tribulationMult: 1, weight: 2, description: 'A single pure element. Once in ten thousand.' },
  variant: { name: 'Variant Root', mult: 2.6, tribulationMult: 1, weight: 3, description: 'A mutated element, lightning, ice or wind.' },
  earth: { name: 'Earth Root', mult: 1.8, tribulationMult: 1.2, weight: 12, description: 'Two elements. Prized by every sect.' },
  human: { name: 'Human Root', mult: 1.2, tribulationMult: 1.0, weight: 30, description: 'Three elements. The common cultivator.' },
  mixed: { name: 'Mixed Root', mult: 0.8, tribulationMult: 0.9, weight: 30, description: 'Four elements. A slow, crowded path.' },
  pseudo: { name: 'Pseudo Root', mult: 0.5, tribulationMult: 0.8, weight: 23, description: 'All five elements. Most sects turn you away.' },
};

export const PHYSIQUES: PhysiqueDef[] = [
  {
    id: 'innateSwordBody',
    name: 'Innate Sword Body',
    description: 'Born with the edge of a sword. Sword intent builds twice as fast.',
    modifiers: [
      { key: 'swordIntentGainPct', value: 100 },
      { key: 'critChancePct', value: 5 },
    ],
    weight: 1,
  },
  {
    id: 'nineYangBody',
    name: 'Nine Yang Physique',
    description: 'Blood that burns like the sun. Vast vitality and blood qi.',
    modifiers: [
      { key: 'maxHpPct', value: 25 },
      { key: 'bloodQiGainPct', value: 50 },
    ],
    weight: 1,
  },
  {
    id: 'frostYinBody',
    name: 'Nine Yin Physique',
    description: 'Cold, clear meridians that draw in qi with ease.',
    modifiers: [
      { key: 'cultivationPct', value: 20 },
      { key: 'soulDefenseFlat', value: 10 },
    ],
    weight: 1,
  },
  {
    id: 'myriadPoisonBody',
    name: 'Myriad Poison Body',
    description: 'No toxin takes root. Pill toxicity tolerance is doubled.',
    modifiers: [{ key: 'toxicityThreshold', value: 50 }],
    weight: 1,
  },
  {
    id: 'heavenSpeakingBody',
    name: 'Heaven-Speaking Body',
    description: 'The Dao is as plain to it as speech, and breakthroughs come easier. Heaven does not forgive that: it is a step of the heavens’ disfavour.',
    modifiers: [
      { key: 'insightPct', value: 30 },
      { key: 'breakthroughChance', value: 5 },
    ],
    weight: 1,
  },
  {
    id: 'spiritPupil',
    name: 'Spirit Pupil',
    description: 'Eyes that see the flow of qi. Finds more treasures and weak points.',
    modifiers: [
      { key: 'lootChancePct', value: 15 },
      { key: 'accuracyFlat', value: 25 },
    ],
    weight: 1,
  },
];

/** Each flat combat bonus of a born physique brings an 18% share of its stat (data/flatShares.ts), the Heaven rank's. */
for (const p of PHYSIQUES) p.modifiers = withShares(p.modifiers, 18);

export const PHYSIQUE_CHANCE = 0.1;

// ── One root or many (docs/SPEC.md, "Spirit roots: one road or many") ──────────────────────────
//
// The pace of cultivation (data/realms.ts) is the pace of a single root. Every root beyond the first
// is one more stream to draw in and bind together: each stage takes longer and each breakthrough is
// harder. In return a root of many elements is a jack of all trades: a gift from every element it
// holds, each smaller than a single root's one gift, a deeper foundation, and mastery of more elements.

/** How many elements a root of each grade holds. */
export const ROOT_COUNT: Record<RootGrade, number> = { heavenly: 1, variant: 1, earth: 2, human: 3, mixed: 4, pseudo: 5 };

/**
 * Each root beyond the first adds this share to the time every stage takes (1, 1.4, 1.8, 2.2, 2.6x).
 * It was half (to 3x for five), and a Pseudo Root took 1.7 times a Human Root's hours to Nascent Soul,
 * its worst roll never reaching Spirit Severing in 160 (docs/FAIRNESS_REPORT.md, roadmap stage 47).
 */
export const EXTRA_ROOT_TIME = 0.4;

/** Cultivation speed from the number of roots alone: 1 for a single root, 1/3 for five. */
export function rootPace(count: number): number {
  return 1 / (1 + EXTRA_ROOT_TIME * Math.max(0, count - 1));
}

/** How far each gift and each mastery is spread: a single root has it whole, many roots count^-0.6 each. */
export const GIFT_SPREAD = 0.6;

/** The strength of each element's gift and mastery for a root of this many elements (1, .66, .52, .44, .38). */
export function giftShare(count: number): number {
  return Math.pow(Math.max(1, count), -GIFT_SPREAD);
}

/** What each element gives the one who holds it, whole (a single root). */
export const ROOT_GIFTS: Record<Element, { name: string; modifiers: Modifier[] }> = {
  metal: { name: 'Edge of Metal', modifiers: [{ key: 'attackPct', value: 20 }, { key: 'critChancePct', value: 5 }] },
  wood: { name: 'Growth of Wood', modifiers: [{ key: 'lifestealPct', value: 3 }, { key: 'farmingSpeedPct', value: 30 }, { key: 'lifespanFlat', value: 20 }] },
  water: { name: 'Flow of Water', modifiers: [{ key: 'insightPct', value: 25 }, { key: 'turbulenceDecayPct', value: 25 }] },
  fire: { name: 'Heat of Fire', modifiers: [{ key: 'attackSpeedPct', value: 10 }, { key: 'skillSpeedPct', value: 15 }] },
  earth: { name: 'Weight of Earth', modifiers: [{ key: 'maxHpPct', value: 20 }, { key: 'gatherYieldPct', value: 15 }] },
  lightning: { name: 'Speed of Lightning', modifiers: [{ key: 'critChancePct', value: 8 }, { key: 'attackSpeedPct', value: 10 }, { key: 'tribulationResistPct', value: 15 }] },
  ice: { name: 'Stillness of Ice', modifiers: [{ key: 'stabilityPct', value: 25 }, { key: 'insightPct', value: 15 }, { key: 'soulDefenseFlat', value: 8 }] },
  wind: { name: 'Freedom of Wind', modifiers: [{ key: 'attackSpeedPct', value: 10 }, { key: 'opportunityChancePct', value: 15 }, { key: 'skillSpeedPct', value: 10 }] },
};

/** A deeper foundation: each root beyond the first adds this % to vitality and attack. */
export const DEPTH_PER_ROOT_PCT = 8;

/** Breakthrough chance lost for each root beyond the first: more to bind into one. */
export const BREAKTHROUGH_PER_ROOT = 0.04;

/** Element mastery, whole: blows of an element you hold strike this much harder... */
export const MASTERY_DAMAGE = 0.3;
/** ...and blows of an element you hold hurt you this much less. */
export const MASTERY_RESIST = 0.25;
