import { an, sentence } from '../engine/numText';
import { REALMS, statFollowed } from './realms';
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
  /** On the Immortal Ranking, the second ranking, for the realms past Spirit Severing. */
  tier?: 'immortal';
  /** A sect founder's treasure, given with the sect's founding inheritance and found nowhere else. */
  founderOf?: string;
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
    description: `${sentence(an(element))} treasure coaxed into being by hand. It holds no place on the Ranking, and it knows.`,
  })),
];


/**
 * The Immortal Ranking: sixteen treasures for the realms past Spirit Severing, where the first
 * Ranking ends. Its own places, 1 the strongest; the top two are reached only by devouring. Every
 * bonus is a share, so none of them falls behind the realm (the Opportunities and Treasures pass).
 */
export const IMMORTAL_TREASURES: TreasureDef[] = [
  {
    id: 'void_crossing_wind',
    rank: 16,
    tier: 'immortal',
    name: 'Void-Crossing Wind',
    element: 'wind',
    icon: '🌀',
    realmReq: 6,
    difficulty: 3090,
    potency: 60,
    modifiers: [{ key: 'attackSpeedPct', value: 14 }, { key: 'lootChancePct', value: 10 }],
    description: 'A wind that blows between worlds. It has never once touched the ground of either.',
  },
  {
    id: 'ninth_underworld_frost',
    rank: 15,
    tier: 'immortal',
    name: 'Frost of the Ninth Underworld',
    element: 'ice',
    icon: '❄️',
    realmReq: 6,
    difficulty: 3090,
    potency: 65,
    modifiers: [{ key: 'stabilityPct', value: 22 }, { key: 'turbulenceDecayPct', value: 27 }, { key: 'insightPct', value: 11 }],
    description: 'Cold enough that the dead below it stopped moving long before they died.',
  },
  {
    id: 'breathing_soil',
    rank: 14,
    tier: 'immortal',
    name: 'Breathing Soil',
    element: 'earth',
    icon: '🟫',
    realmReq: 7,
    difficulty: 3600,
    potency: 70,
    modifiers: [{ key: 'maxHpPct', value: 23 }, { key: 'heartDemonResist', value: 14 }],
    description: 'The soil that grows of itself, which an old flood was once dammed with. It is still growing.',
  },
  {
    id: 'abyssal_weak_water',
    rank: 13,
    tier: 'immortal',
    name: 'Weak Water of the Abyss',
    element: 'water',
    icon: '💧',
    realmReq: 7,
    difficulty: 3600,
    potency: 75,
    modifiers: [{ key: 'maxHpPct', value: 22 }, { key: 'lifestealPct', value: 4 }, { key: 'lifespanFlat', value: 25 }],
    description: 'Water that will not hold up a feather. Everything that falls into it falls forever.',
  },
  {
    id: 'heavens_edge_gold',
    rank: 12,
    tier: 'immortal',
    name: 'Geng-Gold of Heaven’s Edge',
    element: 'metal',
    icon: '🥇',
    realmReq: 8,
    difficulty: 4120,
    potency: 80,
    modifiers: [{ key: 'attackPct', value: 24 }, { key: 'critChancePct', value: 8 }],
    description: 'Gold from the rim of the sky, where heaven was cut to shape and the offcuts fell.',
  },
  {
    id: 'fusang_sun_root',
    rank: 11,
    tier: 'immortal',
    name: 'Fusang Sun-Root',
    element: 'wood',
    icon: '🌅',
    realmReq: 9,
    difficulty: 4630,
    potency: 85,
    modifiers: [{ key: 'lifespanFlat', value: 42 }, { key: 'farmingSpeedPct', value: 42 }, { key: 'gatherYieldPct', value: 35 }],
    description: 'A root of the tree the suns roost in. It is warm in the dark and grows toward noon.',
  },
  {
    id: 'purple_heaven_thunder',
    rank: 10,
    tier: 'immortal',
    name: 'Purple Heaven Divine Thunder',
    element: 'lightning',
    icon: '🟪',
    realmReq: 9,
    difficulty: 4630,
    potency: 90,
    modifiers: [{ key: 'tribulationResistPct', value: 27 }, { key: 'attackPct', value: 18 }],
    description: 'Thunder the Heavenly Court keeps for its own judgements, escaped once and never recaptured.',
  },
  {
    id: 'samadhi_true_fire',
    rank: 9,
    tier: 'immortal',
    name: 'Samadhi True Fire',
    element: 'fire',
    icon: '🔥',
    realmReq: 10,
    difficulty: 5150,
    potency: 95,
    modifiers: [{ key: 'craftQualityFlat', value: 25 }, { key: 'skillSpeedPct', value: 34 }, { key: 'cultivationPct', value: 19 }],
    description: 'Fire lit from stillness itself. It burns only what the one who holds it no longer needs.',
  },
  {
    id: 'primal_chaos_wind',
    rank: 8,
    tier: 'immortal',
    name: 'Primal Chaos Wind',
    element: 'wind',
    icon: '🌪️',
    realmReq: 11,
    difficulty: 5660,
    potency: 100,
    modifiers: [{ key: 'attackSpeedPct', value: 23 }, { key: 'lootChancePct', value: 16 }],
    description: 'The first wind, from before the world sorted itself into directions.',
  },
  {
    id: 'nine_heavens_mountain_heart',
    rank: 7,
    tier: 'immortal',
    name: 'Nine Heavens Mountain Heart',
    element: 'earth',
    icon: '⛰️',
    realmReq: 12,
    difficulty: 6180,
    potency: 105,
    modifiers: [{ key: 'maxHpPct', value: 34 }, { key: 'heartDemonResist', value: 21 }],
    description: 'The heart of the mountain that holds the ninth heaven up. Someone has replaced it with a copy.',
  },
  {
    id: 'moon_palace_cold_essence',
    rank: 6,
    tier: 'immortal',
    name: 'Moon-Palace Cold Essence',
    element: 'ice',
    icon: '🌕',
    realmReq: 13,
    difficulty: 6690,
    potency: 110,
    modifiers: [{ key: 'stabilityPct', value: 36 }, { key: 'turbulenceDecayPct', value: 45 }, { key: 'insightPct', value: 18 }],
    description: 'Cold gathered from the moon’s empty palace, where one woman has been lonely a very long time.',
  },
  {
    id: 'heavenly_river_origin_water',
    rank: 5,
    tier: 'immortal',
    name: 'Heavenly River Origin Water',
    element: 'water',
    icon: '🌌',
    realmReq: 14,
    difficulty: 7210,
    potency: 115,
    modifiers: [{ key: 'maxHpPct', value: 34 }, { key: 'lifestealPct', value: 6 }, { key: 'lifespanFlat', value: 38 }],
    description: 'Water from the source of the river of stars, which divides the herd-boy from the weaver.',
  },
  {
    id: 'taiyi_gold_essence',
    rank: 4,
    tier: 'immortal',
    name: 'Taiyi Gold Essence',
    element: 'metal',
    icon: '✴️',
    realmReq: 15,
    difficulty: 7720,
    potency: 120,
    modifiers: [{ key: 'attackPct', value: 35 }, { key: 'critChancePct', value: 12 }],
    description: 'Gold from the Supreme One’s own furnace. Every weapon in heaven was measured against it.',
  },
  {
    id: 'jianmu_heart',
    rank: 3,
    tier: 'immortal',
    name: 'Heart of the Jianmu',
    element: 'wood',
    icon: '🌲',
    realmReq: 16,
    difficulty: 8240,
    potency: 125,
    modifiers: [{ key: 'lifespanFlat', value: 61 }, { key: 'farmingSpeedPct', value: 61 }, { key: 'gatherYieldPct', value: 51 }],
    description: 'The heart of the tree the gods once climbed between heaven and earth, before the way was cut.',
  },
  {
    id: 'primordial_tribulation_thunder',
    rank: 2,
    tier: 'immortal',
    name: 'Primordial Tribulation Thunder',
    element: 'lightning',
    icon: '⚡',
    realmReq: 17,
    difficulty: 8750,
    potency: 130,
    modifiers: [{ key: 'tribulationResistPct', value: 38 }, { key: 'attackPct', value: 25 }],
    description: 'The first bolt heaven ever threw. Everything it has thrown since has been a copy.',
  },
  {
    id: 'chaos_origin_flame',
    rank: 1,
    tier: 'immortal',
    name: 'Chaos Origin Flame',
    element: 'fire',
    icon: '☄️',
    realmReq: 17,
    difficulty: 8750,
    potency: 135,
    modifiers: [{ key: 'craftQualityFlat', value: 35 }, { key: 'skillSpeedPct', value: 48 }, { key: 'cultivationPct', value: 26 }],
    description: 'The flame that was burning before anything was there to burn. Nothing on either Ranking stands above it.',
  },
];

