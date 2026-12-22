import type { ItemDef, SkillActionDef, SkillId } from './types';

// Every profession past level 99 (Stage 15, "Masters of every craft"). A profession's ceiling rises
// two levels with each immortal realm from Earth Immortal (data/skills.ts, professionCap), to 120
// past Dao Ancestor, and the work it opens is here: four tiers, each at a level a realm's ceiling
// reaches, each with its own materials from the immortal world. The arrays, puppets, crops and beast
// feed they make live with their kind (data/formations.ts, puppets.ts, farming.ts, beasts.ts).
//
//   tier  level  realm             herb                     ore              wood
//   1     101    Earth Immortal    Cloudsea Lingzhi         Cloudsea Silver  Cloudsea Pine Heartwood
//   2     107    Golden Immortal   Heavenly Dao Grass       Star-Core Ore    Phoenix Wutong Heartwood
//   3     113    Immortal Emperor  Nine-Revolution Lotus    Dao-Pattern Ore  Immortal Bodhi Wood
//   4     119    Dao Sovereign     Primordial Ginseng       Chaos Gold       Primeval Jianmu Core

/** The level and realm of each tier. */
export const PAST_99_TIERS = [
  { level: 101, realm: 9 },
  { level: 107, realm: 12 },
  { level: 113, realm: 15 },
  { level: 119, realm: 18 },
] as const;

const mat = (id: string, name: string, category: ItemDef['category'], icon: string, sellPrice: number, description: string): ItemDef => ({ id, name, category, icon, sellPrice, description });

