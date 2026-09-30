import type { Modifier } from './types';

// Divination: star mansions. See docs/SPEC.md (M6) §4.

export interface MansionDef {
  id: string;
  name: string;
  glyph: string;
  level: number;
  perRank: Modifier[];
}

export interface ConstellationDef {
  id: string;
  name: string;
  icon: string;
  direction: string;
  mansions: MansionDef[];
  description: string;
}

export const CONSTELLATIONS: ConstellationDef[] = [
  {
    id: 'azureDragon', name: 'Azure Dragon', icon: '🐲', direction: 'East · Spring · Wood', description: 'The stars of growth and awakening.',
    mansions: [
      { id: 'horn', name: 'Horn', glyph: '角', level: 1, perRank: [{ key: 'cultivationPct', value: 1.5 }] },
      { id: 'neck', name: 'Neck', glyph: '亢', level: 5, perRank: [{ key: 'gatherYieldPct', value: 2 }] },
      { id: 'root', name: 'Root', glyph: '氐', level: 10, perRank: [{ key: 'farmingSpeedPct', value: 4 }] },
      { id: 'heart', name: 'Heart', glyph: '心', level: 15, perRank: [{ key: 'insightPct', value: 2 }] },
    ],
  },
  {
    id: 'vermilionBird', name: 'Vermilion Bird', icon: '🐦‍🔥', direction: 'South · Summer · Fire', description: 'The stars of flame, craft and ferocity.',
    mansions: [
      { id: 'well', name: 'Well', glyph: '井', level: 20, perRank: [{ key: 'craftQualityFlat', value: 1 }] },
      { id: 'ghost', name: 'Ghost', glyph: '鬼', level: 25, perRank: [{ key: 'attackPct', value: 2 }] },
      { id: 'willow', name: 'Willow', glyph: '柳', level: 30, perRank: [{ key: 'skillXpPct', value: 1.5 }] },
      { id: 'star', name: 'Star', glyph: '星', level: 35, perRank: [{ key: 'critChancePct', value: 0.6 }] },
    ],
  },
  {
    id: 'whiteTiger', name: 'White Tiger', icon: '🐯', direction: 'West · Autumn · Metal', description: 'The stars of war and harvest.',
    mansions: [
      { id: 'legs', name: 'Legs', glyph: '奎', level: 40, perRank: [{ key: 'maxHpPct', value: 2 }] },
      { id: 'bond', name: 'Bond', glyph: '娄', level: 45, perRank: [{ key: 'lootChancePct', value: 3 }] },
      { id: 'stomach', name: 'Stomach', glyph: '胃', level: 50, perRank: [{ key: 'preserveChancePct', value: 1.5 }] },
      { id: 'hairyHead', name: 'Hairy Head', glyph: '昴', level: 55, perRank: [{ key: 'tribulationResistPct', value: 2 }] },
    ],
  },
  {
    id: 'blackTortoise', name: 'Black Tortoise', icon: '🐢', direction: 'North · Winter · Water', description: 'The stars of fate, patience and the hidden.',
    mansions: [
      { id: 'dipper', name: 'Dipper', glyph: '斗', level: 60, perRank: [{ key: 'luckFlat', value: 1 }] },
      { id: 'ox', name: 'Ox', glyph: '牛', level: 64, perRank: [{ key: 'opportunityChancePct', value: 4 }] },
      { id: 'girl', name: 'Girl', glyph: '女', level: 68, perRank: [{ key: 'acupointChancePct', value: 3 }] },
      { id: 'emptiness', name: 'Emptiness', glyph: '虚', level: 72, perRank: [{ key: 'stabilityPct', value: 3 }] },
    ],
  },
];

export const MANSIONS: (MansionDef & { constellation: ConstellationDef; tier: number })[] = CONSTELLATIONS.flatMap((c, tier) =>
  c.mansions.map((m) => ({ ...m, constellation: c, tier })),
);
export const MANSION_BY_ID = Object.fromEntries(MANSIONS.map((m) => [m.id, m]));

export const MAX_MANSION_RANK = 5;

/** Cost of attuning a mansion from `rank` to `rank + 1`. */
export function attuneCost(mansionId: string, rank: number): { threads: number; fragments: number } {
  const m = MANSION_BY_ID[mansionId];
  const threads = Math.round(20 * Math.pow(3, rank) * (1 + m.tier));
  const fragments = rank === 3 ? 1 : rank === 4 ? 3 : 0;
  return { threads, fragments };
}

export const REROLL_THREADS_PER_REALM = 25;
