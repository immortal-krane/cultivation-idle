// Secret realms. See docs/SPEC.md (M5) §1–2.

export type FloorType = 'beast' | 'herbs' | 'treasure' | 'spring' | 'stele' | 'rival' | 'guardian';

export interface WeightedItem {
  itemId: string;
  min: number;
  max: number;
  weight: number;
}

export interface SecretRealmDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  minRealm: number;
  maxRealm: number;
  periodHours: number;
  openMinutes: number;
  offsetHours: number;
  floors: number;
  monsters: string[];
  guardian: string;
  herbs: WeightedItem[];
  treasures: WeightedItem[];
  guardianLoot: WeightedItem[];
  inheritance: WeightedItem[];
}

const w = (itemId: string, min: number, max: number, weight: number): WeightedItem => ({ itemId, min, max, weight });

export const SECRET_REALMS: SecretRealmDef[] = [
  {
    id: 'witheredBone', name: 'Withered Bone Secret Realm', icon: '🦴',
    description: 'The graveyard of a beast emperor, still thick with its qi. Only the weak may pass its seal.',
    minRealm: 0, maxRealm: 1, periodHours: 6, openMinutes: 90, offsetHours: 0, floors: 9,
    monsters: ['spiritRabbit', 'greyWolf', 'greenSerpent', 'ironbackBoar', 'rogueCultivator', 'marshToad'],
    guardian: 'moonshadowWolfKing',
    herbs: [w('dew_lotus', 3, 6, 3), w('bloodvine', 2, 4, 3), w('jade_ginseng', 1, 3, 2), w('hundred_year_ginseng', 1, 1, 1)],
    treasures: [w('dao_enlightenment_tea', 1, 2, 4), w('meridian_breaking_pill', 1, 1, 2), w('koi_scale_amulet', 1, 1, 2), w('stele_rubbing', 1, 1, 1), w('forging_iron_bone', 1, 1, 1), w('forging_jade_meridian', 1, 1, 1), w('heaven_defying_fruit', 1, 1, 0.5)],
    guardianLoot: [w('heaven_defying_fruit', 1, 1, 2), w('manual_azure_dragon', 1, 1, 1), w('forging_jade_meridian', 1, 1, 2), w('heavens_fortune_pendant', 1, 1, 2)],
    inheritance: [w('manual_azure_dragon', 1, 1, 2), w('manual_black_tortoise', 1, 1, 1), w('forging_iron_bone', 1, 1, 2), w('forging_jade_meridian', 1, 1, 2)],
  },
  {
    id: 'crimsonFlame', name: 'Crimson Flame Grotto', icon: '🔥',
    description: 'A cave of living magma where a fire phoenix once nested.',
    minRealm: 1, maxRealm: 2, periodHours: 8, openMinutes: 90, offsetHours: 2, floors: 12,
    monsters: ['blackwindPython', 'bloodMoonDisciple', 'emberScorpion', 'flameWisp', 'scorchGolem', 'venomFrog'],
    guardian: 'salamanderKing',
    herbs: [w('flame_lily', 3, 6, 3), w('ember_ginseng', 2, 4, 3), w('earth_marrow_root', 1, 3, 2), w('hundred_year_ginseng', 1, 2, 1)],
    treasures: [w('purity_refining_pill', 1, 2, 3), w('earth_fire_seed', 1, 1, 1), w('thunderwood_charm', 1, 1, 1), w('core_condensing_pill', 1, 1, 1), w('forging_sword_marrow', 1, 1, 1), w('heaven_defying_fruit', 1, 1, 0.5)],
    guardianLoot: [w('manual_vermilion_bird', 1, 1, 1), w('salamander_flame', 1, 1, 2), w('heaven_defying_fruit', 1, 1, 2)],
    inheritance: [w('manual_vermilion_bird', 1, 1, 2), w('manual_sword_sovereign', 1, 1, 1), w('forging_thunder_body', 1, 1, 2), w('forging_sword_marrow', 1, 1, 2)],
  },
  {
    id: 'frozenSky', name: 'Frozen Sky Palace', icon: '🏔️',
    description: 'A palace frozen mid-battle at the roof of the world.',
    minRealm: 2, maxRealm: 3, periodHours: 12, openMinutes: 120, offsetHours: 5, floors: 15,
    monsters: ['frostWolf', 'thunderEagle', 'iceWraith', 'yetiElder', 'guCentipede', 'jungleShaman'],
    guardian: 'frostWyrm',
    herbs: [w('frost_orchid', 3, 6, 3), w('snow_lotus', 1, 3, 3), w('soul_calming_orchid', 1, 2, 2), w('moonshadow_grass', 1, 3, 2)],
    treasures: [w('thunder_warding_pill', 1, 2, 3), w('soul_condensation_pill', 1, 1, 1), w('dao_seed_water', 1, 1, 1), w('cold_soul_flame', 1, 1, 0.5), w('heaven_defying_fruit', 1, 1, 0.7)],
    guardianLoot: [w('manual_black_tortoise', 1, 1, 1), w('manual_qilin_earth', 1, 1, 1), w('cold_soul_flame', 1, 1, 2), w('heaven_defying_fruit', 1, 1, 2), w('egg_qilin', 1, 1, 1)],
    inheritance: [w('manual_qilin_earth', 1, 1, 2), w('manual_black_tortoise', 1, 1, 2), w('forging_golden_blood', 1, 1, 2), w('manual_primordial_chaos', 1, 1, 0.5)],
  },
  {
    id: 'immortalCave', name: 'Ancient Immortal’s Cave', icon: '🌌',
    description: 'The sealed abode of an immortal who ascended, or died trying.',
    minRealm: 3, maxRealm: 4, periodHours: 24, openMinutes: 180, offsetHours: 9, floors: 18,
    monsters: ['tideSerpent', 'demonicElder', 'revenantSoldier', 'godbloodWraith'],
    guardian: 'fallenGeneral',
    herbs: [w('dragon_blood_grass', 2, 4, 3), w('soul_calming_orchid', 2, 3, 3), w('snow_lotus', 2, 3, 2), w('purple_lingzhi', 1, 2, 2)],
    treasures: [w('beast_core_4', 1, 2, 3), w('dao_seed_lightning', 1, 1, 1), w('dao_seed_sword', 1, 1, 1), w('nine_nether_flame', 1, 1, 0.4), w('heaven_defying_fruit', 1, 1, 1)],
    guardianLoot: [w('manual_primordial_chaos', 1, 1, 1), w('manual_sword_sovereign', 1, 1, 1), w('nine_nether_flame', 1, 1, 1), w('heaven_defying_fruit', 1, 2, 2), w('egg_qilin', 1, 1, 2)],
    inheritance: [w('manual_primordial_chaos', 1, 1, 1), w('manual_sword_sovereign', 1, 1, 2), w('manual_vermilion_bird', 1, 1, 2)],
  },
];

export const SECRET_REALM_BY_ID: Record<string, SecretRealmDef> = Object.fromEntries(SECRET_REALMS.map((r) => [r.id, r]));

export const FLOOR_WEIGHTS: Record<Exclude<FloorType, 'guardian'>, number> = {
  beast: 4,
  herbs: 2,
  treasure: 2,
  spring: 1,
  stele: 0.6,
  rival: 0.8,
};

export const SUPPLY_USES = 5;
export const SAFE_POINT_EVERY = 3;
export const MONSTER_SCALE_PER_FLOOR = 0.08;
export const GUARDIAN_SCALE = 1.5;
export const REALM_FIGHT_MAX_SEC = 180;
export const STELE_MIN_FLOOR = 4;
export const ENTRY_MIN_HP_PCT = 0.5;
export const HERB_FAIL_DAMAGE = 0.15;
export const TRAP_DAMAGE = 0.25;
export const SPRING_HEAL = 0.4;
export const RIVAL_LOSS_DAMAGE = 0.3;
export const EXPULSION_INJURY_SEC = 1200;
