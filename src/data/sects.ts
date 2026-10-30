import { RANK, VALENCE } from './palette';
import type { Modifier, RootGrade } from './types';

// Sects, ranks, treasuries and scripture pavilions. See docs/SPEC.md (M4) §2.

export type Alignment = 'righteous' | 'neutral' | 'demonic';

export interface ShopEntry {
  itemId: string;
  qty?: number;
  cost: number;
  rank: number;
}

export interface SectDef {
  id: string;
  name: string;
  icon: string;
  alignment: Alignment;
  motto: string;
  description: string;
  specialty: string;
  /** Base bonus, multiplied by the rank multiplier. */
  modifiers: { key: Modifier['key']; value: number }[];
  karmaMin?: number;
  karmaMax?: number;
  /** Karma change per completed mission. */
  missionKarma: number;
  treasury: ShopEntry[];
  library: ShopEntry[];
}

export const SECT_RANKS = [
  { name: 'Servant', contribution: 0, realm: 0, mult: 1, stipend: 1 },
  { name: 'Outer Disciple', contribution: 200, realm: 0, mult: 1.4, stipend: 2 },
  { name: 'Inner Disciple', contribution: 1000, realm: 1, mult: 1.8, stipend: 3 },
  { name: 'Core Disciple', contribution: 5000, realm: 2, mult: 2.2, stipend: 4 },
  { name: 'Elder', contribution: 25000, realm: 3, mult: 2.6, stipend: 5 },
  { name: 'Grand Elder', contribution: 120000, realm: 4, mult: 3, stipend: 6 },
  // Past Nascent Soul (the Sects pass, 2026-10-18): the ladder ended at Grand Elder and a late
  // cultivator's sect had nothing left to give. Each step asks about the same effort the last did,
  // since a mission pays more the higher your realm.
  { name: 'Supreme Elder', contribution: 350000, realm: 7, mult: 3.4, stipend: 7 },
  { name: 'Sect Protector', contribution: 750000, realm: 10, mult: 3.8, stipend: 8 },
  { name: 'Sect Ancestor', contribution: 1300000, realm: 13, mult: 4.2, stipend: 9 },
];

/** The rank a sect's founding inheritance opens to (data/supremeArts.ts, `sect`): Supreme Elder. */
export const SECT_INHERITANCE_RANK = 6;
/** What the founder's inheritance asks in contribution, beside its stones and cores. */
export const SECT_INHERITANCE_CONTRIBUTION = 150_000;

/**
 * The sect's tournaments, by rank (Roadmap stage 3, a player's suggestion): the Outer every day,
 * the Inner each week once you are an Inner Disciple, the Elder each month once you are a Core
 * Disciple. Each is longer and pays more; the Elder's last bout is against one of the sect's own
 * elders (data/sectElders.ts), who comes down to test the finalists.
 */
export type TournamentTier = 'outer' | 'inner' | 'elder';
export interface TournamentDef {
  id: TournamentTier;
  name: string;
  /** The sect rank (an index into SECT_RANKS) it opens at. */
  rank: number;
  every: 'day' | 'week' | 'month';
  /** Bouts against the rivals nearest you; the Elder adds one against an elder. */
  rivals: number;
  elder: boolean;
  /** What each win pays, times the Outer's. */
  mult: number;
}
export const TOURNAMENTS: TournamentDef[] = [
  { id: 'outer', name: 'Outer Tournament', rank: 0, every: 'day', rivals: 3, elder: false, mult: 1 },
  { id: 'inner', name: 'Inner Tournament', rank: 2, every: 'week', rivals: 4, elder: false, mult: 2 },
  { id: 'elder', name: 'Elder Tournament', rank: 3, every: 'month', rivals: 4, elder: true, mult: 4 },
];
export const TOURNAMENT_BY_ID: Record<TournamentTier, TournamentDef> = Object.fromEntries(TOURNAMENTS.map((t) => [t.id, t])) as Record<TournamentTier, TournamentDef>;

export const SECT_JOIN_REALM = 1;
export const LEAVE_SECT_KARMA = -10;
export const MISSION_SLOTS = 3;
export const MISSION_REROLL_COST = 20;
/**
 * How long an abandoned mission's place stays empty (real ms). Abandoning was free and instant, so a
 * player could turn the whole board over for nothing and the paid New Board was pointless. Now it
 * is still free, but the next mission takes an hour to be posted; New Board is the way to have one
 * now.
 */
export const MISSION_REPOST_MS = 60 * 60 * 1000;
export const STIPEND_BASE = 20;
export const TOURNAMENT_ROUNDS = 3;

export function entranceRank(grade: RootGrade): number {
  if (grade === 'heavenly') return 2;
  if (grade === 'mixed' || grade === 'pseudo') return 0;
  return 1;
}

