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
