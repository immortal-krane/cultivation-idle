import type { SkillActionDef, SkillDef, SkillId } from './types';
import { highRecipes } from './highCrafting';

export const SKILLS: Record<SkillId, SkillDef> = {
  herbGathering: {
    id: 'herbGathering',
    name: 'Herb Gathering',
    icon: '🌿',
    kind: 'gathering',
    verb: 'Gathering',
    description: 'Search the wilds for spirit herbs. Older plants hold more qi, and hide better.',
  },
  mining: {
    id: 'mining',
    name: 'Mining',
    icon: '⛏️',
    kind: 'gathering',
    verb: 'Mining',
    description: 'Break open spirit veins for ore, jade and raw spirit stones.',
  },
  woodcutting: {
    id: 'woodcutting',
    name: 'Spirit Woodcutting',
    icon: '🪓',
    kind: 'gathering',
    verb: 'Felling',
    description: 'Fell spirit trees for talisman paper, array flags and hafts.',
  },
  alchemy: {
    id: 'alchemy',
    name: 'Alchemy',
    icon: '⚗️',
    kind: 'artisan',
    verb: 'Refining',
    description: 'Refine herbs and beast materials into pills. Furnace, flame and fire control decide their grade.',
  },
  forging: {
    id: 'forging',
    name: 'Artifact Forging',
    icon: '⚒️',
    kind: 'artisan',
    verb: 'Forging',
    description: 'Forge weapons, robes, treasures and the tools of other crafts. Hammer, flame and fire decide the grade.',
  },
  talismans: {
    id: 'talismans',
    name: 'Talisman Crafting',
    icon: '🧧',
    kind: 'artisan',
    verb: 'Inscribing',
    description: 'Inscribe talismans: fireballs and shields for your belt, wards against heaven’s lightning.',
  },
  formations: {
    id: 'formations',
    name: 'Formations',
    icon: '🔯',
    kind: 'artisan',
    verb: 'Arranging',
    description: 'Craft formation discs and install them in your cave abode. Arrays cost spirit stones to keep running.',
  },
  cuisine: {
    id: 'cuisine',
    name: 'Spirit Cuisine',
    icon: '🍳',
    kind: 'artisan',
    verb: 'Cooking',
    description: 'Cook spirit food: healing without pill toxicity, and a meal buff for the road.',
  },
  farming: {
    id: 'farming',
    name: 'Spirit Farming',
    icon: '🌾',
    kind: 'passive',
    verb: 'Farming',
    description: 'Plant herbs in spirit fields. They grow in real time, even while you are away.',
  },
  divination: {
    id: 'divination',
    name: 'Divination',
    icon: '🔭',
    kind: 'gathering',
    verb: 'Reading the stars',
    description: 'Read the heavens for Fate Threads and attune yourself to the star mansions. The stars shine brightest at night.',
  },
  beastTaming: {
    id: 'beastTaming',
    name: 'Beast Taming',
    icon: '🐾',
    kind: 'passive',
    verb: 'Mixing feed',
    description: 'Hatch spirit beast eggs, raise the hatchlings and take them into battle as companions.',
  },
  puppetry: {
    id: 'puppetry',
    name: 'Puppetry',
    icon: '🪆',
    kind: 'artisan',
    verb: 'Assembling',
    description: 'Build puppets that gather while you do other things, or fight at your side.',
  },
};

export const SKILL_ORDER: SkillId[] = ['herbGathering', 'mining', 'woodcutting', 'divination', 'farming', 'beastTaming', 'alchemy', 'forging', 'talismans', 'formations', 'cuisine', 'puppetry'];

