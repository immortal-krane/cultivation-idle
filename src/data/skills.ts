import type { SkillActionDef, SkillDef, SkillId } from './types';
import { BATH_RECIPES } from './bodyRoad';
import { LIFE_PILL_RECIPES } from './lifePills';
import { SOUL_RECIPES } from './soul';
import { REALMS } from './realms';
import { MAX_LEVEL } from '../engine/xp';
import { pastNinetyNineActions } from './pastNinetyNine';
import { highRecipes } from './highCrafting';
import { ammoRecipes } from './ammo';
import { glyphActions } from './enchanting';
import { gatherToolActions } from './gatheringTools';
import { poisonActions, refinedActions } from './refined';
import { hiddenActions } from './hiddenRecipes';
import { gardenActions } from './garden';
import { fishingActions } from './fishing';
import { LOST_RECIPES } from './roads';
import { NAMED_ROOT_ACTIONS } from './namedRoots';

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
  // Roadmap stage 58: five waters, five baits, and which bait takes which fish learned by trying.
  fishing: {
    id: 'fishing',
    name: 'Fishing',
    icon: '🎣',
    kind: 'gathering',
    verb: 'Fishing',
    description: 'Fish the waters with bait you make. Which bait takes which fish is learned by trying; spirit fish go to the kitchen and the pond.',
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
  enchanting: {
    id: 'enchanting',
    name: 'Enchanting',
    icon: '🪄',
    kind: 'artisan',
    verb: 'Inscribing glyphs',
    description: 'Inscribe glyphs and set them into the sockets of your weapon, robe and treasure. They stay with the slot, whatever you wear there.',
  },
};

