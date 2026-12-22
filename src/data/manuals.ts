import { CATALOGUE_MANUALS } from './catalogueArts';
import { gradeForRealm } from './grades';
import type { CultivationManualDef } from './types';

const list: CultivationManualDef[] = [
  // ── Multi-element methods ─────────────────────────────────────────
  // These demand every element they name. Holding two elements in balance is slower than one, and
  // five is slower still, which is exactly why most cultivators never attempt them.
  {
    id: 'waterFireDualCanon',
    name: 'Water and Fire Dual Canon',
    grade: 'spiritual', realm: 1,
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
    grade: 'spiritual', realm: 1,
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
    grade: 'earth', realm: 3,
    element: null,
    elements: ['earth', 'water', 'wood'],
    harmony: true,
    cultivationMult: 2.4,
    modifiers: [
      { key: 'maxHpPct', value: 14 },
      { key: 'hpRegenFlat', value: 3 },
      { key: 'gatherYieldPct', value: 10 },
      { key: 'lifespanFlat', value: 25 },
    ],
    description: 'Heaven, earth and man, or so the title claims. A Harmony method: hold all three and balancing them is light, and a failed breakthrough takes 35% less Qi.',
  },
  {
    id: 'fiveElementsPrimordialSutra',
    name: 'Five Elements Primordial Sutra',
    grade: 'earth', realm: 4,
    element: null,
    elements: ['metal', 'wood', 'water', 'fire', 'earth'],
    harmony: true,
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
      'The whole cycle, turning at once. Only a Pseudo Root holds all five, which is why the worst root in the world is also the only one that can read this. A Harmony method: balancing them is light, and a failed breakthrough takes 35% less Qi.',
  },

  {
    id: 'basicBreathing',
    name: 'Basic Qi Breathing Method',
    grade: 'mortal', realm: 0,
    element: null,
    cultivationMult: 1,
    modifiers: [],
    description: 'Taught to every village child who shows a spirit root. Neutral to every element.',
  },
  {
    id: 'azureWoodScripture',
    name: 'Azure Wood Scripture',
    grade: 'mortal', realm: 0,
    element: 'wood',
    cultivationMult: 1.3,
    modifiers: [{ key: 'hpRegenFlat', value: 1 }],
    description: 'Qi circulates like sap through a living tree. Slowly mends the body.',
  },
  {
    id: 'blazingSunArt',
    name: 'Blazing Sun Art',
    grade: 'mortal', realm: 0,
    element: 'fire',
    cultivationMult: 1.3,
    modifiers: [{ key: 'attackPct', value: 6 }],
    description: 'Gathers yang qi at noon. Makes every strike hotter.',
  },
  {
    id: 'ironMountainCanon',
    name: 'Iron Mountain Canon',
    grade: 'mortal', realm: 0,
    element: 'earth',
    // ×1.3 like the other four element manuals; at ×1.2 it was the only one behind (allhailgingging).
    cultivationMult: 1.3,
    modifiers: [{ key: 'maxHpPct', value: 10 }, { key: 'physiqueFlat', value: 4 }],
    description: 'Slow and unshakable. Favoured by body cultivators.',
  },
  {
    id: 'flowingRiverSutra',
    name: 'Flowing River Sutra',
    grade: 'mortal', realm: 0,
    element: 'water',
    cultivationMult: 1.3,
    modifiers: [{ key: 'qiRegenFlat', value: 1 }, { key: 'evasionFlat', value: 10 }],
    description: 'Qi never stops moving: it comes back sooner, and blows slide past.',
  },
  {
    id: 'goldenEdgeClassic',
    name: 'Golden Edge Classic',
    grade: 'mortal', realm: 0,
    element: 'metal',
    cultivationMult: 1.3,
    modifiers: [{ key: 'critChancePct', value: 4 }],
    description: 'Hones qi to a cutting edge. Beloved of sword cultivators.',
  },
  {
    id: 'nineSunsScripture',
    name: 'Nine Suns Scripture',
    grade: 'spiritual', realm: 1,
    element: 'fire',
    cultivationMult: 1.6,
    modifiers: [{ key: 'attackPct', value: 10 }, { key: 'tribulationResistPct', value: 5 }],
    description: 'Nine suns rise in the dantian. Burns hot enough to temper lightning.',
  },
  {
    id: 'frozenHeartSutra',
    name: 'Frozen Heart Sutra',
    grade: 'spiritual', realm: 1,
    element: 'water',
    cultivationMult: 1.6,
    modifiers: [{ key: 'heartDemonResist', value: 10 }, { key: 'stabilityPct', value: 15 }],
    description: 'A heart like still ice. Demons find no purchase; the base settles quickly.',
  },
  {
    id: 'mountainSeaCanon',
    name: 'Mountain and Sea Canon',
    grade: 'spiritual', realm: 1,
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
    grade: 'earth', realm: 3,
    element: 'wood',
    cultivationMult: 1.75,
    modifiers: [{ key: 'hpRegenFlat', value: 5 }, { key: 'lifespanFlat', value: 20 }],
    description: 'The pine on the cliff does not grow quickly. It is simply still there when everything else is gone.',
  },
  {
    id: 'furnaceHeartScripture',
    name: 'Furnace Heart Scripture',
    grade: 'earth', realm: 3,
    element: 'fire',
    cultivationMult: 1.75,
    modifiers: [{ key: 'attackPct', value: 10 }, { key: 'craftQualityFlat', value: 5 }],
    description: 'Keep the dantian banked like a furnace overnight: never roaring, never out.',
  },
  {
    id: 'rootedMountainSutra',
    name: 'Rooted Mountain Sutra',
    grade: 'earth', realm: 3,
    element: 'earth',
    cultivationMult: 1.7,
    modifiers: [{ key: 'maxHpPct', value: 14 }, { key: 'physiqueFlat', value: 30 }],
    description: 'A mountain has roots as deep as it is tall. Cultivate the half nobody sees.',
  },
  {
    id: 'moonTideClassic',
    name: 'Moon-Tide Classic',
    grade: 'earth', realm: 3,
    element: 'water',
    cultivationMult: 1.75,
    modifiers: [{ key: 'qiRegenFlat', value: 2 }, { key: 'evasionFlat', value: 30 }, { key: 'stabilityPct', value: 10 }],
    description: 'Qi rises and falls with the moon. Learn the tide and you stop fighting it.',
  },
  {
    id: 'thousandEdgeCanon',
    name: 'Thousand-Edge Canon',
    grade: 'earth', realm: 3,
    element: 'metal',
    cultivationMult: 1.75,
    modifiers: [{ key: 'critChancePct', value: 6 }, { key: 'attackPct', value: 6 }],
    description: 'Fold the qi a thousand times, as a smith folds steel, until every layer cuts.',
  },
  {
    id: 'kilnFireSutra',
    name: 'Kiln Fire Sutra',
    grade: 'earth', realm: 3,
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
    grade: 'earth', realm: 4,
    element: null,
    cultivationMult: 2,
    modifiers: [{ key: 'cultivationPct', value: 10 }, { key: 'luckFlat', value: 5 }],
    description: 'Before the five elements divided, there was chaos. This scripture remembers it, and every root answers.',
  },
  {
    id: 'swordSovereignCanon',
    name: 'Sword Sovereign Canon',
    grade: 'earth', realm: 4,
    element: 'metal',
    cultivationMult: 1.9,
    modifiers: [{ key: 'swordIntentGainPct', value: 30 }, { key: 'attackPct', value: 10 }],
    description: 'Left by a cultivator who cut a mountain in half. Qi circulates like a drawn blade.',
  },
  {
    id: 'vermilionBirdSutra',
    name: 'Vermilion Bird Sutra',
    grade: 'earth', realm: 4,
    element: 'fire',
    cultivationMult: 1.9,
    modifiers: [{ key: 'tribulationResistPct', value: 10 }, { key: 'maxHpPct', value: 10 }],
    description: 'The Southern Sacred Beast burns and is reborn. So will you.',
  },
  {
    id: 'blackTortoiseClassic',
    name: 'Black Tortoise Classic',
    grade: 'earth', realm: 4,
    element: 'water',
    cultivationMult: 1.9,
    modifiers: [{ key: 'physiqueFlat', value: 40 }, { key: 'stabilityPct', value: 20 }],
    description: 'The Northern Sacred Beast does not hurry and does not break.',
  },
  {
    id: 'azureDragonArt',
    name: 'Azure Dragon Art',
    grade: 'earth', realm: 4,
    element: 'wood',
    cultivationMult: 1.9,
    modifiers: [{ key: 'hpRegenFlat', value: 8 }, { key: 'cultivationPct', value: 8 }],
    description: 'The Eastern Sacred Beast is spring itself, endless renewal.',
  },
  {
    id: 'qilinEarthMandate',
    name: 'Qilin Earth Mandate',
    grade: 'earth', realm: 4,
    element: 'earth',
    cultivationMult: 1.9,
    modifiers: [{ key: 'maxHpPct', value: 15 }, { key: 'heartDemonResist', value: 15 }],
    description: 'The qilin walks without crushing a blade of grass. Neither demons nor heaven can move it.',
  },
];