const actions: SkillActionDef[] = [
  // Herb Gathering
  { id: 'gather_spirit_grass', skill: 'herbGathering', name: 'Spirit Grass', icon: '🌱', level: 1, intervalSec: 3, xp: 5, inputs: [], outputs: [{ itemId: 'spirit_grass', qty: 1 }, { itemId: 'spirit_rice', qty: 1, chance: 0.08 }], seasonBonusPct: { spring: 20 } },
  { id: 'gather_dew_lotus', skill: 'herbGathering', name: 'Morning Dew Lotus', icon: '🪷', level: 5, intervalSec: 3.5, xp: 11, inputs: [], outputs: [{ itemId: 'dew_lotus', qty: 1 }], nightBonusPct: 15 },
  { id: 'gather_bloodvine', skill: 'herbGathering', name: 'Crimson Bloodvine', icon: '🥀', level: 10, intervalSec: 4, xp: 20, inputs: [], outputs: [{ itemId: 'bloodvine', qty: 1 }] },
  { id: 'gather_jade_ginseng', skill: 'herbGathering', name: 'Jade Ginseng', icon: '🫚', level: 18, intervalSec: 5, xp: 34, inputs: [], outputs: [{ itemId: 'jade_ginseng', qty: 1 }, { itemId: 'hundred_year_ginseng', qty: 1, chance: 0.03 }] },
  { id: 'gather_flame_lily', skill: 'herbGathering', name: 'Flame Heart Lily', icon: '🌺', level: 24, intervalSec: 5.5, xp: 48, realmReq: 1, inputs: [], outputs: [{ itemId: 'flame_lily', qty: 1 }], seasonBonusPct: { summer: 20 } },
  { id: 'gather_frost_orchid', skill: 'herbGathering', name: 'Frost Soul Orchid', icon: '💠', level: 30, intervalSec: 6, xp: 62, realmReq: 1, inputs: [], outputs: [{ itemId: 'frost_orchid', qty: 1 }], nightBonusPct: 20, seasonBonusPct: { winter: 20 } },
  { id: 'gather_earth_marrow', skill: 'herbGathering', name: 'Earth Marrow Root', icon: '🪵', level: 34, intervalSec: 7, xp: 80, realmReq: 1, inputs: [], outputs: [{ itemId: 'earth_marrow_root', qty: 1 }, { itemId: 'hundred_year_ginseng', qty: 1, chance: 0.02 }] },
  { id: 'gather_thunderwood', skill: 'herbGathering', name: 'Thunderstruck Wood Bark', icon: '🌳', level: 40, intervalSec: 8, xp: 110, realmReq: 2, inputs: [], outputs: [{ itemId: 'thunderwood_bark', qty: 1 }] },
  { id: 'gather_ember_ginseng', skill: 'herbGathering', name: 'Ember Root Ginseng', icon: '🥕', level: 44, intervalSec: 8.5, xp: 125, realmReq: 2, inputs: [], outputs: [{ itemId: 'ember_ginseng', qty: 1 }, { itemId: 'hundred_year_ginseng', qty: 1, chance: 0.04 }], seasonBonusPct: { summer: 20 } },
  { id: 'gather_snow_lotus', skill: 'herbGathering', name: 'Thousand-Year Snow Lotus', icon: '🤍', level: 52, intervalSec: 10, xp: 170, realmReq: 3, inputs: [], outputs: [{ itemId: 'snow_lotus', qty: 1 }], nightBonusPct: 15, seasonBonusPct: { winter: 25 } },
  { id: 'gather_dragon_blood', skill: 'herbGathering', name: 'Dragon Blood Grass', icon: '🌾', level: 58, intervalSec: 11, xp: 205, realmReq: 3, inputs: [], outputs: [{ itemId: 'dragon_blood_grass', qty: 1 }] },
  { id: 'gather_soul_orchid', skill: 'herbGathering', name: 'Soul-Calming Orchid', icon: '🪻', level: 63, intervalSec: 12, xp: 240, realmReq: 3, inputs: [], outputs: [{ itemId: 'soul_calming_orchid', qty: 1 }], nightBonusPct: 20 },

  // Mining
  { id: 'mine_copper', skill: 'mining', name: 'Spirit Copper', icon: '🟤', level: 1, intervalSec: 3, xp: 5, inputs: [], outputs: [{ itemId: 'copper_ore', qty: 1 }] },
  { id: 'mine_iron', skill: 'mining', name: 'Cold Iron', icon: '⚫', level: 8, intervalSec: 4, xp: 16, inputs: [], outputs: [{ itemId: 'iron_ore', qty: 1 }] },
  { id: 'mine_spirit_vein', skill: 'mining', name: 'Minor Spirit Vein', icon: '💎', level: 12, intervalSec: 5, xp: 24, inputs: [], outputs: [{ itemId: 'spirit_stone_shard', qty: 1 }] },
  { id: 'mine_spirit_jade', skill: 'mining', name: 'Spirit Jade', icon: '🟢', level: 16, intervalSec: 5, xp: 32, inputs: [], outputs: [{ itemId: 'spirit_jade', qty: 1 }] },
  { id: 'mine_black_iron', skill: 'mining', name: 'Black Meteoric Iron', icon: '🌑', level: 25, intervalSec: 6, xp: 52, realmReq: 1, inputs: [], outputs: [{ itemId: 'black_iron', qty: 1 }] },
  { id: 'mine_earth_marrow', skill: 'mining', name: 'Earth Marrow Crystal', icon: '🔶', level: 33, intervalSec: 7.5, xp: 78, realmReq: 1, inputs: [], outputs: [{ itemId: 'earth_marrow_crystal', qty: 1 }] },
  { id: 'mine_scorch_iron', skill: 'mining', name: 'Scorch Iron', icon: '🟥', level: 40, intervalSec: 8, xp: 110, realmReq: 2, inputs: [], outputs: [{ itemId: 'scorch_iron', qty: 1 }], seasonBonusPct: { autumn: 10 } },
  { id: 'mine_thunder_crystal', skill: 'mining', name: 'Thunder Crystal', icon: '🔮', level: 47, intervalSec: 9, xp: 140, realmReq: 2, inputs: [], outputs: [{ itemId: 'thunder_crystal', qty: 1 }], seasonBonusPct: { autumn: 10 } },
  { id: 'mine_frost_jade', skill: 'mining', name: 'Frost Jade', icon: '🧊', level: 54, intervalSec: 10, xp: 180, realmReq: 3, inputs: [], outputs: [{ itemId: 'frost_jade', qty: 1 }], seasonBonusPct: { winter: 10, autumn: 10 } },
  { id: 'mine_golden_essence', skill: 'mining', name: 'Golden Essence Ore', icon: '🟨', level: 61, intervalSec: 11, xp: 220, realmReq: 3, inputs: [], outputs: [{ itemId: 'golden_essence_ore', qty: 1 }], seasonBonusPct: { autumn: 25 } },

  // Alchemy
  { id: 'brew_qi_gathering', skill: 'alchemy', name: 'Qi Gathering Pill', icon: '🟡', level: 1, intervalSec: 4, xp: 9, inputs: [{ itemId: 'spirit_grass', qty: 3 }], outputs: [{ itemId: 'qi_gathering_pill', qty: 1 }] },
  { id: 'brew_minor_healing', skill: 'alchemy', name: 'Minor Healing Pill', icon: '🟢', level: 3, intervalSec: 4, xp: 13, inputs: [{ itemId: 'spirit_grass', qty: 2 }, { itemId: 'dew_lotus', qty: 1 }], outputs: [{ itemId: 'minor_healing_pill', qty: 2 }] },
  { id: 'brew_calm_qi', skill: 'alchemy', name: 'Calm Qi Pill', icon: '🩵', level: 12, intervalSec: 5, xp: 32, inputs: [{ itemId: 'spirit_grass', qty: 2 }, { itemId: 'dew_lotus', qty: 2 }], outputs: [{ itemId: 'calm_qi_pill', qty: 1 }] },
  { id: 'brew_consolidation', skill: 'alchemy', name: 'Base Consolidation Pill', icon: '🟤', level: 22, intervalSec: 7, xp: 60, realmReq: 1, inputs: [{ itemId: 'jade_ginseng', qty: 1 }, { itemId: 'spirit_jade', qty: 1 }, { itemId: 'dew_lotus', qty: 2 }], outputs: [{ itemId: 'base_consolidation_pill', qty: 1 }] },
  { id: 'brew_enlightenment_tea', skill: 'alchemy', name: 'Dao Enlightenment Tea', icon: '🍵', level: 18, intervalSec: 10, xp: 55, realmReq: 1, inputs: [{ itemId: 'jade_ginseng', qty: 2 }, { itemId: 'dew_lotus', qty: 3 }, { itemId: 'frost_orchid', qty: 1 }], outputs: [{ itemId: 'dao_enlightenment_tea', qty: 1 }] },
  { id: 'brew_meridian_breaking', skill: 'alchemy', name: 'Meridian Breaking Pill', icon: '💥', level: 32, intervalSec: 16, xp: 160, realmReq: 1, inputs: [{ itemId: 'hundred_year_ginseng', qty: 1 }, { itemId: 'bloodvine', qty: 3 }, { itemId: 'beast_core_1', qty: 2 }, { itemId: 'earth_marrow_crystal', qty: 1 }], outputs: [{ itemId: 'meridian_breaking_pill', qty: 1 }] },
  { id: 'brew_meridian_mending', skill: 'alchemy', name: 'Meridian Mending Pill', icon: '🩹', level: 30, intervalSec: 8, xp: 85, realmReq: 1, inputs: [{ itemId: 'bloodvine', qty: 2 }, { itemId: 'frost_orchid', qty: 1 }], outputs: [{ itemId: 'meridian_mending_pill', qty: 1 }] },
  { id: 'brew_purity', skill: 'alchemy', name: 'Purity Refining Pill', icon: '💎', level: 38, intervalSec: 9, xp: 120, realmReq: 2, inputs: [{ itemId: 'frost_orchid', qty: 2 }, { itemId: 'thunderwood_bark', qty: 1 }], outputs: [{ itemId: 'purity_refining_pill', qty: 1 }] },
  { id: 'brew_greater_vitality', skill: 'alchemy', name: 'Greater Vitality Pill', icon: '💖', level: 42, intervalSec: 8, xp: 130, realmReq: 2, inputs: [{ itemId: 'ember_ginseng', qty: 2 }, { itemId: 'bloodvine', qty: 3 }], outputs: [{ itemId: 'greater_vitality_pill', qty: 2 }] },
  { id: 'brew_thunder_warding', skill: 'alchemy', name: 'Thunder-Warding Pill', icon: '🌩️', level: 46, intervalSec: 12, xp: 190, realmReq: 2, inputs: [{ itemId: 'thunderwood_bark', qty: 3 }, { itemId: 'thunder_crystal', qty: 2 }, { itemId: 'beast_core_2', qty: 1 }], outputs: [{ itemId: 'thunder_warding_pill', qty: 1 }] },
  { id: 'brew_core_condensing', skill: 'alchemy', name: 'Golden Core Condensing Pill', icon: '🌕', level: 48, intervalSec: 20, xp: 520, realmReq: 2, inputs: [{ itemId: 'ember_ginseng', qty: 3 }, { itemId: 'thunder_crystal', qty: 2 }, { itemId: 'beast_core_2', qty: 2 }, { itemId: 'hundred_year_ginseng', qty: 2 }], outputs: [{ itemId: 'core_condensing_pill', qty: 1 }] },
  { id: 'brew_supreme_vitality', skill: 'alchemy', name: 'Supreme Vitality Pill', icon: '❤️', level: 55, intervalSec: 10, xp: 230, realmReq: 3, inputs: [{ itemId: 'dragon_blood_grass', qty: 2 }, { itemId: 'snow_lotus', qty: 1 }], outputs: [{ itemId: 'supreme_vitality_pill', qty: 2 }] },
  { id: 'brew_heart_calming', skill: 'alchemy', name: 'Heart-Calming Pill', icon: '🪷', level: 60, intervalSec: 12, xp: 260, realmReq: 3, inputs: [{ itemId: 'soul_calming_orchid', qty: 2 }, { itemId: 'snow_lotus', qty: 1 }, { itemId: 'frost_jade', qty: 1 }], outputs: [{ itemId: 'heart_calming_pill', qty: 1 }] },
  { id: 'brew_soul_condensation', skill: 'alchemy', name: 'Soul Condensation Pill', icon: '👁️', level: 64, intervalSec: 30, xp: 1200, realmReq: 3, inputs: [{ itemId: 'dragon_blood_grass', qty: 3 }, { itemId: 'soul_calming_orchid', qty: 3 }, { itemId: 'golden_essence_ore', qty: 2 }, { itemId: 'beast_core_4', qty: 1 }, { itemId: 'snow_lotus', qty: 2 }], outputs: [{ itemId: 'soul_condensation_pill', qty: 1 }] },
  { id: 'brew_body_tempering', skill: 'alchemy', name: 'Body Tempering Pill', icon: '🟠', level: 10, intervalSec: 5, xp: 30, inputs: [{ itemId: 'bloodvine', qty: 2 }, { itemId: 'wolf_pelt', qty: 1 }], outputs: [{ itemId: 'body_tempering_pill', qty: 1 }] },
  { id: 'brew_spirit_condensing', skill: 'alchemy', name: 'Spirit Condensing Pill', icon: '🔵', level: 15, intervalSec: 6, xp: 46, inputs: [{ itemId: 'jade_ginseng', qty: 2 }, { itemId: 'beast_core_1', qty: 1 }], outputs: [{ itemId: 'spirit_condensing_pill', qty: 1 }] },
  { id: 'brew_vitality', skill: 'alchemy', name: 'Vitality Restoration Pill', icon: '💚', level: 20, intervalSec: 5, xp: 40, inputs: [{ itemId: 'bloodvine', qty: 2 }, { itemId: 'dew_lotus', qty: 2 }], outputs: [{ itemId: 'vitality_pill', qty: 2 }] },
  { id: 'brew_burning_blood', skill: 'alchemy', name: 'Burning Blood Pill', icon: '❤️‍🔥', level: 26, intervalSec: 6, xp: 64, realmReq: 1, inputs: [{ itemId: 'flame_lily', qty: 2 }, { itemId: 'blood_essence', qty: 1 }], outputs: [{ itemId: 'burning_blood_pill', qty: 1 }] },
  { id: 'brew_clear_mind', skill: 'alchemy', name: 'Clear Mind Pill', icon: '🤍', level: 30, intervalSec: 8, xp: 90, realmReq: 1, inputs: [{ itemId: 'frost_orchid', qty: 2 }, { itemId: 'spirit_jade', qty: 2 }], outputs: [{ itemId: 'clear_mind_pill', qty: 1 }] },
  { id: 'brew_foundation', skill: 'alchemy', name: 'Foundation Establishment Pill', icon: '🏵️', level: 35, intervalSec: 12, xp: 260, realmReq: 1, inputs: [{ itemId: 'earth_marrow_root', qty: 3 }, { itemId: 'hundred_year_ginseng', qty: 1 }, { itemId: 'beast_core_2', qty: 1 }, { itemId: 'earth_marrow_crystal', qty: 1 }], outputs: [{ itemId: 'foundation_establishment_pill', qty: 1 }] },
];