TREASURES.push(...IMMORTAL_TREASURES);

/**
 * The six founders' treasures (the Sects pass, 2026-10-18), each given whole and subdued with its
 * sect's founding inheritance. Unranked, so neither Ranking moves; strong as the middle of the
 * Immortal Ranking, and every bonus a share.
 */
export const FOUNDER_TREASURES: TreasureDef[] = [
  { id: 'founder_azureCloud', founderOf: 'azureCloud', rank: 0, name: 'The Founder’s Cloud-Splitting Scabbard', element: 'metal', icon: '🗡️', realmReq: 9, difficulty: 5000, potency: 80, modifiers: [{ key: 'attackPct', value: 16 }, { key: 'critChancePct', value: 6 }], description: 'Empty. The sword it held is in you now, and the scabbard knows it.' },
  { id: 'founder_hundredPills', founderOf: 'hundredPills', rank: 0, name: 'The First Furnace’s Ember', element: 'fire', icon: '🔥', realmReq: 9, difficulty: 5000, potency: 80, modifiers: [{ key: 'craftQualityFlat', value: 14 }, { key: 'skillSpeedPct', value: 16 }], description: 'A coal from the Valley’s first furnace, which has never once gone out.' },
  { id: 'founder_myriadBeast', founderOf: 'myriadBeast', rank: 0, name: 'The Beast-King’s Collar', element: 'wood', icon: '🐾', realmReq: 9, difficulty: 5000, potency: 80, modifiers: [{ key: 'lootChancePct', value: 16 }, { key: 'maxHpPct', value: 12 }], description: 'Worn by no beast for a thousand years. Every beast on the Mountain still bows to it.' },
  { id: 'founder_heavenlyThunder', founderOf: 'heavenlyThunder', rank: 0, name: 'The Founding Abbot’s Thunder Bell', element: 'lightning', icon: '🔔', realmReq: 9, difficulty: 5000, potency: 80, modifiers: [{ key: 'tribulationResistPct', value: 22 }, { key: 'physiquePct', value: 12 }], description: 'It rings a moment before the lightning comes, every time.' },
  { id: 'founder_nineStar', founderOf: 'nineStar', rank: 0, name: 'The Nine-Star Astrolabe', element: 'earth', icon: '🔯', realmReq: 9, difficulty: 5000, potency: 80, modifiers: [{ key: 'insightPct', value: 18 }, { key: 'stabilityPct', value: 14 }], description: 'Its stars do not match the sky. The sky is wrong.' },
  { id: 'founder_bloodMoon', founderOf: 'bloodMoon', rank: 0, name: 'The First Mistress’s Moon Mirror', element: 'water', icon: '🌑', realmReq: 9, difficulty: 5000, potency: 80, modifiers: [{ key: 'lifestealPct', value: 5 }, { key: 'cultivationPct', value: 14 }], description: 'It shows a red moon over whoever holds it, and nothing of their face.' },
  { id: 'founder_severedSky', founderOf: 'severedSky', rank: 0, name: 'The First Lord’s Broken Scabbard', element: 'metal', icon: '⚔️', realmReq: 11, difficulty: 8000, potency: 90, modifiers: [{ key: 'attackPct', value: 14 }, { key: 'tribulationResistPct', value: 16 }], description: 'The sword it held cut the sky. The scabbard was never told it could stop.' },
  { id: 'founder_marginShadow', founderOf: 'marginShadow', rank: 0, name: 'The Lantern of the Last Marker', element: 'water', icon: '🏮', realmReq: 11, difficulty: 8000, potency: 90, modifiers: [{ key: 'lifestealPct', value: 6 }, { key: 'cultivationPct', value: 16 }], description: 'Its light falls on the ground ahead of you, never on you.' },
  { id: 'founder_nineCauldron', founderOf: 'nineCauldron', rank: 0, name: 'The Ninth Cauldron’s Ember', element: 'fire', icon: '🔥', realmReq: 11, difficulty: 8000, potency: 90, modifiers: [{ key: 'craftQualityFlat', value: 12 }, { key: 'skillSpeedPct', value: 12 }], description: 'Carried out of the ninth fire in a closed hand. The hand is still warm.' },
];
TREASURES.push(...FOUNDER_TREASURES);