export const SKILL_ORDER: SkillId[] = ['herbGathering', 'mining', 'woodcutting', 'divination', 'fishing', 'farming', 'beastTaming', 'alchemy', 'forging', 'talismans', 'formations', 'cuisine', 'puppetry', 'enchanting'];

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
  { id: 'brew_core_condensing', skill: 'alchemy', name: 'Golden Core Condensing Pill', icon: '🌕', level: 42, intervalSec: 20, xp: 520, realmReq: 2, inputs: [{ itemId: 'ember_ginseng', qty: 3 }, { itemId: 'thunder_crystal', qty: 2 }, { itemId: 'beast_core_2', qty: 2 }, { itemId: 'hundred_year_ginseng', qty: 2 }], outputs: [{ itemId: 'core_condensing_pill', qty: 1 }] },
  { id: 'brew_supreme_vitality', skill: 'alchemy', name: 'Supreme Vitality Pill', icon: '❤️', level: 55, intervalSec: 10, xp: 230, realmReq: 3, inputs: [{ itemId: 'dragon_blood_grass', qty: 2 }, { itemId: 'snow_lotus', qty: 1 }], outputs: [{ itemId: 'supreme_vitality_pill', qty: 2 }] },
  { id: 'brew_gate_piercing', skill: 'alchemy', name: 'Heaven-Gate Piercing Pill', icon: '🗝️', level: 54, intervalSec: 20, xp: 300, realmReq: 3, inputs: [{ itemId: 'thunder_crystal', qty: 2 }, { itemId: 'earth_marrow_crystal', qty: 2 }, { itemId: 'snow_lotus', qty: 1 }, { itemId: 'beast_core_3', qty: 1 }], outputs: [{ itemId: 'gate_piercing_pill', qty: 1 }] },
  { id: 'brew_heart_calming', skill: 'alchemy', name: 'Heart-Calming Pill', icon: '🪷', level: 60, intervalSec: 12, xp: 260, realmReq: 3, inputs: [{ itemId: 'soul_calming_orchid', qty: 2 }, { itemId: 'snow_lotus', qty: 1 }, { itemId: 'frost_jade', qty: 1 }], outputs: [{ itemId: 'heart_calming_pill', qty: 1 }] },
  { id: 'brew_soul_condensation', skill: 'alchemy', name: 'Soul Condensation Pill', icon: '👁️', level: 57, intervalSec: 30, xp: 1200, realmReq: 3, inputs: [{ itemId: 'dragon_blood_grass', qty: 3 }, { itemId: 'soul_calming_orchid', qty: 3 }, { itemId: 'golden_essence_ore', qty: 2 }, { itemId: 'beast_core_4', qty: 1 }, { itemId: 'snow_lotus', qty: 2 }], outputs: [{ itemId: 'soul_condensation_pill', qty: 1 }] },
  { id: 'brew_iron_marrow', skill: 'alchemy', name: 'Iron Marrow Pill', icon: '🦴', level: 30, intervalSec: 10, xp: 90, realmReq: 1, inputs: [{ itemId: 'bloodvine', qty: 3 }, { itemId: 'boar_tusk', qty: 2 }], outputs: [{ itemId: 'iron_marrow_pill', qty: 1 }] },
  { id: 'brew_still_soul', skill: 'alchemy', name: 'Still Soul Pill', icon: '🪷', level: 42, intervalSec: 12, xp: 160, realmReq: 3, inputs: [{ itemId: 'soul_essence', qty: 3 }, { itemId: 'frost_orchid', qty: 2 }], outputs: [{ itemId: 'still_soul_pill', qty: 1 }] },
  { id: 'brew_body_tempering', skill: 'alchemy', name: 'Body Tempering Pill', icon: '🟠', level: 10, intervalSec: 5, xp: 30, inputs: [{ itemId: 'bloodvine', qty: 2 }, { itemId: 'wolf_pelt', qty: 1 }], outputs: [{ itemId: 'body_tempering_pill', qty: 1 }] },
  { id: 'brew_spirit_condensing', skill: 'alchemy', name: 'Spirit Condensing Pill', icon: '🔵', level: 15, intervalSec: 6, xp: 46, inputs: [{ itemId: 'jade_ginseng', qty: 2 }, { itemId: 'beast_core_1', qty: 1 }], outputs: [{ itemId: 'spirit_condensing_pill', qty: 1 }] },
  { id: 'brew_vitality', skill: 'alchemy', name: 'Vitality Restoration Pill', icon: '💚', level: 20, intervalSec: 5, xp: 40, inputs: [{ itemId: 'bloodvine', qty: 2 }, { itemId: 'dew_lotus', qty: 2 }], outputs: [{ itemId: 'vitality_pill', qty: 2 }] },
  { id: 'brew_burning_blood', skill: 'alchemy', name: 'Burning Blood Pill', icon: '❤️‍🔥', level: 26, intervalSec: 6, xp: 64, realmReq: 1, inputs: [{ itemId: 'flame_lily', qty: 2 }, { itemId: 'blood_essence', qty: 1 }], outputs: [{ itemId: 'burning_blood_pill', qty: 1 }] },
  { id: 'brew_clear_mind', skill: 'alchemy', name: 'Clear Mind Pill', icon: '🤍', level: 30, intervalSec: 8, xp: 90, realmReq: 1, inputs: [{ itemId: 'frost_orchid', qty: 2 }, { itemId: 'spirit_jade', qty: 2 }], outputs: [{ itemId: 'clear_mind_pill', qty: 1 }] },
  { id: 'brew_foundation', skill: 'alchemy', name: 'Foundation Establishment Pill', icon: '🏵️', level: 28, intervalSec: 12, xp: 260, realmReq: 1, inputs: [{ itemId: 'earth_marrow_root', qty: 3 }, { itemId: 'hundred_year_ginseng', qty: 1 }, { itemId: 'beast_core_2', qty: 1 }, { itemId: 'earth_marrow_crystal', qty: 1 }], outputs: [{ itemId: 'foundation_establishment_pill', qty: 1 }] },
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
    // A cook's wok and a puppeteer's knife (Stage 15), forged as the furnace and hammer are.
    ['forge_iron_wok', 'Iron Spirit Wok', '🍳', 6, 8, 30, [['iron_ore', 5], ['spirit_wood', 1]], ['iron_wok', 1]],
    ['forge_jade_wok', 'Jade-Glazed Wok', '🥘', 30, 16, 150, [['spirit_jade', 8], ['iron_ore', 8]], ['jade_wok', 1], 1],
    ['forge_scorch_wok', 'Scorch Iron Wok', '🔥', 46, 20, 360, [['scorch_iron', 10], ['ember_wood', 3]], ['scorch_wok', 1], 2],
    ['forge_star_wok', 'Star Iron Wok', '⭐', 62, 30, 860, [['golden_essence_ore', 8], ['frost_jade', 4], ['beast_core_3', 2]], ['star_wok', 1], 3],
    ['forge_iron_knife', 'Iron Carving Knife', '🔪', 5, 8, 26, [['iron_ore', 3], ['spirit_wood', 1]], ['iron_knife', 1]],
    ['forge_jade_knife', 'Spirit Jade Carving Knife', '🗡️', 28, 16, 150, [['spirit_jade', 5], ['ironwood', 2]], ['jade_knife', 1], 1],
    ['forge_scorch_knife', 'Scorch Iron Carving Knife', '🛠️', 44, 20, 360, [['scorch_iron', 6], ['ember_wood', 2]], ['scorch_knife', 1], 2],
    ['forge_star_knife', 'Star-Falling Carving Knife', '☄️', 60, 30, 860, [['black_iron', 12], ['golden_essence_ore', 6], ['frost_pine', 4]], ['star_knife', 1], 3],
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
    ['forge_bulk_refining', 'Refining Stones (bulk)', '🪨', 36, 10, 90, [['black_iron', 1], ['spirit_jade', 2]], ['refining_stone', 4], 2],
    ['forge_flamesteel_sword', 'Flamesteel Sword', '🔥', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['flamesteel_sword', 1], 2],
    ['forge_frostbone_gauntlets', 'Frostbone Gauntlets', '🧤', 40, 22, 320, [['frost_wolf_fang', 4], ['scorch_iron', 4], ['beast_core_2', 1]], ['frostbone_gauntlets', 1], 2],
    ['forge_flame_silk_robe', 'Flame Silk Robe', '🧣', 42, 22, 340, [['spider_silk', 8], ['ember_scale', 6], ['beast_core_2', 1]], ['flame_silk_robe', 1], 2],
    ['forge_scorch_hammer', 'Scorch Iron Hammer', '🛠️', 44, 20, 360, [['scorch_iron', 8], ['ember_wood', 4]], ['scorch_hammer', 1], 2],
    ['forge_thunderwood_charm', 'Thunderwood Charm', '🪬', 46, 24, 420, [['thunderwood_bark', 8], ['thunder_crystal', 4], ['beast_core_2', 2]], ['thunderwood_charm', 1], 2],
    ['forge_purple_gold_furnace', 'Purple-Gold Furnace', '🟣', 48, 30, 520, [['scorch_iron', 12], ['thunder_crystal', 4], ['earth_marrow_crystal', 3], ['beast_core_2', 2]], ['purple_gold_furnace', 1], 2],
    ['forge_star_iron_sword', 'Star Iron Sword', '🌠', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['star_iron_sword', 1], 3],
    ['forge_dragon_bone_gauntlets', 'Dragon Bone Gauntlets', '🐲', 56, 30, 780, [['dragon_blood_grass', 2], ['golden_essence_ore', 4], ['beast_core_3', 2], ['frost_wolf_fang', 4]], ['dragon_bone_gauntlets', 1], 3],
    ['forge_leviathan_robe', 'Leviathan Scale Robe', '🛡️', 60, 32, 880, [['leviathan_scale', 6], ['frost_jade', 4], ['beast_core_3', 2]], ['leviathan_scale_robe', 1], 3],
    ['forge_sea_pearl', 'Sea Sovereign Pearl', '🦪', 62, 34, 920, [['leviathan_scale', 3], ['frost_jade', 6], ['beast_core_3', 2]], ['sea_sovereign_pearl', 1], 3],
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
    ['forge_thunder_serpent_chain', 'Thunder Serpent Chain', '🐉', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['thunder_eagle_feather', 2], ['beast_core_3', 1]], ['thunder_serpent_chain', 1], 3],
    ['forge_bamboo_shortbow', 'Bamboo Shortbow', '🏹', 6, 8, 30, [['iron_ore', 2], ['spirit_wood', 4]], ['bamboo_shortbow', 1]],
    ['forge_horn_recurve_bow', 'Horn Recurve Bow', '🏹', 24, 16, 130, [['iron_ore', 4], ['spirit_jade', 3], ['ironwood', 4], ['beast_core_1', 1]], ['horn_recurve_bow', 1], 1],
    ['forge_ember_yew_bow', 'Ember Yew Bow', '🔥', 40, 22, 320, [['scorch_iron', 3], ['black_iron', 3], ['ember_wood', 4], ['beast_core_2', 1]], ['ember_yew_bow', 1], 2],
    ['forge_thunder_eagle_bow', 'Thunder Eagle Bow', '🦅', 56, 30, 780, [['black_iron', 6], ['golden_essence_ore', 4], ['frost_pine', 5], ['thunder_eagle_feather', 4], ['beast_core_3', 1]], ['thunder_eagle_bow', 1], 3],
    ['forge_paper_war_fan', 'Paper War Fan', '🪭', 6, 8, 30, [['iron_ore', 4], ['spirit_wood', 2]], ['paper_war_fan', 1]],
    ['forge_iron_ribbed_fan', 'Iron-Ribbed Fan', '🌬️', 24, 16, 130, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['iron_ribbed_fan', 1], 1],
    ['forge_cinder_feather_fan', 'Cinder Feather Fan', '🪶', 40, 22, 320, [['scorch_iron', 6], ['black_iron', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['cinder_feather_fan', 1], 2],
    ['forge_frost_cloud_fan', 'Frost Cloud Fan', '❄️', 56, 30, 780, [['black_iron', 10], ['golden_essence_ore', 4], ['frost_pine', 3], ['thunder_eagle_feather', 4], ['beast_core_3', 1]], ['frost_cloud_fan', 1], 3],
  ]),
  ...recipes('talismans', [
    // Brushes (Stage 15): a talisman master makes their own.
    ['ins_wolf_brush', 'Wolf-Hair Talisman Brush', '🖌️', 6, 8, 30, [['spirit_wood', 3], ['spirit_thread', 4]], ['wolf_hair_brush', 1]],
    ['ins_jade_brush', 'Spirit Jade Brush', '🟢', 28, 16, 150, [['spirit_jade', 6], ['spirit_thread', 8], ['ironwood', 2]], ['jade_brush', 1], 1],
    ['ins_parasol_brush', 'Phoenix-Parasol Brush', '🪶', 46, 20, 360, [['phoenix_parasol', 3], ['cinnabar_ink', 4], ['beast_core_2', 1]], ['parasol_brush', 1], 2],
    ['ins_star_brush', 'Star-Marrow Brush', '🌠', 62, 30, 860, [['golden_essence_ore', 4], ['frost_pine', 4], ['beast_core_3', 1]], ['star_brush', 1], 3],
    // The painter's brushes (roadmap stage 41), one for each early realm.
    ['pnt_goat_brush', 'Goat-Hair Painting Brush', '🖌️', 6, 8, 30, [['spirit_wood', 2], ['talisman_paper', 3]], ['goat_hair_painting_brush', 1]],
    ['pnt_weasel_brush', 'Weasel-Hair Painting Brush', '🖌️', 24, 16, 130, [['ironwood', 2], ['spirit_ink', 6], ['spirit_jade', 2], ['beast_core_1', 1]], ['weasel_hair_painting_brush', 1], 1],
    ['pnt_jade_brush', 'Jade-Handled Painting Brush', '🟢', 40, 22, 320, [['spirit_jade', 4], ['cinnabar_ink', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['jade_handled_painting_brush', 1], 2],
    ['pnt_phoenix_brush', 'Phoenix-Plume Painting Brush', '🪶', 56, 30, 780, [['phoenix_parasol', 3], ['cinnabar_ink', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['phoenix_plume_painting_brush', 1], 3],
    // The calligrapher's brushes (roadmap stage 41), one for each early realm.
    ['cal_bamboo_brush', 'Bamboo Writing Brush', '✒️', 6, 8, 30, [['spirit_wood', 3], ['copper_ore', 1]], ['bamboo_writing_brush', 1]],
    ['cal_rabbit_brush', 'Purple Rabbit-Hair Brush', '✒️', 24, 16, 130, [['ironwood', 2], ['spirit_ink', 6], ['spirit_thread', 2], ['beast_core_1', 1]], ['rabbit_hair_writing_brush', 1], 1],
    ['cal_ivory_brush', 'Spirit Ivory Writing Brush', '🦴', 40, 22, 320, [['spirit_jade', 3], ['cinnabar_ink', 3], ['ember_wood', 2], ['beast_core_2', 1]], ['ivory_writing_brush', 1], 2],
    ['cal_dragon_brush', 'Dragon-Whisker Writing Brush', '🐉', 56, 30, 780, [['golden_essence_ore', 3], ['cinnabar_ink', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['dragon_whisker_writing_brush', 1], 3],
    ['ins_paper', 'Talisman Paper', '📄', 1, 3, 4, [['spirit_wood', 2]], ['talisman_paper', 3]],
    ['ins_ink', 'Spirit Ink', '🖋️', 2, 4, 6, [['dew_lotus', 1], ['copper_ore', 1]], ['spirit_ink', 2]],
    ['ins_fireball', 'Fireball Talisman', '🔥', 5, 5, 14, [['talisman_paper', 1], ['spirit_ink', 1]], ['fireball_talisman', 2]],
    // Marsh Toad Venom dropped and was sold and nothing in the game used it.
    ['ins_marsh_venom', 'Marsh Venom Needle Talisman', '🐸', 12, 6, 22, [['talisman_paper', 1], ['spirit_ink', 1], ['toad_venom', 2]], ['marsh_venom_talisman', 2]],
    ['ins_qi_gathering', 'Qi Gathering Talisman', '🌀', 10, 6, 24, [['talisman_paper', 2], ['spirit_ink', 1], ['spirit_grass', 3]], ['qi_gathering_talisman', 1]],
    ['ins_golden_shield', 'Golden Shield Talisman', '🛡️', 15, 6, 30, [['talisman_paper', 1], ['spirit_ink', 2], ['iron_ore', 2]], ['golden_shield_talisman', 2]],
    ['ins_cloud_paper', 'Cloud Talisman Paper', '📜', 22, 5, 30, [['cloud_pine', 2]], ['cloud_paper', 3], 1],
    ['ins_escape', 'Escape Talisman', '💨', 25, 8, 55, [['talisman_paper', 2], ['spirit_ink', 2], ['serpent_gall', 1]], ['escape_talisman', 1], 1],
    ['ins_thunder', 'Thunder Talisman', '⚡', 38, 8, 110, [['cloud_paper', 1], ['spirit_ink', 2], ['thunder_crystal', 1]], ['thunder_talisman', 2], 2],
    ['ins_lightning_ward', 'Lightning Warding Talisman', '🧧', 44, 10, 150, [['cloud_paper', 2], ['spirit_ink', 3], ['thunderwood_bark', 2]], ['lightning_warding_talisman', 1], 2],
    ['ins_flame_dragon', 'Flame Dragon Talisman', '🐉', 58, 10, 240, [['cloud_paper', 2], ['blood_essence', 2], ['ember_wood', 2], ['beast_core_2', 1]], ['flame_dragon_talisman', 2], 3],
  ]),
  ...recipes('formations', [
    // Compasses (Stage 15): a formation master makes their own.
    ['arr_bronze_compass', 'Bronze Array Compass', '🧭', 6, 8, 30, [['copper_ore', 6], ['spirit_wood', 2]], ['bronze_compass', 1]],
    ['arr_jade_compass', 'Jade Array Compass', '🟩', 28, 16, 150, [['spirit_jade', 8], ['jade_array_flag', 2]], ['jade_compass', 1], 1],
    ['arr_thunder_compass', 'Thunder-Iron Array Compass', '⚡', 46, 20, 360, [['black_iron', 4], ['thunder_crystal', 3], ['beast_core_2', 1]], ['thunder_compass', 1], 2],
    ['arr_heaven_compass', 'Heaven-Reading Compass', '🌌', 62, 30, 860, [['starsilver_ore', 6], ['golden_essence_ore', 4], ['beast_core_3', 1]], ['heaven_compass', 1], 3],
    ['arr_flag', 'Array Flag', '🚩', 1, 4, 6, [['spirit_wood', 1], ['copper_ore', 1]], ['array_flag', 2]],
    ['arr_lesser_gathering', 'Lesser Spirit Gathering Array', '🔹', 3, 10, 25, [['array_flag', 4], ['spirit_grass', 5]], ['disc_lesserGathering', 1]],
    ['arr_herb_nurturing', 'Herb Nurturing Array', '🌱', 10, 12, 45, [['array_flag', 4], ['dew_lotus', 4], ['spirit_wood', 4]], ['disc_herbNurturing', 1]],
    ['arr_stabilizing', 'Base Stabilizing Array', '🪨', 15, 14, 60, [['array_flag', 6], ['spirit_jade', 2]], ['disc_stabilizing', 1]],
    ['arr_jade_flag', 'Jade Array Flag', '🎌', 20, 6, 28, [['spirit_jade', 2], ['ironwood', 2]], ['jade_array_flag', 2], 1],
    ['arr_mind_clearing', 'Mind Clearing Array', '🌫️', 25, 16, 100, [['jade_array_flag', 4], ['frost_orchid', 3]], ['disc_mindClearing', 1], 1],
    ['arr_spirit_gathering', 'Spirit Gathering Array', '🔷', 30, 18, 130, [['jade_array_flag', 6], ['spirit_stone_shard', 10], ['beast_core_1', 2]], ['disc_spiritGathering', 1], 1],
    ['arr_body_cleansing', 'Body Cleansing Array', '💧', 32, 18, 140, [['jade_array_flag', 6], ['dew_lotus', 6], ['frost_orchid', 3]], ['disc_bodyCleansing', 1], 1],
    ['arr_killing', 'Five Elements Killing Array', '⚔️', 35, 18, 150, [['jade_array_flag', 6], ['black_iron', 3], ['blood_essence', 3]], ['disc_killing', 1], 1],
    ['arr_iron_furnace', 'Iron Furnace Array', '🔥', 30, 18, 140, [['jade_array_flag', 6], ['earth_marrow_crystal', 2], ['boar_tusk', 4]], ['disc_ironFurnace', 1], 1],
    ['arr_soul_stilling', 'Soul Stilling Array', '🪷', 40, 22, 220, [['jade_array_flag', 8], ['soul_essence', 6], ['frost_orchid', 4]], ['disc_soulStilling', 1], 3],
    ['arr_tribulation_warding', 'Tribulation Warding Array', '🌩️', 45, 24, 260, [['jade_array_flag', 8], ['thunder_crystal', 5], ['thunderwood_bark', 4]], ['disc_tribulationWarding', 1], 2],
    ['arr_greater_gathering', 'Greater Spirit Gathering Array', '💠', 48, 30, 400, [['jade_array_flag', 10], ['earth_marrow_crystal', 4], ['beast_core_2', 3]], ['disc_greaterGathering', 1], 2],
    ['arr_heavens_favour', 'Heaven’s Favour Array', '🌟', 60, 40, 900, [['jade_array_flag', 12], ['golden_essence_ore', 4], ['beast_core_3', 2], ['soul_calming_orchid', 2]], ['disc_heavensFavour', 1], 3],
    ['arr_tech_trapping', 'Scroll: Trapping Array', '📘', 12, 20, 80, [['array_flag', 10], ['spirit_jade', 2], ['talisman_paper', 4]], ['tech_trapping_array', 1]],
    ['arr_tech_sword_qi', 'Scroll: Sword Qi Array', '📘', 30, 30, 260, [['jade_array_flag', 6], ['black_iron', 2], ['talisman_paper', 6]], ['tech_sword_qi_array', 1], 1],
    ['arr_tech_heaven_locking', 'Scroll: Heaven-Locking Array', '📘', 42, 40, 480, [['jade_array_flag', 10], ['soul_essence', 6], ['cloud_paper', 4]], ['tech_heaven_locking', 1], 2],
    ['arr_tech_myriad_killing', 'Scroll: Myriad Killing Array', '📕', 62, 60, 1400, [['jade_array_flag', 20], ['golden_essence_ore', 6], ['beast_core_3', 2], ['cloud_paper', 8]], ['tech_myriad_killing', 1], 3],
  ]),
  ...recipes('alchemy', [
    ['brew_soul_nourishing', 'Soul Nourishing Pill', '🔮', 36, 10, 140, [['soul_essence', 3], ['frost_orchid', 1]], ['soul_nourishing_pill', 1], 2],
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
    // The puppeteer's threads (roadmap stage 41), one for each early realm, as the forge makes the other paths' weapons.
    ['pup_hemp_threads', 'Hemp Puppet Threads', '🧵', 6, 8, 30, [['spirit_wood', 2], ['spirit_thread', 4]], ['hemp_puppet_threads', 1]],
    ['pup_silk_threads', 'Silk Spirit Threads', '🧵', 24, 16, 130, [['spirit_thread', 10], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], ['silk_spirit_threads', 1], 1],
    ['pup_jade_threads', 'Jade-Bead Threads', '📿', 40, 22, 320, [['spirit_thread', 14], ['puppet_jade_core', 2], ['ember_wood', 2], ['beast_core_2', 1]], ['jade_bead_threads', 1], 2],
    ['pup_star_threads', 'Star Iron Threads', '🌠', 56, 30, 780, [['spirit_thread', 18], ['golden_essence_ore', 4], ['frost_pine', 3], ['beast_core_3', 1]], ['star_iron_threads', 1], 3],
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

// The upper levels of every profession. Levels 61 to 99 had one recipe or none in most of them;
// now every profession has three to five in each twenty levels, to 99 (docs/SPEC.md, "Every
// profession to 99"). The numbers follow the curves of the recipes above them.
actions.push(
  // Herb Gathering
  { id: 'gather_moonshadow_grass', skill: 'herbGathering', name: 'Moonshadow Grass', icon: '🌘', level: 48, intervalSec: 9.5, xp: 151, realmReq: 2, inputs: [], outputs: [{ itemId: 'moonshadow_grass', qty: 1 }], nightBonusPct: 25 },
  { id: 'gather_purple_lingzhi', skill: 'herbGathering', name: 'Purple Cloud Lingzhi', icon: '🍄', level: 67, intervalSec: 12.5, xp: 293, realmReq: 4, inputs: [], outputs: [{ itemId: 'purple_lingzhi', qty: 1 }, { itemId: 'hundred_year_ginseng', qty: 1, chance: 0.03 }], seasonBonusPct: { autumn: 15 } },
  { id: 'gather_nine_leaf_clover', skill: 'herbGathering', name: 'Nine-Leaf Spirit Clover', icon: '☘️', level: 71, intervalSec: 13, xp: 349, realmReq: 4, inputs: [], outputs: [{ itemId: 'nine_leaf_clover', qty: 1 }], seasonBonusPct: { spring: 20 } },
  { id: 'gather_sunfire_chrysanthemum', skill: 'herbGathering', name: 'Sunfire Chrysanthemum', icon: '🌼', level: 75, intervalSec: 13.5, xp: 416, realmReq: 4, inputs: [], outputs: [{ itemId: 'sunfire_chrysanthemum', qty: 1 }], seasonBonusPct: { summer: 20 } },
  { id: 'gather_coiling_dragon_root', skill: 'herbGathering', name: 'Coiling Dragon Root', icon: '🪢', level: 79, intervalSec: 14, xp: 495, realmReq: 4, inputs: [], outputs: [{ itemId: 'coiling_dragon_root', qty: 1 }] },
  { id: 'gather_bodhi_leaf', skill: 'herbGathering', name: 'Bodhi Enlightenment Leaf', icon: '🍃', level: 83, intervalSec: 15, xp: 609, realmReq: 5, inputs: [], outputs: [{ itemId: 'bodhi_leaf', qty: 1 }] },
  { id: 'gather_starlight_dew_grass', skill: 'herbGathering', name: 'Starlight Dew Grass', icon: '🌠', level: 87, intervalSec: 15.5, xp: 722, realmReq: 5, inputs: [], outputs: [{ itemId: 'starlight_dew_grass', qty: 1 }], nightBonusPct: 30 },
  { id: 'gather_blood_jade_ginseng', skill: 'herbGathering', name: 'Blood Jade Ginseng', icon: '🫀', level: 91, intervalSec: 16.5, xp: 882, realmReq: 6, inputs: [], outputs: [{ itemId: 'blood_jade_ginseng', qty: 1 }] },
  { id: 'gather_tribulation_lotus', skill: 'herbGathering', name: 'Heavenly Tribulation Lotus', icon: '⚡', level: 95, intervalSec: 17, xp: 1040, realmReq: 6, inputs: [], outputs: [{ itemId: 'tribulation_lotus', qty: 1 }] },
  { id: 'gather_immortal_peach_blossom', skill: 'herbGathering', name: 'Immortal Peach Blossom', icon: '🌸', level: 99, intervalSec: 18, xp: 1270, realmReq: 6, inputs: [], outputs: [{ itemId: 'immortal_peach_blossom', qty: 1 }], seasonBonusPct: { spring: 25 } },
  // Mining
  { id: 'mine_cinnabar', skill: 'mining', name: 'Spirit Cinnabar', icon: '🔴', level: 29, intervalSec: 6, xp: 61, realmReq: 1, inputs: [], outputs: [{ itemId: 'cinnabar', qty: 1 }] },
  { id: 'mine_violet_gold_ore', skill: 'mining', name: 'Violet Gold Ore', icon: '🟪', level: 44, intervalSec: 8.5, xp: 125, realmReq: 2, inputs: [], outputs: [{ itemId: 'violet_gold_ore', qty: 1 }] },
  { id: 'mine_starsilver_ore', skill: 'mining', name: 'Starsilver Ore', icon: '⚪', level: 58, intervalSec: 11, xp: 208, realmReq: 3, inputs: [], outputs: [{ itemId: 'starsilver_ore', qty: 1 }], nightBonusPct: 10 },
  { id: 'mine_nether_iron', skill: 'mining', name: 'Nether Iron', icon: '🔩', level: 66, intervalSec: 12.5, xp: 283, realmReq: 4, inputs: [], outputs: [{ itemId: 'nether_iron', qty: 1 }] },
  { id: 'mine_dragonvein_jade', skill: 'mining', name: 'Dragonvein Jade', icon: '🐲', level: 70, intervalSec: 13, xp: 337, realmReq: 4, inputs: [], outputs: [{ itemId: 'dragonvein_jade', qty: 1 }] },
  { id: 'mine_moonsilver', skill: 'mining', name: 'Moonsilver', icon: '🥈', level: 74, intervalSec: 13.5, xp: 402, realmReq: 4, inputs: [], outputs: [{ itemId: 'moonsilver', qty: 1 }], nightBonusPct: 15 },
  { id: 'mine_primordial_crystal', skill: 'mining', name: 'Primordial Earth Crystal', icon: '🧱', level: 78, intervalSec: 14, xp: 478, realmReq: 4, inputs: [], outputs: [{ itemId: 'primordial_crystal', qty: 1 }] },
  { id: 'mine_sun_gold', skill: 'mining', name: 'Divine Sun Gold', icon: '☀️', level: 82, intervalSec: 14.5, xp: 569, realmReq: 5, inputs: [], outputs: [{ itemId: 'sun_gold', qty: 1 }], seasonBonusPct: { summer: 15 } },
  { id: 'mine_starfall_iron', skill: 'mining', name: 'Starfall Core Iron', icon: '☄️', level: 86, intervalSec: 15.5, xp: 698, realmReq: 5, inputs: [], outputs: [{ itemId: 'starfall_iron', qty: 1 }] },
  { id: 'mine_eternal_frost_iron', skill: 'mining', name: 'Eternal Frost Iron', icon: '❄️', level: 90, intervalSec: 16, xp: 826, realmReq: 5, inputs: [], outputs: [{ itemId: 'eternal_frost_iron', qty: 1 }], seasonBonusPct: { winter: 20 } },
  { id: 'mine_chaos_crystal', skill: 'mining', name: 'Chaos Crystal', icon: '🌀', level: 94, intervalSec: 17, xp: 1010, realmReq: 6, inputs: [], outputs: [{ itemId: 'chaos_crystal', qty: 1 }] },
  { id: 'mine_sky_mending_stone', skill: 'mining', name: 'Sky-Mending Stone', icon: '🌈', level: 98, intervalSec: 18, xp: 1220, realmReq: 6, inputs: [], outputs: [{ itemId: 'sky_mending_stone', qty: 1 }] },
  // Spirit Woodcutting
  { id: 'cut_peach_wood', skill: 'woodcutting', name: 'Peachwood', icon: '🍑', level: 5, intervalSec: 3.5, xp: 11, inputs: [], outputs: [{ itemId: 'peach_wood', qty: 1 }], seasonBonusPct: { spring: 15 } },
  { id: 'cut_purple_bamboo', skill: 'woodcutting', name: 'Purple Bamboo', icon: '🎍', level: 15, intervalSec: 4.5, xp: 27, inputs: [], outputs: [{ itemId: 'purple_bamboo', qty: 1 }] },
  { id: 'cut_blood_maple', skill: 'woodcutting', name: 'Blood Maple', icon: '🍁', level: 28, intervalSec: 6, xp: 59, realmReq: 1, inputs: [], outputs: [{ itemId: 'blood_maple', qty: 1 }], seasonBonusPct: { autumn: 20 } },
  { id: 'cut_lightning_jujube', skill: 'woodcutting', name: 'Lightning-Struck Jujube', icon: '🌩️', level: 33, intervalSec: 6.5, xp: 74, realmReq: 1, inputs: [], outputs: [{ itemId: 'lightning_jujube', qty: 1 }] },
  { id: 'cut_ghost_willow', skill: 'woodcutting', name: 'Ghost Willow', icon: '🌿', level: 44, intervalSec: 8.5, xp: 125, realmReq: 2, inputs: [], outputs: [{ itemId: 'ghost_willow', qty: 1 }], nightBonusPct: 15 },
  { id: 'cut_phoenix_parasol', skill: 'woodcutting', name: 'Phoenix Parasol Wood', icon: '🦚', level: 48, intervalSec: 9.5, xp: 151, realmReq: 2, inputs: [], outputs: [{ itemId: 'phoenix_parasol', qty: 1 }] },
  { id: 'cut_soul_nurturing_wood', skill: 'woodcutting', name: 'Soul-Nurturing Wood', icon: '🕯️', level: 57, intervalSec: 11, xp: 205, realmReq: 3, inputs: [], outputs: [{ itemId: 'soul_nurturing_wood', qty: 1 }] },
  { id: 'cut_golden_silk_nanmu', skill: 'woodcutting', name: 'Golden-Silk Nanmu', icon: '🪙', level: 63, intervalSec: 12, xp: 245, realmReq: 3, inputs: [], outputs: [{ itemId: 'golden_silk_nanmu', qty: 1 }] },
  { id: 'cut_iron_blood_cypress', skill: 'woodcutting', name: 'Iron-Blood Cypress', icon: '🌴', level: 68, intervalSec: 12.5, xp: 303, realmReq: 4, inputs: [], outputs: [{ itemId: 'iron_blood_cypress', qty: 1 }] },
  { id: 'cut_heaven_reaching_pine', skill: 'woodcutting', name: 'Heaven-Reaching Pine', icon: '🗻', level: 73, intervalSec: 13.5, xp: 388, realmReq: 4, inputs: [], outputs: [{ itemId: 'heaven_reaching_pine', qty: 1 }] },
  { id: 'cut_dragon_blood_tree', skill: 'woodcutting', name: 'Dragon’s Blood Tree', icon: '🍷', level: 78, intervalSec: 14, xp: 478, realmReq: 4, inputs: [], outputs: [{ itemId: 'dragon_blood_tree', qty: 1 }] },
  { id: 'cut_jianmu_branch', skill: 'woodcutting', name: 'Jianmu Branch', icon: '🪜', level: 83, intervalSec: 15, xp: 609, realmReq: 5, inputs: [], outputs: [{ itemId: 'jianmu_branch', qty: 1 }] },
  { id: 'cut_fusang_wood', skill: 'woodcutting', name: 'Fusang Wood', icon: '🌅', level: 88, intervalSec: 15.5, xp: 747, realmReq: 5, inputs: [], outputs: [{ itemId: 'fusang_wood', qty: 1 }] },
  { id: 'cut_moon_laurel', skill: 'woodcutting', name: 'Moon Laurel', icon: '🌛', level: 93, intervalSec: 17, xp: 973, realmReq: 6, inputs: [], outputs: [{ itemId: 'moon_laurel', qty: 1 }], nightBonusPct: 25 },
  { id: 'cut_world_tree_heartwood', skill: 'woodcutting', name: 'World Tree Heartwood', icon: '🌲', level: 98, intervalSec: 18, xp: 1220, realmReq: 6, inputs: [], outputs: [{ itemId: 'world_tree_heartwood', qty: 1 }] },
  // Divination: the planets, the three enclosures and the wandering stars
  { id: 'div_morning_star', skill: 'divination', name: 'Read the Morning Star', icon: '🌄', level: 8, intervalSec: 4.5, xp: 18, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 1 }], nightBonusPct: 25, seasonBonusPct: { spring: 10 } },
  { id: 'div_northern_dipper', skill: 'divination', name: 'Read the Northern Dipper', icon: '🥄', level: 14, intervalSec: 5.5, xp: 31, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 2 }], nightBonusPct: 25 },
  { id: 'div_year_star', skill: 'divination', name: 'Read the Year Star', icon: '🪐', level: 26, intervalSec: 6.5, xp: 60, realmReq: 1, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 2 }, { itemId: 'star_fragment', qty: 1, chance: 0.013 }], nightBonusPct: 25 },
  { id: 'div_sparkling_deceiver', skill: 'divination', name: 'Read the Sparkling Deceiver', icon: '🟠', level: 33, intervalSec: 7.5, xp: 86, realmReq: 1, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 3 }, { itemId: 'star_fragment', qty: 1, chance: 0.017 }], nightBonusPct: 25, seasonBonusPct: { summer: 10 } },
  { id: 'div_weaving_maiden', skill: 'divination', name: 'Read the Weaving Maiden', icon: '🎐', level: 38, intervalSec: 8, xp: 103, realmReq: 2, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 3 }, { itemId: 'star_fragment', qty: 1, chance: 0.019 }], nightBonusPct: 25, seasonBonusPct: { autumn: 10 } },
  { id: 'div_quelling_star', skill: 'divination', name: 'Read the Quelling Star', icon: '⭕', level: 46, intervalSec: 9, xp: 138, realmReq: 2, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 4 }, { itemId: 'star_fragment', qty: 1, chance: 0.026 }], nightBonusPct: 25 },
  { id: 'div_hour_star', skill: 'divination', name: 'Read the Hour Star', icon: '🕰️', level: 52, intervalSec: 10, xp: 171, realmReq: 3, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 4 }, { itemId: 'star_fragment', qty: 1, chance: 0.032 }, { itemId: 'starlight_essence', qty: 1, chance: 0.05 }], nightBonusPct: 25, seasonBonusPct: { winter: 10 } },
  { id: 'div_heavenly_river', skill: 'divination', name: 'Read the Heavenly River', icon: '🌌', level: 56, intervalSec: 10.5, xp: 192, realmReq: 3, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 5 }, { itemId: 'star_fragment', qty: 1, chance: 0.036 }, { itemId: 'starlight_essence', qty: 1, chance: 0.08 }], nightBonusPct: 25, seasonBonusPct: { autumn: 10 } },
  { id: 'div_purple_forbidden', skill: 'divination', name: 'Read the Purple Forbidden Enclosure', icon: '🏯', level: 65, intervalSec: 11.5, xp: 251, realmReq: 3, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 6 }, { itemId: 'star_fragment', qty: 1, chance: 0.045 }, { itemId: 'starlight_essence', qty: 1, chance: 0.12 }], nightBonusPct: 25 },
  { id: 'div_supreme_palace', skill: 'divination', name: 'Read the Supreme Palace Enclosure', icon: '⛩️', level: 70, intervalSec: 12, xp: 311, realmReq: 4, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 7 }, { itemId: 'star_fragment', qty: 1, chance: 0.05 }, { itemId: 'starlight_essence', qty: 1, chance: 0.15 }], nightBonusPct: 25 },
  { id: 'div_heavenly_market', skill: 'divination', name: 'Read the Heavenly Market Enclosure', icon: '🏮', level: 75, intervalSec: 12.5, xp: 385, realmReq: 4, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 7 }, { itemId: 'star_fragment', qty: 1, chance: 0.055 }, { itemId: 'starlight_essence', qty: 1, chance: 0.18 }], nightBonusPct: 25 },
  { id: 'div_pole_star', skill: 'divination', name: 'Read the Pole Star', icon: '⭐', level: 80, intervalSec: 13, xp: 476, realmReq: 4, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 8 }, { itemId: 'star_fragment', qty: 1, chance: 0.06 }, { itemId: 'starlight_essence', qty: 1, chance: 0.22 }], nightBonusPct: 25, seasonBonusPct: { winter: 15 } },
  { id: 'div_guest_star', skill: 'divination', name: 'Read a Guest Star', icon: '✨', level: 84, intervalSec: 13.5, xp: 567, realmReq: 5, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 9 }, { itemId: 'star_fragment', qty: 1, chance: 0.066 }, { itemId: 'star_marrow', qty: 1, chance: 0.03 }], nightBonusPct: 25 },
  { id: 'div_broom_star', skill: 'divination', name: 'Read the Broom Star', icon: '☄️', level: 89, intervalSec: 14.5, xp: 724, realmReq: 5, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 10 }, { itemId: 'star_fragment', qty: 1, chance: 0.074 }, { itemId: 'star_marrow', qty: 1, chance: 0.05 }], nightBonusPct: 25 },
  { id: 'div_five_planets', skill: 'divination', name: 'Read the Five Planets Aligned', icon: '🔭', level: 94, intervalSec: 15, xp: 889, realmReq: 6, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 12 }, { itemId: 'star_fragment', qty: 1, chance: 0.082 }, { itemId: 'star_marrow', qty: 1, chance: 0.07 }], nightBonusPct: 25 },
  { id: 'div_face_of_heaven', skill: 'divination', name: 'Read the Face of Heaven', icon: '☯️', level: 99, intervalSec: 16, xp: 1130, realmReq: 6, inputs: [], outputs: [{ itemId: 'fate_thread', qty: 13 }, { itemId: 'star_fragment', qty: 1, chance: 0.09 }, { itemId: 'star_marrow', qty: 1, chance: 0.1 }], nightBonusPct: 25 },
);

