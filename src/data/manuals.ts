import { RANK } from './palette';
import type { CultivationManualDef } from './types';

const list: CultivationManualDef[] = [
  // ── Multi-element methods ─────────────────────────────────────────
  // These demand every element they name. Holding two elements in balance is slower than one, and
  // five is slower still, which is exactly why most cultivators never attempt them.
  {
    id: 'waterFireDualCanon',
    name: 'Water and Fire Dual Canon',
    grade: 'profound',
    element: null,
    elements: ['water', 'fire'],
    cultivationMult: 1.8,
    modifiers: [
      { key: 'attackPct', value: 8 },
      { key: 'qiRegenFlat', value: 1.5 },
      { key: 'hpRegenFlat', value: 2 },
    ],
    description:
      'Two elements that overcome one another, circulated at once. It should not work. Held in balance it gives you both, and it is slower than either alone.',
  },
  {
    id: 'metalWoodShearArt',
    name: 'Metal and Wood Shearing Art',
    grade: 'profound',
    element: null,
    elements: ['metal', 'wood'],
    cultivationMult: 1.8,
    modifiers: [
      { key: 'critChancePct', value: 4 },
      { key: 'gatherYieldPct', value: 12 },
      { key: 'attackPct', value: 6 },
    ],
    description: 'The axe and the tree, turning in the same cycle. Sharpness that grows back.',
  },
  {
    id: 'threeTalentScripture',
    name: 'Three Talent Scripture',
    grade: 'earth',
    element: null,
    elements: ['earth', 'water', 'wood'],
    cultivationMult: 2.4,
    modifiers: [
      { key: 'maxHpPct', value: 14 },
      { key: 'hpRegenFlat', value: 3 },
      { key: 'gatherYieldPct', value: 10 },
      { key: 'lifespanFlat', value: 25 },
    ],
    description: 'Heaven, earth and man, or so the title claims. Three elements held at once, and slow going.',
  },
  {
    id: 'fiveElementsPrimordialSutra',
    name: 'Five Elements Primordial Sutra',
    grade: 'heaven',
    element: null,
    elements: ['metal', 'wood', 'water', 'fire', 'earth'],
    cultivationMult: 3.6,
    modifiers: [
      { key: 'attackPct', value: 12 },
      { key: 'maxHpPct', value: 18 },
      { key: 'qiRegenFlat', value: 2.5 },
      { key: 'hpRegenFlat', value: 4 },
      { key: 'gatherYieldPct', value: 15 },
      { key: 'critChancePct', value: 3 },
      { key: 'tribulationResistPct', value: 10 },
    ],
    description:
      'The whole cycle, turning at once. Only a Pseudo Root holds all five, which is why the worst root in the world is also the only one that can read this.',
  },

  {
    id: 'basicBreathing',
    name: 'Basic Qi Breathing Method',
    grade: 'mortal',
    element: null,
    cultivationMult: 1,
    modifiers: [],
    description: 'Taught to every village child who shows a spirit root. Neutral to every element.',
  },
  {
    id: 'azureWoodScripture',
    name: 'Azure Wood Scripture',
    grade: 'yellow',
    element: 'wood',
    cultivationMult: 1.3,
    modifiers: [{ key: 'hpRegenFlat', value: 1 }],
    description: 'Qi circulates like sap through a living tree. Slowly mends the body.',
  },
  {
    id: 'blazingSunArt',
    name: 'Blazing Sun Art',
    grade: 'yellow',
    element: 'fire',
    cultivationMult: 1.3,
    modifiers: [{ key: 'attackPct', value: 6 }],
    description: 'Gathers yang qi at noon. Makes every strike hotter.',
  },
  {
    id: 'ironMountainCanon',
    name: 'Iron Mountain Canon',
    grade: 'yellow',
    element: 'earth',
    cultivationMult: 1.2,
    modifiers: [{ key: 'maxHpPct', value: 10 }, { key: 'physiqueFlat', value: 4 }],
    description: 'Slow and unshakable. Favoured by body cultivators.',
  },
  {
    id: 'flowingRiverSutra',
    name: 'Flowing River Sutra',
    grade: 'yellow',
    element: 'water',
    cultivationMult: 1.3,
    modifiers: [{ key: 'qiRegenFlat', value: 1 }, { key: 'evasionFlat', value: 10 }],
    description: 'Qi never stops moving. Techniques recover faster.',
  },
  {
    id: 'goldenEdgeClassic',
    name: 'Golden Edge Classic',
    grade: 'yellow',
    element: 'metal',
    cultivationMult: 1.3,
    modifiers: [{ key: 'critChancePct', value: 4 }],
    description: 'Hones qi to a cutting edge. Beloved of sword cultivators.',
  },
  {
    id: 'nineSunsScripture',
    name: 'Nine Suns Scripture',
    grade: 'profound',
    element: 'fire',
    cultivationMult: 1.6,
    modifiers: [{ key: 'attackPct', value: 10 }, { key: 'tribulationResistPct', value: 5 }],
    description: 'Nine suns rise in the dantian. Burns hot enough to temper lightning.',
  },
  {
    id: 'frozenHeartSutra',
    name: 'Frozen Heart Sutra',
    grade: 'profound',
    element: 'water',
    cultivationMult: 1.6,
    modifiers: [{ key: 'heartDemonResist', value: 10 }, { key: 'stabilityPct', value: 15 }],
    description: 'A heart like still ice. Demons find no purchase; the base settles quickly.',
  },
  {
    id: 'mountainSeaCanon',
    name: 'Mountain and Sea Canon',
    grade: 'profound',
    element: 'earth',
    cultivationMult: 1.5,
    modifiers: [{ key: 'maxHpPct', value: 15 }, { key: 'physiqueFlat', value: 20 }, { key: 'stabilityPct', value: 10 }],
    description: 'Bear the weight of mountains and the depth of seas.',
  },
  // Earth grade. There was one, a three-element scripture almost nobody can read, so a cultivator
  // went from a profound method straight to hoping for a heaven one. A player noticed the gap.
  // One for each element, and a dual for the pair where fire makes earth. They drop from the
  // cultivators and bosses of the Core Formation grounds and wait in the higher secret realms.
  {
    id: 'evergreenPineCanon',
    name: 'Evergreen Pine Canon',
    grade: 'earth',
    element: 'wood',
    cultivationMult: 1.75,
    modifiers: [{ key: 'hpRegenFlat', value: 5 }, { key: 'lifespanFlat', value: 20 }],
    description: 'The pine on the cliff does not grow quickly. It is simply still there when everything else is gone.',
  },
  {
    id: 'furnaceHeartScripture',
    name: 'Furnace Heart Scripture',
    grade: 'earth',
    element: 'fire',
    cultivationMult: 1.75,
    modifiers: [{ key: 'attackPct', value: 10 }, { key: 'craftQualityFlat', value: 5 }],
    description: 'Keep the dantian banked like a furnace overnight: never roaring, never out.',
  },
  {
    id: 'rootedMountainSutra',
    name: 'Rooted Mountain Sutra',
    grade: 'earth',
    element: 'earth',
    cultivationMult: 1.7,
    modifiers: [{ key: 'maxHpPct', value: 14 }, { key: 'physiqueFlat', value: 30 }],
    description: 'A mountain has roots as deep as it is tall. Cultivate the half nobody sees.',
  },
  {
    id: 'moonTideClassic',
    name: 'Moon-Tide Classic',
    grade: 'earth',
    element: 'water',
    cultivationMult: 1.75,
    modifiers: [{ key: 'qiRegenFlat', value: 2 }, { key: 'evasionFlat', value: 30 }, { key: 'stabilityPct', value: 10 }],
    description: 'Qi rises and falls with the moon. Learn the tide and you stop fighting it.',
  },
  {
    id: 'thousandEdgeCanon',
    name: 'Thousand-Edge Canon',
    grade: 'earth',
    element: 'metal',
    cultivationMult: 1.75,
    modifiers: [{ key: 'critChancePct', value: 6 }, { key: 'attackPct', value: 6 }],
    description: 'Fold the qi a thousand times, as a smith folds steel, until every layer cuts.',
  },
  {
    id: 'kilnFireSutra',
    name: 'Kiln Fire Sutra',
    grade: 'earth',
    element: null,
    elements: ['fire', 'earth'],
    cultivationMult: 2.1,
    modifiers: [{ key: 'maxHpPct', value: 10 }, { key: 'attackPct', value: 8 }, { key: 'tribulationResistPct', value: 6 }],
    description: 'Fire makes earth: what burns becomes ash, and ash becomes ground. Two elements turning the same way.',
  },
  // Heaven grade, only from secret realm inheritances and guardians.
  {
    id: 'primordialChaosScripture',
    name: 'Primordial Chaos Scripture',
    grade: 'heaven',
    element: null,
    cultivationMult: 2,
    modifiers: [{ key: 'cultivationPct', value: 10 }, { key: 'luckFlat', value: 5 }],
    description: 'Before the five elements divided, there was chaos. This scripture remembers it, and every root answers.',
  },
  {
    id: 'swordSovereignCanon',
    name: 'Sword Sovereign Canon',
    grade: 'heaven',
    element: 'metal',
    cultivationMult: 1.9,
    modifiers: [{ key: 'swordIntentGainPct', value: 30 }, { key: 'attackPct', value: 10 }],
    description: 'Left by a cultivator who cut a mountain in half. Qi circulates like a drawn blade.',
  },
  {
    id: 'vermilionBirdSutra',
    name: 'Vermilion Bird Sutra',
    grade: 'heaven',
    element: 'fire',
    cultivationMult: 1.9,
    modifiers: [{ key: 'tribulationResistPct', value: 10 }, { key: 'maxHpPct', value: 10 }],
    description: 'The Southern Sacred Beast burns and is reborn. So will you.',
  },
  {
    id: 'blackTortoiseClassic',
    name: 'Black Tortoise Classic',
    grade: 'heaven',
    element: 'water',
    cultivationMult: 1.9,
    modifiers: [{ key: 'physiqueFlat', value: 40 }, { key: 'stabilityPct', value: 20 }],
    description: 'The Northern Sacred Beast does not hurry and does not break.',
  },
  {
    id: 'azureDragonArt',
    name: 'Azure Dragon Art',
    grade: 'heaven',
    element: 'wood',
    cultivationMult: 1.9,
    modifiers: [{ key: 'hpRegenFlat', value: 8 }, { key: 'cultivationPct', value: 8 }],
    description: 'The Eastern Sacred Beast is spring itself, endless renewal.',
  },
  {
    id: 'qilinEarthMandate',
    name: 'Qilin Earth Mandate',
    grade: 'heaven',
    element: 'earth',
    cultivationMult: 1.9,
    modifiers: [{ key: 'maxHpPct', value: 15 }, { key: 'heartDemonResist', value: 15 }],
    description: 'The qilin walks without crushing a blade of grass. Neither demons nor heaven can move it.',
  },
];

export const MANUALS: Record<string, CultivationManualDef> = Object.fromEntries(list.map((m) => [m.id, m]));
export const MANUAL_LIST = list;

/** Manuals the wandering master offers at character creation. */
export const STARTER_MANUALS = ['azureWoodScripture', 'blazingSunArt', 'ironMountainCanon', 'flowingRiverSutra', 'goldenEdgeClassic'];

/**
 * Manual grades: the longest ladder in the game, and the one the shared ramp was sized for.
 *
 * It used to run grey, gold, azure, violet, orange, pink-red - a scale you could not read the
 * direction of, because gold sat second from the bottom while orange and pink-red appeared
 * nowhere else in the interface. Now it is RANK, in order. See src/data/palette.ts.
 */
export const GRADE_INFO = {
  mortal: { name: 'Mortal', color: RANK[0] },
  yellow: { name: 'Yellow', color: RANK[1] },
  profound: { name: 'Profound', color: RANK[2] },
  earth: { name: 'Earth', color: RANK[3] },
  heaven: { name: 'Heaven', color: RANK[4] },
  immortal: { name: 'Immortal', color: RANK[5] },
} as const;
