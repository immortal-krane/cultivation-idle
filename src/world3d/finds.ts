import type { SecretKind } from '../data/explore';

/** How the things found in the wilds are shown and named (M19.5): shared by the scene, the prompts and the map. */

/** The colour of what grows there: its flowers, its crystals, its leaves. */
const TINT: Record<string, string> = {
  gather_spirit_grass: '#9fe07a',
  gather_dew_lotus: '#f4a8c8',
  gather_bloodvine: '#c8283a',
  gather_jade_ginseng: '#5fd0a0',
  gather_flame_lily: '#ff7a2a',
  gather_frost_orchid: '#9fd8ff',
  gather_earth_marrow: '#d8a040',
  gather_thunderwood: '#b08aff',
  gather_ember_ginseng: '#ff9a3a',
  gather_snow_lotus: '#f4f8ff',
  gather_dragon_blood: '#e0303a',
  gather_soul_orchid: '#c07ae8',
  mine_copper: '#c87a3a',
  mine_iron: '#8a9098',
  mine_spirit_vein: '#8fd8ff',
  mine_spirit_jade: '#4fc88a',
  mine_black_iron: '#5a5a70',
  mine_earth_marrow: '#f0a830',
  mine_scorch_iron: '#e0402a',
  mine_thunder_crystal: '#a88aff',
  mine_frost_jade: '#c4f0ff',
  mine_golden_essence: '#f4d040',
  cut_spirit_wood: '#7ac86a',
  cut_ironwood: '#5a7a5a',
  cut_cloud_pine: '#cfe4ea',
  cut_ember_wood: '#e0703a',
  cut_frost_pine: '#bfe0ea',
  gather_moonshadow_grass: '#9aa8d8',
  gather_purple_lingzhi: '#a060d0',
  gather_nine_leaf_clover: '#5fd06a',
  gather_sunfire_chrysanthemum: '#ffc030',
  gather_coiling_dragon_root: '#b07040',
  gather_bodhi_leaf: '#8fd070',
  gather_starlight_dew_grass: '#e0e8ff',
  gather_blood_jade_ginseng: '#d0304a',
  gather_tribulation_lotus: '#c0a0ff',
  gather_immortal_peach_blossom: '#ffb0c8',
  mine_cinnabar: '#e03a30',
  mine_violet_gold_ore: '#b070e0',
  mine_starsilver_ore: '#e8ecf4',
  mine_nether_iron: '#4a4a5a',
  mine_dragonvein_jade: '#30b080',
  mine_moonsilver: '#d8e0f0',
  mine_primordial_crystal: '#c08a50',
  mine_sun_gold: '#ffd040',
  mine_starfall_iron: '#8a90b0',
  mine_eternal_frost_iron: '#b8e8ff',
  mine_chaos_crystal: '#d070c0',
  mine_sky_mending_stone: '#f0a0e0',
  cut_peach_wood: '#f0a0a0',
  cut_purple_bamboo: '#9a70b0',
  cut_blood_maple: '#c83a2a',
  cut_lightning_jujube: '#a080ff',
  cut_ghost_willow: '#9ab8a0',
  cut_phoenix_parasol: '#e08a40',
  cut_soul_nurturing_wood: '#c0b0e0',
  cut_golden_silk_nanmu: '#d8b040',
  cut_iron_blood_cypress: '#8a4a3a',
  cut_heaven_reaching_pine: '#a8c8d0',
  cut_dragon_blood_tree: '#b02030',
  cut_jianmu_branch: '#70c090',
  cut_fusang_wood: '#ff9050',
  cut_moon_laurel: '#e8e8c0',
  cut_world_tree_heartwood: '#5a9a5a',
};

export function spotTint(actionId: string): string {
  return TINT[actionId] ?? '#e8e0c0';
}

/** What you do to a secret, by what it is hidden in. */
export const SEARCH_VERB: Record<SecretKind, string> = {
  cairn: 'Search the cairn',
  urn: 'Open the urn',
  chest: 'Open the chest',
  bones: 'Search the remains',
  hollow: 'Reach into the hollow',
};

/** A bearing as a compass word: 0 is south, PI north (the layout's own convention). */
export function compass(bearing: number): string {
  const words = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'];
  const i = Math.round(bearing / (Math.PI / 4));
  return words[((i % 8) + 8) % 8];
}
