// Qi circulation: acupoints on a body map, routes through them, and pacing. See docs/M1_SPEC.md §3 and M1_5_SPEC.md §1.
import type { Modifier } from './types';

export interface AcupointDef {
  id: string;
  name: string;
  meaning: string;
  /** Body map coordinates in a 200 × 360 viewBox. */
  x: number;
  y: number;
}

export interface RouteDef {
  id: string;
  name: string;
  realmReq: number;
  points: string[];
  yield: number;
  stability: number;
  turbulence: number;
  description: string;
}

export type PaceId = 'gentle' | 'steady' | 'forceful';

export interface PaceDef {
  id: PaceId;
  name: string;
  speed: number;
  stability: number;
  turbulence: number;
  purity: number;
  description: string;
}

const points: AcupointDef[] = [
  { id: 'qihai', name: 'Qihai', meaning: 'Sea of Qi, the lower dantian', x: 100, y: 196 },
  { id: 'huiyin', name: 'Huiyin', meaning: 'Meeting of Yin', x: 100, y: 234 },
  { id: 'mingmen', name: 'Mingmen', meaning: 'Gate of Life', x: 122, y: 192 },
  { id: 'jiaji', name: 'Jiaji', meaning: 'Spinal Pass', x: 124, y: 142 },
  { id: 'dazhui', name: 'Dazhui', meaning: 'Great Vertebra', x: 116, y: 94 },
  { id: 'baihui', name: 'Baihui', meaning: 'Hundred Convergences', x: 100, y: 20 },
  { id: 'yintang', name: 'Yintang', meaning: 'Hall of Impression', x: 100, y: 44 },
  { id: 'tiantu', name: 'Tiantu', meaning: 'Heaven’s Chimney', x: 100, y: 100 },
  { id: 'tanzhong', name: 'Tanzhong', meaning: 'Chest Center', x: 86, y: 132 },
  { id: 'zhongwan', name: 'Zhongwan', meaning: 'Middle Cavity', x: 92, y: 162 },
  { id: 'jianjing_l', name: 'Jianjing (L)', meaning: 'Shoulder Well', x: 64, y: 92 },
  { id: 'jianjing_r', name: 'Jianjing (R)', meaning: 'Shoulder Well', x: 136, y: 92 },
  { id: 'quchi_l', name: 'Quchi (L)', meaning: 'Pool at the Bend', x: 48, y: 158 },
  { id: 'quchi_r', name: 'Quchi (R)', meaning: 'Pool at the Bend', x: 152, y: 158 },
  { id: 'laogong_l', name: 'Laogong (L)', meaning: 'Palace of Toil', x: 38, y: 218 },
  { id: 'laogong_r', name: 'Laogong (R)', meaning: 'Palace of Toil', x: 162, y: 218 },
  { id: 'daimai_l', name: 'Daimai (L)', meaning: 'Girdle Vessel', x: 74, y: 190 },
  { id: 'daimai_r', name: 'Daimai (R)', meaning: 'Girdle Vessel', x: 126, y: 172 },
  { id: 'huantiao_l', name: 'Huantiao (L)', meaning: 'Jumping Circle', x: 80, y: 244 },
  { id: 'huantiao_r', name: 'Huantiao (R)', meaning: 'Jumping Circle', x: 120, y: 244 },
  { id: 'zusanli_l', name: 'Zusanli (L)', meaning: 'Leg Three Miles', x: 82, y: 300 },
  { id: 'zusanli_r', name: 'Zusanli (R)', meaning: 'Leg Three Miles', x: 118, y: 300 },
  { id: 'yongquan_l', name: 'Yongquan (L)', meaning: 'Bubbling Spring', x: 80, y: 350 },
  { id: 'yongquan_r', name: 'Yongquan (R)', meaning: 'Bubbling Spring', x: 120, y: 350 },
];

export const ACUPOINTS: Record<string, AcupointDef> = Object.fromEntries(points.map((p) => [p.id, p]));