/**
 * The flat bonuses that grow with your realm (defence, vitality, evasion, accuracy), evened out by
 * potency. Written by hand, the low treasures had been given far the bigger share of their own
 * realm's stat: Stone Vein Essence, rank 23, sixty in a hundred of a Foundation cultivator's defence,
 * Turtle Spirit Earth, rank 17, thirty-six of a Core's, Yellow Springs Earth Heart, rank 10,
 * seventeen of a Nascent Soul's. Growth with your realm keeps a treasure's share, so a weaker
 * treasure gave more at every realm (a player, 2026-11-11; the owner chose this fix). Now each
 * gives a share of its realm's stat in proportion to its potency, so the higher rank is always
 * worth more; the scale is set so the treasures' average share is what it was.
 */
(function evenByPotency() {
  const ranked = TREASURES.filter((t) => t.rank > 0);
  // Per bonus: its average share of the realm's stat, over the average potency of what carries it.
  const share = (t: TreasureDef, m: Modifier) => m.value / REALMS[t.realmReq].stats[statFollowed(m.key)!];
  const perKey = new Map<string, { shares: number[]; potencies: number[] }>();
  for (const t of ranked)
    for (const m of t.modifiers)
      if (statFollowed(m.key)) {
        const e = perKey.get(m.key) ?? { shares: [], potencies: [] };
        e.shares.push(share(t, m));
        e.potencies.push(t.potency);
        perKey.set(m.key, e);
      }
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const scale = new Map([...perKey].map(([k, e]) => [k, mean(e.shares) / mean(e.potencies)]));
  const sig2 = (n: number) => {
    if (n < 10) return Math.round(n * 10) / 10;
    const mag = Math.pow(10, Math.floor(Math.log10(n)) - 1);
    return Math.round(n / mag) * mag;
  };
  for (const t of ranked) {
    t.modifiers = t.modifiers.map((m) => {
      const stat = statFollowed(m.key);
      return stat ? { key: m.key, value: sig2(REALMS[t.realmReq].stats[stat] * t.potency * scale.get(m.key)!) } : m;
    });
  }
})();

