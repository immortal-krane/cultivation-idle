import { ELEMENT_COLOR } from './palette';
import type { BaseElement, Element, PhysiqueDef, RootGrade } from './types';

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
  heavenly: { name: 'Heavenly Root', mult: 3.0, tribulationMult: 1.5, weight: 2, description: 'A single pure element. Once in ten thousand.' },
  variant: { name: 'Variant Root', mult: 2.6, tribulationMult: 1.4, weight: 3, description: 'A mutated element, lightning, ice or wind.' },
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
    name: 'Nine Yang Divine Body',
    description: 'Blood that burns like the sun. Vast vitality and blood qi.',
    modifiers: [
      { key: 'maxHpPct', value: 25 },
      { key: 'bloodQiGainPct', value: 50 },
    ],
    weight: 1,
  },
  {
    id: 'frostYinBody',
    name: 'Frost Yin Body',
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

export const PHYSIQUE_CHANCE = 0.1;