type Recipe = [id: string, name: string, icon: string, level: number, sec: number, xp: number, inputs: [string, number][], output: [string, number], realmReq?: number];

function recipes(skill: SkillId, rows: Recipe[]): SkillActionDef[] {
  return rows.map(([id, name, icon, level, intervalSec, xp, inputs, [itemId, qty], realmReq]) => ({
    id, skill, name, icon, level, intervalSec, xp, realmReq,
    inputs: inputs.map(([i, q]) => ({ itemId: i, qty: q })),
    outputs: [{ itemId, qty }],
  }));
}

actions.push(
  ...recipes('woodcutting', [
    ['cut_spirit_wood', 'Spirit Wood', '🪵', 1, 3, 5, [], ['spirit_wood', 1]],
    ['cut_ironwood', 'Ironwood', '🌲', 10, 4.5, 18, [], ['ironwood', 1]],
    ['cut_cloud_pine', 'Cloud Pine', '🌳', 22, 6, 45, [], ['cloud_pine', 1], 1],
    ['cut_ember_wood', 'Ember Wood', '🔥', 38, 8, 105, [], ['ember_wood', 1], 2],
    ['cut_frost_pine', 'Frost Pine', '🎄', 52, 10, 175, [], ['frost_pine', 1], 3],
  ]),
  ...recipes('forging', [
    ['forge_refining_stone', 'Refining Stone', '🪨', 1, 5, 10, [['copper_ore', 4]], ['refining_stone', 1]],
    ['forge_iron_hammer', 'Iron Forging Hammer', '🔨', 4, 8, 24, [['iron_ore', 3], ['spirit_wood', 2]], ['iron_hammer', 1]],
    ['forge_iron_sword', 'Cold Iron Sword', '⚔️', 6, 8, 30, [['iron_ore', 4], ['spirit_wood', 2]], ['iron_sword', 1]],
    ['forge_iron_knuckles', 'Iron Knuckles', '🥊', 6, 8, 30, [['iron_ore', 5]], ['iron_knuckles', 1]],
    ['forge_bronze_furnace', 'Bronze Pill Furnace', '🏺', 9, 12, 55, [['copper_ore', 10], ['iron_ore', 4]], ['bronze_furnace', 1]],
    ['forge_beast_hide_robe', 'Beast Hide Robe', '🧥', 12, 10, 48, [['wolf_pelt', 4], ['rabbit_fur', 4]], ['beast_hide_robe', 1]],
    ['forge_jade_pendant', 'Calm Jade Pendant', '📿', 16, 12, 70, [['spirit_jade', 4], ['copper_ore', 2]], ['jade_pendant', 1]],
    ['forge_azure_steel_sword', 'Azure Steel Sword', '🔷', 24, 16, 130, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['azure_steel_sword', 1], 1],
    ['forge_tiger_bone_gauntlets', 'Tiger Bone Gauntlets', '🦾', 24, 16, 130, [['boar_tusk', 4], ['iron_ore', 6], ['beast_core_1', 1]], ['tiger_bone_gauntlets', 1], 1],
    ['forge_jade_hammer', 'Spirit Jade Hammer', '⚒️', 28, 16, 150, [['spirit_jade', 6], ['ironwood', 3]], ['jade_hammer', 1], 1],
    ['forge_jade_furnace', 'Jade Pill Furnace', '🟢', 30, 20, 190, [['spirit_jade', 12], ['iron_ore', 10], ['earth_marrow_crystal', 1]], ['jade_furnace', 1], 1],
    ['forge_cloud_silk_robe', 'Cloud Silk Robe', '☁️', 34, 18, 200, [['spider_silk', 6], ['frost_orchid', 2], ['beast_core_2', 1]], ['cloud_silk_robe', 1], 1],
    ['forge_bulk_refining', 'Refining Stones (bulk)', '🪨', 36, 10, 90, [['black_iron', 1], ['spirit_jade', 2]], ['refining_stone', 4], 1],
    ['forge_flamesteel_sword', 'Flamesteel Sword', '🔥', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['flamesteel_sword', 1], 2],
    ['forge_frostbone_gauntlets', 'Frostbone Gauntlets', '🧤', 40, 22, 320, [['frost_wolf_fang', 4], ['scorch_iron', 4], ['beast_core_2', 1]], ['frostbone_gauntlets', 1], 2],
    ['forge_flame_silk_robe', 'Flame Silk Robe', '🧣', 42, 22, 340, [['spider_silk', 8], ['ember_scale', 6], ['beast_core_2', 1]], ['flame_silk_robe', 1], 2],
    ['forge_scorch_hammer', 'Scorch Iron Hammer', '🛠️', 44, 20, 360, [['scorch_iron', 8], ['ember_wood', 4]], ['scorch_hammer', 1], 2],
    ['forge_thunderwood_charm', 'Thunderwood Charm', '🪬', 46, 24, 420, [['thunderwood_bark', 8], ['thunder_crystal', 4], ['beast_core_2', 2]], ['thunderwood_charm', 1], 2],
    ['forge_purple_gold_furnace', 'Purple-Gold Furnace', '🟣', 48, 30, 520, [['scorch_iron', 12], ['thunder_crystal', 4], ['earth_marrow_crystal', 3], ['beast_core_2', 2]], ['purple_gold_furnace', 1], 2],
    ['forge_star_iron_sword', 'Star Iron Sword', '🌠', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['star_iron_sword', 1], 3],
    ['forge_dragon_bone_gauntlets', 'Dragon Bone Gauntlets', '🐲', 56, 30, 780, [['dragon_blood_grass', 2], ['golden_essence_ore', 4], ['beast_core_3', 2], ['frost_wolf_fang', 4]], ['dragon_bone_gauntlets', 1], 3],
    ['forge_leviathan_robe', 'Leviathan Scale Robe', '🛡️', 60, 32, 880, [['leviathan_scale', 6], ['frost_jade', 4], ['beast_core_3', 2]], ['leviathan_scale_robe', 1], 3],
    ['forge_star_hammer', 'Star-Falling Hammer', '☄️', 60, 30, 860, [['black_iron', 12], ['golden_essence_ore', 6], ['frost_pine', 4]], ['star_hammer', 1], 3],
    ['forge_star_furnace', 'Star Iron Furnace', '🌠', 63, 36, 1000, [['golden_essence_ore', 10], ['frost_jade', 6], ['beast_core_3', 3]], ['star_iron_furnace', 1], 3],
    // Every style needs something to hold, at every tier the sword has one.
    ['forge_willow_leaf_saber', 'Willow-Leaf Saber', '🔪', 6, 8, 30, [['iron_ore', 4], ['spirit_wood', 2]], ['willow_leaf_saber', 1]],
    ['forge_nine_ring_saber', 'Nine-Ring Saber', '🌗', 24, 16, 130, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['nine_ring_saber', 1], 1],
    ['forge_ember_tide_saber', 'Ember Tide Saber', '🌋', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['ember_tide_saber', 1], 2],
    ['forge_sky_severing_saber', 'Sky-Severing Saber', '🌑', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['sky_severing_saber', 1], 3],
    ['forge_ash_shaft_spear', 'Ash Shaft Spear', '🔱', 6, 8, 30, [['iron_ore', 4], ['spirit_wood', 2]], ['ash_shaft_spear', 1]],
    ['forge_serpent_tongue_spear', 'Serpent Tongue Spear', '🐍', 24, 16, 130, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['serpent_tongue_spear', 1], 1],
    ['forge_cinder_lance', 'Cinder Lance', '🎇', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['cinder_lance', 1], 2],
    ['forge_starfall_spear', 'Starfall Spear', '✨', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['starfall_spear', 1], 3],
    ['forge_hardwood_staff', 'Hardwood Staff', '🦯', 6, 8, 30, [['iron_ore', 4], ['spirit_wood', 2]], ['hardwood_staff', 1]],
    ['forge_iron_banded_staff', 'Iron-Banded Staff', '🪵', 24, 16, 130, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['iron_banded_staff', 1], 1],
    ['forge_earth_marrow_staff', 'Earth Marrow Staff', '🪨', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['earth_marrow_staff', 1], 2],
    ['forge_heaven_propping_pillar', 'Heaven-Propping Pillar', '🏛️', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['heaven_propping_pillar', 1], 3],
    ['forge_leather_nine_whip', 'Leather Nine-Section Whip', '➰', 6, 8, 30, [['iron_ore', 4], ['spirit_wood', 2]], ['leather_nine_whip', 1]],
    ['forge_coiled_iron_whip', 'Coiled Iron Chain Whip', '⛓️', 24, 16, 130, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['coiled_iron_whip', 1], 1],
    ['forge_scorch_chain', 'Scorch Chain', '🔗', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['scorch_chain', 1], 2],
    ['forge_thunder_serpent_chain', 'Thunder Serpent Chain', '🐉', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['thunder_serpent_chain', 1], 3],
    ['forge_paper_war_fan', 'Paper War Fan', '🪭', 6, 8, 30, [['iron_ore', 4], ['spirit_wood', 2]], ['paper_war_fan', 1]],
    ['forge_iron_ribbed_fan', 'Iron-Ribbed Fan', '🌬️', 24, 16, 130, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['iron_ribbed_fan', 1], 1],
    ['forge_cinder_feather_fan', 'Cinder Feather Fan', '🪶', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['cinder_feather_fan', 1], 2],
    ['forge_frost_cloud_fan', 'Frost Cloud Fan', '❄️', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['frost_cloud_fan', 1], 3],
  ]),
  ...recipes('talismans', [
    ['ins_paper', 'Talisman Paper', '📄', 1, 3, 4, [['spirit_wood', 2]], ['talisman_paper', 3]],
    ['ins_ink', 'Spirit Ink', '🖋️', 2, 4, 6, [['dew_lotus', 1], ['copper_ore', 1]], ['spirit_ink', 2]],
    ['ins_fireball', 'Fireball Talisman', '🔥', 5, 5, 14, [['talisman_paper', 1], ['spirit_ink', 1]], ['fireball_talisman', 2]],
    ['ins_qi_gathering', 'Qi Gathering Talisman', '🌀', 10, 6, 24, [['talisman_paper', 2], ['spirit_ink', 1], ['spirit_grass', 3]], ['qi_gathering_talisman', 1]],
    ['ins_golden_shield', 'Golden Shield Talisman', '🛡️', 15, 6, 30, [['talisman_paper', 1], ['spirit_ink', 2], ['iron_ore', 2]], ['golden_shield_talisman', 2]],
    ['ins_cloud_paper', 'Cloud Talisman Paper', '📜', 22, 5, 30, [['cloud_pine', 2]], ['cloud_paper', 3], 1],
    ['ins_escape', 'Escape Talisman', '💨', 25, 8, 55, [['talisman_paper', 2], ['spirit_ink', 2], ['serpent_gall', 1]], ['escape_talisman', 1], 1],
    ['ins_thunder', 'Thunder Talisman', '⚡', 38, 8, 110, [['cloud_paper', 1], ['spirit_ink', 2], ['thunder_crystal', 1]], ['thunder_talisman', 2], 2],
    ['ins_lightning_ward', 'Lightning Warding Talisman', '🧧', 44, 10, 150, [['cloud_paper', 2], ['spirit_ink', 3], ['thunderwood_bark', 2]], ['lightning_warding_talisman', 1], 2],
    ['ins_flame_dragon', 'Flame Dragon Talisman', '🐉', 58, 10, 240, [['cloud_paper', 2], ['blood_essence', 2], ['ember_wood', 2], ['beast_core_2', 1]], ['flame_dragon_talisman', 2], 3],
  ]),
  ...recipes('formations', [
    ['arr_flag', 'Array Flag', '🚩', 1, 4, 6, [['spirit_wood', 1], ['copper_ore', 1]], ['array_flag', 2]],
    ['arr_lesser_gathering', 'Lesser Spirit Gathering Array', '🔹', 3, 10, 25, [['array_flag', 4], ['spirit_grass', 5]], ['disc_lesserGathering', 1]],
    ['arr_herb_nurturing', 'Herb Nurturing Array', '🌱', 10, 12, 45, [['array_flag', 4], ['dew_lotus', 4], ['spirit_wood', 4]], ['disc_herbNurturing', 1]],
    ['arr_stabilizing', 'Base Stabilizing Array', '🪨', 15, 14, 60, [['array_flag', 6], ['spirit_jade', 2]], ['disc_stabilizing', 1]],
    ['arr_jade_flag', 'Jade Array Flag', '🎌', 20, 6, 28, [['spirit_jade', 2], ['ironwood', 2]], ['jade_array_flag', 2], 1],
    ['arr_mind_clearing', 'Mind Clearing Array', '🌫️', 25, 16, 100, [['jade_array_flag', 4], ['frost_orchid', 3]], ['disc_mindClearing', 1], 1],
    ['arr_spirit_gathering', 'Spirit Gathering Array', '🔷', 30, 18, 130, [['jade_array_flag', 6], ['spirit_stone_shard', 10], ['beast_core_1', 2]], ['disc_spiritGathering', 1], 1],
    ['arr_killing', 'Five Elements Killing Array', '⚔️', 35, 18, 150, [['jade_array_flag', 6], ['black_iron', 3], ['blood_essence', 3]], ['disc_killing', 1], 1],
    ['arr_tribulation_warding', 'Tribulation Warding Array', '🌩️', 45, 24, 260, [['jade_array_flag', 8], ['thunder_crystal', 5], ['thunderwood_bark', 4]], ['disc_tribulationWarding', 1], 2],
    ['arr_greater_gathering', 'Greater Spirit Gathering Array', '💠', 48, 30, 400, [['jade_array_flag', 10], ['earth_marrow_crystal', 4], ['beast_core_2', 3]], ['disc_greaterGathering', 1], 2],
    ['arr_heavens_favour', 'Heaven’s Favour Array', '🌟', 60, 40, 900, [['jade_array_flag', 12], ['golden_essence_ore', 4], ['beast_core_3', 2], ['soul_calming_orchid', 2]], ['disc_heavensFavour', 1], 3],
    ['arr_tech_trapping', 'Scroll: Trapping Array', '📘', 12, 20, 80, [['array_flag', 10], ['spirit_jade', 2], ['talisman_paper', 4]], ['tech_trapping_array', 1]],
    ['arr_tech_sword_qi', 'Scroll: Sword Qi Array', '📘', 30, 30, 260, [['jade_array_flag', 6], ['black_iron', 2], ['talisman_paper', 6]], ['tech_sword_qi_array', 1], 1],
    ['arr_tech_heaven_locking', 'Scroll: Heaven-Locking Array', '📘', 42, 40, 480, [['jade_array_flag', 10], ['soul_essence', 6], ['cloud_paper', 4]], ['tech_heaven_locking', 1], 2],
    ['arr_tech_myriad_killing', 'Scroll: Myriad Killing Array', '📕', 62, 60, 1400, [['jade_array_flag', 20], ['golden_essence_ore', 6], ['beast_core_3', 2], ['cloud_paper', 8]], ['tech_myriad_killing', 1], 3],
  ]),
  ...recipes('alchemy', [
    ['brew_soul_nourishing', 'Soul Nourishing Pill', '🔮', 36, 10, 140, [['soul_essence', 3], ['frost_orchid', 1]], ['soul_nourishing_pill', 1], 1],
    ['brew_venom_essence', 'Venom Essence Pill', '💚', 44, 12, 200, [['gu_venom', 3], ['bloodvine', 2]], ['venom_essence_pill', 1], 2],
    ['brew_longevity', 'Longevity Pill', '🍑', 34, 20, 300, [['hundred_year_ginseng', 2], ['jade_ginseng', 3], ['earth_marrow_root', 2]], ['longevity_pill', 1], 1],
    ['brew_tortoise_longevity', 'Black Tortoise Longevity Pill', '🐢', 56, 40, 1400, [['snow_lotus', 2], ['dragon_blood_grass', 1], ['beast_core_3', 1], ['hundred_year_ginseng', 3]], ['tortoise_longevity_pill', 1], 3],
  ]),
  ...recipes('cuisine', [
    ['cook_rice', 'Steamed Spirit Rice', '🍚', 1, 3, 5, [['spirit_rice', 2]], ['steamed_spirit_rice', 1]],
    ['cook_roast_meat', 'Roast Beast Meat', '🍖', 5, 4, 10, [['beast_meat', 1]], ['roast_beast_meat', 1]],
    ['cook_braised_meat', 'Herb-Braised Meat', '🥘', 15, 6, 28, [['beast_meat', 2], ['spirit_grass', 2]], ['herb_braised_meat', 1]],
    ['cook_bloodvine_stew', 'Bloodvine Stew', '🍲', 28, 8, 60, [['beast_meat', 2], ['bloodvine', 2], ['spirit_rice', 1]], ['bloodvine_stew', 1], 1],
    ['cook_ginseng_soup', 'Jade Ginseng Soup', '🥣', 40, 10, 120, [['beast_meat', 3], ['jade_ginseng', 1], ['spirit_rice', 2]], ['jade_ginseng_soup', 1], 2],
    ['cook_ember_skewers', 'Ember Scorpion Skewers', '🍢', 52, 12, 220, [['ember_scale', 2], ['beast_meat', 3]], ['ember_skewers', 1], 3],
    ['cook_dragon_feast', 'Dragon Blood Feast', '🍱', 64, 16, 420, [['dragon_blood_grass', 1], ['beast_meat', 5], ['spirit_rice', 3]], ['dragon_blood_feast', 1], 3],
  ]),
  // M6
  ...recipes('beastTaming', [
    ['mix_beast_feed', 'Beast Feed', '🥣', 1, 4, 6, [['spirit_grass', 2], ['spirit_rice', 1]], ['beast_feed', 2]],
    ['mix_spirit_beast_feed', 'Spirit Beast Feed', '🍖', 20, 7, 40, [['beast_meat', 2], ['jade_ginseng', 1]], ['spirit_beast_feed', 1], 1],
    ['mix_blood_marrow_feed', 'Blood Marrow Feed', '🩸', 40, 12, 180, [['blood_essence', 2], ['ember_ginseng', 1], ['beast_core_2', 1]], ['blood_marrow_feed', 1], 2],
  ]),
  ...recipes('puppetry', [
    ['pup_joint', 'Puppet Joints', '⚙️', 1, 3, 5, [['spirit_wood', 2], ['copper_ore', 1]], ['puppet_joint', 2]],
    ['pup_thread', 'Spirit Thread', '🧵', 4, 4, 10, [['rabbit_fur', 2], ['dew_lotus', 1]], ['spirit_thread', 2]],
    ['pup_wooden_gatherer', 'Wooden Gatherer Puppet', '🪵', 6, 20, 90, [['puppet_joint', 8], ['spirit_wood', 10], ['spirit_thread', 4]], ['puppet_woodenGatherer', 1]],
    ['pup_iron_miner', 'Iron Miner Puppet', '⛏️', 12, 25, 180, [['puppet_joint', 12], ['iron_ore', 15], ['spirit_thread', 6], ['beast_core_1', 1]], ['puppet_ironMiner', 1]],
    ['pup_bronze_guardian', 'Bronze Guardian Puppet', '🗿', 18, 30, 320, [['puppet_joint', 16], ['copper_ore', 30], ['iron_ore', 20], ['beast_core_1', 3]], ['puppet_bronzeGuardian', 1], 1],
    ['pup_jade_core', 'Puppet Jade Core', '🟩', 24, 10, 90, [['spirit_jade', 4], ['beast_core_1', 1]], ['puppet_jade_core', 1], 1],
    ['pup_spirit_jade_worker', 'Spirit Jade Worker Puppet', '🟢', 30, 40, 700, [['puppet_joint', 20], ['puppet_jade_core', 3], ['spirit_thread', 10], ['ironwood', 8]], ['puppet_spiritJadeWorker', 1], 1],
    ['pup_blade', 'Thousand-Blade Puppet', '🗡️', 40, 45, 1300, [['puppet_jade_core', 5], ['black_iron', 10], ['scorch_iron', 6], ['beast_core_2', 2]], ['puppet_bladePuppet', 1], 2],
    ['pup_star_iron_worker', 'Star Iron Worker Puppet', '🌠', 58, 60, 3200, [['puppet_jade_core', 10], ['golden_essence_ore', 6], ['frost_pine', 6], ['beast_core_3', 2]], ['puppet_starIronWorker', 1], 3],
    ['pup_heavenly_general', 'Heavenly General Puppet', '🪖', 64, 80, 5200, [['puppet_jade_core', 16], ['golden_essence_ore', 10], ['frost_jade', 6], ['beast_core_4', 1]], ['puppet_heavenlyGeneral', 1], 3],
  ]),
);