export const TREASURE_BY_ID: Record<string, TreasureDef> = Object.fromEntries(
  TREASURES.map((t) => [t.id, t]),
);

/** Everything that holds a number on the first Ranking, strongest first. */
export const RANKED_TREASURES = TREASURES.filter((t) => t.rank > 0 && !t.tier).sort((a, b) => a.rank - b.rank);

/**
 * The Heavenly Treasure Ranking as it stood when "Treasures Under Heaven" was set (2026-12-05): its
 * twenty-four places, rank 1 first. Written out rather than read from the Ranking, so a place added
 * to the Ranking later never moves the goal of a collection already counted toward (a test checks it
 * still matches ranks 1 to 24). Kept in the legacy (systems/treasures.ts, recordHeavenlyTreasure).
 */
export const HEAVENLY_COLLECTION: readonly string[] = [
  'void_devouring_flame', 'primordial_chaos_water', 'world_root_divine_wood', 'heaven_severing_gold',
  'nine_serene_wind_flame', 'nine_dragon_lightning', 'six_paths_reincarnation_flame', 'myriad_beast_spirit_wood',
  'abyssal_cold_marrow', 'yellow_springs_earth_heart', 'gale_severing_wind_spirit', 'star_iron_essence',
  'fallen_heart_flame', 'sea_heart_flame', 'frost_soul_spring', 'thunder_veined_amber',
  'turtle_spirit_earth', 'hollow_wind_jade', 'volcanic_rock_flame', 'cold_marrow_ice',
  'iron_bark_heart', 'dark_yellow_flame', 'stone_vein_essence', 'whisper_wind_pearl',
];
const HEAVENLY_COLLECTION_SET: ReadonlySet<string> = new Set(HEAVENLY_COLLECTION);
/** Whether a treasure id counts toward Treasures Under Heaven. */
export const inHeavenlyCollection = (defId: string): boolean => HEAVENLY_COLLECTION_SET.has(defId);

