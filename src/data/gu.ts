import type { Modifier } from './types';

// Gu cultivation (蛊). See docs/SPEC.md (M15) §2.
//
// From Reverend Insanity: "humans are the spirit of all living beings, Gu are the essence of heaven
// and earth". A Gu is a living thing that grants exactly one ability and never stops eating. You do
// not level a Gu. You feed it, or it dies, and what it was doing for you stops.
//
// It is deliberately the ugliest system in the game: powerful, cheap to start, and it bills you
// every single day for the rest of the run.

export type GuRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface GuDef {
  id: string;
  name: string;
  rank: GuRank;
  icon: string;
  /** The one thing it does. */
  ability: string;
  modifiers: Modifier[];
  /** Eaten every in-game day, or it starves. */
  upkeep: { itemId: string; qty: number };
  /** Spirit stones and materials to refine it in the first place. */
  refineCost: number;
  refineInputs: { itemId: string; qty: number }[];
  /** Skill level in Beast Taming required to hold it without being eaten yourself. */
  tamingLevel: number;
  /** Immortal Gu (ranks 6 to 9) also ask a realm: a mortal aperture cannot hold one. */
  realmReq?: number;
  description: string;
}

export const GU_LIST: GuDef[] = [
  // ── Rank 1: cheap, and they still cost you something every day ────
  {
    id: 'moonlightGu',
    name: 'Moonlight Gu',
    rank: 1,
    icon: '🌙',
    ability: 'Throws a blade of cold light',
    modifiers: [{ key: 'attackPct', value: 9 }],
    upkeep: { itemId: 'spirit_grass', qty: 2 },
    refineCost: 1_200,
    refineInputs: [{ itemId: 'spirit_grass', qty: 30 }, { itemId: 'dew_lotus', qty: 10 }],
    tamingLevel: 5,
    description: 'The first Gu anyone refines. It eats grass and spits light, and it has killed a great many people.',
  },
  {
    id: 'liquorwormGu',
    name: 'Liquorworm Gu',
    rank: 1,
    icon: '🍶',
    ability: 'Digests what would otherwise poison you',
    modifiers: [{ key: 'toxicityThreshold', value: 25 }],
    upkeep: { itemId: 'spirit_grass', qty: 3 },
    refineCost: 1_400,
    refineInputs: [{ itemId: 'spirit_grass', qty: 40 }],
    tamingLevel: 6,
    description: 'It lives in the stomach and drinks whatever you were unwise enough to swallow.',
  },
  // ── Rank 2 ────────────────────────────────────────────────────────
  {
    id: 'ironskinGu',
    name: 'Ironskin Gu',
    rank: 2,
    icon: '🛡️',
    ability: 'Hardens the skin from underneath',
    modifiers: [{ key: 'physiqueFlat', value: 22 }, { key: 'maxHpPct', value: 10 }],
    upkeep: { itemId: 'iron_ore', qty: 2 },
    refineCost: 5_000,
    refineInputs: [{ itemId: 'iron_ore', qty: 40 }, { itemId: 'black_iron', qty: 4 }],
    tamingLevel: 14,
    description: 'It eats iron and lays it back down along your bones. Cheaper than a physique, and it can die.',
  },
  {
    id: 'huntingGu',
    name: 'Hunting Gu',
    rank: 2,
    icon: '🐾',
    ability: 'Smells what is worth taking',
    modifiers: [{ key: 'lootChancePct', value: 18 }, { key: 'luckFlat', value: 4 }],
    upkeep: { itemId: 'beast_meat', qty: 2 },
    refineCost: 5_600,
    refineInputs: [{ itemId: 'wolf_pelt', qty: 20 }, { itemId: 'beast_core_1', qty: 5 }],
    tamingLevel: 16,
    description: 'It wants meat, and in exchange it tells you which corpse is worth searching.',
  },
  // ── Rank 3 ────────────────────────────────────────────────────────
  {
    id: 'springAutumnCicada',
    name: 'Spring Autumn Cicada',
    rank: 3,
    icon: '🦗',
    ability: 'Steals back a moment you already spent',
    modifiers: [{ key: 'cultivationPct', value: 16 }, { key: 'insightPct', value: 20 }],
    upkeep: { itemId: 'spirit_jade', qty: 2 },
    refineCost: 24_000,
    refineInputs: [{ itemId: 'spirit_jade', qty: 60 }, { itemId: 'soul_essence', qty: 3 }],
    tamingLevel: 30,
    description:
      'The most famous Gu that has ever existed, and the least understood. It eats jade and gives you back time you thought was gone.',
  },
  {
    id: 'myriadVenomGu',
    name: 'Myriad Venom Gu',
    rank: 3,
    icon: '☠️',
    ability: 'Everything you touch becomes a little poisonous',
    modifiers: [{ key: 'attackPct', value: 20 }, { key: 'lifestealPct', value: 6 }],
    upkeep: { itemId: 'gu_venom', qty: 1 },
    refineCost: 26_000,
    refineInputs: [{ itemId: 'gu_venom', qty: 12 }, { itemId: 'bloodvine', qty: 40 }],
    tamingLevel: 32,
    description: 'It must be fed venom, and if you run out it will find some in you.',
  },
  // ── Rank 4 ────────────────────────────────────────────────────────
  {
    id: 'stoneApertureGu',
    name: 'Stone Aperture Gu',
    rank: 4,
    icon: '🪨',
    ability: 'Widens the aperture itself',
    modifiers: [{ key: 'maxQiFlat', value: 2_500 }, { key: 'qiRegenFlat', value: 6 }],
    upkeep: { itemId: 'earth_marrow_crystal', qty: 1 },
    refineCost: 120_000,
    refineInputs: [{ itemId: 'earth_marrow_crystal', qty: 20 }, { itemId: 'golden_essence_ore', qty: 8 }],
    tamingLevel: 45,
    description: 'It eats the mountain and makes room inside you. Expensive, and the room is real.',
  },
  {
    id: 'fateGu',
    name: 'Fate Gu',
    rank: 5,
    icon: '🎴',
    ability: 'Leans on what was going to happen',
    modifiers: [
      { key: 'luckFlat', value: 20 },
      { key: 'opportunityChancePct', value: 25 },
      { key: 'tribulationResistPct', value: 12 },
    ],
    upkeep: { itemId: 'heaven_defying_fruit', qty: 1 },
    refineCost: 900_000,
    refineInputs: [{ itemId: 'heaven_defying_fruit', qty: 3 }, { itemId: 'soul_essence', qty: 20 }],
    tamingLevel: 60,
    description:
      'It eats things that should not exist, at a rate you cannot sustain, and while it lives the world bends toward you.',
  },
  // ── Immortal Gu, ranks 6 to 9 ─────────────────────────────────────
  // The Fate Gu was the last, around Nascent Soul, and the immortal realms had none. These ask the
  // realm as well as the hand, and they eat what an immortal hunts: beast cores of their band.
  {
    id: 'bloodSeaGu',
    name: 'Blood Sea Immortal Gu',
    rank: 6,
    icon: '🩸',
    ability: 'Drinks what it cuts and gives it back to you',
    modifiers: [{ key: 'attackPct', value: 30 }, { key: 'lifestealPct', value: 6 }],
    upkeep: { itemId: 'beast_core_5', qty: 2 },
    refineCost: 3_000_000_000,
    refineInputs: [{ itemId: 'immortal_jade', qty: 6 }, { itemId: 'beast_core_5', qty: 20 }, { itemId: 'gu_venom', qty: 30 }],
    tamingLevel: 70,
    realmReq: 9,
    description: 'A sea of blood in a body no larger than a thumb. It is never full.',
  },
  {
    id: 'starfireGu',
    name: 'Starfire Immortal Gu',
    rank: 6,
    icon: '🌠',
    ability: 'Burns starlight into qi',
    modifiers: [{ key: 'cultivationPct', value: 25 }, { key: 'insightPct', value: 20 }],
    upkeep: { itemId: 'beast_core_5', qty: 1 },
    refineCost: 3_500_000_000,
    refineInputs: [{ itemId: 'immortal_jade', qty: 8 }, { itemId: 'star_marrow', qty: 4 }, { itemId: 'soul_essence', qty: 30 }],
    tamingLevel: 72,
    realmReq: 9,
    description: 'It hums at night, when the stars are out, and your aperture fills.',
  },
  {
    id: 'wisdomGu',
    name: 'Wisdom Gu',
    rank: 7,
    icon: '🧠',
    ability: 'Thinks for you, faster than you can',
    modifiers: [{ key: 'insightPct', value: 40 }, { key: 'skillXpPct', value: 30 }],
    upkeep: { itemId: 'beast_core_6', qty: 1 },
    refineCost: 30_000_000_000,
    refineInputs: [{ itemId: 'void_iron', qty: 6 }, { itemId: 'beast_core_6', qty: 15 }, { itemId: 'soul_essence', qty: 60 }],
    tamingLevel: 78,
    realmReq: 11,
    description: 'Every answer you have ever reached, it reached first and let you have.',
  },
  {
    id: 'rebirthGu',
    name: 'Spring Rebirth Immortal Gu',
    rank: 7,
    icon: '🌱',
    ability: 'Grows back whatever is lost',
    modifiers: [{ key: 'maxHpPct', value: 30 }, { key: 'hpRegenFlat', value: 60 }, { key: 'lifespanFlat', value: 500 }],
    upkeep: { itemId: 'beast_core_6', qty: 1 },
    refineCost: 32_000_000_000,
    refineInputs: [{ itemId: 'void_iron', qty: 6 }, { itemId: 'immortal_peach_blossom', qty: 20 }, { itemId: 'beast_core_6', qty: 15 }],
    tamingLevel: 80,
    realmReq: 11,
    description: 'Cut it in half and there are two. Cut you in half and, with it, there is still one.',
  },
  {
    id: 'reverseFlowGu',
    name: 'Reverse Flow River Gu',
    rank: 8,
    icon: '🌊',
    ability: 'Turns a blow back up its own river',
    modifiers: [{ key: 'attackPct', value: 40 }, { key: 'critChancePct', value: 6 }],
    upkeep: { itemId: 'beast_core_7', qty: 1 },
    refineCost: 400_000_000_000,
    refineInputs: [{ itemId: 'dao_fragment', qty: 3 }, { itemId: 'beast_core_7', qty: 12 }, { itemId: 'gu_venom', qty: 80 }],
    tamingLevel: 86,
    realmReq: 13,
    description: 'A river that runs uphill, and takes whatever was thrown in it back to whoever threw it.',
  },
  {
    id: 'thievingHeavenGu',
    name: 'Thieving Heaven Gu',
    rank: 8,
    icon: '🫳',
    ability: 'Takes a little of heaven’s own luck',
    modifiers: [{ key: 'lootChancePct', value: 30 }, { key: 'luckFlat', value: 25 }, { key: 'opportunityChancePct', value: 30 }],
    upkeep: { itemId: 'beast_core_7', qty: 1 },
    refineCost: 450_000_000_000,
    refineInputs: [{ itemId: 'dao_fragment', qty: 4 }, { itemId: 'heaven_defying_fruit', qty: 10 }, { itemId: 'beast_core_7', qty: 12 }],
    tamingLevel: 88,
    realmReq: 13,
    description: 'Heaven has noticed something missing. It has not yet noticed what.',
  },
  {
    id: 'eternalLifeGu',
    name: 'Eternal Life Gu',
    rank: 9,
    icon: '♾️',
    ability: 'Will not let you end',
    modifiers: [{ key: 'lifespanFlat', value: 2000 }, { key: 'maxHpPct', value: 40 }, { key: 'cultivationPct', value: 30 }],
    upkeep: { itemId: 'beast_core_8', qty: 1 },
    refineCost: 15_000_000_000_000,
    refineInputs: [{ itemId: 'dao_fragment', qty: 10 }, { itemId: 'beast_core_8', qty: 10 }, { itemId: 'immortal_peach_blossom', qty: 40 }],
    tamingLevel: 94,
    realmReq: 15,
    description: 'Only nine have ever been refined. Every one of their holders is still alive.',
  },
  {
    id: 'primordialApertureGu',
    name: 'Primordial Aperture Gu',
    rank: 9,
    icon: '🕳️',
    ability: 'Opens the aperture onto the first qi',
    modifiers: [{ key: 'maxQiFlat', value: 20_000 }, { key: 'qiRegenFlat', value: 100 }, { key: 'cultivationPct', value: 35 }],
    upkeep: { itemId: 'beast_core_8', qty: 1 },
    refineCost: 18_000_000_000_000,
    refineInputs: [{ itemId: 'dao_fragment', qty: 12 }, { itemId: 'beast_core_8', qty: 12 }, { itemId: 'soul_essence', qty: 200 }],
    tamingLevel: 96,
    realmReq: 15,
    description: 'The aperture becomes a door, and on the other side is where qi comes from.',
  },
];