actions.push(
  { id: 'div_azure_dragon', skill: 'divination', name: 'Read the Azure Dragon', icon: '🐲', level: 1, intervalSec: 4, xp: 6, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 1 }], nightBonusPct: 25, seasonBonusPct: { spring: 15 } },
  { id: 'div_vermilion_bird', skill: 'divination', name: 'Read the Vermilion Bird', icon: '🐦‍🔥', level: 20, intervalSec: 6, xp: 42, realmReq: 1, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 2 }, { itemId: 'star_fragment', qty: 1, chance: 0.01 }], nightBonusPct: 25, seasonBonusPct: { summer: 15 } },
  { id: 'div_white_tiger', skill: 'divination', name: 'Read the White Tiger', icon: '🐯', level: 40, intervalSec: 8, xp: 115, realmReq: 2, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 3 }, { itemId: 'star_fragment', qty: 1, chance: 0.02 }], nightBonusPct: 25, seasonBonusPct: { autumn: 15 } },
  { id: 'div_black_tortoise', skill: 'divination', name: 'Read the Black Tortoise', icon: '🐢', level: 60, intervalSec: 11, xp: 230, realmReq: 3, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 5 }, { itemId: 'star_fragment', qty: 1, chance: 0.04 }], nightBonusPct: 25, seasonBonusPct: { winter: 15 } },
);