/** The Immortal Ranking, strongest first. */
export const IMMORTAL_RANKED = TREASURES.filter((t) => t.tier === 'immortal').sort((a, b) => a.rank - b.rank);

/**
 * The Immortal Ranking as it stood when "Treasures Under Immortal" was set (2026-12-10): its sixteen
 * places, rank 1 first. Written out for the same reason as HEAVENLY_COLLECTION (a test checks it still
 * matches). Kept in the legacy (systems/treasures.ts, recordHeavenlyTreasure, legacy.immortalTreasures).
 */
export const IMMORTAL_COLLECTION: readonly string[] = [
  'chaos_origin_flame', 'primordial_tribulation_thunder', 'jianmu_heart', 'taiyi_gold_essence',
  'heavenly_river_origin_water', 'moon_palace_cold_essence', 'nine_heavens_mountain_heart', 'primal_chaos_wind',
  'samadhi_true_fire', 'purple_heaven_thunder', 'fusang_sun_root', 'heavens_edge_gold',
  'abyssal_weak_water', 'breathing_soil', 'ninth_underworld_frost', 'void_crossing_wind',
];
const IMMORTAL_COLLECTION_SET: ReadonlySet<string> = new Set(IMMORTAL_COLLECTION);
/** Whether a treasure id counts toward Treasures Under Immortal. */
export const inImmortalCollection = (defId: string): boolean => IMMORTAL_COLLECTION_SET.has(defId);
/**
 * The Immortal places held in any life: the legacy's list, and any held right now (a save from before
 * the list began counts what it still carries).
 */
export function immortalHeldIds(held: readonly string[] | undefined, owned: readonly { defId: string }[]): string[] {
  const now = new Set([...(held ?? []), ...owned.map((t) => t.defId)]);
  return IMMORTAL_COLLECTION.filter((id) => now.has(id));
}

/** The Ranking a treasure stands on, strongest first. */
export function rankingOf(def: TreasureDef): TreasureDef[] {
  return def.tier === 'immortal' ? IMMORTAL_RANKED : RANKED_TREASURES;
}

/**
 * Ranks 1 to 4 of the first Ranking, and 1 and 2 of the Immortal one, are only ever reached by
 * devouring, so they never drop.
 */
export const FINDABLE_TREASURES = [...RANKED_TREASURES.filter((t) => t.rank > 4), ...IMMORTAL_RANKED.filter((t) => t.rank > 2)];

/** The highest rank on this treasure's Ranking that only devouring reaches (tempering stops below it). */
export function devourOnlyRank(def: TreasureDef): number {
  return def.tier === 'immortal' ? 2 : 4;
}

export const NASCENT_TREASURES = TREASURES.filter((t) => t.artificial);

