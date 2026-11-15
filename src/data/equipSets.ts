import { sectSets } from './sectGear';
import { HIGH_TIERS } from './highCrafting';
import type { EquipSlot, Modifier, WeaponType } from './types';

// Equipment sets (a player's ask: a set's pieces worn together give more). Every tier of gear is a
// set: a weapon of any style, the robe and the charm made for the same realm. Two pieces give a
// bonus, all three give a second one on top. Any grade counts, so a Flawless sword and a Common
// robe still make a pair. The bonuses are percentages, so a set never falls behind its realm.

export interface EquipSetDef {
  id: string;
  name: string;
  /** The realm its pieces are made for. */
  realm: number;
  /** The base item ids that count as each piece. */
  pieces: Record<EquipSlot, string[]>;
  /** With two pieces worn. */
  two: Modifier[];
  /** With all three, on top of the two-piece bonus. */
  three: Modifier[];
  /** What the set is for, in a few words. */
  theme: string;
}

const m = (key: Modifier['key'], value: number): Modifier => ({ key, value });
const STYLES: WeaponType[] = ['jian', 'dao', 'qiang', 'gun', 'bian', 'shan', 'fist', 'gong', 'xian', 'huabi', 'maobi'];

/** The hand-made tiers, before the forged ones of highCrafting.ts. */
const EARLY: EquipSetDef[] = [
  {
    id: 'wanderer',
    name: 'Wandering Disciple',
    realm: 0,
    theme: 'A first set of real gear, for a body and a practice both just begun.',
    pieces: {
      weapon: ['iron_sword', 'willow_leaf_saber', 'ash_shaft_spear', 'hardwood_staff', 'leather_nine_whip', 'paper_war_fan', 'iron_knuckles', 'bamboo_shortbow', 'hemp_puppet_threads', 'goat_hair_painting_brush', 'bamboo_writing_brush'],
      robe: ['beast_hide_robe'],
      treasure: ['jade_pendant', 'koi_scale_amulet'],
    },
    two: [m('maxHpPct', 4)],
    three: [m('attackPct', 4), m('cultivationPct', 4)],
  },
  {
    id: 'azureCloud',
    name: 'Azure Cloud',
    realm: 1,
    theme: 'Light and quick, for a hand that strikes first.',
    pieces: {
      weapon: ['azure_steel_sword', 'nine_ring_saber', 'serpent_tongue_spear', 'iron_banded_staff', 'coiled_iron_whip', 'iron_ribbed_fan', 'tiger_bone_gauntlets', 'horn_recurve_bow', 'silk_spirit_threads', 'weasel_hair_painting_brush', 'rabbit_hair_writing_brush'],
      robe: ['cloud_silk_robe'],
      treasure: ['wolf_fang_charm', 'heavens_fortune_pendant'],
    },
    two: [m('maxHpPct', 5), m('attackSpeedPct', 3)],
    three: [m('attackPct', 5), m('critChancePct', 4)],
  },
  {
    id: 'emberThunder',
    name: 'Ember and Thunder',
    realm: 2,
    theme: 'Fire in the hand, and the blood kept by it.',
    pieces: {
      weapon: ['flamesteel_sword', 'ember_tide_saber', 'cinder_lance', 'earth_marrow_staff', 'scorch_chain', 'cinder_feather_fan', 'frostbone_gauntlets', 'ember_yew_bow', 'jade_bead_threads', 'jade_handled_painting_brush', 'ivory_writing_brush'],
      robe: ['flame_silk_robe'],
      treasure: ['thunderwood_charm'],
    },
    two: [m('maxHpPct', 6), m('attackSpeedPct', 3)],
    three: [m('attackPct', 6), m('lifestealPct', 2)],
  },
  {
    id: 'starSea',
    name: 'Star and Sea',
    realm: 3,
    theme: 'Iron fallen from the sky, scales raised from the deep.',
    pieces: {
      weapon: ['star_iron_sword', 'sky_severing_saber', 'starfall_spear', 'heaven_propping_pillar', 'thunder_serpent_chain', 'frost_cloud_fan', 'dragon_bone_gauntlets', 'thunder_eagle_bow', 'star_iron_threads', 'phoenix_plume_painting_brush', 'dragon_whisker_writing_brush'],
      robe: ['leviathan_scale_robe'],
      treasure: ['sea_sovereign_pearl'],
    },
    two: [m('maxHpPct', 7), m('critChancePct', 3)],
    three: [m('attackPct', 8), m('insightPct', 6)],
  },
];

