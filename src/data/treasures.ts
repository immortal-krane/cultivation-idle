import type { Element, ItemQty, Modifier } from './types';

// Heaven and Earth Treasures (天材地宝). See docs/SPEC.md (M9) §1.
// Twenty-four named treasures hold a numbered place on the Heavenly Treasure Ranking, rank 1
// being the strongest. The shape of the idea comes from the Heavenly Flame Ranking in Battle
// Through the Heavens, widened from flames to all eight elements.

export interface TreasureDef {
  id: string;
  /** Place on the Heavenly Treasure Ranking. 1 is the strongest; 0 means unranked. */
  rank: number;
  name: string;
  element: Element;
  icon: string;
  /** Realm index required before you may even attempt to subdue it. */
  realmReq: number;
  /** Raw resistance. Weighed against your subdue power. */
  difficulty: number;
  /** Drives the size of every modifier it grants. */
  potency: number;
  modifiers: Modifier[];
  /** One line on what holding it feels like. */
  description: string;
  /** Refined by hand rather than found, and weaker for it. */
  artificial?: boolean;
}

/** What each element strengthens. Shown on the Ranking so the player can plan. */
export const TREASURE_DOMAIN: Record<Element, string> = {
  fire: 'Alchemy. Pills refine faster and finer.',
  water: 'Recovery. Wounds close and vitality returns.',
  wood: 'Life. Herbs swell, fields quicken, years lengthen.',
  metal: 'Forging. Artifacts take a keener edge.',
  earth: 'Endurance. Blows land softer, formations hold longer.',
  lightning: "Heaven's judgement. Tribulation lightning burns less.",
  ice: 'Stillness. Qi settles and turbulence drains away.',
  wind: 'Swiftness. Strikes come quicker and miss you more often.',
};

/**
 * The Heavenly Treasure Ranking, strongest first. Ranks 1 to 4 are not obtainable by finding:
 * they exist so a devouring treasure has somewhere to climb.
 */