// The immortal ranks, whose recipes are generated from the same tier table their materials are.
actions.push(...highRecipes());

export const SKILL_ACTIONS: Record<string, SkillActionDef> = Object.fromEntries(actions.map((a) => [a.id, a]));

export function actionsForSkill(skill: SkillId): SkillActionDef[] {
  return actions.filter((a) => a.skill === skill);
}

/**
 * What a skill still earns once it has hit the level ceiling its realm allows. Everything above the
 * cap is banked at this rate and paid out the moment a breakthrough raises the ceiling.
 */
export const CAPPED_XP_RATE = 0.01;

// ── Profession titles ──────────────────────────────────────────────────────────────────────────
//
// A title for every ten levels of a profession, and a last one at 99: "Journeyman Alchemist",
// "Grandmaster Puppeteer". Shown on the profession's page, and told in the Chronicle when earned.

export const SKILL_TITLE_RANKS: { level: number; rank: string }[] = [
  { level: 1, rank: 'Novice' },
  { level: 10, rank: 'Apprentice' },
  { level: 20, rank: 'Journeyman' },
  { level: 30, rank: 'Adept' },
  { level: 40, rank: 'Expert' },
  { level: 50, rank: 'Master' },
  { level: 60, rank: 'Grandmaster' },
  { level: 70, rank: 'Sage' },
  { level: 80, rank: 'Saint' },
  { level: 90, rank: 'Immortal' },
  { level: 99, rank: 'Ancestral' },
];

/** What one who practises each profession is called. */
export const SKILL_NOUN: Record<SkillId, string> = {
  herbGathering: 'Herbalist',
  mining: 'Miner',
  woodcutting: 'Woodcutter',
  divination: 'Diviner',
  farming: 'Spirit Farmer',
  beastTaming: 'Beast Tamer',
  alchemy: 'Alchemist',
  forging: 'Artificer',
  talismans: 'Talisman Master',
  formations: 'Array Master',
  cuisine: 'Spirit Chef',
  puppetry: 'Puppeteer',
};

/** The title a level of a profession carries: "Master Alchemist". */
export function skillTitle(skill: SkillId, level: number): string {
  const rank = [...SKILL_TITLE_RANKS].reverse().find((r) => level >= r.level) ?? SKILL_TITLE_RANKS[0];
  return `${rank.rank} ${SKILL_NOUN[skill]}`;
}

/** The next title up, and the level it comes at, or null past the last. */
export function nextSkillTitle(skill: SkillId, level: number): { level: number; title: string } | null {
  const next = SKILL_TITLE_RANKS.find((r) => r.level > level);
  return next ? { level: next.level, title: `${next.rank} ${SKILL_NOUN[skill]}` } : null;
}
