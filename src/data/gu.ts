import type { Modifier } from './types';

// Gu cultivation (蛊). See docs/SPEC.md (M15) §2.
//
// From Reverend Insanity: "humans are the spirit of all living beings, Gu are the essence of heaven
// and earth". A Gu is a living thing that grants exactly one ability and never stops eating. You do
// not level a Gu. You feed it, or it dies, and what it was doing for you stops.
//
// It is deliberately the ugliest system in the game: powerful, cheap to start, and it bills you
// every single day for the rest of the run.

export type GuRank = 1 | 2 | 3 | 4 | 5;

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
];

export const GU_BY_ID: Record<string, GuDef> = Object.fromEntries(GU_LIST.map((g) => [g.id, g]));

/**
 * The aperture holds only so much. Rank is the weight: a rank 5 Gu takes five of the room a rank 1
 * takes, so the fantasy of holding everything is never available.
 */
export function apertureCapacity(realmIndex: number, senseTempered: number): number {
  return 3 + realmIndex * 2 + Math.floor(senseTempered / 20);
}

export function apertureUsed(held: { defId: string }[]): number {
  return held.reduce((sum, g) => sum + (GU_BY_ID[g.defId]?.rank ?? 1), 0);
}

/** A starving Gu weakens, then dies. This is how many days of hunger it survives. */
export const STARVE_DAYS = 3;
/** A hungry Gu gives only this share of its ability. */
export const STARVING_POTENCY = 0.35;

/** Gu cultivation is a path you commit to, not a menu you browse. */
export const GU_UNLOCK_TAMING_LEVEL = 5;