export const PAST_99_ITEMS: ItemDef[] = [
  // ── What the gatherers bring back ──
  mat('cloudsea_lingzhi', 'Cloudsea Lingzhi', 'herb', '🍄', 6_000, 'It grows only where the sea of clouds touches a peak, and tastes of rain that has not fallen yet.'),
  mat('heaven_dao_grass', 'Heavenly Dao Grass', 'herb', '🌿', 14_000, 'Each blade grows along a line of the Dao. Look closely and they spell something.'),
  mat('nine_turn_lotus', 'Nine-Revolution Immortal Lotus', 'herb', '🪷', 32_000, 'It opens and closes nine times before it can be picked, once for each turn of a golden pill.'),
  mat('primordial_ginseng', 'Primordial Ginseng', 'herb', '🫚', 70_000, 'A root older than the world above it, still drinking from the qi the world was made of.'),
  mat('cloud_silver', 'Cloudsea Silver', 'ore', '🥈', 5_500, 'Silver that condensed out of cloud. It is lighter than the air it came from.'),
  mat('star_core_ore', 'Star-Core Ore', 'ore', '🌟', 13_000, 'The heart of a star that fell into the immortal world and kept burning underground.'),
  mat('dao_pattern_ore', 'Dao-Pattern Ore', 'ore', '🔶', 30_000, 'Veins of the Dao run through it like grain through wood. A smith follows them or the metal will not take.'),
  mat('chaos_gold', 'Chaos Gold', 'ore', '🪙', 65_000, 'Gold from before there was gold: it is not yet sure it is a metal.'),
  mat('cloudsea_pine_heart', 'Cloudsea Pine Heartwood', 'wood', '🌲', 5_000, 'The heart of a pine whose roots hold a cloud instead of earth.'),
  mat('wutong_heartwood', 'Phoenix Wutong Heartwood', 'wood', '🪵', 12_000, 'Phoenixes perch on nothing else. The wood is warm, and smells faintly of fire.'),
  mat('immortal_bodhi_wood', 'Immortal Bodhi Wood', 'wood', '🌳', 28_000, 'From the tree an immortal sat beneath until they understood. It still remembers.'),
  mat('primeval_jianmu_core', 'Primeval Jianmu Core', 'wood', '🎋', 60_000, 'The core of a branch of the Jianmu, the tree that once joined heaven and earth.'),
  mat('heavenly_secret', 'Glimpse of the Heavenly Secret', 'material', '👁️', 20_000, 'A moment of what heaven means to happen, caught in a reading and held still. Talismans and arrays are written with it.'),

  // ── Made from them ──
  mat('cloudsea_paper', 'Cloudsea Talisman Paper', 'material', '📃', 3_000, 'Paper pressed from cloudsea pine. Ink sinks into it like rain into moss.'),
  mat('cloudsea_array_flag', 'Cloudsea Array Flag', 'material', '🏳️', 6_000, 'Cloudsea silver on a pine staff: it plants itself in the sky as easily as in the ground.'),
  mat('cloudsea_puppet_core', 'Cloudsea Puppet Core', 'material', '💠', 40_000, 'A core of cloud silver and immortal jade, quick enough to think for a puppet built in the immortal world.'),
  mat('cloudsea_nectar', 'Cloudsea Nectar', 'material', '🥛', 12_000, 'What immortal beasts drink from the cloudsea. (+16,000 beast xp)'),
  mat('dao_grass_mash', 'Heavenly Dao Grass Mash', 'material', '🥣', 25_000, 'A beast that eats it grows wiser, and slightly smug. (+19,000 beast xp)'),
  mat('nine_turn_honey', 'Nine-Revolution Honey', 'material', '🍯', 50_000, 'Lotus honey turned nine times in a furnace. (+22,000 beast xp)'),
  mat('primordial_marrow', 'Primordial Marrow', 'material', '🦴', 120_000, 'Marrow of the primordial ginseng, set with an old beast core. (+26,000 beast xp)'),

  // ── Tools of the fifth tier ──
  { id: 'cloud_furnace', name: 'Cloudsea Silver Furnace', category: 'tool', icon: '☁️', sellPrice: 40_000, description: 'Its heat drifts like cloud and settles evenly. (+40 alchemy quality)', tool: { kind: 'furnace', quality: 40 } },
  { id: 'cloud_hammer', name: 'Cloudsea Silver Hammer', category: 'tool', icon: '🔨', sellPrice: 40_000, description: 'Light as cloud, and it lands like a mountain. (+40 forging quality)', tool: { kind: 'hammer', quality: 40 } },
  { id: 'starcore_wok', name: 'Star-Core Wok', category: 'tool', icon: '🥘', sellPrice: 40_000, description: 'A wok beaten from a fallen star; nothing in it ever burns. (+40 cuisine quality)', tool: { kind: 'wok', quality: 40 } },
  { id: 'starcore_knife', name: 'Star-Core Carving Knife', category: 'tool', icon: '🔪', sellPrice: 40_000, description: 'It cuts along the lines the wood wanted to break on. (+80 puppetry quality)', tool: { kind: 'knife', quality: 80 } },
  { id: 'cloudsea_brush', name: 'Cloudsea Pine Brush', category: 'tool', icon: '🖌️', sellPrice: 40_000, description: 'Its strokes stay wet until the whole talisman is written. (+80 talisman quality)', tool: { kind: 'brush', quality: 80 } },
  { id: 'starcore_compass', name: 'Star-Core Array Compass', category: 'tool', icon: '🧭', sellPrice: 40_000, description: 'Its needle points at whatever the stars are watching. (+80 formation quality)', tool: { kind: 'compass', quality: 80 } },
  { id: 'heaven_forge_flame', name: 'Heaven-Forge Flame', category: 'tool', icon: '🔥', sellPrice: 90_000, description: 'A flame that has burned since before the Jade Court kept ledgers. (+40 quality)', tool: { kind: 'flame', quality: 40 } },

  // ── Pills ──
  { id: 'cloudsea_marrow_pill', name: 'Cloudsea Marrow Pill', category: 'pill', icon: '☁️', sellPrice: 30_000, description: 'Qi from the sea of clouds, rolled into a pill. (+40% cultivation and +10% insight for 60 min)', pill: { toxicity: 18, buff: { id: 'cloudseaMarrow', name: 'Cloudsea Marrow', modifiers: [{ key: 'cultivationPct', value: 40 }, { key: 'insightPct', value: 10 }], durationSec: 3600 } } },
  { id: 'heaven_dao_pill', name: 'Heavenly Dao Pill', category: 'pill', icon: '🌿', sellPrice: 70_000, description: 'The grass’s lines, taken inward. (+40% insight for 60 min)', pill: { toxicity: 18, buff: { id: 'heavenDaoPill', name: 'Heavenly Dao', modifiers: [{ key: 'insightPct', value: 40 }], durationSec: 3600 } } },
  { id: 'nine_turn_golden_pill', name: 'Nine-Revolution Golden Pill', category: 'pill', icon: '🟡', sellPrice: 160_000, description: 'A golden pill turned nine times. (+30 Qi Purity, and +8% breakthrough chance for 2 hours)', pill: { toxicity: 22, purity: 30, buff: { id: 'nineTurnGolden', name: 'Nine Revolutions', modifiers: [{ key: 'breakthroughChance', value: 8 }], durationSec: 7200 } } },
  { id: 'primordial_rebirth_pill', name: 'Primordial Rebirth Pill', category: 'pill', icon: '🌱', sellPrice: 360_000, description: 'Adds 40 Qi Purity and +60% cultivation for 60 min, and 200 years of lifespan at Qi Refining, or the same share of a longer life in every realm after. Each further one adds half the years.', pill: { toxicity: 25, lifespan: 200, purity: 40, buff: { id: 'primordialRebirth', name: 'Primordial Rebirth', modifiers: [{ key: 'cultivationPct', value: 60 }], durationSec: 3600 } } },

  // ── Feasts ──
  { id: 'cloudsea_feast', name: 'Cloudsea Feast', category: 'food', icon: '🍲', sellPrice: 15_000, description: 'Served on plates of cloud. Diners leave lighter than they came.', food: { heal: 25_000_000, buff: { name: 'Cloudsea Feast', modifiers: [{ key: 'attackPct', value: 25 }, { key: 'maxHpPct', value: 25 }, { key: 'cultivationPct', value: 12 }], durationSec: 1200 } } },
  { id: 'dao_grass_soup', name: 'Heavenly Dao Grass Soup', category: 'food', icon: '🍵', sellPrice: 30_000, description: 'A clear soup. The longer you look into the bowl, the more you understand.', food: { heal: 1_500_000_000, buff: { name: 'Dao Grass Soup', modifiers: [{ key: 'insightPct', value: 20 }, { key: 'cultivationPct', value: 15 }], durationSec: 1800 } } },
  { id: 'nine_turn_banquet', name: 'Nine-Revolution Banquet', category: 'food', icon: '🍱', sellPrice: 70_000, description: 'Nine courses, each cooked nine times. The last is only the scent of the first.', food: { heal: 100_000_000_000, buff: { name: 'Nine-Revolution Banquet', modifiers: [{ key: 'attackPct', value: 35 }, { key: 'maxHpPct', value: 35 }, { key: 'cultivationPct', value: 18 }], durationSec: 1800 } } },
  { id: 'primordial_feast', name: 'Primordial Feast', category: 'food', icon: '🍖', sellPrice: 150_000, description: 'A feast from before cooking had a name. It is very good.', food: { heal: 6_000_000_000_000, buff: { name: 'Primordial Feast', modifiers: [{ key: 'attackPct', value: 45 }, { key: 'maxHpPct', value: 45 }, { key: 'cultivationPct', value: 25 }, { key: 'skillXpPct', value: 15 }], durationSec: 1800 } } },

  // ── Talismans ──
  { id: 'immortal_thunder_talisman', name: 'Immortal Thunder Talisman', category: 'talisman', icon: '🌩️', sellPrice: 30_000, description: 'Belt talisman: the immortal world’s own lightning for 5000% attack as qi damage (45 s cooldown).', talisman: { combat: { kind: 'attack', mult: 50, damageType: 'qi', cooldownSec: 45 } } },
  { id: 'dao_sealing_talisman', name: 'Dao-Sealing Talisman', category: 'talisman', icon: '🀄', sellPrice: 80_000, description: 'Use: +50% cultivation, +25% insight and +8 luck for 30 minutes.', talisman: { buff: { id: 'daoSealing', name: 'Dao Sealed', modifiers: [{ key: 'cultivationPct', value: 50 }, { key: 'insightPct', value: 25 }, { key: 'luckFlat', value: 8 }], durationSec: 1800 } } },
  { id: 'primordial_war_talisman', name: 'Primordial War Talisman', category: 'talisman', icon: '⚔️', sellPrice: 180_000, description: 'Use: +40% attack and +30% vitality for 30 minutes.', talisman: { buff: { id: 'primordialWar', name: 'Primordial War', modifiers: [{ key: 'attackPct', value: 40 }, { key: 'maxHpPct', value: 30 }], durationSec: 1800 } } },

  // ── Array discs (data/formations.ts) ──
  ...(
    [
      ['cloudseaGathering', 'Cloudsea Gathering Array', 1_200_000],
      ['myriadDao', 'Myriad Dao Array', 2_500_000],
      ['primordialWell', 'Primordial Well Array', 5_000_000],
    ] as const
  ).map(([formation, name, sellPrice]): ItemDef => ({
    id: `disc_${formation}`,
    name: `Formation Disc: ${name}`,
    category: 'formation',
    icon: '🔯',
    sellPrice,
    description: 'Install it in a cave abode formation slot (Formations skill page).',
    formation,
  })),
];