export const COMMON_TREASURY: ShopEntry[] = [
  { itemId: 'base_consolidation_pill', cost: 60, rank: 0 },
  { itemId: 'meridian_mending_pill', cost: 90, rank: 0 },
  { itemId: 'dao_enlightenment_tea', cost: 150, rank: 1 },
  { itemId: 'purity_refining_pill', cost: 300, rank: 2 },
  { itemId: 'thunder_warding_pill', cost: 600, rank: 2 },
  { itemId: 'meridian_breaking_pill', cost: 1200, rank: 3 },
  { itemId: 'stele_rubbing', cost: 2500, rank: 3 },
  { itemId: 'core_condensing_pill', cost: 5000, rank: 3 },
  { itemId: 'gate_piercing_pill', cost: 4000, rank: 4 },
  { itemId: 'soul_condensation_pill', cost: 20000, rank: 4 },
  // The late treasury (the Sects pass, approved 2026-10-29): past Grand Elder the shelves were bare,
  // and a Sect Ancestor's contribution had nothing left to buy.
  // Only what no market and no travelling merchant carries (engine/merchants.test.ts).
  { itemId: 'spirit_severing_pill', cost: 15000, rank: 5 },
  { itemId: 'lingzhi_longevity_pill', cost: 4000, rank: 5 },
  { itemId: 'sky_mending_stone', cost: 6000, rank: 5 },
  { itemId: 'hg_8_pill', cost: 8000, rank: 6 },
  { itemId: 'nine_leaf_fortune_pill', cost: 3500, rank: 6 },
  { itemId: 'spirit_shard', cost: 9000, rank: 6 },
  { itemId: 'star_marrow', cost: 12000, rank: 6 },
  { itemId: 'ascendant_marrow', cost: 18000, rank: 7 },
  { itemId: 'gate_sundering_pill', cost: 19000, rank: 7 },
  { itemId: 'beast_core_5', cost: 25000, rank: 7 },
  { itemId: 'starlight_nectar', cost: 9000, rank: 8 },
  { itemId: 'immortal_peach_nectar', cost: 16000, rank: 8 },
  { itemId: 'starfall_core', cost: 18000, rank: 8 },
];

