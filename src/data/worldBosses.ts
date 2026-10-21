import type { WeightedItem } from './secretRealms';
import type { BaseElement, DamageType } from './types';
import { MONSTERS } from './combat';
import { REALMS } from './realms';
import { daoFruitFor } from './daos';

// World bosses. See docs/SPEC.md (M5) §3.

export interface WorldBossDef {
  id: string;
  name: string;
  icon: string;
  realm: number;
  hp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: number;
  attackIntervalSec: number;
  element: BaseElement | null;
  damageType: DamageType;
  description: string;
  /** Spirit stones for a bronze share (×2.5 silver, ×5 gold). */
  stones: number;
  silver: WeightedItem[];
  gold: WeightedItem[];
}

const w = (itemId: string, min: number, max: number, weight: number): WeightedItem => ({ itemId, min, max, weight });

export const WORLD_BOSSES: WorldBossDef[] = [
  {
    id: 'earthTurtle', name: 'Ancient Earth Dragon-Turtle', icon: '🐢', realm: 1,
    hp: 40000, attack: 45, accuracy: 250, evasion: 80, defense: 60, attackIntervalSec: 3.2, element: 'earth', damageType: 'physical',
    description: 'A mountain that walks. Every sect in the region sends disciples to chip at its shell.',
    stones: 400,
    silver: [w('beast_core_1', 3, 5, 3), w('meridian_breaking_pill', 1, 1, 1), w('dao_enlightenment_tea', 2, 3, 2)],
    gold: [w('heaven_defying_fruit', 1, 1, 2), w('manual_black_tortoise', 1, 1, 1), w('stele_rubbing', 1, 2, 3)],
  },
  {
    id: 'flameSerpent', name: 'Nine-Headed Flame Serpent', icon: '🐍', realm: 2,
    hp: 300000, attack: 140, accuracy: 700, evasion: 250, defense: 150, attackIntervalSec: 3, element: 'fire', damageType: 'qi',
    description: 'Cut off one head and two burn in its place.',
    stones: 3000,
    silver: [w('beast_core_2', 2, 3, 3), w('core_condensing_pill', 1, 1, 1), w('earth_fire_seed', 1, 1, 1)],
    gold: [w('heaven_defying_fruit', 1, 1, 2), w('manual_vermilion_bird', 1, 1, 1), w('salamander_flame', 1, 1, 2)],
  },
  {
    id: 'frostPhoenix', name: 'Frost Phoenix Wraith', icon: '🦚', realm: 3,
    hp: 2500000, attack: 520, accuracy: 2000, evasion: 800, defense: 400, attackIntervalSec: 3, element: 'water', damageType: 'soul',
    description: 'A phoenix that died in the cold and would not stay dead.',
    stones: 25000,
    silver: [w('beast_core_3', 2, 3, 3), w('heart_calming_pill', 1, 2, 2), w('cold_soul_flame', 1, 1, 1)],
    gold: [w('heaven_defying_fruit', 1, 1, 2), w('manual_qilin_earth', 1, 1, 1), w('cold_soul_flame', 1, 1, 2), w('egg_qilin', 1, 1, 1)],
  },
  {
    id: 'devouringKun', name: 'Heaven-Devouring Kun', icon: '🐋', realm: 4,
    hp: 20000000, attack: 1800, accuracy: 6000, evasion: 2500, defense: 1200, attackIntervalSec: 3.4, element: 'water', damageType: 'physical',
    description: 'A fish so vast its back is mistaken for a continent.',
    stones: 200000,
    silver: [w('beast_core_4', 2, 3, 3), w('soul_condensation_pill', 1, 1, 2)],
    gold: [w('manual_primordial_chaos', 1, 1, 1), w('nine_nether_flame', 1, 1, 1), w('heaven_defying_fruit', 1, 2, 2), w('egg_qilin', 1, 1, 2), w('egg_kunPeng', 1, 1, 1)],
  },
];

/**
 * The world bosses past Nascent Soul (the Combat and Techniques pass), where the four above used to
 * end and a Dao Ancestor was sent the Heaven-Devouring Kun. Their numbers follow the Kun's own
 * share of its realm, and their stones a dozen times what the realm's own bosses carry.
 */