actions.push(
  ...recipes('talismans', [
    ['ins_cinnabar_ink', 'Cinnabar Spirit Ink', '🖌️', 30, 4.5, 60, [['cinnabar', 1], ['spirit_ink', 2]], ['cinnabar_ink', 2], 1],
    ['ins_peachwood_ward', 'Peachwood Warding Talisman', '🍑', 34, 8, 119, [['talisman_paper', 2], ['peach_wood', 2], ['cinnabar_ink', 1]], ['peachwood_ward_talisman', 2], 1],
    ['ins_ghost_binding', 'Ghost-Willow Binding Talisman', '🌿', 48, 10, 202, [['cloud_paper', 1], ['ghost_willow', 1], ['cinnabar_ink', 2]], ['ghost_binding_talisman', 2], 2],
    ['ins_parasol_paper', 'Parasol Talisman Paper', '📑', 50, 6.5, 137, [['phoenix_parasol', 2]], ['parasol_paper', 3], 2],
    ['ins_nine_heavens_thunder', 'Nine Heavens Thunder Talisman', '🌩️', 64, 13, 352, [['parasol_paper', 2], ['cinnabar_ink', 3], ['lightning_jujube', 2], ['thunder_crystal', 2]], ['nine_heavens_thunder_talisman', 2], 3],
    ['ins_nanmu_paper', 'Nanmu Talisman Paper', '📒', 68, 8, 253, [['golden_silk_nanmu', 2]], ['nanmu_paper', 3], 4],
    ['ins_tortoise_shield', 'Tortoise-Shell Shield Talisman', '🐢', 72, 14.5, 537, [['nanmu_paper', 1], ['cinnabar_ink', 3], ['dragonvein_jade', 1]], ['tortoise_shield_talisman', 2], 4],
    ['ins_heaven_sheltering', 'Heaven-Sheltering Talisman', '⛱️', 76, 15, 649, [['nanmu_paper', 2], ['cinnabar_ink', 3], ['moonsilver', 1], ['thunderwood_bark', 2]], ['heaven_sheltering_talisman', 1], 4],
    ['ins_heart_mirror', 'Heart-Mirror Talisman', '🪞', 80, 16, 810, [['nanmu_paper', 2], ['cinnabar_ink', 3], ['moonshadow_grass', 2], ['moonsilver', 1]], ['heart_mirror_talisman', 1], 4],
    ['ins_soul_severing', 'Soul-Severing Talisman', '🗡️', 84, 17, 1010, [['nanmu_paper', 2], ['cinnabar_ink', 4], ['soul_nurturing_wood', 2], ['starlight_essence', 1]], ['soul_severing_talisman', 2], 5],
    ['ins_jianmu_paper', 'Jianmu Talisman Paper', '🧾', 88, 10.5, 728, [['jianmu_branch', 2]], ['jianmu_paper', 3], 5],
    ['ins_sun_devouring', 'Sun-Devouring Talisman', '🌞', 92, 18.5, 1500, [['jianmu_paper', 2], ['cinnabar_ink', 5], ['sun_gold', 1], ['fusang_wood', 1]], ['sun_devouring_talisman', 2], 6],
    ['ins_heavens_mandate', 'Heaven’s Mandate Talisman', '📯', 96, 19.5, 1850, [['jianmu_paper', 3], ['cinnabar_ink', 5], ['star_marrow', 1]], ['heavens_mandate_talisman', 1], 6],
  ]),
  ...recipes('formations', [
    ['arr_bamboo_flag', 'Purple Bamboo Array Flags', '🎍', 16, 3.5, 28, [['purple_bamboo', 1], ['copper_ore', 1]], ['array_flag', 4]],
    ['arr_starsilver_flag', 'Starsilver Array Flag', '🏳️', 64, 7.5, 203, [['starsilver_ore', 1], ['golden_silk_nanmu', 1]], ['starsilver_array_flag', 2], 3],
    ['arr_harvest', 'Five Elements Harvest Array', '🌾', 67, 33.5, 1430, [['starsilver_array_flag', 8], ['purple_lingzhi', 2], ['violet_gold_ore', 3]], ['disc_fiveElementsHarvest', 1], 4],
    ['arr_nine_palaces', 'Nine Palaces Refining Array', '🔲', 75, 37.5, 2190, [['starsilver_array_flag', 10], ['dragonvein_jade', 3], ['moonsilver', 2]], ['disc_ninePalaces', 1], 4],
    ['arr_great_gathering', 'Heaven and Earth Great Gathering Array', '🌐', 78, 39, 2560, [['starsilver_array_flag', 12], ['primordial_crystal', 4], ['heaven_reaching_pine', 4], ['beast_core_4', 2]], ['disc_heavenEarthGathering', 1], 4],
    ['arr_jianmu_flag', 'Jianmu Array Flag', '🏴', 84, 10, 592, [['jianmu_branch', 1], ['sun_gold', 1]], ['jianmu_array_flag', 2], 5],
    ['arr_heart_guarding', 'Heart-Guarding Array', '💮', 86, 43, 3860, [['jianmu_array_flag', 10], ['bodhi_leaf', 3], ['starfall_iron', 2]], ['disc_heartGuarding', 1], 5],
    ['arr_longevity', 'Longevity Array', '⏳', 91, 46, 5020, [['jianmu_array_flag', 12], ['blood_jade_ginseng', 2], ['eternal_frost_iron', 3]], ['disc_longevity', 1], 6],
    ['arr_zhou_tian', 'Zhou Tian Star Array', '✴️', 96, 48.5, 6440, [['jianmu_array_flag', 16], ['star_marrow', 2], ['chaos_crystal', 3], ['moon_laurel', 4]], ['disc_zhouTianStar', 1], 6],
  ]),
  ...recipes('cuisine', [
    ['cook_lotus_congee', 'Lotus Root Congee', '🥣', 10, 5, 29, [['dew_lotus', 2], ['spirit_rice', 2]], ['lotus_root_congee', 1]],
    ['cook_serpent_soup', 'Green Serpent Soup', '🍜', 22, 6.5, 67, [['serpent_gall', 1], ['beast_meat', 2]], ['serpent_soup', 1], 1],
    ['cook_frost_dumplings', 'Frost Orchid Dumplings', '🥟', 34, 8, 119, [['frost_orchid', 1], ['beast_meat', 2], ['spirit_rice', 2]], ['frost_dumplings', 1], 1],
    ['cook_ember_hotpot', 'Ember Ginseng Hotpot', '🍲', 45, 10, 191, [['ember_ginseng', 1], ['beast_meat', 3], ['bloodvine', 2]], ['ember_hotpot', 1], 2],
    ['cook_moonshadow_wine', 'Moonshadow Rice Wine', '🍶', 49, 10.5, 217, [['moonshadow_grass', 1], ['spirit_rice', 5]], ['moonshadow_wine', 1], 2],
    ['cook_snow_lotus_soup', 'Snow Lotus Sweet Soup', '🍧', 57, 11.5, 272, [['snow_lotus', 1], ['spirit_rice', 4]], ['snow_lotus_soup', 1], 3],
    ['cook_lingzhi_braise', 'Lingzhi-Braised Beast', '🥘', 68, 13.5, 427, [['purple_lingzhi', 1], ['beast_meat', 6]], ['lingzhi_braise', 1], 4],
    ['cook_clover_salad', 'Nine-Leaf Clover Salad', '🥗', 72, 14.5, 537, [['nine_leaf_clover', 1], ['jade_ginseng', 2]], ['clover_salad', 1], 4],
    ['cook_chrysanthemum_tea', 'Sunfire Chrysanthemum Tea', '🫖', 77, 15.5, 698, [['sunfire_chrysanthemum', 1], ['spirit_rice', 3]], ['chrysanthemum_tea', 1], 4],
    ['cook_bodhi_tea', 'Bodhi Leaf Tea', '🍵', 83, 16.5, 940, [['bodhi_leaf', 1], ['soul_calming_orchid', 1]], ['bodhi_tea', 1], 5],
    ['cook_dragon_root_feast', 'Coiling Dragon Feast', '🍖', 88, 17.5, 1210, [['coiling_dragon_root', 1], ['beast_meat', 10], ['dragon_blood_grass', 2]], ['dragon_root_feast', 1], 5],
    ['cook_starlight_banquet', 'Starlight Dew Banquet', '🍱', 93, 18.5, 1560, [['starlight_dew_grass', 2], ['beast_meat', 10], ['spirit_rice', 6]], ['starlight_banquet', 1], 6],
    ['cook_peach_banquet', 'Immortal Peach Banquet', '🍑', 99, 20, 2130, [['immortal_peach_blossom', 1], ['blood_jade_ginseng', 1], ['beast_meat', 12]], ['peach_banquet', 1], 6],
  ]),
  ...recipes('beastTaming', [
    ['mix_lotus_seed_cake', 'Lotus Seed Cake', '🥮', 8, 4.5, 23, [['dew_lotus', 2], ['spirit_rice', 2]], ['lotus_seed_cake', 1]],
    ['mix_bloodvine_jerky', 'Bloodvine Jerky', '🥓', 14, 5.5, 40, [['beast_meat', 2], ['bloodvine', 1]], ['bloodvine_jerky', 1]],
    ['mix_serpent_gall_broth', 'Serpent Gall Broth', '🫕', 26, 7, 83, [['serpent_gall', 1], ['beast_meat', 2]], ['serpent_gall_broth', 1], 1],
    ['mix_ember_kibble', 'Ember Scale Kibble', '🍘', 34, 8, 119, [['ember_scale', 1], ['beast_meat', 2], ['bloodvine', 1]], ['ember_kibble', 1], 1],
    ['mix_ember_ginseng_gruel', 'Ember Ginseng Gruel', '🥣', 44, 9.5, 178, [['ember_ginseng', 1], ['beast_meat', 3]], ['ember_ginseng_gruel', 1], 2],
    ['mix_moonshadow_rice_balls', 'Moonshadow Rice Balls', '🍙', 50, 10.5, 221, [['moonshadow_grass', 1], ['spirit_rice', 4]], ['moonshadow_rice_balls', 1], 2],
    ['mix_dragon_blood_paste', 'Dragon Blood Paste', '🫙', 58, 11.5, 276, [['dragon_blood_grass', 1], ['beast_meat', 4], ['beast_core_2', 1]], ['dragon_blood_paste', 1], 3],
    ['mix_lingzhi_spirit_cake', 'Lingzhi Spirit Cake', '🍰', 68, 13.5, 427, [['purple_lingzhi', 1], ['spirit_rice', 4]], ['lingzhi_spirit_cake', 1], 4],
    ['mix_core_marrow_broth', 'Core Marrow Broth', '🍵', 72, 14.5, 537, [['beast_core_3', 1], ['nine_leaf_clover', 1], ['beast_meat', 5]], ['core_marrow_broth', 1], 4],
    ['mix_sunfire_honey', 'Sunfire Honey', '🍯', 76, 15, 649, [['sunfire_chrysanthemum', 2], ['ember_ginseng', 2]], ['sunfire_honey', 1], 4],
    ['mix_qilin_grass_bundle', 'Qilin Grass Bundle', '💐', 80, 16, 810, [['coiling_dragon_root', 1], ['nine_leaf_clover', 2]], ['qilin_grass_bundle', 1], 4],
    ['mix_bodhi_leaf_mash', 'Bodhi Leaf Mash', '🥬', 85, 17, 1050, [['bodhi_leaf', 1], ['spirit_rice', 6]], ['bodhi_leaf_mash', 1], 5],
    ['mix_starlight_nectar', 'Starlight Dew Nectar', '🧃', 91, 18.5, 1440, [['starlight_dew_grass', 2], ['snow_lotus', 2]], ['starlight_nectar', 1], 6],
    ['mix_immortal_peach_nectar', 'Immortal Peach Nectar', '🍹', 99, 20, 2130, [['immortal_peach_blossom', 1], ['blood_jade_ginseng', 1]], ['immortal_peach_nectar', 1], 6],
  ]),
  ...recipes('puppetry', [
    ['pup_maple_joint', 'Maple-Lacquer Joints', '🔧', 34, 5, 75, [['blood_maple', 2], ['iron_ore', 2]], ['maple_joint', 2], 1],
    ['pup_furnace_tender', 'Furnace-Tending Puppet', '⚗️', 28, 35, 600, [['puppet_joint', 12], ['puppet_jade_core', 2], ['copper_ore', 20], ['iron_ore', 10]], ['puppet_furnaceTender', 1], 1],
    ['pup_anvil_striker', 'Anvil-Striking Puppet', '🔨', 32, 38, 700, [['puppet_joint', 14], ['puppet_jade_core', 2], ['iron_ore', 25], ['black_iron', 4]], ['puppet_anvilStriker', 1], 1],
    ['pup_brush_holder', 'Brush-Holding Puppet', '🖌️', 44, 42, 900, [['maple_joint', 10], ['puppet_jade_core', 4], ['spirit_thread', 12], ['spirit_jade', 6]], ['puppet_brushHolder', 1], 2],
    ['pup_myriad_artisan', 'Myriad-Artisan Puppet', '🏺', 82, 42, 3300, [['nanmu_frame', 2], ['soul_nurturing_core', 3], ['starsilver_thread', 10], ['dragonvein_jade', 4]], ['puppet_myriadArtisan', 1], 5],
    ['pup_iron_blood_warden', 'Iron-Blood Warden Puppet', '🛡️', 50, 26.5, 779, [['maple_joint', 16], ['puppet_jade_core', 6], ['violet_gold_ore', 4], ['beast_core_2', 3]], ['puppet_ironBloodWarden', 1], 2],
    ['pup_starsilver_thread', 'Starsilver Thread', '🧶', 59, 7, 171, [['starsilver_ore', 1], ['spirit_thread', 3]], ['starsilver_thread', 2], 3],
    ['pup_soul_core', 'Soul-Nurturing Core', '♦️', 60, 7, 174, [['soul_nurturing_wood', 2], ['puppet_jade_core', 2]], ['soul_nurturing_core', 1], 3],
    ['pup_nanmu_frame', 'Nanmu Puppet Frame', '🪟', 66, 13, 380, [['golden_silk_nanmu', 3], ['maple_joint', 6]], ['nanmu_frame', 1], 4],
    ['pup_cloud_tending', 'Cloud-Tending Worker Puppet', '🌥️', 73, 36.5, 1970, [['nanmu_frame', 1], ['soul_nurturing_core', 2], ['starsilver_thread', 8]], ['puppet_cloudTending', 1], 4],
    ['pup_nine_dragon', 'Nine-Dragon War Puppet', '🐉', 78, 39, 2560, [['nanmu_frame', 2], ['soul_nurturing_core', 3], ['dragonvein_jade', 4], ['iron_blood_cypress', 6], ['beast_core_4', 2]], ['puppet_nineDragon', 1], 4],
    ['pup_starfall_core', 'Starfall Puppet Core', '🌐', 86, 17.5, 1120, [['starfall_iron', 2], ['soul_nurturing_core', 2], ['beast_core_4', 1]], ['starfall_core', 1], 5],
    ['pup_myriad_hands', 'Myriad-Hands Worker Puppet', '🙌', 90, 45.5, 4780, [['starfall_core', 2], ['eternal_frost_iron', 3], ['jianmu_branch', 3], ['starsilver_thread', 12]], ['puppet_myriadHands', 1], 5],
    ['pup_colossus', 'Heaven-Splitting Colossus', '🗿', 99, 50, 7470, [['starfall_core', 4], ['sky_mending_stone', 2], ['chaos_crystal', 3], ['world_tree_heartwood', 4]], ['puppet_heavenSplitting', 1], 6],
  ]),
  ...recipes('alchemy', [
    ['brew_moonshadow_calming', 'Moonshadow Calming Pill', '🌘', 49, 10.5, 217, [['moonshadow_grass', 2], ['soul_essence', 2]], ['moonshadow_calming_pill', 1], 2],
    ['brew_lingzhi_longevity', 'Lingzhi Longevity Pill', '🍄', 68, 13.5, 427, [['purple_lingzhi', 3], ['hundred_year_ginseng', 2]], ['lingzhi_longevity_pill', 1], 4],
    ['brew_nine_leaf_fortune', 'Nine-Leaf Fortune Pill', '☘️', 72, 14.5, 537, [['nine_leaf_clover', 2], ['jade_ginseng', 3]], ['nine_leaf_fortune_pill', 1], 4],
    ['brew_spirit_severing', 'Spirit Severing Pill', '✂️', 70, 15, 649, [['sunfire_chrysanthemum', 2], ['moonsilver', 2], ['purple_lingzhi', 2], ['beast_core_4', 1]], ['spirit_severing_pill', 1], 4],
    ['brew_dragon_root_marrow', 'Dragon Root Marrow Pill', '🪢', 80, 16, 810, [['coiling_dragon_root', 2], ['dragon_blood_grass', 3], ['dragon_blood_tree', 1]], ['dragon_root_marrow_pill', 1], 4],
    ['brew_bodhi_insight', 'Bodhi Insight Pill', '🍃', 84, 17, 1010, [['bodhi_leaf', 2], ['soul_calming_orchid', 2]], ['bodhi_insight_pill', 1], 5],
    ['brew_void_crossing', 'Void Crossing Pill', '🌫️', 82, 17.5, 1210, [['starlight_dew_grass', 2], ['starfall_iron', 1], ['bodhi_leaf', 1], ['spirit_shard', 2]], ['void_crossing_pill', 1], 5],
    ['brew_blood_jade_rebirth', 'Blood Jade Rebirth Pill', '🫀', 92, 18.5, 1500, [['blood_jade_ginseng', 1], ['snow_lotus', 3]], ['blood_jade_rebirth_pill', 1], 6],
    ['brew_tribulation_lotus', 'Tribulation Lotus Pill', '⚡', 96, 19.5, 1850, [['tribulation_lotus', 2], ['thunder_crystal', 6]], ['tribulation_lotus_pill', 1], 6],
    ['brew_gate_sundering', 'Gate-Sundering Immortal Pill', '🔓', 94, 19, 1700, [['bodhi_leaf', 2], ['tribulation_lotus', 2], ['immortal_jade', 2]], ['gate_sundering_pill', 1], 9],
    ['brew_immortal_peach', 'Immortal Peach Pill', '🌸', 99, 20, 2130, [['immortal_peach_blossom', 2], ['blood_jade_ginseng', 1], ['tribulation_lotus', 1]], ['immortal_peach_pill', 1], 6],
  ]),
  ...recipes('forging', [
    ['forge_violet_refining', 'Refining Stones (violet gold)', '🪨', 45, 10, 191, [['violet_gold_ore', 1], ['black_iron', 1]], ['refining_stone', 6], 2],
    ['forge_nether_refining', 'Refining Stones (nether iron)', '🪨', 67, 13.5, 411, [['nether_iron', 1]], ['refining_stone', 12], 4],
    ['forge_starfall_refining', 'Refining Stones (starfall iron)', '🪨', 87, 17.5, 1170, [['starfall_iron', 1]], ['refining_stone', 25], 5],
  ]),
  // Furniture of your own making for the abode (data/abodeRooms.ts): sold in no town.
  ...recipes('forging', [['forge_treasure_stand', 'Treasure Stand', '🏺', 30, 30, 220, [['spirit_jade', 8], ['black_iron', 4], ['ironwood', 4]], ['furn_stand', 1], 2]]),
  ...recipes('puppetry', [['pup_tea_puppet', 'Tea-serving Puppet', '🫖', 22, 25, 160, [['puppet_joint', 6], ['spirit_thread', 4], ['spirit_wood', 6]], ['furn_teaPuppet', 1], 1]]),
  ...recipes('talismans', [['ins_ward_scroll', 'Hanging Ward Scroll', '📜', 20, 20, 120, [['talisman_paper', 12], ['spirit_ink', 8], ['ironwood', 2]], ['furn_wardScroll', 1], 1]]),
);