// The first tier of manuals that play differently (roadmap stage 64): burst, sustain and control,
// for Core Formation to Nascent Soul. Each says what it costs. Neutral, so any root can hold one.
list.push(
  {
    id: 'thousandSparksCanon',
    name: 'Thousand Sparks Canon',
    grade: 'earth', realm: 3,
    element: null,
    cultivationMult: 2.3,
    modifiers: [
      { key: 'critChancePct', value: 8 },
      { key: 'attackPct', value: 12 },
      { key: 'maxHpPct', value: -8 },
    ],
    description: 'Qi circulated in short, bright bursts, each spark lighting the next. You hit hard and often find the gap; you are easier to hurt.',
    own: { style: 'burst', drawback: 'Max vitality −8%.', source: 'boss' },
  },
  {
    id: 'deepWellScripture',
    name: 'Deep Well Scripture',
    grade: 'earth', realm: 3,
    element: null,
    cultivationMult: 2.3,
    modifiers: [
      { key: 'maxQiPct', value: 25 },
      { key: 'qiRegenPct', value: 20 },
      { key: 'hpRegenPct', value: 15 },
      { key: 'attackSpeedPct', value: -8 },
    ],
    description: 'A dantian dug like a well: deep, slow to empty, slow to stir. You outlast a fight rather than end it quickly. It eases the Nine-Turn Core.',
    own: { style: 'sustain', drawback: 'Attack speed −8%.', source: 'pavilion' },
  },
  {
    id: 'bindingCurrentSutra',
    name: 'Binding Current Sutra',
    grade: 'earth', realm: 4,
    element: null,
    cultivationMult: 2.4,
    modifiers: [
      { key: 'accuracyPct', value: 10 },
      { key: 'evasionPct', value: 8 },
      { key: 'attackPct', value: -6 },
    ],
    description: 'Qi that runs like a current around a stone and will not let go of it. The element marks your arts leave last half as long again, so reactions come easier; plain strikes land a little lighter.',
    own: { style: 'control', drawback: 'Attack −6%.', source: 'boss', markSecMult: 1.5 },
  },
);