export const TREASURES: TreasureDef[] = [
  // ── The peak. Reached by devouring, never found. ────────────────────
  {
    id: 'void_devouring_flame',
    rank: 1,
    name: 'Void Devouring Flame',
    element: 'fire',
    icon: '🔥',
    realmReq: 5,
    difficulty: 4200,
    potency: 100,
    modifiers: [
      { key: 'craftQualityFlat', value: 22 },
      { key: 'skillSpeedPct', value: 30 },
      { key: 'cultivationPct', value: 20 },
    ],
    description: 'It eats flame, and what it eats it becomes. Nothing on the Ranking stands above it.',
  },
  {
    id: 'primordial_chaos_water',
    rank: 2,
    name: 'Primordial Chaos Water',
    element: 'water',
    icon: '🌊',
    realmReq: 5,
    difficulty: 3900,
    potency: 94,
    modifiers: [
      { key: 'hpRegenFlat', value: 60 },
      { key: 'maxHpPct', value: 25 },
      { key: 'lifespanFlat', value: 60 },
    ],
    description: 'Water from before the world had shape. It remembers how to mend anything.',
  },
  {
    id: 'world_root_divine_wood',
    rank: 3,
    name: 'World Root Divine Wood',
    element: 'wood',
    icon: '🌳',
    realmReq: 5,
    difficulty: 3700,
    potency: 90,
    modifiers: [
      { key: 'lifespanFlat', value: 120 },
      { key: 'farmingSpeedPct', value: 45 },
      { key: 'gatherYieldPct', value: 35 },
    ],
    description: 'A splinter of the tree the world grew on. Everything near it wants to live.',
  },
  {
    id: 'heaven_severing_gold',
    rank: 4,
    name: 'Heaven Severing Gold',
    element: 'metal',
    icon: '🗡️',
    realmReq: 5,
    difficulty: 3600,
    potency: 88,
    modifiers: [
      { key: 'attackPct', value: 30 },
      { key: 'craftQualityFlat', value: 18 },
      { key: 'critChancePct', value: 8 },
    ],
    description: 'Metal that cut something it should not have, and kept the edge.',
  },

  // ── Rank 5 to 12: the late game. Nascent Soul and beyond. ──────────
  {
    id: 'nine_serene_wind_flame',
    rank: 5,
    name: 'Nine Serene Wind Flame',
    element: 'fire',
    icon: '💨',
    realmReq: 4,
    difficulty: 2600,
    potency: 74,
    modifiers: [
      { key: 'craftQualityFlat', value: 14 },
      { key: 'skillSpeedPct', value: 20 },
      { key: 'attackSpeedPct', value: 10 },
    ],
    description: 'A flame that burns without heat, fed by wind out of the deep places.',
  },
  {
    id: 'nine_dragon_lightning',
    rank: 6,
    name: 'Nine Dragon Lightning Pearl',
    element: 'lightning',
    icon: '⚡',
    realmReq: 4,
    difficulty: 2500,
    potency: 72,
    modifiers: [
      { key: 'tribulationResistPct', value: 28 },
      { key: 'attackPct', value: 16 },
    ],
    description: 'Nine strikes of heavenly lightning, coiled and kept. Heaven recognises its own.',
  },
  {
    id: 'six_paths_reincarnation_flame',
    rank: 7,
    name: 'Six Paths Reincarnation Flame',
    element: 'fire',
    icon: '☯️',
    realmReq: 4,
    difficulty: 2400,
    potency: 70,
    modifiers: [
      { key: 'craftQualityFlat', value: 13 },
      { key: 'insightPct', value: 22 },
      { key: 'heartDemonResist', value: 18 },
    ],
    description: 'It burns what a soul carries between lives. Alchemists fear it and want it.',
  },
  {
    id: 'myriad_beast_spirit_wood',
    rank: 8,
    name: 'Myriad Beast Spirit Wood',
    element: 'wood',
    icon: '🌲',
    realmReq: 4,
    difficulty: 2300,
    potency: 68,
    modifiers: [
      { key: 'lifespanFlat', value: 55 },
      { key: 'farmingSpeedPct', value: 30 },
      { key: 'maxHpPct', value: 12 },
    ],
    description: 'Ten thousand beasts sheltered under it. Something of each one stayed behind.',
  },
  {
    id: 'abyssal_cold_marrow',
    rank: 9,
    name: 'Abyssal Cold Marrow',
    element: 'ice',
    icon: '🧊',
    realmReq: 4,
    difficulty: 2200,
    potency: 66,
    modifiers: [
      { key: 'stabilityPct', value: 30 },
      { key: 'turbulenceDecayPct', value: 35 },
      { key: 'soulDefenseFlat', value: 40 },
    ],
    description: 'Drawn from where the sea has no bottom. Your qi goes very quiet near it.',
  },
  {
    id: 'yellow_springs_earth_heart',
    rank: 10,
    name: 'Yellow Springs Earth Heart',
    element: 'earth',
    icon: '⛰️',
    realmReq: 4,
    difficulty: 2100,
    potency: 64,
    modifiers: [
      { key: 'qiShieldFlat', value: 70 },
      { key: 'maxHpPct', value: 18 },
      { key: 'physiqueFlat', value: 30 },
    ],
    description: 'The weight of everything buried, pressed into one warm stone.',
  },
  {
    id: 'gale_severing_wind_spirit',
    rank: 11,
    name: 'Gale Severing Wind Spirit',
    element: 'wind',
    icon: '🌪️',
    realmReq: 4,
    difficulty: 2000,
    potency: 62,
    modifiers: [
      { key: 'attackSpeedPct', value: 24 },
      { key: 'evasionFlat', value: 55 },
    ],
    description: 'It has never once been held still, and resents the attempt.',
  },
  {
    id: 'star_iron_essence',
    rank: 12,
    name: 'Fallen Star Iron Essence',
    element: 'metal',
    icon: '🌠',
    realmReq: 4,
    difficulty: 1900,
    potency: 60,
    modifiers: [
      { key: 'attackPct', value: 20 },
      { key: 'craftQualityFlat', value: 11 },
      { key: 'accuracyFlat', value: 40 },
    ],
    description: 'It fell a very long way and is still angry about the landing.',
  },

  // ── Rank 13 to 18: Core Formation's reach. ─────────────────────────
  {
    id: 'fallen_heart_flame',
    rank: 13,
    name: 'Fallen Heart Flame',
    element: 'fire',
    icon: '🔥',
    realmReq: 3,
    difficulty: 1250,
    potency: 48,
    modifiers: [
      { key: 'craftQualityFlat', value: 9 },
      { key: 'skillSpeedPct', value: 14 },
    ],
    description: 'It sleeps under a mountain and wakes when something worth burning comes close.',
  },
  {
    id: 'sea_heart_flame',
    rank: 14,
    name: 'Sea Heart Flame',
    element: 'fire',
    icon: '🩵',
    realmReq: 3,
    difficulty: 1180,
    potency: 46,
    modifiers: [
      { key: 'craftQualityFlat', value: 8 },
      { key: 'hpRegenFlat', value: 18 },
    ],
    description: 'A flame that burns underwater, which everyone agrees should not be possible.',
  },
  {
    id: 'frost_soul_spring',
    rank: 15,
    name: 'Frost Soul Spring',
    element: 'water',
    icon: '💧',
    realmReq: 3,
    difficulty: 1100,
    potency: 44,
    modifiers: [
      { key: 'hpRegenFlat', value: 26 },
      { key: 'maxHpPct', value: 10 },
    ],
    description: 'Spring water that never freezes and never warms. It tastes of nothing at all.',
  },
  {
    id: 'thunder_veined_amber',
    rank: 16,
    name: 'Thunder Veined Amber',
    element: 'lightning',
    icon: '🟡',
    realmReq: 3,
    difficulty: 1050,
    potency: 42,
    modifiers: [
      { key: 'tribulationResistPct', value: 16 },
      { key: 'attackPct', value: 10 },
    ],
    description: 'Lightning caught in sap a hundred thousand years ago, still trying to get out.',
  },
  {
    id: 'turtle_spirit_earth',
    rank: 17,
    name: 'Turtle Spirit Earth',
    element: 'earth',
    icon: '🐢',
    realmReq: 3,
    difficulty: 1000,
    potency: 40,
    modifiers: [
      { key: 'qiShieldFlat', value: 40 },
      { key: 'physiqueFlat', value: 18 },
    ],
    description: 'Soil from beneath a shell that outlived three dynasties without hurrying.',
  },
  {
    id: 'hollow_wind_jade',
    rank: 18,
    name: 'Hollow Wind Jade',
    element: 'wind',
    icon: '🫧',
    realmReq: 3,
    difficulty: 950,
    potency: 38,
    modifiers: [
      { key: 'attackSpeedPct', value: 14 },
      { key: 'evasionFlat', value: 30 },
    ],
    description: 'Hold it to your ear and something far away is always moving.',
  },

  // ── Rank 19 to 24: a first treasure, for Foundation Establishment. ──
  {
    id: 'volcanic_rock_flame',
    rank: 19,
    name: 'Volcanic Rock Flame',
    element: 'fire',
    icon: '🌋',
    realmReq: 2,
    difficulty: 540,
    potency: 28,
    modifiers: [
      { key: 'craftQualityFlat', value: 5 },
      { key: 'skillSpeedPct', value: 8 },
    ],
    description: 'The lowest flame worth the name, and the first most alchemists ever hold.',
  },
  {
    id: 'cold_marrow_ice',
    rank: 20,
    name: 'Cold Marrow Ice',
    element: 'ice',
    icon: '❄️',
    realmReq: 2,
    difficulty: 500,
    potency: 26,
    modifiers: [
      { key: 'stabilityPct', value: 12 },
      { key: 'turbulenceDecayPct', value: 15 },
    ],
    description: 'Ice from a cave where sound does not carry.',
  },
  {
    id: 'iron_bark_heart',
    rank: 21,
    name: 'Iron Bark Heartwood',
    element: 'wood',
    icon: '🪵',
    realmReq: 2,
    difficulty: 470,
    potency: 25,
    modifiers: [
      { key: 'lifespanFlat', value: 18 },
      { key: 'farmingSpeedPct', value: 14 },
    ],
    description: 'A tree that grew through a blade and closed over it.',
  },
  {
    id: 'dark_yellow_flame',
    rank: 22,
    name: 'Dark Yellow Flame',
    element: 'fire',
    icon: '🕯️',
    realmReq: 2,
    difficulty: 440,
    potency: 23,
    modifiers: [
      { key: 'craftQualityFlat', value: 4 },
      { key: 'attackPct', value: 6 },
    ],
    description: 'Dim, sullen and easy to underestimate. It has outlasted brighter flames.',
  },
  {
    id: 'stone_vein_essence',
    rank: 23,
    name: 'Stone Vein Essence',
    element: 'earth',
    icon: '🪨',
    realmReq: 2,
    difficulty: 410,
    potency: 22,
    modifiers: [
      { key: 'qiShieldFlat', value: 18 },
      { key: 'physiqueFlat', value: 8 },
    ],
    description: 'Where a spirit vein runs thickest, the stone itself starts to wake up.',
  },
  {
    id: 'whisper_wind_pearl',
    rank: 24,
    name: 'Whisper Wind Pearl',
    element: 'wind',
    icon: '🤍',
    realmReq: 2,
    difficulty: 380,
    potency: 20,
    modifiers: [
      { key: 'attackSpeedPct', value: 7 },
      { key: 'evasionFlat', value: 16 },
    ],
    description: 'Last on the Ranking, and still worth more than most sects will ever own.',
  },

  // ── Nascent Treasures: refined by hand, unranked, deliberately weaker. ──
  ...([
    ['fire', 'Nascent Ember', '🔴', [{ key: 'craftQualityFlat', value: 4 }, { key: 'skillSpeedPct', value: 7 }]],
    ['water', 'Nascent Spring', '🔵', [{ key: 'hpRegenFlat', value: 13 }, { key: 'maxHpPct', value: 5 }]],
    ['wood', 'Nascent Sapling', '🟢', [{ key: 'farmingSpeedPct', value: 13 }, { key: 'lifespanFlat', value: 10 }]],
    ['metal', 'Nascent Edge', '⚪', [{ key: 'attackPct', value: 8 }, { key: 'craftQualityFlat', value: 4 }]],
    ['earth', 'Nascent Cairn', '🟤', [{ key: 'qiShieldFlat', value: 17 }, { key: 'physiqueFlat', value: 7 }]],
    ['lightning', 'Nascent Spark', '🟣', [{ key: 'tribulationResistPct', value: 7 }, { key: 'attackPct', value: 5 }]],
    ['ice', 'Nascent Rime', '🔷', [{ key: 'stabilityPct', value: 12 }, { key: 'turbulenceDecayPct', value: 13 }]],
    ['wind', 'Nascent Gale', '🟩', [{ key: 'attackSpeedPct', value: 7 }, { key: 'evasionFlat', value: 14 }]],
  ] as [Element, string, string, Modifier[]][]).map(([element, name, icon, modifiers]) => ({
    id: `nascent_${element}`,
    rank: 0,
    name,
    element,
    icon,
    realmReq: 2,
    // Made rather than caught, so it does not fight you. It is simply weaker.
    difficulty: 0,
    potency: 17,
    modifiers,
    artificial: true,
    description: `A ${element} treasure coaxed into being by hand. It holds no place on the Ranking, and it knows.`,
  })),
];