// The immortal ranks, whose recipes are generated from the same tier table their materials are.
actions.push(...highRecipes());
// Arrows and spare parts, twenty to a craft (roadmap stage 41, data/ammo.ts).
actions.push(...ammoRecipes());
// Every profession past 99 (data/pastNinetyNine.ts).
actions.push(...pastNinetyNineActions());
actions.push(...glyphActions());
actions.push(...gatherToolActions());
// Lost recipes, taught only by a torn recipe page (roadmap stage 46, data/roads.ts).
actions.push(...LOST_RECIPES);
// The Body Road's medicinal baths, one a stage from Flesh Tempering on (roadmap stage 49, data/bodyRoad.ts).
actions.push(...BATH_RECIPES);
actions.push(...LIFE_PILL_RECIPES);
actions.push(...SOUL_RECIPES);
// Refined materials and blade poisons (roadmap stage 58).
actions.push(...refinedActions(), ...poisonActions(), ...hiddenActions(), ...gardenActions(), ...fishingActions());
// The Thunderwood Root's two recipes, found with the first Storm-Touched Bark (data/namedRoots.ts).
actions.push(...NAMED_ROOT_ACTIONS);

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
  // Past 99 (Stage 15), as the immortal realms open the levels.
  { level: 105, rank: 'Celestial' },
  { level: 110, rank: 'Transcendent' },
  { level: 115, rank: 'Primordial' },
  { level: 120, rank: 'Eternal' },
];