/** Attunement slots by realm index. Foundation Establishment is the first that can hold one. */
export function treasureSlots(realmIndex: number): number {
  // Golden Immortal and Earth Immortal each open one more (the Opportunities and Treasures pass).
  if (realmIndex >= 12) return 8;
  if (realmIndex >= 9) return 7;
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

/** Each full meal eaten raises potency by this fraction of the base; a lesser one by its share (systems/treasures.ts). */
export const DEVOUR_POTENCY_STEP = 0.06;

/**
 * The most potency feeding can bring a treasure to, by its group (players, 2026-11-21). Feeding had no
 * ceiling: a rank-24 treasure fed to rank 1 of the Heavenly Ranking reached about 5.1 times its base,
 * and every attuned slot stacked it, so one strategy outgrew every other source of power. One unit of
 * potency is the number on the card: a treasure's numbers scale with it from its own base.
 * - The Heavenly Ranking tops out at 100, its first place's own base: feeding raises a lesser treasure
 *   toward what the best is, and climbing the Ranking is the way past that.
 * - The Immortal Ranking, the late game, tops out at 200: about 1.5 times its first place's 135.
 * - A founder's treasure may grow a quarter past its base; one refined by hand does not eat.
 * A treasure is never capped below its own base. What was eaten past the cap is kept (`devoured`), so
 * nothing is taken from a save, and it would count again if a cap were ever raised.
 */
export const POTENCY_CAP = { heaven: 100, immortal: 200 } as const;

export function potencyCap(def: TreasureDef): number {
  if (def.artificial) return def.potency;
  if (def.founderOf) return Math.round(def.potency * 1.25);
  return Math.max(def.potency, def.tier === 'immortal' ? POTENCY_CAP.immortal : POTENCY_CAP.heaven);
}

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
 * Further beneath than that, a treasure is still worth a little (XjoeCZ: low-ranked treasures had no
 * use): a tenth, whatever its element, so climbing still asks for better food and a pile of the weak
 * only nudges it along.
 */
export const WEAK_DEVOUR_WORTH = 0.1;

/**
 * The top places of each Ranking are made only by devouring (none is ever found): the Heavenly's top
 * four, the Immortal's top two. Weak food carries a treasure to the place just below them and no
 * further: from there each step up takes real food.
 */
export const DEVOUR_ONLY_TOP = { mortal: 4, immortal: 2 } as const;

/**
 * An unranked treasure — anything refined by hand — counts as standing one place below the worst
 * ranked one. It holds no place on the Ranking, and a climbing treasure can tell.
 */
export function effectiveDevourRank(def: TreasureDef): number {
  return def.rank > 0 ? def.rank : RANKED_TREASURES.length + 1;
}

/** Whether two treasures stand on the same Ranking; the hand-made ones count as the first. */
export function sameRanking(a: TreasureDef, b: TreasureDef): boolean {
  return (a.tier ?? 'mortal') === (b.tier ?? 'mortal');
}

/**
 * What eating `food` is worth to `eater`, in devour progress. Zero means it will not eat it at
 * all: the food stands too far beneath it to be worth the trouble.
 */
export function devourWorth(eater: TreasureDef, food: TreasureDef): number {
  // A treasure of the other Ranking is nothing it knows how to eat.
  if (!sameRanking(eater, food)) return 0;
  const gap = Math.max(0, effectiveDevourRank(food) - eater.rank);
  if (gap > MAX_DEVOUR_RANK_GAP) return eater.rank > DEVOUR_ONLY_TOP[eater.tier === 'immortal' ? 'immortal' : 'mortal'] + 1 ? WEAK_DEVOUR_WORTH : 0;
  const base = DEVOUR_WORTH_BY_GAP[gap];
  return food.element === eater.element ? base * SAME_ELEMENT_DEVOUR_BONUS : base;
}

/** The worst rank a treasure at this rank will still eat. */
export function lowestEdibleRank(eaterRank: number): number {
  return eaterRank + MAX_DEVOUR_RANK_GAP;
}

// ── Treasure leads (engine/systems/treasureLeads.ts) ──

/** At most this many leads followed at once. */
export const MAX_LEADS = 3;
/** How many kills in the region a lead takes. */
export const LEAD_KILLS = 60;
/** What a rumour costs on the Treasures page, before the realm (×4 a realm, as encounters pay). */
export const LEAD_PRICE_BASE = 150;