export const TREASURE_BY_ID: Record<string, TreasureDef> = Object.fromEntries(
  TREASURES.map((t) => [t.id, t]),
);

/** Everything that holds a number on the Ranking, strongest first. */
export const RANKED_TREASURES = TREASURES.filter((t) => t.rank > 0).sort((a, b) => a.rank - b.rank);

/** Ranks 1 to 4 are only ever reached by devouring, so they never drop. */
export const FINDABLE_TREASURES = RANKED_TREASURES.filter((t) => t.rank > 4);

export const NASCENT_TREASURES = TREASURES.filter((t) => t.artificial);

/** Attunement slots by realm index. Foundation Establishment is the first that can hold one. */
export function treasureSlots(realmIndex: number): number {
  if (realmIndex >= 7) return 6;
  if (realmIndex >= 6) return 5;
  if (realmIndex >= 5) return 4;
  if (realmIndex >= 4) return 3;
  if (realmIndex >= 3) return 2;
  if (realmIndex >= 2) return 1;
  return 0;
}

/**
 * Refining a Nascent Treasure by hand. It costs a great deal and gives you something the
 * Heavenly Ranking does not recognise, which is the trade the player is making.
 */
export interface NascentRecipe {
  element: Element;
  /** Minimum level in both Alchemy and Artifact Forging. */
  skillLevel: number;
  stones: number;
  inputs: ItemQty[];
}