/**
 * Beast xp of each new feed (data/beasts.ts, FEED_XP). A beast still stops at 99, so these are a
 * little richer than the Immortal Peach Nectar, not five times it: a beast raised from 50 still takes
 * dozens of servings.
 */
export const PAST_99_FEED: Record<string, number> = {
  cloudsea_nectar: 16_000,
  dao_grass_mash: 19_000,
  nine_turn_honey: 22_000,
  primordial_marrow: 26_000,
};

type Row = [id: string, name: string, icon: string, level: number, sec: number, xp: number, inputs: [string, number][], output: [string, number], realmReq: number];

function make(skill: SkillId, rows: Row[]): SkillActionDef[] {
  return rows.map(([id, name, icon, level, intervalSec, xp, inputs, [itemId, qty], realmReq]) => ({
    id, skill, name, icon, level, intervalSec, xp, realmReq,
    inputs: inputs.map(([i, q]) => ({ itemId: i, qty: q })),
    outputs: [{ itemId, qty }],
  }));
}

/** A gathering spot: nothing in, one thing out. */
const node = (skill: SkillId, id: string, name: string, icon: string, tier: number, itemId: string): SkillActionDef => {
  const t = PAST_99_TIERS[tier];
  return { id, skill, name, icon, level: t.level, intervalSec: 19 + tier, xp: [1450, 2000, 2700, 3600][tier], realmReq: t.realm, inputs: [], outputs: [{ itemId, qty: 1 }] };
};