export const ROUTES: RouteDef[] = [
  {
    id: 'microcosmic',
    name: 'Microcosmic Orbit',
    realmReq: 0,
    points: ['qihai', 'huiyin', 'mingmen', 'jiaji', 'dazhui', 'baihui', 'yintang', 'tanzhong'],
    yield: 1,
    stability: 1,
    turbulence: 1,
    description: 'The Small Heavenly Circuit: up the Governing Vessel, down the Conception Vessel. Every cultivator’s first lap.',
  },
  {
    id: 'twelveMeridians',
    name: 'Twelve Primary Meridians',
    realmReq: 1,
    points: ['qihai', 'zusanli_l', 'yongquan_l', 'huiyin', 'yongquan_r', 'zusanli_r', 'mingmen', 'dazhui', 'laogong_r', 'baihui', 'laogong_l', 'tanzhong'],
    yield: 1.35,
    stability: 0.9,
    turbulence: 1.3,
    description: 'Qi floods the limbs through the twelve regular channels. Richer, but harder to hold steady.',
  },
  {
    id: 'eightVessels',
    name: 'Eight Extraordinary Vessels',
    realmReq: 2,
    points: ['qihai', 'huiyin', 'yongquan_l', 'zusanli_l', 'daimai_l', 'jianjing_l', 'laogong_l', 'yintang', 'baihui', 'laogong_r', 'jianjing_r', 'daimai_r', 'zusanli_r', 'yongquan_r', 'mingmen', 'tanzhong'],
    yield: 1.7,
    stability: 0.85,
    turbulence: 1.6,
    description: 'The reservoirs beneath the channels. Only a built foundation can bear their pressure.',
  },
  {
    id: 'macrocosmic',
    name: 'Macrocosmic Orbit',
    realmReq: 3,
    points: ['qihai', 'huiyin', 'huantiao_l', 'zusanli_l', 'yongquan_l', 'yongquan_r', 'zusanli_r', 'huantiao_r', 'mingmen', 'jiaji', 'dazhui', 'jianjing_r', 'quchi_r', 'laogong_r', 'baihui', 'yintang', 'laogong_l', 'quchi_l', 'jianjing_l', 'tiantu', 'tanzhong', 'zhongwan', 'daimai_l', 'daimai_r'],
    yield: 2.2,
    stability: 0.8,
    turbulence: 2,
    description: 'The Grand Heavenly Circuit, the whole body as one river around a golden core.',
  },
];

export const PACES: Record<PaceId, PaceDef> = {
  gentle: { id: 'gentle', name: 'Gentle', speed: 0.75, stability: 1.3, turbulence: 0.4, purity: 0.3, description: 'Slow, careful laps. Purifies qi and steadies the base.' },
  steady: { id: 'steady', name: 'Steady', speed: 1, stability: 1, turbulence: 1, purity: 0.1, description: 'The balanced rhythm most masters teach.' },
  forceful: { id: 'forceful', name: 'Forceful', speed: 1.5, stability: 0.6, turbulence: 3, purity: -0.4, description: 'Drive qi hard for speed. Muddies purity and courts deviation.' },
};

export const CYCLE_BASE_SEC = 4;
/** Fraction of a segment on either side of an acupoint in which Guide resonates. */
export const RESONANCE_WINDOW = 0.12;
export const RESONANCE_BONUS = 0.08;
export const RESONANCE_MAX = 0.48;
export const RESONANCE_TURBULENCE = -2;
export const RESONANCE_PURITY = 0.15;
export const MISGUIDE_TURBULENCE = 3;
export const TURBULENCE_DECAY_PER_SEC = 0.35;
export const TURBULENCE_WARNING = 60;
/** Opening a minor acupoint costs this fraction of the first-level requirement of the realm that introduces it… */
export const ACUPOINT_COST_FRACTION = 0.6;
/** …increased by this much for every minor acupoint already opened. */
export const ACUPOINT_COST_ESCALATION = 0.1;

const HEAD: Modifier[] = [{ key: 'insightPct', value: 2 }];
const GATES: Modifier[] = [{ key: 'stabilityPct', value: 2 }];
const TRUNK: Modifier[] = [{ key: 'cultivationPct', value: 1 }];
const ARM: Modifier[] = [{ key: 'attackPct', value: 1 }];
const LEG: Modifier[] = [{ key: 'maxHpPct', value: 1.5 }];

/** Permanent benefit of each opened minor acupoint (Qihai is open from birth and grants nothing extra). */
export const MINOR_BENEFITS: Record<string, Modifier[]> = {
  baihui: HEAD, yintang: HEAD,
  huiyin: GATES, mingmen: GATES, jiaji: GATES, dazhui: GATES,
  tiantu: TRUNK, tanzhong: TRUNK, zhongwan: TRUNK, daimai_l: TRUNK, daimai_r: TRUNK,
  jianjing_l: ARM, jianjing_r: ARM, quchi_l: ARM, quchi_r: ARM, laogong_l: ARM, laogong_r: ARM,
  huantiao_l: LEG, huantiao_r: LEG, zusanli_l: LEG, zusanli_r: LEG, yongquan_l: LEG, yongquan_r: LEG,
};

export interface MajorAcupointDef {
  id: string;
  name: string;
  meaning: string;
  realmReq: number;
  requiresMinor: string[];
  requiresMajor: string[];
  /** Pressure needed = costMult × first-level requirement of realmReq. */
  costMult: number;
  baseChance: number;
  modifiers: Modifier[];
  positions: { x: number; y: number }[];
}

