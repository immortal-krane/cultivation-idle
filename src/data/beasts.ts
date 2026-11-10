import type { Modifier } from './types';
import { PAST_99_FEED } from './pastNinetyNine';
import { BELOW_SPECIES, type BindableBy } from './worldBelow';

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
  /**
   * A beast big enough to carry you in the walk (Roadmap stage 1): how tall it is drawn while you
   * ride it, in metres, and how far up that height you sit. Small ones walk beside you instead.
   */
  mount?: { height: number; seat: number };
  /** A beast of the world below that bonds only with a cultivator of one kind (data/worldBelow.ts). */
  bindableBy?: BindableBy;
}

/**
 * Binding a spare beast into one of its own kind (systems/beasts.ts, bindBeast): the share of the
 * spare's experience the other takes, what each one bound adds to all it gives and strikes, and how
 * many one beast can take in. Five spares make a beast 30% more, so a full pen of one kind is worth
 * something, and a sixth is still only worth releasing.
 */
export const BIND_XP_SHARE = 0.6;
export const BIND_BONUS = 0.06;
export const MAX_BOUND = 5;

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
    // Flat stats alone were worth nothing past Core Formation; a share of the stat grows with you, as
    // the bodies' do (data/flatShares.ts). El [FATE], 2026-11-09.
    perLevel: [{ key: 'physiqueFlat', value: 1.5 }, { key: 'physiquePct', value: 0.3 }, { key: 'maxHpPct', value: 0.4 }], combatPower: 0.15,
    eggSource: { monsterId: 'ironbackBoar', chance: 0.012 }, eggPrice: 300,
    description: 'Slow, patient and very hard to kill. Its calm seeps into its master.',
    mount: { height: 1.8, seat: 1 },
  },
  {
    id: 'frostSerpent', name: 'Frost Soul Serpent', icon: '🐍', eggItem: 'egg_frostSerpent', tamingLevel: 24, hatchSec: 5400,
    perLevel: [{ key: 'soulDefenseFlat', value: 1 }, { key: 'soulDefensePct', value: 0.4 }, { key: 'qiRegenFlat', value: 0.05 }, { key: 'qiRegenPct', value: 0.2 }], combatPower: 0.35,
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
    mount: { height: 3.2, seat: 0.62 },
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
    mount: { height: 3, seat: 0.55 },
  },
  // The upper levels of Beast Taming (docs/SPEC.md, "Every profession to 99").
  {
    id: 'moonToad', name: 'Three-Legged Moon Toad', icon: '🐸', eggItem: 'egg_moonToad', tamingLevel: 58, hatchSec: 28800,
    perLevel: [{ key: 'lootChancePct', value: 0.4 }, { key: 'gatherYieldPct', value: 0.2 }], combatPower: 0.4,
    eggSource: { monsterId: 'tideSerpent', chance: 0.006 }, eggPrice: 40000,
    description: 'Keeps a coin in its mouth, and finds more wherever it hops.',
  },
  {
    id: 'kunPeng', name: 'Kun-Peng Hatchling', icon: '🐳', eggItem: 'egg_kunPeng', tamingLevel: 70, hatchSec: 43200,
    perLevel: [{ key: 'attackSpeedPct', value: 0.12 }, { key: 'skillSpeedPct', value: 0.1 }], combatPower: 0.7,
    eggSource: { monsterId: 'abyssalLeviathan', chance: 0.03 }, eggPrice: 150000,
    description: 'A fish now. One day it will be a bird so large it takes six months to cross the sky.',
  },
  {
    id: 'vermilionPhoenix', name: 'Vermilion Phoenix Chick', icon: '🐦‍🔥', eggItem: 'egg_vermilionPhoenix', tamingLevel: 82, hatchSec: 64800,
    perLevel: [{ key: 'maxHpPct', value: 0.3 }, { key: 'tribulationResistPct', value: 0.1 }], combatPower: 0.8,
    eggSource: { monsterId: 'skysunderedRoc', chance: 0.004 }, eggPrice: 600000,
    description: 'Burns to ash when it is badly hurt, and climbs out of the ash a little larger.',
    mount: { height: 3.2, seat: 0.52 },
  },
  {
    id: 'azureDragon', name: 'Azure Dragon Whelp', icon: '🐉', eggItem: 'egg_azureDragon', tamingLevel: 94, hatchSec: 86400,
    perLevel: [{ key: 'attackPct', value: 0.3 }, { key: 'cultivationPct', value: 0.2 }], combatPower: 0.95,
    eggSource: { monsterId: 'heavenTornColossus', chance: 0.02 }, eggPrice: 2000000,
    description: 'Small enough to sit on a shoulder, for now. The rain follows it indoors.',
    mount: { height: 2.8, seat: 0.58 },
  },
];

/**
 * The beasts of chaos (Chaos Sovereign's own, the owner's plan of 2026-10-30): the old perils of
 * chaos, a tier above the azure dragon, whose eggs come only out of the Sea of Chaos and which bond
 * only with a Chaos Sovereign (data/worldBelow.ts, bindableReason).
 */