export const SECTS: SectDef[] = [
  {
    id: 'azureCloud', name: 'Azure Cloud Sword Sect', icon: '🗡️', alignment: 'righteous',
    motto: 'One sword, one heart, one Dao.',
    description: 'The foremost righteous sword sect. Its disciples guard the foothills below its floating peaks.',
    specialty: 'Swords & sword techniques',
    modifiers: [{ key: 'swordIntentGainPct', value: 20 }, { key: 'attackPct', value: 5 }],
    karmaMin: -20, missionKarma: 1,
    treasury: [
      { itemId: 'iron_sword', cost: 80, rank: 0 },
      { itemId: 'azure_steel_sword', cost: 400, rank: 1 },
      { itemId: 'flamesteel_sword', cost: 1500, rank: 2 },
      { itemId: 'star_iron_sword', cost: 9000, rank: 4 },
    ],
    library: [
      { itemId: 'tech_sword_crescent', cost: 500, rank: 1 },
      { itemId: 'manual_golden_edge', cost: 800, rank: 1 },
      { itemId: 'tech_flowing_water', cost: 1500, rank: 2 },
      { itemId: 'tech_ten_thousand', cost: 6000, rank: 3 },
    ],
  },
  {
    id: 'hundredPills', name: 'Hundred Pills Valley', icon: '⚗️', alignment: 'neutral',
    motto: 'Every life is a recipe.',
    description: 'Alchemists who sell to righteous and demonic alike. Their furnaces never go cold.',
    specialty: 'Furnaces, flames & pills',
    modifiers: [{ key: 'craftQualityFlat', value: 5 }, { key: 'toxicityThreshold', value: 10 }],
    missionKarma: 0,
    treasury: [
      { itemId: 'bronze_furnace', cost: 120, rank: 0 },
      { itemId: 'jade_furnace', cost: 900, rank: 1 },
      { itemId: 'earth_fire_seed', cost: 2500, rank: 2 },
      { itemId: 'purple_gold_furnace', cost: 5000, rank: 3 },
      { itemId: 'salamander_flame', cost: 12000, rank: 4 },
    ],
    library: [
      { itemId: 'tech_fire_bolt', cost: 300, rank: 0 },
      { itemId: 'tech_earth_spike', cost: 600, rank: 1 },
      { itemId: 'manual_blazing_sun', cost: 800, rank: 1 },
      { itemId: 'manual_nine_suns', cost: 12000, rank: 4 },
    ],
  },
  {
    id: 'myriadBeast', name: 'Myriad Beast Mountain', icon: '🐍', alignment: 'neutral',
    motto: 'The beast does not lie.',
    description: 'Beast tamers and gu breeders who live among the creatures others hunt.',
    specialty: 'Beast cores & poison arts',
    modifiers: [{ key: 'lootChancePct', value: 10 }, { key: 'maxHpPct', value: 5 }],
    missionKarma: 0,
    treasury: [
      { itemId: 'beast_core_1', cost: 80, rank: 0 },
      { itemId: 'beast_core_2', cost: 350, rank: 1 },
      { itemId: 'beast_core_3', cost: 1500, rank: 3 },
      { itemId: 'forging_golden_blood', cost: 15000, rank: 4 },
    ],
    library: [
      { itemId: 'tech_venom_palm', cost: 300, rank: 0 },
      { itemId: 'tech_miasma_cloud', cost: 1500, rank: 2 },
      { itemId: 'tech_corrosive_gu', cost: 1800, rank: 2 },
      { itemId: 'tech_venom_burst', cost: 9000, rank: 4 },
    ],
  },
  {
    id: 'heavenlyThunder', name: 'Heavenly Thunder Monastery', icon: '⚡', alignment: 'righteous',
    motto: 'Endure heaven, and heaven yields.',
    description: 'Warrior monks who temper their bodies beneath the lightning of Frostpeak.',
    specialty: 'Body arts & thunder',
    modifiers: [{ key: 'tribulationResistPct', value: 8 }, { key: 'physiqueFlat', value: 10 }, { key: 'heartDemonResist', value: 5 }],
    karmaMin: -20, missionKarma: 1,
    treasury: [
      { itemId: 'lightning_warding_talisman', cost: 300, rank: 1 },
      { itemId: 'tiger_bone_gauntlets', cost: 400, rank: 1 },
      { itemId: 'thunderwood_charm', cost: 2000, rank: 2 },
      { itemId: 'forging_thunder_body', cost: 8000, rank: 3 },
    ],
    library: [
      { itemId: 'tech_bronze_skin', cost: 300, rank: 0 },
      { itemId: 'tech_blood_surge', cost: 1000, rank: 1 },
      { itemId: 'manual_iron_mountain', cost: 800, rank: 1 },
      { itemId: 'tech_vajra', cost: 6000, rank: 3 },
      { itemId: 'manual_mountain_sea', cost: 12000, rank: 4 },
    ],
  },
  {
    id: 'nineStar', name: 'Nine Star Formation Pavilion', icon: '🔯', alignment: 'neutral',
    motto: 'Heaven and earth are an array.',
    description: 'Formation masters whose pavilion no army has ever found, let alone breached.',
    specialty: 'Formations & array arts',
    modifiers: [{ key: 'insightPct', value: 8 }, { key: 'craftQualityFlat', value: 3 }],
    missionKarma: 0,
    treasury: [
      { itemId: 'jade_array_flag', cost: 40, rank: 0 },
      { itemId: 'disc_stabilizing', cost: 400, rank: 1 },
      { itemId: 'disc_spiritGathering', cost: 1500, rank: 2 },
      { itemId: 'disc_tribulationWarding', cost: 4000, rank: 3 },
      { itemId: 'disc_heavensFavour', cost: 20000, rank: 4 },
    ],
    library: [
      { itemId: 'tech_trapping_array', cost: 400, rank: 0 },
      { itemId: 'manual_flowing_river', cost: 800, rank: 1 },
      { itemId: 'tech_sword_qi_array', cost: 2000, rank: 2 },
      { itemId: 'tech_heaven_locking', cost: 5000, rank: 3 },
      { itemId: 'manual_frozen_heart', cost: 12000, rank: 4 },
    ],
  },
  {
    id: 'bloodMoon', name: 'Blood Moon Palace', icon: '🌑', alignment: 'demonic',
    motto: 'Take, or be taken.',
    description: 'The strongest demonic sect. Power without restraint, and a price paid in karma.',
    specialty: 'Soul arts & blood',
    modifiers: [{ key: 'attackPct', value: 8 }, { key: 'lifestealPct', value: 3 }, { key: 'cultivationPct', value: 5 }],
    karmaMax: 20, missionKarma: -2,
    treasury: [
      { itemId: 'blood_essence', cost: 60, rank: 0 },
      { itemId: 'soul_essence', cost: 120, rank: 1 },
      { itemId: 'burning_blood_pill', cost: 300, rank: 1 },
      { itemId: 'forging_golden_blood', cost: 12000, rank: 3 },
      { itemId: 'tech_soul_execution', cost: 10000, rank: 4 },
    ],
    library: [
      { itemId: 'tech_soul_needle', cost: 300, rank: 0 },
      { itemId: 'tech_blood_surge', cost: 900, rank: 1 },
      { itemId: 'tech_mind_shatter', cost: 1200, rank: 1 },
      { itemId: 'tech_soul_ward', cost: 1800, rank: 2 },
      { itemId: 'manual_frozen_heart', cost: 9000, rank: 3 },
    ],
  },
];

export const SECT_BY_ID: Record<string, SectDef> = Object.fromEntries(SECTS.map((s) => [s.id, s]));

export function alignmentOf(karma: number): Alignment {
  if (karma >= 30) return 'righteous';
  if (karma <= -30) return 'demonic';
  return 'neutral';
}

/**
 * Alignment is a category, not a ladder - demonic is not worse than righteous, it is a different
 * road. It still draws from the shared colours rather than picking its own.
 */
export const ALIGNMENT_INFO: Record<Alignment, { name: string; color: string }> = {
  righteous: { name: 'Righteous', color: RANK[3] },
  neutral: { name: 'Neutral', color: VALENCE.neutral },
  demonic: { name: 'Demonic', color: VALENCE.hostile },
};