export const GU_BY_ID: Record<string, GuDef> = Object.fromEntries(GU_LIST.map((g) => [g.id, g]));

/**
 * The aperture holds only so much. Rank is the weight: a rank 5 Gu takes five of the room a rank 1
 * takes, so the fantasy of holding everything is never available.
 */
export function apertureCapacity(realmIndex: number, senseTempered: number): number {
  return 3 + realmIndex * 2 + Math.floor(senseTempered / 20);
}

export function apertureUsed(held: { defId: string; grade?: number }[]): number {
  return held.reduce((sum, g) => sum + (GU_BY_ID[g.defId]?.rank ?? 1) + (g.grade ?? 0), 0);
}

/**
 * An unfed Gu goes dormant: it gives nothing until it is fed again, and wakes then. It dies only if
 * left unfed this many in-game days, a whole real day. It used to die after three (twelve real
 * minutes), and a Gu whose food ran out while you were away was simply gone when you came back.
 */
export const STARVE_DAYS = 360;
/** A dormant Gu gives none of its ability. */
export const STARVING_POTENCY = 0;
/** Warn when any Gu has fewer than this many in-game days of food left: about a real hour. */
export const FOOD_WARNING_DAYS = 15;

/**
 * A Gu refined upward (refineUpward, systems/gu.ts): another of its kind refined into it, its
 * materials and stones paid again for each grade. Each grade is a rank heavier in the aperture, its
 * ability half again as strong, and it eats one more a day.
 */