export const CHAOS_SPECIES: BeastSpeciesDef[] = [
  {
    id: 'chaosTaotie', name: 'Taotie Whelp', icon: '👹', eggItem: 'egg_chaosTaotie', tamingLevel: 95, hatchSec: 90000, bindableBy: 'chaos',
    perLevel: [{ key: 'lootChancePct', value: 0.6 }, { key: 'gatherYieldPct', value: 0.35 }], combatPower: 1,
    eggSource: { monsterId: 'broodOfTaotie', chance: 0.006 }, eggPrice: 8_000_000,
    description: 'One of the old perils of chaos, all mouth. Grown, it eats what you would have left behind and brings you what it could not finish. It bonds only with a Chaos Sovereign.',
    mount: { height: 2.4, seat: 0.75 },
  },
  {
    id: 'chaosQiongqi', name: 'Qiongqi Cub', icon: '🐅', eggItem: 'egg_chaosQiongqi', tamingLevel: 96, hatchSec: 100800, bindableBy: 'chaos',
    perLevel: [{ key: 'attackPct', value: 0.45 }, { key: 'critChancePct', value: 0.16 }], combatPower: 1.3,
    eggSource: { monsterId: 'wingedQiongqi', chance: 0.006 }, eggPrice: 8_000_000,
    description: 'A winged tiger of chaos that eats the honest and rewards the wicked, and has decided, for now, that you are interesting. It bonds only with a Chaos Sovereign.',
    mount: { height: 2.8, seat: 0.6 },
  },
  {
    id: 'chaosTaowu', name: 'Taowu Calf', icon: '🐗', eggItem: 'egg_chaosTaowu', tamingLevel: 97, hatchSec: 115200, bindableBy: 'chaos',
    perLevel: [{ key: 'maxHpPct', value: 0.45 }, { key: 'tribulationResistPct', value: 0.14 }], combatPower: 1.1,
    eggSource: { monsterId: 'unrulyTaowu', chance: 0.006 }, eggPrice: 8_000_000,
    description: 'The unteachable peril, which fights until it is the last thing standing. It will learn nothing from you, but it will stand in front of you. It bonds only with a Chaos Sovereign.',
    mount: { height: 2.6, seat: 0.7 },
  },
  {
    id: 'chaosHundun', name: 'Hundun Hatchling', icon: '🥚', eggItem: 'egg_chaosHundun', tamingLevel: 99, hatchSec: 129600, bindableBy: 'chaos',
    perLevel: [{ key: 'cultivationPct', value: 0.45 }, { key: 'insightPct', value: 0.2 }], combatPower: 1.2,
    eggSource: { monsterId: 'theFacelessDeep', chance: 0.03 }, eggPrice: 20_000_000,
    description: 'A little of the Faceless Chaos, hatched from the deep. It has no eyes and no ears and sees and hears everything, and qi gathers wherever it sits. It bonds only with a Chaos Sovereign.',
  },
];

// The world below's beasts, whose eggs fall only there (data/worldBelow.ts), and the beasts of chaos.
BEAST_SPECIES.push(...BELOW_SPECIES, ...CHAOS_SPECIES);

export const BEAST_BY_ID: Record<string, BeastSpeciesDef> = Object.fromEntries(BEAST_SPECIES.map((b) => [b.id, b]));
export const SPECIES_BY_EGG: Record<string, BeastSpeciesDef> = Object.fromEntries(BEAST_SPECIES.map((b) => [b.eggItem, b]));

/** A beast grows as far as its tamer's Beast Taming level lets it, to 120 and ten past it at The Pack (it stopped at 99 when the profession went on to 120, and a tamer past 99 could not feed one: XjoeCZOP). Before that, to 99. It was 50, which left the upper half of the skill doing nothing for beasts. */
export const BEAST_MAX_LEVEL = 130;
export const BEAST_XP_PER_LEVEL_SQ = 40;
export const COMPANION_STRIKE_SEC = 2.5;
export const MAX_INCUBATORS = 5;
/** Three from the Beast Pen, and one more for an Unbound Existence who unties that rule. */
export const MAX_COMPANIONS = 4;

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
  { level: 60, name: 'Ancient' },
  { level: 80, name: 'Divine' },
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
  lotus_seed_cake: 70,
  bloodvine_jerky: 110,
  serpent_gall_broth: 300,
  ember_kibble: 550,
  ember_ginseng_gruel: 1100,
  moonshadow_rice_balls: 1500,
  dragon_blood_paste: 2200,
  lingzhi_spirit_cake: 3000,
  core_marrow_broth: 4200,
  sunfire_honey: 5200,
  qilin_grass_bundle: 6500,
  bodhi_leaf_mash: 8000,
  starlight_nectar: 10000,
  immortal_peach_nectar: 14000,
  nether_essence: 5000,
  // Past 99 (data/pastNinetyNine.ts).
  ...PAST_99_FEED,
};

export const HATCH_TAMING_XP_PER_LEVEL = 25;
export const FEED_TAMING_XP_MULT = 0.5;
export const KILL_BEAST_XP_MULT = 0.5;
export const KILL_TAMING_XP_MULT = 0.25;