// The early and late tiers of the same three styles (roadmap stage 64): Qi Refining to Foundation,
// and Spirit Severing to Void Refinement. Each says what it costs; the late burst manual eases the
// Nine-Turn Core as the Deep Well Scripture does (data/routes.ts).
list.push(
  {
    id: 'cinderSparkMethod',
    name: 'Cinder Spark Method',
    grade: gradeForRealm(1), realm: 1,
    element: null,
    cultivationMult: 1.65,
    modifiers: [
      { key: 'critChancePct', value: 6 },
      { key: 'attackPct', value: 6 },
      { key: 'qiRegenPct', value: -12 },
    ],
    description: 'Qi struck like flint: a spark at a time, each one hot. You find the gap sooner; your qi comes back slower.',
    own: { style: 'burst', drawback: 'Qi regeneration −12%.', source: 'boss' },
  },
  {
    id: 'slowSpringBreathing',
    name: 'Slow Spring Breathing',
    grade: gradeForRealm(1), realm: 1,
    element: null,
    cultivationMult: 1.6,
    modifiers: [
      { key: 'qiRegenPct', value: 15 },
      { key: 'hpRegenPct', value: 15 },
      { key: 'attackPct', value: -4 },
    ],
    description: 'Breath that rises like a spring under a stone, slow and never failing. You recover between blows; your own land a little lighter.',
    own: { style: 'sustain', drawback: 'Attack −4%.', source: 'pavilion' },
  },
  {
    id: 'reedBendingCirculation',
    name: 'Reed-Bending Circulation',
    grade: gradeForRealm(2), realm: 2,
    element: null,
    cultivationMult: 1.7,
    modifiers: [
      { key: 'accuracyPct', value: 8 },
      { key: 'evasionPct', value: 6 },
      { key: 'attackSpeedPct', value: -6 },
    ],
    description: 'Qi that bends with the current like a reed and springs back. The element marks your arts leave last a third longer; your own blows come a little slower.',
    own: { style: 'control', drawback: 'Attack speed −6%.', source: 'boss', markSecMult: 1.3 },
  },
  {
    id: 'heavenSplittingBreath',
    name: 'Heaven-Splitting Breath',
    grade: gradeForRealm(5), realm: 5,
    element: null,
    cultivationMult: 2.45,
    modifiers: [
      { key: 'attackPct', value: 14 },
      { key: 'critChancePct', value: 6 },
      { key: 'turbulenceDecayPct', value: -20 },
    ],
    description: 'One breath drawn as if to split the sky, and let out in a single blow. You strike very hard; the qi settles slower after each stage. It eases the Nine-Turn Core.',
    own: { style: 'burst', drawback: 'Turbulence settles 20% slower.', source: 'boss' },
  },
  {
    id: 'unendingTideCanon',
    name: 'Unending Tide Canon',
    grade: gradeForRealm(6), realm: 6,
    element: null,
    cultivationMult: 2.5,
    modifiers: [
      { key: 'lifestealPct', value: 4 },
      { key: 'hpRegenPct', value: 20 },
      { key: 'critChancePct', value: -5 },
    ],
    description: 'Qi that goes out and comes back like the tide, taking a little of the shore each time. Your blows mend you; they rarely find the gap.',
    own: { style: 'sustain', drawback: 'Critical chance −5%.', source: 'pavilion' },
  },
  {
    id: 'stillLakeMandate',
    name: 'Still Lake Mandate',
    grade: gradeForRealm(6), realm: 6,
    element: null,
    cultivationMult: 2.5,
    modifiers: [
      { key: 'evasionPct', value: 10 },
      { key: 'qiShieldPct', value: 12 },
      { key: 'attackPct', value: -8 },
    ],
    description: 'A lake so still a stone thrown in leaves no ring. The element marks your arts leave last three quarters longer again, and blows slide off you; your own strike lighter.',
    own: { style: 'control', drawback: 'Attack −8%.', source: 'boss', markSecMult: 1.75 },
  },
);

// The owner's catalogue of methods (data/catalogueArts.ts).
list.push(...CATALOGUE_MANUALS);

export const MANUALS: Record<string, CultivationManualDef> = Object.fromEntries(list.map((m) => [m.id, m]));
export const MANUAL_LIST = list;

/** Manuals the wandering master offers at character creation. */
export const STARTER_MANUALS = ['azureWoodScripture', 'blazingSunArt', 'ironMountainCanon', 'flowingRiverSutra', 'goldenEdgeClassic'];

// Grades live in data/grades.ts now: one ladder for techniques and manuals alike.
export { GRADE_INFO } from './grades';
