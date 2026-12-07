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
  heavenly: { name: 'Heavenly Root', mult: 3.0, tribulationMult: 1, weight: 2, description: 'A single pure element.' },
  variant: { name: 'Variant Root', mult: 2.6, tribulationMult: 1, weight: 3, description: 'A mutated element, lightning, ice or wind.' },
  earth: { name: 'Earth-Grade Root', mult: 1.8, tribulationMult: 1.2, weight: 12, description: 'Two elements. Prized by every sect.' },
  human: { name: 'Human Root', mult: 1.2, tribulationMult: 1.0, weight: 30, description: 'Three elements. The common cultivator.' },
  mixed: { name: 'Mixed Root', mult: 0.8, tribulationMult: 0.9, weight: 30, description: 'Four elements. A slow, crowded path.' },
  pseudo: { name: 'Pseudo Root', mult: 0.5, tribulationMult: 0.8, weight: 23, description: 'All five elements. Most sects turn you away.' },
};

/** How often one roll gives this grade, 0 to 1: read from the weights the roll itself uses, so no screen states odds of its own. */
export function rootOdds(grade: RootGrade): number {
  return ROOT_GRADES[grade].weight / Object.values(ROOT_GRADES).reduce((sum, g) => sum + g.weight, 0);
}

/** The odds in words: "2 in 100 rolls". */
export function rootOddsText(grade: RootGrade): string {
  return `${Math.round(rootOdds(grade) * 1000) / 10} in 100 rolls`;
}

/**
 * The lowest purity each grade rolls: fewer roots, purer ones. The common grades rolled from 15, then
 * from 30; four and five roots roll from 40 since the root balance pass of 2026-12-05. A root already
 * born keeps what it rolled.
 */
export const PURITY_FLOOR: Record<RootGrade, number> = { heavenly: 55, variant: 55, earth: 35, human: 30, mixed: 40, pseudo: 40 };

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

  // ── Bodies with a price (roadmap stage 54, the owner's choices 2026-11-23) ─────────────────────
  // They share heaven's tenth of births with the six above, one to one, so a born body is as often a
  // trade as a plain gift. Each gives more than a gifted body and asks something back. The price goes
  // with the body once it climbs past the Heaven rank (data/physiqueRanks.ts).
  {
    id: 'candlewickBody',
    name: 'Candlewick Body',
    description: 'It burns bright and fast. Cultivation 50% faster.',
    price: 'A quarter less lifespan.',
    modifiers: [
      { key: 'cultivationPct', value: 50 },
      { key: 'lifespanPct', value: -25 },
    ],
    weight: 1,
  },
  {
    id: 'hairlineJadeMeridians',
    name: 'Hairline-Jade Meridians',
    description: 'Meridians fine as cracked jade let qi through like water. Cultivation 45% faster.',
    price: 'A failed breakthrough’s Meridian Injury lasts three times as long.',
    modifiers: [{ key: 'cultivationPct', value: 45 }],
    weight: 1,
  },
  {
    id: 'dryRiverbedMeridians',
    name: 'Dry Riverbed Meridians',
    description: 'Little qi runs here, and the mind has room to think. Insight 80% faster.',
    price: 'Cultivation 20% slower.',
    modifiers: [
      { key: 'insightPct', value: 80 },
      { key: 'cultivationPct', value: -20 },
    ],
    weight: 1,
  },
  {
    id: 'openPoreBody',
    name: 'Open-Pore Body',
    description: 'Every pore drinks in the world’s qi. Cultivation 30% faster.',
    price: 'It drinks in poison too: pill toxicity overwhelms you at half the usual amount.',
    modifiers: [
      { key: 'cultivationPct', value: 30 },
      { key: 'toxicityThreshold', value: -20 },
    ],
    weight: 1,
  },
  {
    id: 'illStarred',
    name: 'Ill-Starred',
    description: 'Born under a bad star, and wiser for it. Insight 25% faster, breakthroughs 6% likelier.',
    price: 'Luck 15 lower: worse drops, finds and chances.',
    modifiers: [
      { key: 'insightPct', value: 25 },
      { key: 'breakthroughChance', value: 6 },
      { key: 'luckFlat', value: -15 },
    ],
    weight: 1,
  },
  {
    id: 'tyrantsFrame',
    name: 'Tyrant’s Frame',
    description: 'A body built to conquer. Body tempering 80% faster, and far tougher.',
    price: 'The soul cannot be sat with in this body: the Soul Road stays closed.',
    modifiers: [
      { key: 'temperingPct', value: 80 },
      { key: 'physiqueFlat', value: 60 },
      { key: 'maxHpPct', value: 20 },
    ],
    weight: 1,
  },
];

/** The born bodies that ask nothing back: all heaven gives by awakening or inheritance. */
export const GIFT_PHYSIQUES: PhysiqueDef[] = PHYSIQUES.filter((p) => !p.price);