/** The forged tiers' bonuses, by realm, in the order of HIGH_TIERS. */
const HIGH_BONUS: Record<number, { two: Modifier[]; three: Modifier[]; theme: string }> = {
  4: { two: [m('maxHpPct', 8), m('heartDemonResist', 5)], three: [m('attackPct', 9), m('pathXpPct', 8)], theme: 'Forged with a soul in the fire, for the first steps past the core.' },
  6: { two: [m('maxHpPct', 9), m('attackSpeedPct', 4)], three: [m('attackPct', 10), m('critChancePct', 5)], theme: 'Touched by the void, and quicker for it.' },
  8: { two: [m('maxHpPct', 10), m('breakthroughChance', 2)], three: [m('attackPct', 11), m('cultivationPct', 8)], theme: 'For the last mortal steps before the gate.' },
  9: { two: [m('maxHpPct', 11), m('insightPct', 6)], three: [m('attackPct', 12), m('lifestealPct', 3)], theme: 'Immortal jade, which remembers what it was cut from.' },
  11: { two: [m('maxHpPct', 12), m('attackSpeedPct', 5)], three: [m('attackPct', 13), m('critChancePct', 6)], theme: 'Void iron, beaten until it forgot it had an edge to lose.' },
  13: { two: [m('maxHpPct', 13), m('insightPct', 8)], three: [m('attackPct', 14), m('tribulationResistPct', 10)], theme: 'Marked by the Dao, and heaven knows the mark.' },
  15: { two: [m('maxHpPct', 14), m('lifespanFlat', 20)], three: [m('attackPct', 15), m('cultivationPct', 10)], theme: 'Ageless work, for a life that means to go on.' },
  17: { two: [m('maxHpPct', 15), m('pathXpPct', 10)], three: [m('attackPct', 16), m('breakthroughChance', 4)], theme: 'Made from the origin, for the last of the road.' },
  // Past Dao Ancestor (data/realms.ts, BEYOND).
  19: { two: [m('maxHpPct', 16), m('insightPct', 10)], three: [m('attackPct', 17), m('cultivationPct', 12)], theme: 'Sealed by Daos that knelt, for one who rules them.' },
  20: { two: [m('maxHpPct', 17), m('lifestealPct', 4)], three: [m('attackPct', 18), m('breakthroughChance', 5)], theme: 'Supreme work, for where every road stops.' },
  22: { two: [m('maxHpPct', 18), m('tribulationResistPct', 12)], three: [m('attackPct', 19), m('luckFlat', 4)], theme: 'Cut loose from fate, for one heaven no longer holds.' },
  23: { two: [m('maxHpPct', 19), m('insightPct', 12)], three: [m('attackPct', 20), m('cultivationPct', 14)], theme: 'Made outside time, for a life that no longer counts it.' },
  25: { two: [m('maxHpPct', 20), m('lootChancePct', 8)], three: [m('attackPct', 21), m('cultivationPct', 15)], theme: 'Forged from what was here before heaven, for one who holds it.' },
  26: { two: [m('maxHpPct', 21), m('tribulationResistPct', 14)], three: [m('attackPct', 22), m('luckFlat', 5)], theme: 'Drawn up out of chaos, for one it answers to.' },
  28: { two: [m('maxHpPct', 22), m('insightPct', 14)], three: [m('attackPct', 23), m('cultivationPct', 16)], theme: 'Bound by laws you set in chaos, for one they answer to.' },
  29: { two: [m('maxHpPct', 23), m('lifestealPct', 5)], three: [m('attackPct', 24), m('breakthroughChance', 6)], theme: 'Drawn from the spring everything begins at.' },
  31: { two: [m('maxHpPct', 24), m('lootChancePct', 9)], three: [m('attackPct', 25), m('cultivationPct', 17)], theme: 'Written in the first principles, for one who rewrites them.' },
  32: { two: [m('maxHpPct', 25), m('tribulationResistPct', 16)], three: [m('attackPct', 26), m('luckFlat', 6)], theme: 'Made in a universe you made, for its maker.' },
  34: { two: [m('maxHpPct', 26), m('insightPct', 16)], three: [m('attackPct', 27), m('cultivationPct', 18)], theme: 'Carried across every universe, for one who walks between them.' },
  35: { two: [m('maxHpPct', 27), m('lifestealPct', 6)], three: [m('attackPct', 28), m('breakthroughChance', 7)], theme: 'With no name on it, for one who needs none.' },
  37: { two: [m('maxHpPct', 28), m('attackSpeedPct', 7)], three: [m('attackPct', 29), m('pathXpPct', 20)], theme: 'Worn smooth in the gaps between one universe and the next.' },
  38: { two: [m('maxHpPct', 29), m('critChancePct', 8)], three: [m('attackPct', 30), m('insightPct', 18)], theme: 'Held together by nothing that any rule would recognise.' },
  40: { two: [m('maxHpPct', 30), m('cultivationPct', 20)], three: [m('attackPct', 31), m('breakthroughChance', 8)], theme: 'Written in ink that has not dried, for one whose story has not.' },
  41: { two: [m('maxHpPct', 31), m('lifestealPct', 7)], three: [m('attackPct', 32), m('luckFlat', 8)], theme: 'It will not wear out. There is no longer any hurry for it to.' },
};

const HIGH: EquipSetDef[] = HIGH_TIERS.map((t) => ({
  id: `hg_${t.realm}`,
  name: t.epithet,
  realm: t.realm,
  theme: HIGH_BONUS[t.realm].theme,
  pieces: {
    weapon: STYLES.map((w) => `hg_${t.realm}_${w}`),
    robe: [`hg_${t.realm}_robe`],
    treasure: [`hg_${t.realm}_charm`],
  },
  two: HIGH_BONUS[t.realm].two,
  three: HIGH_BONUS[t.realm].three,
}));

export const EQUIP_SETS: EquipSetDef[] = [...EARLY, ...HIGH, ...sectSets()];

/** The set a base item belongs to, if any. */
export const SET_OF_ITEM: Record<string, EquipSetDef> = Object.fromEntries(
  EQUIP_SETS.flatMap((set) => Object.values(set.pieces).flat().map((id) => [id, set] as const)),
);