/** A reading of the heavens past 99: fate threads, and now and then a glimpse of the Heavenly Secret. */
const reading = (id: string, name: string, icon: string, tier: number): SkillActionDef => {
  const t = PAST_99_TIERS[tier];
  return {
    id, skill: 'divination', name, icon, level: t.level, intervalSec: 17 + tier, xp: [1300, 1800, 2400, 3200][tier], realmReq: t.realm, inputs: [],
    outputs: [
      { itemId: 'fate_thread', qty: 14 + tier },
      { itemId: 'heavenly_secret', qty: 1, chance: 0.12 + 0.04 * tier },
      { itemId: 'star_marrow', qty: 1, chance: 0.12 + 0.02 * tier },
      ...(tier >= 2 ? [{ itemId: 'dao_fragment', qty: 1, chance: tier === 2 ? 0.005 : 0.01 }] : []),
    ],
    nightBonusPct: 25,
  };
};

// A fifth-tier tool sits two levels into its tier, so it waits for the realm after the tier's own.
// Crafting a tier takes about as long as gathering it and pays a little more; an array or a puppet,
// which takes a stack of what the rest make, takes and pays two and a half times that.
const C = [[21, 2500], [22, 3400], [23, 4500], [24, 6000]] as const;
const L = PAST_99_TIERS.map((t) => t.level);
const R = PAST_99_TIERS.map((t) => t.realm);