/** Hairline-Jade Meridians: how many times as long a failed breakthrough's Meridian Injury lasts. */
export const HAIRLINE_INJURY_MULT = 3;
export const HAIRLINE_JADE_ID = 'hairlineJadeMeridians';
/** Tyrant's Frame: the Soul Road stays closed while you have it. */
export const TYRANTS_FRAME_ID = 'tyrantsFrame';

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
 * How many times as long every stage takes, by the number of roots: 1, 1.4, 1.8, 2.1, 2.3.
 *
 * The second and third root each add two fifths. It was half for every root (to 3x for five), and a
 * Pseudo Root took 1.7 times a Human Root's hours to Nascent Soul, its worst roll never reaching
 * Spirit Severing in 160 (docs/FAIRNESS_REPORT.md, roadmap stage 47). At two fifths for every root
 * (2.2 and 2.6 for four and five) the Heavenly Root still reached Spirit Severing in 39.8 hours to
 * the Pseudo's 102.4, 2.6 times, against that report's own mark of about twice; and the two slow
 * roots are over half of all births. So the fourth and fifth add less (the owner, 2026-11-29,
 * docs/PHASE3-PLAN-2026-11-29.md). The Human Root and every rarer one are as they were.
 *
 * Measured after, old pace against new on the same game, 30 seeds: a Pseudo Root reaches Nascent
 * Soul about 11% sooner (36.1 hours to 32.2) and Spirit Severing 4% sooner (87.1 to 84.0), where
 * roots that were not touched moved up to 8% between the two runs. Heavenly to Pseudo is still 2.8
 * times. It is a small kindness early on and no more: by Spirit Severing the hours go to failed
 * breakthroughs and the Dao, so pace alone will not bring the roots to "about twice". The owner
 * kept it knowing that.
 */
export const ROOT_TIME = [1, 1.4, 1.8, 2.1, 2.3];

/** How many times as long a stage takes with this many roots. */
export function rootTime(count: number): number {
  return ROOT_TIME[Math.min(ROOT_TIME.length, Math.max(1, Math.round(count))) - 1];
}

/** Cultivation speed from the number of roots alone: 1 for a single root, 1/2.3 for five. */
export function rootPace(count: number): number {
  return 1 / rootTime(count);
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

/** A deeper foundation: each root beyond the first adds this % to vitality and attack, on top of every other bonus. */
export const DEPTH_PER_ROOT_PCT = 8;
/**
 * A broad root's specialty (the progression rework, docs/PROGRESSION_REWORK.md): each root beyond the
 * first adds this % to Dao insight. Measured, five roots' +32% attack and vitality never paid back a
 * climb 2.3 times as long, at equal realm or at equal time. The Daos are not paced by the root, and
 * they hold the largest late bonuses, so a broad root comprehends more of them, sooner.
 */
export const BREADTH_INSIGHT_PER_ROOT_PCT = 6;

/**
 * Breakthrough chance lost binding one to five roots into one. Four and five lost 12 and 16 points
 * until 2026-12-05: over 30 seeded lives the five-root cut reached Spirit Severing 13% sooner at
 * middle purity, and the four-root one was too small to measure.
 */
export const ROOT_BINDING = [0, 0.04, 0.08, 0.1, 0.12];

export function rootBinding(count: number): number {
  return ROOT_BINDING[Math.min(ROOT_BINDING.length, Math.max(1, Math.round(count))) - 1];
}

/** How much each element past the first slows a manual that asks for several. */
export const MULTI_PER_ELEMENT = 0.22;
/** The same for a Harmony manual (data/manuals.ts) with every one of its elements held. */
export const HARMONY_PER_ELEMENT = 0.1;
/** With every element of the Harmony manual you circulate held, a failed breakthrough takes this much less Qi. */
export const HARMONY_KEEP = 0.35;
/** Five Lamps: the level every elemental Dao of the five must reach (systems/harmony.ts). */
export const FIVE_LAMPS_LEVEL = 2;

/** Element mastery, whole: blows of an element you hold strike this much harder... */
export const MASTERY_DAMAGE = 0.3;
/** ...and blows of an element you hold hurt you this much less. */
export const MASTERY_RESIST = 0.25;

/**
 * What the old wanderer says of the root he finds, when his hand is on your brow (roadmap stage 55):
 * what it gives you, and what will take longer. `{element}` is the root's first element. The pace
 * words follow ROOT_TIME (1, 1.4, 1.8, 2.1, 2.3) and the heavier storms of a Heavenly or Variant
 * Root follow systems/disfavour.ts.
 */
export const ROOT_WORDS: Record<RootGrade, string> = {
  heavenly: 'A Heavenly Root. {element}, pure as a struck bell. You will fly through every stage, and heaven will notice: its storms come harder for roots like yours.',
  variant: 'A Variant Root. {element}, bent from the common five. Quick, very quick, but heaven dislikes what it did not plan, and its lightning will fall heavier on you.',
  earth: 'Two elements. Sects fight over roots like this: two gifts where a single root has one, and each stage only a little longer.',
  human: 'Three elements, the common road. Three gifts and a deeper foundation, though every stage takes you nearly twice as long as a single root.',
  mixed: 'Four elements, crowding each other. Four gifts and a foundation few can match, but every stage takes you more than twice as long.',
  pseudo: 'All five elements. Most sects would turn you away. Every stage takes longest for you, yet you hold a gift of every element, and a slow road is still a road.',
};