export const NASCENT_RECIPES: NascentRecipe[] = [
  { element: 'fire', skillLevel: 45, stones: 8_000, inputs: [{ itemId: 'flame_lily', qty: 20 }, { itemId: 'scorch_iron', qty: 12 }] },
  { element: 'water', skillLevel: 45, stones: 8_000, inputs: [{ itemId: 'spirit_spring_water', qty: 15 }, { itemId: 'frost_orchid', qty: 12 }] },
  { element: 'wood', skillLevel: 45, stones: 8_000, inputs: [{ itemId: 'thunderwood_bark', qty: 10 }, { itemId: 'jade_ginseng', qty: 25 }] },
  { element: 'metal', skillLevel: 50, stones: 11_000, inputs: [{ itemId: 'golden_essence_ore', qty: 10 }, { itemId: 'black_iron', qty: 20 }] },
  { element: 'earth', skillLevel: 50, stones: 11_000, inputs: [{ itemId: 'earth_marrow_crystal', qty: 15 }, { itemId: 'earth_marrow_root', qty: 15 }] },
  { element: 'lightning', skillLevel: 55, stones: 15_000, inputs: [{ itemId: 'thunder_crystal', qty: 18 }, { itemId: 'thunderwood_bark', qty: 12 }] },
  { element: 'ice', skillLevel: 55, stones: 15_000, inputs: [{ itemId: 'frost_jade', qty: 12 }, { itemId: 'snow_lotus', qty: 6 }] },
  { element: 'wind', skillLevel: 55, stones: 15_000, inputs: [{ itemId: 'spirit_jade', qty: 40 }, { itemId: 'frost_orchid', qty: 20 }] },
];