export function pastNinetyNineActions(): SkillActionDef[] {
  return [
    node('herbGathering', 'gather_cloudsea_lingzhi', 'Cloudsea Lingzhi', '🍄', 0, 'cloudsea_lingzhi'),
    node('herbGathering', 'gather_heaven_dao_grass', 'Heavenly Dao Grass', '🌿', 1, 'heaven_dao_grass'),
    node('herbGathering', 'gather_nine_turn_lotus', 'Nine-Revolution Immortal Lotus', '🪷', 2, 'nine_turn_lotus'),
    node('herbGathering', 'gather_primordial_ginseng', 'Primordial Ginseng', '🫚', 3, 'primordial_ginseng'),
    node('mining', 'mine_cloud_silver', 'Cloudsea Silver', '🥈', 0, 'cloud_silver'),
    node('mining', 'mine_star_core_ore', 'Star-Core Ore', '🌟', 1, 'star_core_ore'),
    node('mining', 'mine_dao_pattern_ore', 'Dao-Pattern Ore', '🔶', 2, 'dao_pattern_ore'),
    node('mining', 'mine_chaos_gold', 'Chaos Gold', '🪙', 3, 'chaos_gold'),
    node('woodcutting', 'cut_cloudsea_pine_heart', 'Cloudsea Pine Heartwood', '🌲', 0, 'cloudsea_pine_heart'),
    node('woodcutting', 'cut_wutong_heartwood', 'Phoenix Wutong Heartwood', '🪵', 1, 'wutong_heartwood'),
    node('woodcutting', 'cut_immortal_bodhi_wood', 'Immortal Bodhi Wood', '🌳', 2, 'immortal_bodhi_wood'),
    node('woodcutting', 'cut_primeval_jianmu_core', 'Primeval Jianmu Core', '🎋', 3, 'primeval_jianmu_core'),
    reading('div_cloudsea_omens', 'Read the Omens of the Cloudsea', '☁️', 0),
    reading('div_immortal_stars', 'Read the Stars of the Immortal World', '🌌', 1),
    reading('div_heavenly_secret', 'Read the Heavenly Secret', '👁️', 2),
    reading('div_first_sky', 'Read the First Sky', '🌅', 3),

    ...make('alchemy', [
      ['brew_cloudsea_marrow', 'Cloudsea Marrow Pill', '☁️', L[0], C[0][0], C[0][1], [['cloudsea_lingzhi', 2], ['immortal_jade', 1]], ['cloudsea_marrow_pill', 1], R[0]],
      ['brew_heaven_dao', 'Heavenly Dao Pill', '🌿', L[1], C[1][0], C[1][1], [['heaven_dao_grass', 2], ['star_core_ore', 1]], ['heaven_dao_pill', 1], R[1]],
      ['brew_nine_turn_golden', 'Nine-Revolution Golden Pill', '🟡', L[2], C[2][0], C[2][1], [['nine_turn_lotus', 2], ['dao_pattern_ore', 1], ['beast_core_6', 1]], ['nine_turn_golden_pill', 1], R[2]],
      ['brew_primordial_rebirth', 'Primordial Rebirth Pill', '🌱', L[3], C[3][0], C[3][1], [['primordial_ginseng', 2], ['chaos_gold', 1], ['dao_fragment', 1]], ['primordial_rebirth_pill', 1], R[3]],
    ]),
    ...make('forging', [
      ['forge_cloud_refining', 'Refining Stones (cloudsea silver)', '🪨', L[0], 18, 1500, [['cloud_silver', 1]], ['refining_stone', 50], R[0]],
      // The deep runes past +9 (data/crafting.ts) eat refining stones by the score: the upper ores give them by the hundred.
      ['forge_daopattern_refining', 'Refining Stones (Dao-pattern ore)', '🪨', L[2], 20, 2600, [['dao_pattern_ore', 1]], ['refining_stone', 100], R[2]],
      ['forge_chaos_refining', 'Refining Stones (chaos gold)', '🪨', L[3], 22, 3500, [['chaos_gold', 1]], ['refining_stone', 200], R[3]],
      ['forge_cloud_furnace', 'Cloudsea Silver Furnace', '☁️', L[0] + 2, 40, 5500, [['cloud_silver', 12], ['immortal_jade', 4]], ['cloud_furnace', 1], R[0] + 1],
      ['forge_cloud_hammer', 'Cloudsea Silver Hammer', '🔨', L[0] + 2, 36, 5000, [['cloud_silver', 10], ['cloudsea_pine_heart', 4]], ['cloud_hammer', 1], R[0] + 1],
      ['forge_starcore_wok', 'Star-Core Wok', '🥘', L[1] + 2, 40, 7500, [['star_core_ore', 10], ['cloud_silver', 6]], ['starcore_wok', 1], R[1] + 1],
      ['forge_starcore_knife', 'Star-Core Carving Knife', '🔪', L[1] + 2, 36, 7000, [['star_core_ore', 8], ['wutong_heartwood', 2]], ['starcore_knife', 1], R[1] + 1],
    ]),
    ...make('talismans', [
      ['ins_cloudsea_paper', 'Cloudsea Talisman Paper', '📃', L[0], 12, 1200, [['cloudsea_pine_heart', 2]], ['cloudsea_paper', 3], R[0]],
      ['ins_cloudsea_brush', 'Cloudsea Pine Brush', '🖌️', L[0] + 2, 36, 5000, [['cloudsea_pine_heart', 6], ['cloud_silver', 4], ['heavenly_secret', 1]], ['cloudsea_brush', 1], R[0] + 1],
      ['ins_immortal_thunder', 'Immortal Thunder Talisman', '🌩️', L[1], C[1][0], C[1][1], [['cloudsea_paper', 2], ['heavenly_secret', 1], ['cinnabar_ink', 6]], ['immortal_thunder_talisman', 2], R[1]],
      ['ins_dao_sealing', 'Dao-Sealing Talisman', '🀄', L[2], C[2][0], C[2][1], [['cloudsea_paper', 3], ['heavenly_secret', 2], ['dao_pattern_ore', 1]], ['dao_sealing_talisman', 1], R[2]],
      ['ins_primordial_war', 'Primordial War Talisman', '⚔️', L[3], C[3][0], C[3][1], [['cloudsea_paper', 3], ['heavenly_secret', 2], ['chaos_gold', 1]], ['primordial_war_talisman', 1], R[3]],
    ]),
    ...make('formations', [
      ['arr_cloudsea_flag', 'Cloudsea Array Flag', '🏳️', L[0], 12, 1200, [['cloud_silver', 1], ['cloudsea_pine_heart', 1]], ['cloudsea_array_flag', 2], R[0]],
      ['arr_starcore_compass', 'Star-Core Array Compass', '🧭', L[1] + 2, 36, 7000, [['star_core_ore', 6], ['heavenly_secret', 1]], ['starcore_compass', 1], R[1] + 1],
      ['arr_cloudsea_gathering', 'Cloudsea Gathering Array', '☁️', L[1], C[1][0] * 2.5, C[1][1] * 2.5, [['cloudsea_array_flag', 16], ['cloudsea_lingzhi', 4], ['heavenly_secret', 2]], ['disc_cloudseaGathering', 1], R[1]],
      ['arr_myriad_dao', 'Myriad Dao Array', '🌀', L[2], C[2][0] * 2.5, C[2][1] * 2.5, [['cloudsea_array_flag', 20], ['dao_pattern_ore', 4], ['heavenly_secret', 3]], ['disc_myriadDao', 1], R[2]],
      ['arr_primordial_well', 'Primordial Well Array', '⛲', L[3], C[3][0] * 2.5, C[3][1] * 2.5, [['cloudsea_array_flag', 24], ['primordial_ginseng', 2], ['chaos_gold', 3]], ['disc_primordialWell', 1], R[3]],
    ]),
    ...make('cuisine', [
      ['cook_cloudsea_feast', 'Cloudsea Feast', '🍲', L[0], C[0][0], C[0][1], [['cloudsea_lingzhi', 1], ['beast_meat', 15], ['spirit_rice', 8]], ['cloudsea_feast', 1], R[0]],
      ['cook_dao_grass_soup', 'Heavenly Dao Grass Soup', '🍵', L[1], C[1][0], C[1][1], [['heaven_dao_grass', 1], ['beast_meat', 15]], ['dao_grass_soup', 1], R[1]],
      ['cook_nine_turn_banquet', 'Nine-Revolution Banquet', '🍱', L[2], C[2][0], C[2][1], [['nine_turn_lotus', 1], ['beast_meat', 20], ['spirit_rice', 10]], ['nine_turn_banquet', 1], R[2]],
      ['cook_primordial_feast', 'Primordial Feast', '🍖', L[3], C[3][0], C[3][1], [['primordial_ginseng', 1], ['beast_meat', 25], ['spirit_rice', 12]], ['primordial_feast', 1], R[3]],
    ]),
    ...make('puppetry', [
      ['pup_cloudsea_core', 'Cloudsea Puppet Core', '💠', L[0], C[0][0], C[0][1], [['cloud_silver', 2], ['immortal_jade', 2], ['beast_core_5', 1]], ['cloudsea_puppet_core', 1], R[0]],
      ['pup_immortal_general', 'Immortal General Puppet', '🪖', L[1], C[1][0] * 2.5, C[1][1] * 2.5, [['cloudsea_puppet_core', 3], ['star_core_ore', 4], ['wutong_heartwood', 4]], ['puppet_immortalGeneral', 1], R[1]],
      ['pup_dao_artisan', 'Dao-Artisan Puppet', '🏺', L[2], C[2][0] * 2.5, C[2][1] * 2.5, [['cloudsea_puppet_core', 4], ['dao_pattern_ore', 3], ['immortal_bodhi_wood', 4]], ['puppet_daoArtisan', 1], R[2]],
      ['pup_primeval_colossus', 'Primeval Colossus', '🗿', L[3], C[3][0] * 2.5, C[3][1] * 2.5, [['cloudsea_puppet_core', 6], ['chaos_gold', 3], ['primeval_jianmu_core', 4]], ['puppet_primevalColossus', 1], R[3]],
    ]),
    ...make('beastTaming', [
      ['mix_cloudsea_nectar', 'Cloudsea Nectar', '🥛', L[0], C[0][0], C[0][1], [['cloudsea_lingzhi', 1], ['immortal_peach_blossom', 1]], ['cloudsea_nectar', 1], R[0]],
      ['mix_dao_grass_mash', 'Heavenly Dao Grass Mash', '🥣', L[1], C[1][0], C[1][1], [['heaven_dao_grass', 1], ['spirit_rice', 10]], ['dao_grass_mash', 1], R[1]],
      ['mix_nine_turn_honey', 'Nine-Revolution Honey', '🍯', L[2], C[2][0], C[2][1], [['nine_turn_lotus', 1], ['sunfire_honey', 2]], ['nine_turn_honey', 1], R[2]],
      ['mix_primordial_marrow', 'Primordial Marrow', '🦴', L[3], C[3][0], C[3][1], [['primordial_ginseng', 1], ['beast_core_7', 1]], ['primordial_marrow', 1], R[3]],
    ]),
  ];
}
