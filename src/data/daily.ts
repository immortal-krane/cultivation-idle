import { amount } from '../engine/numText';
import { REALMS, stageRequirement } from './realms';
import type { ItemQty } from './types';

/** Stats counters that daily tasks measure (see engine addStat calls). */
export type DailyStat = 'cycles' | 'resonances' | 'kills' | 'skillActions' | 'insightGained' | 'qiCultivated';

export interface DailyTaskDef {
  id: string;
  name: string;
  description: (target: number) => string;
  stat: DailyStat;
  target: (realm: number) => number;
}

export const DAILY_TASKS: DailyTaskDef[] = [
  { id: 'cycles', name: 'Circulate the Heavens', stat: 'cycles', target: () => 60, description: (n) => `Complete ${n} qi cycles.` },
  { id: 'resonance', name: 'Harmony of the Meridians', stat: 'resonances', target: () => 30, description: (n) => `Resonate with ${n} acupoints while guiding qi.` },
  { id: 'kills', name: 'Cull the Wilds', stat: 'kills', target: () => 40, description: (n) => `Defeat ${n} enemies.` },
  { id: 'crafts', name: 'Diligent Hands', stat: 'skillActions', target: () => 80, description: (n) => `Complete ${n} profession actions.` },
  // Match the base contemplation rate. Qi is capped at one hour of base production.
  { id: 'insight', name: 'Seek the Dao', stat: 'insightGained', target: (r) => 150 * (r + 1), description: (n) => `Gain ${amount(n)} Dao insight.` },
  { id: 'qi', name: 'Gather Heaven’s Qi', stat: 'qiCultivated', target: (r) => Math.round(Math.min(stageRequirement(r, 4) * 3, REALMS[r].baseRate * 3600)), description: (n) => `Cultivate ${amount(n)} qi.` },
];

export const DAILY_TASK_COUNT = 3;

/**
 * The day's pill, by realm. It stopped at the Heart-Calming Pill from Nascent Soul to the end (review
 * F48); past it, a pill of the realm's own that helps the day's work (insight, then cultivation and
 * insight) without standing in for what a breakthrough asks you to make (roadmap stage 47).
 */
const DAILY_PILLS: [fromRealm: number, itemId: string][] = [
  [0, 'qi_gathering_pill'],
  [1, 'base_consolidation_pill'],
  [2, 'purity_refining_pill'],
  [3, 'thunder_warding_pill'],
  [4, 'heart_calming_pill'],
  [5, 'bodhi_insight_pill'],
  [8, 'cloudsea_marrow_pill'],
  [12, 'heaven_dao_pill'],
];

export function dailyPill(realm: number): string {
  return DAILY_PILLS.findLast(([from]) => realm >= from)![1];
}

export function dailyReward(realm: number): { spiritStones: number; items: ItemQty[] } {
  const pill = dailyPill(realm);
  return { spiritStones: 30 * Math.pow(4, realm), items: [{ itemId: pill, qty: realm === 0 ? 3 : 1 }] };
}

export const DAILY_FORTUNE_RANGE = 15;
