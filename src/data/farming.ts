// Spirit Farming crops. The seed is the herb itself. See docs/SPEC.md (M2) §6.

export interface CropDef {
  id: string;
  name: string;
  icon: string;
  seed: string;
  harvest: string;
  level: number;
  realmReq?: number;
  growthMin: number;
  xp: number;
  yield: [number, number];
  bonus?: { itemId: string; chance: number };
}

export const CROPS: CropDef[] = [
  { id: 'spiritRice', name: 'Spirit Rice', icon: '🍚', seed: 'spirit_rice', harvest: 'spirit_rice', level: 1, growthMin: 5, xp: 12, yield: [6, 12] },
  { id: 'spiritGrass', name: 'Spirit Grass', icon: '🌱', seed: 'spirit_grass', harvest: 'spirit_grass', level: 1, growthMin: 5, xp: 10, yield: [8, 14] },
  { id: 'dewLotus', name: 'Morning Dew Lotus', icon: '🪷', seed: 'dew_lotus', harvest: 'dew_lotus', level: 6, growthMin: 8, xp: 22, yield: [6, 12], bonus: { itemId: 'frost_orchid', chance: 0.04 } },
  { id: 'bloodvine', name: 'Crimson Bloodvine', icon: '🥀', seed: 'bloodvine', harvest: 'bloodvine', level: 12, growthMin: 12, xp: 40, yield: [6, 10] },
  { id: 'jadeGinseng', name: 'Jade Ginseng', icon: '🫚', seed: 'jade_ginseng', harvest: 'jade_ginseng', level: 20, growthMin: 20, xp: 70, yield: [6, 10], bonus: { itemId: 'hundred_year_ginseng', chance: 0.05 } },
  { id: 'flameLily', name: 'Flame Heart Lily', icon: '🌺', seed: 'flame_lily', harvest: 'flame_lily', level: 26, realmReq: 1, growthMin: 30, xp: 110, yield: [6, 10], bonus: { itemId: 'sunfire_chrysanthemum', chance: 0.01 } },
  { id: 'frostOrchid', name: 'Frost Soul Orchid', icon: '💠', seed: 'frost_orchid', harvest: 'frost_orchid', level: 32, realmReq: 1, growthMin: 40, xp: 150, yield: [6, 10], bonus: { itemId: 'soul_calming_orchid', chance: 0.03 } },
  { id: 'earthMarrow', name: 'Earth Marrow Root', icon: '🪵', seed: 'earth_marrow_root', harvest: 'earth_marrow_root', level: 38, realmReq: 1, growthMin: 60, xp: 220, yield: [4, 8], bonus: { itemId: 'hundred_year_ginseng', chance: 0.04 } },
  { id: 'emberGinseng', name: 'Ember Root Ginseng', icon: '🥕', seed: 'ember_ginseng', harvest: 'ember_ginseng', level: 46, realmReq: 2, growthMin: 90, xp: 340, yield: [4, 8], bonus: { itemId: 'hundred_year_ginseng', chance: 0.05 } },
  { id: 'snowLotus', name: 'Thousand-Year Snow Lotus', icon: '🤍', seed: 'snow_lotus', harvest: 'snow_lotus', level: 54, realmReq: 3, growthMin: 120, xp: 480, yield: [4, 6], bonus: { itemId: 'tribulation_lotus', chance: 0.02 } },
  { id: 'dragonBlood', name: 'Dragon Blood Grass', icon: '🌾', seed: 'dragon_blood_grass', harvest: 'dragon_blood_grass', level: 60, realmReq: 3, growthMin: 150, xp: 600, yield: [4, 6] },
  { id: 'soulOrchid', name: 'Soul-Calming Orchid', icon: '🪻', seed: 'soul_calming_orchid', harvest: 'soul_calming_orchid', level: 64, realmReq: 3, growthMin: 180, xp: 720, yield: [4, 6], bonus: { itemId: 'starlight_nectar', chance: 0.02 } },
  // The herbs of the upper levels (docs/SPEC.md, "Every profession to 99"). A crop can take most of a real day.
  { id: 'moonshadowGrass', name: 'Moonshadow Grass', icon: '🌘', seed: 'moonshadow_grass', harvest: 'moonshadow_grass', level: 50, realmReq: 2, growthMin: 105, xp: 400, yield: [4, 6] },
  { id: 'purpleLingzhi', name: 'Purple Cloud Lingzhi', icon: '🍄', seed: 'purple_lingzhi', harvest: 'purple_lingzhi', level: 68, realmReq: 4, growthMin: 240, xp: 1000, yield: [4, 6], bonus: { itemId: 'hundred_year_ginseng', chance: 0.04 } },
  { id: 'nineLeafClover', name: 'Nine-Leaf Spirit Clover', icon: '☘️', seed: 'nine_leaf_clover', harvest: 'nine_leaf_clover', level: 72, realmReq: 4, growthMin: 270, xp: 1150, yield: [4, 6] },
  { id: 'sunfireChrysanthemum', name: 'Sunfire Chrysanthemum', icon: '🌼', seed: 'sunfire_chrysanthemum', harvest: 'sunfire_chrysanthemum', level: 76, realmReq: 4, growthMin: 300, xp: 1300, yield: [4, 6], bonus: { itemId: 'sunfire_honey', chance: 0.05 } },
  { id: 'coilingDragonRoot', name: 'Coiling Dragon Root', icon: '🪢', seed: 'coiling_dragon_root', harvest: 'coiling_dragon_root', level: 80, realmReq: 4, growthMin: 330, xp: 1450, yield: [4, 6] },
  { id: 'bodhiLeaf', name: 'Bodhi Enlightenment Leaf', icon: '🍃', seed: 'bodhi_leaf', harvest: 'bodhi_leaf', level: 84, realmReq: 5, growthMin: 390, xp: 1750, yield: [4, 6] },
  { id: 'starlightDewGrass', name: 'Starlight Dew Grass', icon: '🌠', seed: 'starlight_dew_grass', harvest: 'starlight_dew_grass', level: 88, realmReq: 5, growthMin: 450, xp: 2050, yield: [4, 6] },
  { id: 'bloodJadeGinseng', name: 'Blood Jade Ginseng', icon: '🫀', seed: 'blood_jade_ginseng', harvest: 'blood_jade_ginseng', level: 92, realmReq: 6, growthMin: 540, xp: 2500, yield: [4, 6] },
  { id: 'tribulationLotus', name: 'Heavenly Tribulation Lotus', icon: '⚡', seed: 'tribulation_lotus', harvest: 'tribulation_lotus', level: 96, realmReq: 6, growthMin: 630, xp: 2950, yield: [4, 6], bonus: { itemId: 'immortal_peach_nectar', chance: 0.05 } },
  // Past 99 (data/pastNinetyNine.ts): the immortal world's herbs, a level after they can first be gathered.
  { id: 'cloudseaLingzhi', name: 'Cloudsea Lingzhi', icon: '🍄', seed: 'cloudsea_lingzhi', harvest: 'cloudsea_lingzhi', level: 102, realmReq: 10, growthMin: 720, xp: 3600, yield: [4, 6] },
  { id: 'heavenDaoGrass', name: 'Heavenly Dao Grass', icon: '🌿', seed: 'heaven_dao_grass', harvest: 'heaven_dao_grass', level: 108, realmReq: 13, growthMin: 810, xp: 4500, yield: [4, 6] },
  { id: 'nineTurnLotus', name: 'Nine-Revolution Immortal Lotus', icon: '🪷', seed: 'nine_turn_lotus', harvest: 'nine_turn_lotus', level: 114, realmReq: 16, growthMin: 900, xp: 5600, yield: [4, 6], bonus: { itemId: 'nine_turn_honey', chance: 0.05 } },
  { id: 'primordialGinseng', name: 'Primordial Ginseng', icon: '🫚', seed: 'primordial_ginseng', harvest: 'primordial_ginseng', level: 120, realmReq: 19, growthMin: 990, xp: 7000, yield: [4, 6] },
];

export const CROP_BY_ID: Record<string, CropDef> = Object.fromEntries(CROPS.map((c) => [c.id, c]));

/** Farming level needed for plots 1..6. */
export const PLOT_LEVELS = [1, 1, 10, 25, 45, 65];
export const FERTILIZER = 'pill_dregs';
export const FERTILIZER_YIELD_BONUS = 0.5;
