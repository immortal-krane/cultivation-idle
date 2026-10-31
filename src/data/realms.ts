import { DAY_REAL_SEC } from './time';
import type { Modifier, RealmDef } from './types';

const LEVELS = Array.from({ length: 9 }, (_, i) => `Level ${i + 1}`);
const FOUR = ['Early Stage', 'Middle Stage', 'Late Stage', 'Peak Stage'];

// Numbers are tunables [T]; see docs/SPEC.md ("Game design") §4 and docs/SPEC.md (M1).
export const REALMS: RealmDef[] = [
  {
    id: 'mortal',
    index: 0,
    name: 'Body Tempering',
    stageNames: LEVELS,
    // M7 balance pass: 40 → 28 so the tutorial realm lands near the 10-minute target (docs/BALANCE_REPORT.md).
    stageBaseQi: 28,
    baseRate: 1,
    breakthroughChance: 1,
    lifespan: 80,
    skillCap: 20,
    stats: { hp: 60, attack: 6, accuracy: 40, evasion: 30, defense: 2, maxQi: 20 },
    flavor: 'A mortal tempering flesh and bone, sensing the first threads of qi.',
  },
  {
    id: 'qiRefining',
    index: 1,
    name: 'Qi Refining',
    stageNames: LEVELS,
    stageBaseQi: 1100,
    baseRate: 4.5,
    breakthroughChance: 0.9,
    lifespan: 160,
    skillCap: 35,
    stats: { hp: 180, attack: 16, accuracy: 110, evasion: 80, defense: 8, maxQi: 60 },
    flavor: 'Qi is drawn into the meridians and refined, level by level.',
  },
  {
    id: 'foundation',
    index: 2,
    name: 'Foundation Establishment',
    stageNames: LEVELS,
    stageBaseQi: 22000,
    baseRate: 20,
    breakthroughChance: 0.35,
    // The first wall a newcomer can fail, usually before they can brew the Foundation pill: three
    // roots start near 27%, and each failure costs ten minutes or more of rebuilding. At +5% a try a
    // third of the pacing bot's players spent 50 to 110 minutes rerolling here (docs/SPEC.md, "The
    // Foundation wall"). Each failure now teaches enough that the third or fourth try holds.
    retry: { perTry: 0.25, cap: 0.75 },
    lifespan: 240,
    skillCap: 50,
    stats: { hp: 650, attack: 48, accuracy: 320, evasion: 240, defense: 30, maxQi: 200 },
    flavor: 'Liquid qi condenses into a Dao foundation. Its quality decides the road ahead.',
  },
  {
    id: 'coreFormation',
    index: 3,
    name: 'Core Formation',
    stageNames: FOUR,
    stageBaseQi: 1_000_000,
    baseRate: 90,
    breakthroughChance: 0.2,
    lifespan: 320,
    skillCap: 65,
    stats: { hp: 2400, attack: 150, accuracy: 950, evasion: 700, defense: 110, maxQi: 700 },
    flavor: 'The foundation compresses into a golden core, and the heavens take notice.',
    // M7 balance pass: 300 → 450, fully prepared cultivators survived 100% of the time.
    tribulation: { bolts: 5, power: 450 },
    daoRequirement: 1,
  },
  {
    id: 'nascentSoul',
    index: 4,
    name: 'Nascent Soul',
    stageNames: FOUR,
    stageBaseQi: 14_000_000,
    baseRate: 400,
    breakthroughChance: 0.1,
    lifespan: 420,
    skillCap: 80,
    stats: { hp: 9000, attack: 480, accuracy: 2900, evasion: 2100, defense: 400, maxQi: 2500 },
    flavor: 'The core shatters and a soul is born, a second life within the first.',
    // M7 balance pass: 480 → 700, realm gear alone shrugged off every bolt, so talismans and warding pills never mattered.
    // 2026-09-30: 700 → 620 with the storm's wrath (engine/systems/tribulation.ts), so realm gear alone is about a
    // one-in-three chance and preparation takes it close to certain (docs/SPEC.md, "Tribulations with odds").
    tribulation: { bolts: 9, power: 620, heartDemon: true },
    daoRequirement: 3,
  },
  {
    id: 'spiritSevering',
    index: 5,
    name: 'Spirit Severing',
    stageNames: FOUR,
    stageBaseQi: 180_000_000,
    baseRate: 1800,
    breakthroughChance: 0.05,
    lifespan: 520,
    skillCap: 90,
    stats: { hp: 32000, attack: 1500, accuracy: 8800, evasion: 6400, defense: 1400, maxQi: 9000 },
    flavor: 'Sever the mortal, the emotional, or the self.',
    tribulation: { bolts: 12, power: 2400, heartDemon: true },
    daoRequirement: 5,
  },
  // ── Ascension (docs/SPEC.md (M14) §1) ───────────────────────────────
  {
    id: 'voidRefinement',
    index: 6,
    name: 'Void Refinement',
    stageNames: FOUR,
    stageBaseQi: 2_400_000_000,
    baseRate: 22_000,
    breakthroughChance: 0.03,
    lifespan: 620,
    skillCap: 99,
    stats: { hp: 210_000, attack: 11_000, accuracy: 26_000, evasion: 19_000, defense: 9_500, maxQi: 42_000 },
    flavor: 'Having severed the self, there is nothing left to refine but the emptiness it stood in.',
    tribulation: { bolts: 18, power: 9_000, heartDemon: true },
    daoRequirement: 7,
  },
  {
    id: 'bodyIntegration',
    index: 7,
    name: 'Body Integration',
    stageNames: FOUR,
    stageBaseQi: 31_200_000_000,
    baseRate: 264_000,
    breakthroughChance: 0.02,
    lifespan: 720,
    skillCap: 99,
    stats: { hp: 840_000, attack: 38_500, accuracy: 91_000, evasion: 66_500, defense: 36_100, maxQi: 160_000 },
    flavor: 'Body and soul stop being two things that have to agree with each other.',
    tribulation: { bolts: 33, power: 42_000, heartDemon: true },
    daoRequirement: 9,
  },
  {
    id: 'greatAscension',
    index: 8,
    name: 'Great Ascension',
    stageNames: FOUR,
    stageBaseQi: 406_000_000_000,
    baseRate: 3_170_000,
    breakthroughChance: 0.015,
    lifespan: 820,
    skillCap: 99,
    stats: { hp: 3_360_000, attack: 135_000, accuracy: 319_000, evasion: 233_000, defense: 137_000, maxQi: 608_000 },
    flavor: 'The last rank the mortal world has a name for. Everything above it is rumour.',
    tribulation: { bolts: 38, power: 143_000, heartDemon: true },
    daoRequirement: 9,
  },
  {
    id: 'earthImmortal',
    index: 9,
    name: 'Earth Immortal',
    stageNames: FOUR,
    stageBaseQi: 5_280_000_000_000,
    baseRate: 38_000_000,
    breakthroughChance: 0.012,
    lifespan: 940,
    skillCap: 99,
    stats: { hp: 13_400_000, attack: 473_000, accuracy: 1_120_000, evasion: 816_000, defense: 521_000, maxQi: 2_310_000 },
    flavor: 'The tribulation is survived and the world lets go. You are no longer its business.',
    tribulation: { bolts: 43, power: 486_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'heavenImmortal',
    index: 10,
    name: 'Heaven Immortal',
    stageNames: FOUR,
    stageBaseQi: 68_600_000_000_000,
    baseRate: 456_000_000,
    breakthroughChance: 0.012,
    lifespan: 1060,
    skillCap: 99,
    stats: { hp: 53_600_000, attack: 1_660_000, accuracy: 3_920_000, evasion: 2_860_000, defense: 1_980_000, maxQi: 8_780_000 },
    flavor: 'An immortal of the lower heavens, with a seat too low to be worth taking.',
    tribulation: { bolts: 48, power: 1_650_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'trueImmortal',
    index: 11,
    name: 'True Immortal',
    stageNames: FOUR,
    stageBaseQi: 892_000_000_000_000,
    baseRate: 5_470_000_000,
    breakthroughChance: 0.01,
    lifespan: 1180,
    skillCap: 99,
    stats: { hp: 214_000_000, attack: 5_810_000, accuracy: 13_700_000, evasion: 10_000_000, defense: 7_520_000, maxQi: 33_400_000 },
    flavor: 'The borrowed immortality is spent and what remains is your own.',
    tribulation: { bolts: 53, power: 5_610_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'goldenImmortal',
    index: 12,
    name: 'Golden Immortal',
    stageNames: FOUR,
    stageBaseQi: 11_600_000_000_000_000,
    baseRate: 65_600_000_000,
    breakthroughChance: 0.01,
    lifespan: 1300,
    skillCap: 99,
    stats: { hp: 856_000_000, attack: 20_300_000, accuracy: 48_000_000, evasion: 35_000_000, defense: 28_600_000, maxQi: 127_000_000 },
    flavor: 'Your dao is fixed. Nothing that happens to you can unmake it now.',
    tribulation: { bolts: 58, power: 19_100_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'immortalLord',
    index: 13,
    name: 'Immortal Lord',
    stageNames: FOUR,
    stageBaseQi: 151_000_000_000_000_000,
    baseRate: 787_000_000_000,
    breakthroughChance: 0.009,
    lifespan: 1420,
    skillCap: 99,
    stats: { hp: 3_420_000_000, attack: 71_100_000, accuracy: 168_000_000, evasion: 123_000_000, defense: 109_000_000, maxQi: 483_000_000 },
    flavor: 'Others cultivate toward you. It is not an honour so much as a weather pattern.',
    tribulation: { bolts: 63, power: 64_900_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'immortalKing',
    index: 14,
    name: 'Immortal King',
    stageNames: FOUR,
    stageBaseQi: 1_960_000_000_000_000_000,
    baseRate: 9_440_000_000_000,
    breakthroughChance: 0.008,
    lifespan: 1540,
    skillCap: 99,
    stats: { hp: 13_700_000_000, attack: 249_000_000, accuracy: 588_000_000, evasion: 431_000_000, defense: 414_000_000, maxQi: 1_840_000_000 },
    flavor: 'A domain answers to you, and answering is the only thing it can do.',
    tribulation: { bolts: 68, power: 221_000_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'immortalEmperor',
    index: 15,
    name: 'Immortal Emperor',
    stageNames: FOUR,
    stageBaseQi: 25_500_000_000_000_000_000,
    baseRate: 113_000_000_000_000,
    breakthroughChance: 0.007,
    lifespan: 1660,
    skillCap: 99,
    stats: { hp: 54_800_000_000, attack: 872_000_000, accuracy: 2_060_000_000, evasion: 1_510_000_000, defense: 1_570_000_000, maxQi: 6_990_000_000 },
    flavor: 'An age is named after you while you are still in it.',
    tribulation: { bolts: 73, power: 750_000_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'immortalVenerate',
    index: 16,
    name: 'Immortal Venerate',
    stageNames: FOUR,
    stageBaseQi: 332_000_000_000_000_000_000,
    baseRate: 1_360_000_000_000_000,
    breakthroughChance: 0.006,
    lifespan: 1780,
    skillCap: 99,
    stats: { hp: 219_000_000_000, attack: 3_050_000_000, accuracy: 7_210_000_000, evasion: 5_290_000_000, defense: 5_970_000_000, maxQi: 26_600_000_000 },
    flavor: 'The old ones stand when you enter, and they are older than the sky.',
    tribulation: { bolts: 78, power: 2_550_000_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
  {
    id: 'daoAncestor',
    index: 17,
    name: 'Dao Ancestor',
    stageNames: FOUR,
    stageBaseQi: 4.32e+21,
    baseRate: 16_300_000_000_000_000,
    breakthroughChance: 0.005,
    lifespan: 1900,
    skillCap: 99,
    stats: { hp: 876_000_000_000, attack: 10_700_000_000, accuracy: 25_200_000_000, evasion: 18_500_000_000, defense: 22_700_000_000, maxQi: 101_000_000_000 },
    flavor: 'Not a cultivator of the Dao. A thing the Dao is now partly made of.',
    tribulation: { bolts: 83, power: 8_670_000_000, heartDemon: true },
    daoRequirement: 9,
    immortal: true,
  },
];

// ── The pace of cultivation (docs/SPEC.md, "The pace of cultivation") ──────────────────────────
//
// Cultivation is slow, and the higher you go the slower: the first two realms go by in minutes, a
// stage of Core Formation takes a month of game time, a stage of Spirit Severing a year, and the
// immortal ranks years upon years. One game year is one real day, online or away.
//
// Each realm's stage requirement is set here rather than by hand: from how many game days an average
// stage should take (PACE_STAGE_DAYS), and the qi multiplier a well-built cultivator of a single
// spirit root has by then while meditating normally. That multiplier is the root (PACE_REF_ROOT: one
// root at purity 80) times everything else (PACE_REF_MULT: manual, abode, the bonuses of the realm;
// the test save at Spirit Severing measures 2.7). Every root beyond the first makes each stage take
// half as long again (data/roots.ts, rootPace). Seclusion is on top, and deliberately worth at most
// double (data/seclusion.ts). The rivals walk the same road on the same clock (engine/systems/rivals.ts).

/**
 * Game days an average stage of each realm takes a well-built single root; null keeps the realm as
 * written (scaled by EARLY_REALM_SCALE). Foundation's two days are four for a typical three roots.
 */
export const PACE_STAGE_DAYS: (number | null)[] = [null, null, 2, 30, 120, 360, 720, 1080, 1440, 1800, 2160, 2520, 2880, 3240, 3600, 4320, 5040, 5760];
/** What a single root at purity 80 is worth to cultivation speed (engine/systems/character.ts, rootMultiplier). */
export const PACE_REF_ROOT = 1.3;
/** The qi multiplier over a realm's base rate, besides the root, that the pace above assumes. */
export const PACE_REF_MULT = [0.75, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9];

/** A stage's requirement grows by this much per stage within a realm (stageRequirement). */
const STAGE_GROWTH = 0.35;

/**
 * The first two realms are the first hour of the game, and are sized for the newcomer most players
 * are: three roots, which cultivate at 0.42 of what the numbers above them were written for. A single
 * root goes through them twice as fast. (scripts/pacing-report.test.ts holds the first hours to it.)
 */
export const EARLY_REALM_SCALE = 0.42;

for (const r of REALMS) {
  const days = PACE_STAGE_DAYS[r.index];
  if (days === null || days === undefined) {
    r.stageBaseQi = Math.round(r.stageBaseQi * EARLY_REALM_SCALE);
    continue;
  }
  const n = r.stageNames.length;
  const averageStage = 1 + (STAGE_GROWTH * (n - 1)) / 2;
  r.stageBaseQi = Math.round((r.baseRate * PACE_REF_ROOT * PACE_REF_MULT[r.index] * days * DAY_REAL_SEC) / averageStage);
}

/**
 * The last rank the mortal world has. Crossing out of it is what ascension means; everything above
 * it is the immortal ladder.
 */
export const ASCENSION_REALM = 8;

/** How many ranks the mortal world holds: indices 0..8. */
export const MORTAL_REALMS = ASCENSION_REALM + 1;

/** The top of the whole ladder. */
export const FINAL_REALM = REALMS.length - 1;

/** True for the nine immortal ranks, which begin where the mortal road stops. */
export function isImmortalRealm(realm: number): boolean {
  return realm > ASCENSION_REALM;
}

/**
 * A mortal realm's grade: Body Tempering is Grade 1, Qi Refining Grade 2, up to Great Ascension at
 * Grade 9. The immortal ranks have no grade; their names are titles (Earth Immortal, Dao Ancestor).
 */
export function realmGrade(realm: number): number | null {
  return isImmortalRealm(realm) ? null : realm + 1;
}

/** A realm as the player reads it: "Grade 3 · Foundation Establishment", or an immortal's title. */
export function realmTitle(realm: number): string {
  // Past the last realm is still the last, never back to the first: a natal treasure tempered to
  // Dao Ancestor offered "Grade 1 · Body Tempering" next (El).
  const r = REALMS[Math.max(0, Math.min(REALMS.length - 1, Math.floor(realm) || 0))];
  const grade = realmGrade(r.index);
  return grade === null ? r.name : `Grade ${grade} · ${r.name}`;
}

export function stageRequirement(realm: number, stage: number): number {
  return Math.round(REALMS[realm].stageBaseQi * (1 + STAGE_GROWTH * stage));
}

export function realmStageName(realm: number, stage: number): string {
  const r = REALMS[realm] ?? REALMS[0];
  // Realms have different numbers of stages, so clamp rather than print "undefined" at a player.
  const name = r.stageNames[Math.max(0, Math.min(stage, r.stageNames.length - 1))];
  return `${realmTitle(r.index)}, ${name}`;
}

export const FOUNDATION_GRADES = [
  { id: 'cracked', name: 'Cracked Foundation', cultivationPct: -20, score: 0 },
  { id: 'flawed', name: 'Flawed Foundation', cultivationPct: -5, score: 5 },
  { id: 'standard', name: 'Standard Foundation', cultivationPct: 0, score: 12 },
  { id: 'perfect', name: 'Perfect Foundation', cultivationPct: 25, score: 20 },
  { id: 'heavenly', name: 'Heavenly Dao Foundation', cultivationPct: 50, score: 25 },
] as const;

export interface GradeDef {
  id: string;
  name: string;
  minScore: number;
  modifiers: Modifier[];
}

/** Golden Core grades, best first. */
export const CORE_GRADES: GradeDef[] = [
  { id: 'flawless', name: 'Flawless Golden Core', minScore: 95, modifiers: [{ key: 'cultivationPct', value: 40 }, { key: 'maxQiFlat', value: 300 }] },
  { id: 'grade1', name: '1st-Grade Golden Core', minScore: 85, modifiers: [{ key: 'cultivationPct', value: 30 }, { key: 'maxQiFlat', value: 200 }] },
  { id: 'grade2', name: '2nd-Grade Golden Core', minScore: 76, modifiers: [{ key: 'cultivationPct', value: 22 }, { key: 'maxQiFlat', value: 150 }] },
  { id: 'grade3', name: '3rd-Grade Golden Core', minScore: 67, modifiers: [{ key: 'cultivationPct', value: 15 }, { key: 'maxQiFlat', value: 110 }] },
  { id: 'grade4', name: '4th-Grade Golden Core', minScore: 58, modifiers: [{ key: 'cultivationPct', value: 10 }, { key: 'maxQiFlat', value: 80 }] },
  { id: 'grade5', name: '5th-Grade Golden Core', minScore: 49, modifiers: [{ key: 'cultivationPct', value: 5 }, { key: 'maxQiFlat', value: 50 }] },
  { id: 'grade6', name: '6th-Grade Golden Core', minScore: 40, modifiers: [{ key: 'maxQiFlat', value: 30 }] },
  { id: 'grade7', name: '7th-Grade Golden Core', minScore: 30, modifiers: [{ key: 'cultivationPct', value: -5 }, { key: 'maxQiFlat', value: 15 }] },
  { id: 'grade8', name: '8th-Grade Golden Core', minScore: 20, modifiers: [{ key: 'cultivationPct', value: -10 }] },
  { id: 'grade9', name: '9th-Grade Golden Core', minScore: -Infinity, modifiers: [{ key: 'cultivationPct', value: -20 }] },
];

export const SOUL_STRENGTHS: GradeDef[] = [
  { id: 'divine', name: 'Divine Nascent Soul', minScore: 85, modifiers: [{ key: 'soulDefenseFlat', value: 60 }, { key: 'maxHpPct', value: 20 }, { key: 'heartDemonResist', value: 10 }] },
  { id: 'radiant', name: 'Radiant Nascent Soul', minScore: 65, modifiers: [{ key: 'soulDefenseFlat', value: 35 }, { key: 'maxHpPct', value: 12 }] },
  { id: 'stable', name: 'Stable Nascent Soul', minScore: 40, modifiers: [{ key: 'soulDefenseFlat', value: 15 }, { key: 'maxHpPct', value: 5 }] },
  { id: 'frail', name: 'Frail Nascent Soul', minScore: -Infinity, modifiers: [{ key: 'maxHpPct', value: -5 }, { key: 'cultivationPct', value: -10 }] },
];

export function gradeForScore(grades: GradeDef[], score: number): GradeDef {
  return grades.find((g) => score >= g.minScore) ?? grades[grades.length - 1];
}

/**
 * The flat combat bonuses a realm's own numbers would leave behind, and the stat each follows. A
 * +70 Qi shield was a great deal at Nascent Soul and nothing four realms later; whatever grants
 * one by a realm (a treasure, a shield talisman) grows it with yours from there.
 */
const GROWS_WITH: Record<string, 'hp' | 'defense' | 'evasion' | 'accuracy'> = {
  hpRegenFlat: 'hp',
  qiShieldFlat: 'defense',
  physiqueFlat: 'defense',
  soulDefenseFlat: 'defense',
  evasionFlat: 'evasion',
  accuracyFlat: 'accuracy',
};

/** How much a flat bonus made for one realm is worth at another, by the stat it follows. */
export function statGrowth(key: string, fromRealm: number, toRealm: number): number {
  const stat = GROWS_WITH[key];
  if (!stat || toRealm <= fromRealm) return 1;
  const own = REALMS[fromRealm].stats[stat];
  return own > 0 ? REALMS[Math.min(REALMS.length - 1, toRealm)].stats[stat] / own : 1;
}
