import { stageRequirement } from './realms';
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
  { id: 'cycles', name: 'Circulate the Heavens', stat: 'cycles', target: (r) => 60 + 20 * r, description: (n) => `Complete ${n} qi cycles.` },
  { id: 'resonance', name: 'Harmony of the Meridians', stat: 'resonances', target: (r) => 30 + 10 * r, description: (n) => `Resonate with ${n} acupoints while guiding qi.` },
  { id: 'kills', name: 'Cull the Wilds', stat: 'kills', target: (r) => 40 + 10 * r, description: (n) => `Defeat ${n} enemies.` },
  { id: 'crafts', name: 'Diligent Hands', stat: 'skillActions', target: (r) => 80 + 20 * r, description: (n) => `Complete ${n} gathering or alchemy actions.` },
  { id: 'insight', name: 'Seek the Dao', stat: 'insightGained', target: (r) => 150 * (r + 1) * (r + 1), description: (n) => `Gain ${n.toLocaleString()} Dao insight.` },
  { id: 'qi', name: 'Gather Heaven’s Qi', stat: 'qiCultivated', target: (r) => Math.round(stageRequirement(r, 4) * 3), description: (n) => `Cultivate ${n.toLocaleString()} qi.` },
];

export const DAILY_TASK_COUNT = 3;

export function dailyReward(realm: number): { spiritStones: number; items: ItemQty[] } {
  const pill = ['qi_gathering_pill', 'base_consolidation_pill', 'purity_refining_pill', 'thunder_warding_pill', 'heart_calming_pill'][Math.min(realm, 4)];
  return { spiritStones: 30 * Math.pow(4, realm), items: [{ itemId: pill, qty: realm === 0 ? 3 : 1 }] };
}

export const DAILY_FORTUNE_RANGE = 15;