export const GU_MAX_GRADE = 2;
export const GU_GRADE_MULT = 0.5;

/**
 * Killer moves (杀招): certain Gu held together, all awake, make something none of them does alone.
 * On top of their own abilities.
 */
export interface KillerMoveDef {
  id: string;
  name: string;
  gu: string[];
  description: string;
  modifiers: Modifier[];
}

export const KILLER_MOVES: KillerMoveDef[] = [
  { id: 'drunkenMoon', name: 'Drunken Moon Blade', gu: ['moonlightGu', 'liquorwormGu'], description: 'Light thrown by a hand the liquor has steadied.', modifiers: [{ key: 'attackPct', value: 8 }, { key: 'critChancePct', value: 3 }] },
  { id: 'ironHound', name: 'Iron Hound', gu: ['ironskinGu', 'huntingGu'], description: 'Hard to hurt, and it smells the prize first.', modifiers: [{ key: 'maxHpPct', value: 8 }, { key: 'lootChancePct', value: 10 }] },
  { id: 'witheringSpring', name: 'Withering Spring', gu: ['springAutumnCicada', 'myriadVenomGu'], description: 'Time stolen back from whatever the venom touches.', modifiers: [{ key: 'lifestealPct', value: 4 }, { key: 'insightPct', value: 10 }] },
  { id: 'mountainOfFate', name: 'Mountain of Fate', gu: ['stoneApertureGu', 'fateGu'], description: 'An aperture wide enough to hold what was going to happen.', modifiers: [{ key: 'qiRegenFlat', value: 10 }, { key: 'luckFlat', value: 10 }] },
  { id: 'moonlitSpring', name: 'Moonlit Spring and Autumn', gu: ['moonlightGu', 'springAutumnCicada', 'fateGu'], description: 'The first Gu, the famous one, and the one that leans on fate, turning as one.', modifiers: [{ key: 'cultivationPct', value: 15 }, { key: 'opportunityChancePct', value: 10 }] },
  { id: 'bloodStarfall', name: 'Blood Starfall', gu: ['bloodSeaGu', 'starfireGu'], description: 'Starlight that falls red.', modifiers: [{ key: 'attackPct', value: 20 }, { key: 'cultivationPct', value: 10 }] },
  { id: 'evergreenMind', name: 'Evergreen Mind', gu: ['wisdomGu', 'rebirthGu'], description: 'A mind that grows back sharper every time.', modifiers: [{ key: 'insightPct', value: 20 }, { key: 'maxHpPct', value: 15 }] },
  { id: 'heavenRiverTheft', name: 'Heaven River Theft', gu: ['reverseFlowGu', 'thievingHeavenGu'], description: 'What heaven threw at you, and some of what it kept.', modifiers: [{ key: 'attackPct', value: 25 }, { key: 'luckFlat', value: 10 }] },
  { id: 'endlessOrigin', name: 'Endless Origin', gu: ['eternalLifeGu', 'primordialApertureGu'], description: 'A life with no end, fed from where qi begins.', modifiers: [{ key: 'cultivationPct', value: 30 }, { key: 'lifespanFlat', value: 2000 }] },
];

/** Gu cultivation is a path you commit to, not a menu you browse. */
export const GU_UNLOCK_TAMING_LEVEL = 5;