/**
 * How high a profession can climb at a realm (Stage 15, "Masters of every craft"): the realm's own
 * ceiling to 99, then two levels more with each immortal realm from Earth Immortal, to 120 past Dao
 * Ancestor. A martial path keeps the realm's ceiling (engine/modifiers.ts, pathLevel): its levels are
 * strength in a fight, and this is for the crafts and the gathering.
 */
export function professionCap(realm: number): number {
  const base = REALMS[Math.max(0, Math.min(REALMS.length - 1, realm))].skillCap;
  return realm < PROFESSION_PAST_99_REALM ? base : Math.min(MAX_LEVEL, 99 + 2 * (realm - PROFESSION_PAST_99_REALM + 1));
}

/** Earth Immortal: the first realm whose professions climb past 99. */
export const PROFESSION_PAST_99_REALM = 9;

/** What one who practises each profession is called. */
export const SKILL_NOUN: Record<SkillId, string> = {
  herbGathering: 'Herbalist',
  mining: 'Miner',
  woodcutting: 'Woodcutter',
  divination: 'Diviner',
  fishing: 'Angler',
  farming: 'Spirit Farmer',
  beastTaming: 'Beast Tamer',
  alchemy: 'Alchemist',
  forging: 'Artificer',
  talismans: 'Talisman Master',
  formations: 'Array Master',
  cuisine: 'Spirit Chef',
  puppetry: 'Puppeteer',
  enchanting: 'Enchanter',
};

/** The title a level of a profession carries: "Master Alchemist". */
export function skillTitle(skill: SkillId, level: number): string {
  const rank = SKILL_TITLE_RANKS.findLast((r) => level >= r.level) ?? SKILL_TITLE_RANKS[0];
  return `${rank.rank} ${SKILL_NOUN[skill]}`;
}

/** The next title up, and the level it comes at, or null past the last. */
export function nextSkillTitle(skill: SkillId, level: number): { level: number; title: string } | null {
  const next = SKILL_TITLE_RANKS.find((r) => r.level > level);
  return next ? { level: next.level, title: `${next.rank} ${SKILL_NOUN[skill]}` } : null;
}
