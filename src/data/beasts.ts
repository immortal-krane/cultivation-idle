import type { Modifier } from './types';

// Beast Taming. See docs/SPEC.md (M6) §2.

export interface BeastSpeciesDef {
  id: string;
  name: string;
  icon: string;
  eggItem: string;
  tamingLevel: number;
  hatchSec: number;
  /** Bonuses per beast level while the beast is an active companion. */
  perLevel: Modifier[];
  /** Fraction of your attack each companion strike deals (before level scaling). */
  combatPower: number;
  /** Monster that drops the egg (world bosses / secret realms add others). */
  eggSource?: { monsterId: string; chance: number };
  eggPrice: number;
  description: string;
}

export const BEAST_SPECIES: BeastSpeciesDef[] = [
  {
    id: 'jadeRabbit', name: 'Jade Moon Rabbit', icon: '🐇', eggItem: 'egg_jadeRabbit', tamingLevel: 1, hatchSec: 600,
    perLevel: [{ key: 'gatherYieldPct', value: 0.3 }, { key: 'farmingSpeedPct', value: 1 }], combatPower: 0.1,
    eggSource: { monsterId: 'spiritRabbit', chance: 0.02 }, eggPrice: 30,
    description: 'Said to have fallen from the moon. It sniffs out the ripest herbs.',
  },
  {
    id: 'cloudFox', name: 'Nine-Tailed Cloud Fox', icon: '🦊', eggItem: 'egg_cloudFox', tamingLevel: 8, hatchSec: 1800,
    perLevel: [{ key: 'luckFlat', value: 0.15 }, { key: 'lootChancePct', value: 0.3 }], combatPower: 0.25,
    eggSource: { monsterId: 'greyWolf', chance: 0.012 }, eggPrice: 120,
    description: 'Born with one tail. Legends say it grows another each time fortune smiles on its master.',
  },
  {
    id: 'ironTortoise', name: 'Iron-Shell Tortoise', icon: '🐢', eggItem: 'egg_ironTortoise', tamingLevel: 15, hatchSec: 3600,
    perLevel: [{ key: 'physiqueFlat', value: 1.5 }, { key: 'maxHpPct', value: 0.4 }], combatPower: 0.15,
    eggSource: { monsterId: 'ironbackBoar', chance: 0.012 }, eggPrice: 300,
    description: 'Slow, patient and very hard to kill. Its calm seeps into its master.',
  },
  {
    id: 'frostSerpent', name: 'Frost Soul Serpent', icon: '🐍', eggItem: 'egg_frostSerpent', tamingLevel: 24, hatchSec: 5400,
    perLevel: [{ key: 'soulDefenseFlat', value: 1 }, { key: 'qiRegenFlat', value: 0.05 }], combatPower: 0.35,
    eggSource: { monsterId: 'blackwindPython', chance: 0.01 }, eggPrice: 700,
    description: 'Its gaze chills the soul. It coils around your meridians when you sleep.',
  },
  {
    id: 'guWorm', name: 'Gold-Thread Gu', icon: '🐛', eggItem: 'egg_guWorm', tamingLevel: 28, hatchSec: 6000,
    perLevel: [{ key: 'lifestealPct', value: 0.05 }, { key: 'attackPct', value: 0.2 }], combatPower: 0.4,
    eggSource: { monsterId: 'guCentipede', chance: 0.01 }, eggPrice: 900,
    description: 'Raised on your blood, it will die for you, and drink from your enemies.',
  },
  {
    id: 'thunderRoc', name: 'Thunder Roc Chick', icon: '🐦', eggItem: 'egg_thunderRoc', tamingLevel: 30, hatchSec: 7200,
    perLevel: [{ key: 'critChancePct', value: 0.12 }, { key: 'attackPct', value: 0.3 }], combatPower: 0.5,
    eggSource: { monsterId: 'thunderEagle', chance: 0.008 }, eggPrice: 1500,
    description: 'A fluffball that sparks when startled. Grown, it rides the storm.',
  },
  {
    id: 'emberSalamander', name: 'Ember Salamander', icon: '🦎', eggItem: 'egg_emberSalamander', tamingLevel: 36, hatchSec: 9000,
    perLevel: [{ key: 'attackPct', value: 0.25 }, { key: 'craftQualityFlat', value: 0.1 }], combatPower: 0.45,
    eggSource: { monsterId: 'salamanderKing', chance: 0.04 }, eggPrice: 2500,
    description: 'It sleeps in your furnace and keeps the flame perfectly even.',
  },
  {
    id: 'qilin', name: 'Qilin Cub', icon: '🦄', eggItem: 'egg_qilin', tamingLevel: 50, hatchSec: 21600,
    perLevel: [{ key: 'cultivationPct', value: 0.3 }, { key: 'luckFlat', value: 0.1 }], combatPower: 0.6,
    eggPrice: 20000,
    description: 'A beast of heaven that appears only to the worthy. Its presence alone thickens the qi.',
  },
];

export const BEAST_BY_ID: Record<string, BeastSpeciesDef> = Object.fromEntries(BEAST_SPECIES.map((b) => [b.id, b]));
export const SPECIES_BY_EGG: Record<string, BeastSpeciesDef> = Object.fromEntries(BEAST_SPECIES.map((b) => [b.eggItem, b]));

export const BEAST_MAX_LEVEL = 50;
export const BEAST_XP_PER_LEVEL_SQ = 40;
export const COMPANION_STRIKE_SEC = 2.5;
export const MAX_INCUBATORS = 5;
export const MAX_COMPANIONS = 3;

/** Beast xp needed to reach a level. */
export function beastXpForLevel(level: number): number {
  return BEAST_XP_PER_LEVEL_SQ * (level - 1) * (level - 1);
}

export function beastLevelFromXp(xp: number, cap = BEAST_MAX_LEVEL): number {
  return Math.max(1, Math.min(cap, Math.floor(Math.sqrt(xp / BEAST_XP_PER_LEVEL_SQ)) + 1));
}

export const GROWTH_STAGES = [
  { level: 1, name: 'Hatchling' },
  { level: 10, name: 'Juvenile' },
  { level: 25, name: 'Mature' },
  { level: 40, name: 'Sovereign' },
];

export function growthStage(level: number): string {
  return [...GROWTH_STAGES].reverse().find((s) => level >= s.level)!.name;
}

/** Beast xp granted per item fed. Food gives heal / 10. */
export const FEED_XP: Record<string, number> = {
  beast_feed: 30,
  spirit_beast_feed: 160,
  blood_marrow_feed: 900,
  beast_core_1: 60,
  beast_core_2: 250,
  beast_core_3: 1000,
  beast_core_4: 4000,
};

export const HATCH_TAMING_XP_PER_LEVEL = 25;
export const FEED_TAMING_XP_MULT = 0.5;
export const KILL_BEAST_XP_MULT = 0.5;
export const KILL_TAMING_XP_MULT = 0.25;