const LATE: { id: string; name: string; icon: string; realm: number; element: BaseElement | null; damageType: DamageType; description: string; silver: WeightedItem[]; gold: WeightedItem[] }[] = [
  {
    id: 'taotie', name: 'Taotie, the Gluttonous Fiend', icon: '👹', realm: 6, element: 'earth', damageType: 'physical',
    description: 'A mouth with a beast attached. It has eaten three sects this year and is still hungry.',
    silver: [w('spirit_shard', 3, 5, 3), w('chaos_crystal', 1, 2, 2)], gold: [w('ascendant_marrow', 2, 3, 2), w('egg_vermilionPhoenix', 1, 1, 1), w('immortal_peach_pill', 1, 1, 2)],
  },
  {
    id: 'nineTailedHeavenFox', name: 'Nine-Tailed Heavenly Fox', icon: '🦊', realm: 8, element: 'fire', damageType: 'soul',
    description: 'Each tail is a thousand years, and each thousand years she has spent learning what you want to hear.',
    silver: [w('beast_core_5', 2, 3, 3), w('immortal_jade', 1, 2, 2)], gold: [w('hg_8_pill', 1, 1, 2), w('egg_azureDragon', 1, 1, 1), w('immortal_jade', 2, 4, 2)],
  },
  {
    id: 'thunderKui', name: 'Kui, the One-Legged Thunder', icon: '🥁', realm: 9, element: 'metal', damageType: 'qi',
    description: 'When it stamps, it thunders. An emperor once made a drum of its hide; the drum is still angry.',
    silver: [w('beast_core_5', 3, 4, 3), w('gate_sundering_pill', 1, 1, 1)], gold: [w('hg_9_pill', 1, 1, 2), w('immortal_jade', 3, 5, 2), w('egg_azureDragon', 1, 1, 1)],
  },
  {
    id: 'torchDragon', name: 'Zhulong, the Torch Dragon', icon: '🐉', realm: 11, element: 'fire', damageType: 'qi',
    description: 'When it opens its eyes it is day; when it closes them it is night. It is closing them now, slowly, on you.',
    silver: [w('void_iron', 2, 3, 3), w('beast_core_5', 3, 5, 2)], gold: [w('hg_11_pill', 1, 1, 2), w('void_iron', 3, 5, 2)],
  },
  {
    id: 'xingtian', name: 'Xingtian, the Headless Warrior', icon: '🪓', realm: 13, element: 'metal', damageType: 'physical',
    description: 'They took his head. He fights on with eyes in his chest and a mouth at his navel, and he has not lost since.',
    silver: [w('beast_core_6', 2, 3, 3), w('void_iron', 2, 4, 2)], gold: [w('hg_13_pill', 1, 1, 2), w('beast_core_6', 4, 6, 2)],
  },
  {
    id: 'gonggong', name: 'Gonggong, Breaker of the Sky Pillar', icon: '🌊', realm: 15, element: 'water', damageType: 'physical',
    description: 'He struck his head against the mountain that held the sky up, and the sky has tilted ever since.',
    silver: [w('beast_core_7', 2, 3, 3), w('dao_fragment', 1, 2, 2)], gold: [w('hg_15_pill', 1, 1, 2), w('dao_fragment', 2, 4, 2)],
  },
  {
    id: 'hundun', name: 'Hundun, the Faceless Chaos', icon: '🫧', realm: 16, element: null, damageType: 'soul',
    description: 'It has no face. Two friends once carved it seven openings so it could see and eat, and on the seventh day it died. It got better.',
    silver: [w('beast_core_8', 1, 2, 3), w('dao_fragment', 2, 3, 2)], gold: [w('beast_core_8', 2, 4, 2), w('dao_fragment', 3, 5, 2)],
  },
  {
    id: 'pangusWill', name: 'The Lingering Will of Pangu', icon: '🪨', realm: 17, element: 'earth', damageType: 'physical',
    description: 'What is left of the one who pushed heaven and earth apart, still pushing, and not sure any more which way is which.',
    silver: [w('beast_core_8', 2, 3, 3), w('dao_fragment', 3, 4, 2)], gold: [w('hg_17_pill', 1, 1, 2), w('dao_fragment', 4, 6, 2), w('beast_core_8', 3, 5, 1)],
  },
];

/** What the realm's own bosses carry, on average: the world boss pays a dozen times it. */
function realmBossStones(realm: number): number {
  const bosses = Object.values(MONSTERS).filter((m) => m.boss && m.realm === realm);
  const pool = bosses.length ? bosses : Object.values(MONSTERS).filter((m) => m.realm === realm);
  if (!pool.length) return 0;
  return pool.reduce((sum, m) => sum + (m.spiritStones[0] + m.spiritStones[1]) / 2, 0) / pool.length;
}

const round3 = (n: number) => {
  const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 2));
  return Math.round(n / mag) * mag;
};

for (const b of LATE) {
  const r = REALMS[b.realm].stats;
  WORLD_BOSSES.push({
    ...b,
    hp: round3(r.hp * 2222),
    attack: round3(r.attack * 3.75),
    accuracy: round3(r.accuracy * 2.07),
    evasion: round3(r.evasion * 1.19),
    defense: round3(r.defense * 3),
    attackIntervalSec: 3.2,
    stones: round3(realmBossStones(b.realm) * 12),
  });
}

// Dao Fruit in every world boss's silver share, and a grade higher in its gold.
for (const b of WORLD_BOSSES) {
  b.silver.push({ itemId: daoFruitFor(b.realm), min: 1, max: 1, weight: 1 });
  b.gold.push({ itemId: daoFruitFor(b.realm + 6), min: 1, max: 1, weight: 1 });
}

export const WORLD_BOSS_BY_ID: Record<string, WorldBossDef> = Object.fromEntries(WORLD_BOSSES.map((b) => [b.id, b]));

export const WORLD_BOSS_ATTEMPTS_PER_DAY = 3;
export const WORLD_BOSS_ASSAULT_SEC = 60;
export const WORLD_DAMAGE_PCT_PER_HOUR = 3;
export const WORLD_BOSS_RESPAWN_HOURS = 12;
export const WORLD_BOSS_TIERS = [
  { id: 'gold', name: 'Gold', share: 0.15, stoneMult: 5 },
  { id: 'silver', name: 'Silver', share: 0.06, stoneMult: 2.5 },
  { id: 'bronze', name: 'Bronze', share: 0.01, stoneMult: 1 },
] as const;