/** The Eight Heavenly Gates. */
export const MAJOR_ACUPOINTS: MajorAcupointDef[] = [
  { id: 'weilu', name: 'Weilu Pass', meaning: 'The Tailbone Pass, first of the Three Passes', realmReq: 1, requiresMinor: ['huiyin', 'mingmen'], requiresMajor: [], costMult: 12, baseChance: 0.12, modifiers: [{ key: 'stabilityPct', value: 15 }, { key: 'turbulenceDecayPct', value: 10 }], positions: [{ x: 110, y: 250 }] },
  { id: 'shenque', name: 'Shenque Gate', meaning: 'The Spirit Gate at the navel', realmReq: 1, requiresMinor: ['zhongwan', 'daimai_l', 'daimai_r'], requiresMajor: [], costMult: 12, baseChance: 0.12, modifiers: [{ key: 'cultivationPct', value: 12 }], positions: [{ x: 100, y: 178 }] },
  { id: 'jiangPalace', name: 'Jiang Palace', meaning: 'The Crimson Palace, the middle dantian', realmReq: 2, requiresMinor: ['tanzhong', 'tiantu'], requiresMajor: [], costMult: 12, baseChance: 0.1, modifiers: [{ key: 'maxHpPct', value: 10 }, { key: 'maxQiFlat', value: 150 }], positions: [{ x: 108, y: 118 }] },
  { id: 'yuzhen', name: 'Yuzhen Pass', meaning: 'The Jade Pillow Pass at the base of the skull', realmReq: 2, requiresMinor: ['dazhui', 'jiaji'], requiresMajor: [], costMult: 12, baseChance: 0.1, modifiers: [{ key: 'turbulenceDecayPct', value: 30 }, { key: 'purityCapFlat', value: 5 }], positions: [{ x: 116, y: 62 }] },
  { id: 'heavenPalms', name: 'Heavenly Palm Gates', meaning: 'Twin gates in the palms, where qi meets the world', realmReq: 2, requiresMinor: ['laogong_l', 'laogong_r', 'quchi_l', 'quchi_r'], requiresMajor: [], costMult: 14, baseChance: 0.1, modifiers: [{ key: 'attackPct', value: 12 }, { key: 'attackSpeedPct', value: 6 }], positions: [{ x: 34, y: 238 }, { x: 166, y: 238 }] },
  { id: 'rootedSprings', name: 'Rooted Spring Gates', meaning: 'Twin gates that root the body to the earth', realmReq: 2, requiresMinor: ['yongquan_l', 'yongquan_r', 'zusanli_l', 'zusanli_r', 'huantiao_l', 'huantiao_r'], requiresMajor: [], costMult: 14, baseChance: 0.1, modifiers: [{ key: 'maxHpPct', value: 12 }, { key: 'physiqueFlat', value: 15 }], positions: [{ x: 76, y: 326 }, { x: 124, y: 326 }] },
  { id: 'niwan', name: 'Niwan Palace', meaning: 'The Mud Pill Palace, the upper dantian', realmReq: 3, requiresMinor: ['baihui', 'yintang'], requiresMajor: ['yuzhen'], costMult: 16, baseChance: 0.08, modifiers: [{ key: 'insightPct', value: 25 }, { key: 'heartDemonResist', value: 15 }], positions: [{ x: 84, y: 30 }] },
  { id: 'primordial', name: 'Primordial Dantian Gate', meaning: 'The gate before birth. Legends say only the heaven-chosen open it.', realmReq: 4, requiresMinor: [], requiresMajor: ['weilu', 'shenque', 'jiangPalace', 'yuzhen', 'heavenPalms', 'rootedSprings', 'niwan'], costMult: 40, baseChance: 0.06, modifiers: [{ key: 'cultivationPct', value: 30 }, { key: 'breakthroughChance', value: 5 }, { key: 'luckFlat', value: 10 }], positions: [{ x: 100, y: 212 }] },
];

/** Share of each lap's qi diverted into a Heavenly Gate assault. */
export const ASSAULT_DIVERT = 0.35;
export const BREACH_MIN_CHANCE = 0.01;
export const BREACH_MAX_CHANCE = 0.6;
export const BREACH_FAIL_PRESSURE_KEPT = 0.4;
export const BREACH_FAIL_TURBULENCE = 40;
export const INNATE_TALENT_MULT = 1.25;

/** The realm tier of an acupoint = the earliest route that uses it. */
export function acupointTier(pointId: string): number {
  return Math.min(...ROUTES.filter((r) => r.points.includes(pointId)).map((r) => r.realmReq));
}
