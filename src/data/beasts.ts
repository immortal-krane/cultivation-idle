import type { Modifier } from './types';
import { PAST_99_FEED } from './pastNinetyNine';
import { BELOW_SPECIES, type BindableBy } from './worldBelow';
import { YEAR_REAL_SEC } from './time';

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
    perLevel: [{ key: 'soulDefenseFlat', value: 1.25 }, { key: 'soulDefensePct', value: 0.49 }, { key: 'qiRegenFlat', value: 0.06 }, { key: 'qiRegenPct', value: 0.25 }], combatPower: 0.35,
    eggSource: { monsterId: 'blackwindPython', chance: 0.01 }, eggPrice: 700,
    description: 'Its gaze chills the soul. It coils around your meridians when you sleep.',
  },
  {
    id: 'guWorm', name: 'Gold-Thread Gu', icon: '🐛', eggItem: 'egg_guWorm', tamingLevel: 28, hatchSec: 6000,
    perLevel: [{ key: 'lifestealPct', value: 0.08 }, { key: 'attackPct', value: 0.32 }], combatPower: 0.4,
    eggSource: { monsterId: 'guCentipede', chance: 0.01 }, eggPrice: 900,
    description: 'Raised on your blood, it will die for you, and drink from your enemies.',
  },
  {
    id: 'thunderRoc', name: 'Thunder Roc Chick', icon: '🐦', eggItem: 'egg_thunderRoc', tamingLevel: 30, hatchSec: 7200,
    perLevel: [{ key: 'critChancePct', value: 0.14 }, { key: 'attackPct', value: 0.36 }], combatPower: 0.5,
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
    perLevel: [{ key: 'lootChancePct', value: 0.58 }, { key: 'gatherYieldPct', value: 0.29 }], combatPower: 0.4,
    eggSource: { monsterId: 'tideSerpent', chance: 0.006 }, eggPrice: 40000,
    description: 'Keeps a coin in its mouth, and finds more wherever it hops.',
  },
  {
    id: 'kunPeng', name: 'Kun-Peng Hatchling', icon: '🐳', eggItem: 'egg_kunPeng', tamingLevel: 70, hatchSec: 43200,
    perLevel: [{ key: 'attackSpeedPct', value: 0.32 }, { key: 'skillSpeedPct', value: 0.26 }], combatPower: 0.7,
    eggSource: { monsterId: 'abyssalLeviathan', chance: 0.03 }, eggPrice: 150000,
    description: 'A fish now. One day it will be a bird so large it takes six months to cross the sky.',
  },
  {
    id: 'vermilionPhoenix', name: 'Vermilion Phoenix Chick', icon: '🐦‍🔥', eggItem: 'egg_vermilionPhoenix', tamingLevel: 82, hatchSec: 64800,
    perLevel: [{ key: 'maxHpPct', value: 0.46 }, { key: 'tribulationResistPct', value: 0.15 }], combatPower: 0.8,
    eggSource: { monsterId: 'skysunderedRoc', chance: 0.004 }, eggPrice: 600000,
    description: 'Burns to ash when it is badly hurt, and climbs out of the ash a little larger.',
    mount: { height: 3.2, seat: 0.52 },
  },
  {
    id: 'azureDragon', name: 'Azure Dragon Whelp', icon: '🐉', eggItem: 'egg_azureDragon', tamingLevel: 94, hatchSec: 86400,
    perLevel: [{ key: 'attackPct', value: 0.44 }, { key: 'cultivationPct', value: 0.29 }], combatPower: 0.95,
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
    perLevel: [{ key: 'lootChancePct', value: 0.64 }, { key: 'gatherYieldPct', value: 0.37 }], combatPower: 1,
    eggSource: { monsterId: 'broodOfTaotie', chance: 0.006 }, eggPrice: 8_000_000,
    description: 'One of the old perils of chaos, all mouth. Grown, it eats what you would have left behind and brings you what it could not finish. It bonds only with a Chaos Sovereign.',
    mount: { height: 2.4, seat: 0.75 },
  },
  {
    id: 'chaosQiongqi', name: 'Qiongqi Cub', icon: '🐅', eggItem: 'egg_chaosQiongqi', tamingLevel: 96, hatchSec: 100800, bindableBy: 'chaos',
    perLevel: [{ key: 'attackPct', value: 0.52 }, { key: 'critChancePct', value: 0.18 }], combatPower: 1.3,
    eggSource: { monsterId: 'wingedQiongqi', chance: 0.006 }, eggPrice: 8_000_000,
    description: 'A winged tiger of chaos that eats the honest and rewards the wicked, and has decided, for now, that you are interesting. It bonds only with a Chaos Sovereign.',
    mount: { height: 2.8, seat: 0.6 },
  },
  {
    id: 'chaosTaowu', name: 'Taowu Calf', icon: '🐗', eggItem: 'egg_chaosTaowu', tamingLevel: 97, hatchSec: 115200, bindableBy: 'chaos',
    perLevel: [{ key: 'maxHpPct', value: 0.5 }, { key: 'tribulationResistPct', value: 0.16 }], combatPower: 1.1,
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

/** The stat key that counts foes brought down with this beast at your side (achievement A Worthy Companion). */
export const beastKillsKey = (uid: number) => `beastKills_${uid}`;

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
  return GROWTH_STAGES.findLast((s) => level >= s.level)!.name;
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

/** Raised by half in roadmap stage 56 so the skill grows from the pen as well as from fights. */
export const HATCH_TAMING_XP_PER_LEVEL = 40;
export const FEED_TAMING_XP_MULT = 0.75;
export const KILL_BEAST_XP_MULT = 0.5;
export const KILL_TAMING_XP_MULT = 0.25;

/**
 * Blood and breeding (roadmap stage 56, docs/STAGE-56-BEASTS-PLAN.md). A beast carries a blood purity
 * from 1 to 100: a wild or bought egg hatches with 20 to 50, a bred one near its parents' average and
 * a little more often above it than below, so a line kept pure gets purer. Purity adds up to a fifth
 * to everything a beast gives at 100. Beasts owned before this came in were given 35.
 */
export const PURITY_MAX = 100;
export const WILD_PURITY: [number, number] = [20, 50];
/** A bred young's purity: the parents' average, then this much either way. */
export const BRED_PURITY_SWING: [number, number] = [-4, 7];
/** What purity 100 adds to every bonus a beast gives. */
export const PURITY_BONUS = 0.2;
/** Purity given to every beast owned before blood came in. */
export const MIGRATED_PURITY = 35;

/** Two beasts of one kind breed once they are Mature (data GROWTH_STAGES). */
export const PAIR_MIN_LEVEL = 25;
/**
 * A pair lays an egg every 8 real hours. It was one a real day (docs/STAGE-56-BEASTS-PLAN.md), a
 * single purity roll a day, and players found breeding too slow to try (hentaiko, 2026-12-05); the
 * owner chose three a day over the four asked for.
 */
export const PAIR_EGG_SEC = YEAR_REAL_SEC / 3;
/** A bred egg hatches this many times faster than one found in the wild: its blood was warm when laid. */
export const BRED_HATCH_MULT = 4;
/** Beast Taming for each egg a pair lays, per taming level of its kind (hatching gives 25). */
export const PAIR_TAMING_XP_PER_LEVEL = 60;

/**
 * Crosses between two kinds (roadmap stage 66, docs/STAGE-66-LOOSE-ENDS-PLAN.md). Two Mature beasts of
 * different kinds pair once Beast Taming is this high. The young is of the first's kind with the
 * second's blood in it: thinner blood, and a share of the second kind's gifts. A cross's egg does not
 * always quicken: each year it takes at CROSS_TAKE, and up to CROSS_TAKE_PURITY more as both parents'
 * blood nears 100. A year it fails still teaches half the taming.
 */
export const CROSS_TAMING_LEVEL = 50;
export const CROSS_TAKE = 0.35;
export const CROSS_TAKE_PURITY = 0.35;
export const CROSS_PURITY_COST = 10;
export const CROSS_SHARE = 0.3;

/** A small gift of its own a bred young sometimes hatches with, and passes on half the time. */
export interface BeastGiftDef {
  id: string;
  name: string;
  /** What it adds while the beast is at your side, whatever its level. */
  modifiers: Modifier[];
  description: string;
}

export const BEAST_GIFTS: BeastGiftDef[] = [
  { id: 'keenNose', name: 'Keen Nose', modifiers: [{ key: 'gatherYieldPct', value: 5 }], description: 'It smells out what you would have walked past.' },
  { id: 'thickHide', name: 'Thick Hide', modifiers: [{ key: 'maxHpPct', value: 5 }], description: 'It takes the blow meant for you, and shrugs.' },
  { id: 'quick', name: 'Quick', modifiers: [{ key: 'attackSpeedPct', value: 3 }], description: 'It moves before you have finished deciding to.' },
  { id: 'luckyMark', name: 'Lucky Mark', modifiers: [{ key: 'luckFlat', value: 2 }], description: 'A mark on its brow that the old tamers called fortune.' },
];
export const BEAST_GIFT_BY_ID: Record<string, BeastGiftDef> = Object.fromEntries(BEAST_GIFTS.map((t) => [t.id, t]));
/** Chance a bred young hatches with a gift of its own. */
export const NEW_GIFT_CHANCE = 0.1;
/** Chance a young carries a gift one of its parents has. */
export const GIFT_INHERIT_CHANCE = 0.5;

// ── Evolution and feeling (roadmap stage 56, Release 2) ───────────────────────────────────────

/** Each kind's one evolved form: its name and a line on what changed. The old portrait stands in, marked, until a new one is painted. */
export const EVOLUTIONS: Record<string, { name: string; line: string }> = {
  jadeRabbit: { name: 'Moon Palace Rabbit', line: 'It no longer sniffs out the ripest herbs. They lean toward it.' },
  cloudFox: { name: 'Cloud Fox of Five Tails', line: 'Five tails now, each one a fortune it remembers. Four still to grow.' },
  ironTortoise: { name: 'Mountain-Bearing Tortoise', line: 'Its shell has taken on the weight of stone, and it does not notice.' },
  frostSerpent: { name: 'Glacier Soul Serpent', line: 'The cold it carries now reaches the soul before the skin.' },
  guWorm: { name: 'Gold-Thread Gu Queen', line: 'It no longer drinks for itself. It drinks for both of you.' },
  thunderRoc: { name: 'Storm-Riding Roc', line: 'The fluff is gone. What is left is wing and lightning.' },
  emberSalamander: { name: 'Furnace-Heart Salamander', line: 'Its own flame burns steadier than any furnace it ever slept in.' },
  netherHound: { name: 'Yellow Springs Hound', line: 'It has run the far bank and come back with the scent of it.' },
  lanternMoth: { name: 'Lamp-Keeper Moth', line: 'It thinks by a light of its own now, and lends it to you.' },
  qilin: { name: 'Cloud-Treading Qilin', line: 'Where it steps, the grass does not bend. The qi does.' },
  moonToad: { name: 'Golden Moon Toad', line: 'The coin in its mouth has turned to gold, and so has its luck.' },
  boneWyvern: { name: 'Grave-Wing Wyvern', line: 'It grew its wings from what it was fed. You fed it well.' },
  bloodJiao: { name: 'Blood Flood Dragon', line: 'The pool it came from is too small for it now.' },
  kunPeng: { name: 'Kun-Peng, Half-Flown', line: 'Still a fish below the water, and a bird above it.' },
  yinYangKoi: { name: 'Taiji Koi', line: 'The two fish have stopped circling. They are still.' },
  baize: { name: 'Bai Ze of a Thousand Names', line: 'It knows more demons by name than there are demons.' },
  vermilionPhoenix: { name: 'Vermilion Phoenix', line: 'It burned once more, and climbed out grown.' },
  azureDragon: { name: 'Azure Rain Dragon', line: 'Too large for a shoulder now. The rain still follows it.' },
  chaosTaotie: { name: 'Taotie of the Empty Feast', line: 'It has eaten enough to stop being hungry, which no Taotie has before.' },
  chaosQiongqi: { name: 'Winged Qiongqi', line: 'Its wings have opened. It still finds you interesting.' },
  chaosTaowu: { name: 'Taowu the Unbowed', line: 'It has learned nothing, and stands in front of you anyway.' },
  chaosHundun: { name: 'Hundun Unfolding', line: 'Something in it has opened that has no name in any tongue.' },
};

/** An evolved beast gives this much more of its bonus, and strikes this much harder. */
export const EVOLVED_BONUS = 1.3;
export const EVOLVED_STRIKE = 1.25;
/** A beast evolves at Sovereign growth with this purity of blood. */
export const EVOLVE_LEVEL = 40;
export const EVOLVE_PURITY = 60;
/** The beast cores the change takes: this many of the tier its taming level calls for. */
export const EVOLVE_CORES = 10;

/** Your realm a kind needs before it can evolve: Core Formation for the earliest, later for later ones. */
export function evolveRealm(tamingLevel: number): number {
  return 3 + Math.floor(tamingLevel / 20);
}

/** The beast core an evolution takes: tier 1 to 4 by taming level. */
export function evolveCore(tamingLevel: number): string {
  return `beast_core_${Math.min(4, 1 + Math.floor(tamingLevel / 25))}`;
}

/** Purity a beast core raises when fed, by tier. Feeding raises it no higher than FEED_PURITY_CAP; breeding goes past it. */
export const CORE_PURITY: Record<string, number> = { beast_core_1: 0.05, beast_core_2: 0.1, beast_core_3: 0.25, beast_core_4: 0.5 };
export const FEED_PURITY_CAP = 75;

/**
 * How a beast feels about you, from 0 to 100 (50 is Content). It rises at your side, with feeding
 * and with winning together; it falls when it is left in the pen (never below Wary), left hungry at
 * your side, or loses with you. It changes what it gives and how hard it strikes, a little either way,
 * and a resentful beast still fights (the owner's choice, docs/STAGE-56-BEASTS-PLAN.md).
 */
export const FEELINGS = [
  { min: 85, name: 'Devoted', mult: 1.1 },
  { min: 65, name: 'Fond', mult: 1.05 },
  { min: 40, name: 'Content', mult: 1 },
  { min: 20, name: 'Wary', mult: 0.95 },
  { min: 0, name: 'Resentful', mult: 0.85 },
] as const;
export const FEELING_START = 50;
/** Per real hour at your side. Content to Devoted in about three days of company. */
export const FEELING_AT_SIDE_PER_HOUR = 0.5;
/** Per real hour left in the pen, down to PEN_FEELING_FLOOR (Wary, never lower). */
export const FEELING_PEN_PER_HOUR = 0.25;
export const PEN_FEELING_FLOOR = 30;
/** At your side and not fed for a week of real time, it sours this much an hour. */
export const STARVE_SEC = 7 * 24 * 3600;
export const FEELING_STARVE_PER_HOUR = 1;
export const FEELING_PER_KILL = 0.01;
export const FEELING_PER_FEED = 0.05;
export const FEELING_FEED_MAX = 5;
export const FEELING_PER_LOSS = 3;
/** How long a lost fight is what a beast remembers first. */
export const LOSS_MEMORY_SEC = 24 * 3600;

/**
 * The dish each kind likes best (roadmap stage 56, Release 3, Blackshard and Adorian's "beast food
 * worth cooking"). Fed it, a beast grows half as much again and warms to you five times as fast.
 */
export const LIKED_DISH: Record<string, string> = {
  jadeRabbit: 'lotus_seed_cake',
  cloudFox: 'bloodvine_jerky',
  ironTortoise: 'lotus_seed_cake',
  frostSerpent: 'serpent_gall_broth',
  guWorm: 'bloodvine_jerky',
  thunderRoc: 'ember_kibble',
  emberSalamander: 'ember_ginseng_gruel',
  netherHound: 'nether_essence',
  lanternMoth: 'moonshadow_rice_balls',
  qilin: 'qilin_grass_bundle',
  moonToad: 'lingzhi_spirit_cake',
  boneWyvern: 'core_marrow_broth',
  bloodJiao: 'dragon_blood_paste',
  kunPeng: 'starlight_nectar',
  yinYangKoi: 'bodhi_leaf_mash',
  baize: 'bodhi_leaf_mash',
  vermilionPhoenix: 'sunfire_honey',
  azureDragon: 'dragon_blood_paste',
  chaosTaotie: 'immortal_peach_nectar',
  chaosQiongqi: 'dragon_blood_paste',
  chaosTaowu: 'core_marrow_broth',
  chaosHundun: 'immortal_peach_nectar',
};
export const LIKED_FEED_MULT = 1.5;
export const FEELING_PER_LIKED = 0.25;

/**
 * Beasts sent hunting (player ask, 2026-12-04: crafters and Gu keepers had to buy beast meat or farm
 * it). One kill-equivalent takes this long. An idle fight at your level is over in about twenty
 * seconds, so this is about a third of that rate: enough to keep crafting and feeding stocked while
 * you do other things, never enough to stand in for fighting or hunting yourself.
 */
export const HUNT_KILL_SEC = 60;
/** How many beasts may hunt at once: a large stable would otherwise out-earn fighting by hand. */
export const HUNT_MAX = 3;
/** A Chronicle line for a hunting beast comes this often, as one line for everything since the last. */
export const HUNT_REPORT_SEC = 1800;
/** How many of its latest finds a beast's card shows. */
export const HUNT_RECENT = 5;
/** Most kills worked out in one tick, so a long absence stays cheap. */
export const HUNT_MAX_KILLS_PER_TICK = 500;
/** The highest monster realm a kind hunts, by its taming level: rabbits stay with the mortal lands' smallest game. */
export function huntRealm(tamingLevel: number): number {
  return Math.min(4, Math.floor(tamingLevel / 20));
}
