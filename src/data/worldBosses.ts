import type { WeightedItem } from './secretRealms';
import type { BaseElement, DamageType } from './types';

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