export const NASCENT_RECIPE_BY_ELEMENT: Record<string, NascentRecipe> = Object.fromEntries(
  NASCENT_RECIPES.map((r) => [r.element, r]),
);

/** Devour progress needed before a treasure climbs one place on the Ranking. */
export const DEVOURS_PER_RANK = 3;

/** A devoured treasure of the same element is worth this much more. */
export const SAME_ELEMENT_DEVOUR_BONUS = 2;

/** Each treasure eaten raises potency by this fraction of the base. */
export const DEVOUR_POTENCY_STEP = 0.06;

/**
 * How far beneath itself a treasure will stoop to eat. A rank 9 treasure will take rank 11 and
 * better; climb it to rank 8 and that same rank 11 is now beneath it and gives nothing. Every
 * place you climb raises the calibre of food the next place demands, which is the point of the
 * Ranking: the peak is not reached by swallowing scraps for long enough.
 */
export const MAX_DEVOUR_RANK_GAP = 2;

/** What a devoured treasure is worth, by how many places beneath the eater it stood. */
export const DEVOUR_WORTH_BY_GAP = [1, 0.6, 0.3];

/**
 * An unranked treasure — anything refined by hand — counts as standing one place below the worst
 * ranked one. It holds no place on the Ranking, and a climbing treasure can tell.
 */
export function effectiveDevourRank(def: TreasureDef): number {
  return def.rank > 0 ? def.rank : RANKED_TREASURES.length + 1;
}

/**
 * What eating `food` is worth to `eater`, in devour progress. Zero means it will not eat it at
 * all: the food stands too far beneath it to be worth the trouble.
 */
export function devourWorth(eater: TreasureDef, food: TreasureDef): number {
  const gap = Math.max(0, effectiveDevourRank(food) - eater.rank);
  if (gap > MAX_DEVOUR_RANK_GAP) return 0;
  const base = DEVOUR_WORTH_BY_GAP[gap];
  return food.element === eater.element ? base * SAME_ELEMENT_DEVOUR_BONUS : base;
}

/** The worst rank a treasure at this rank will still eat. */
export function lowestEdibleRank(eaterRank: number): number {
  return eaterRank + MAX_DEVOUR_RANK_GAP;
}
