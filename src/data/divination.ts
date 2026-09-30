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
      { id: 'room', name: 'Room', glyph: '房', level: 74, perRank: [{ key: 'skillSpeedPct', value: 1.5 }] },
      { id: 'tail', name: 'Tail', glyph: '尾', level: 84, perRank: [{ key: 'cultivationPct', value: 2 }] },
      { id: 'basket', name: 'Winnowing Basket', glyph: '箕', level: 94, perRank: [{ key: 'gatherYieldPct', value: 3 }] },
    ],
  },
  {
    id: 'vermilionBird', name: 'Vermilion Bird', icon: '🐦‍🔥', direction: 'South · Summer · Fire', description: 'The stars of flame, craft and ferocity.',
    mansions: [
      { id: 'well', name: 'Well', glyph: '井', level: 20, perRank: [{ key: 'craftQualityFlat', value: 1 }] },
      { id: 'ghost', name: 'Ghost', glyph: '鬼', level: 25, perRank: [{ key: 'attackPct', value: 2 }] },
      { id: 'willow', name: 'Willow', glyph: '柳', level: 30, perRank: [{ key: 'skillXpPct', value: 1.5 }] },
      { id: 'star', name: 'Star', glyph: '星', level: 35, perRank: [{ key: 'critChancePct', value: 0.6 }] },
      { id: 'extendedNet', name: 'Extended Net', glyph: '张', level: 76, perRank: [{ key: 'craftQualityFlat', value: 1.5 }] },
      { id: 'wings', name: 'Wings', glyph: '翼', level: 86, perRank: [{ key: 'attackSpeedPct', value: 1.5 }] },
      { id: 'chariot', name: 'Chariot', glyph: '轸', level: 96, perRank: [{ key: 'skillXpPct', value: 2 }] },
    ],
  },
  {
    id: 'whiteTiger', name: 'White Tiger', icon: '🐯', direction: 'West · Autumn · Metal', description: 'The stars of war and harvest.',
    mansions: [
      { id: 'legs', name: 'Legs', glyph: '奎', level: 40, perRank: [{ key: 'maxHpPct', value: 2 }] },
      { id: 'bond', name: 'Bond', glyph: '娄', level: 45, perRank: [{ key: 'lootChancePct', value: 3 }] },
      { id: 'stomach', name: 'Stomach', glyph: '胃', level: 50, perRank: [{ key: 'preserveChancePct', value: 1.5 }] },
      { id: 'hairyHead', name: 'Hairy Head', glyph: '昴', level: 55, perRank: [{ key: 'tribulationResistPct', value: 2 }] },
      { id: 'net', name: 'Net', glyph: '毕', level: 78, perRank: [{ key: 'lootChancePct', value: 4 }] },
      { id: 'turtleBeak', name: 'Turtle Beak', glyph: '觜', level: 88, perRank: [{ key: 'critChancePct', value: 0.8 }] },
      { id: 'threeStars', name: 'Three Stars', glyph: '参', level: 98, perRank: [{ key: 'maxHpPct', value: 3 }] },
    ],
  },
  {
    id: 'blackTortoise', name: 'Black Tortoise', icon: '🐢', direction: 'North · Winter · Water', description: 'The stars of fate, patience and the hidden.',
    mansions: [
      { id: 'dipper', name: 'Dipper', glyph: '斗', level: 60, perRank: [{ key: 'luckFlat', value: 1 }] },
      { id: 'ox', name: 'Ox', glyph: '牛', level: 64, perRank: [{ key: 'opportunityChancePct', value: 4 }] },
      { id: 'girl', name: 'Girl', glyph: '女', level: 68, perRank: [{ key: 'acupointChancePct', value: 3 }] },
      { id: 'emptiness', name: 'Emptiness', glyph: '虚', level: 72, perRank: [{ key: 'stabilityPct', value: 3 }] },
      { id: 'rooftop', name: 'Rooftop', glyph: '危', level: 80, perRank: [{ key: 'heartDemonResist', value: 3 }] },
      { id: 'encampment', name: 'Encampment', glyph: '室', level: 90, perRank: [{ key: 'breakthroughChance', value: 0.5 }] },
      { id: 'wall', name: 'Wall', glyph: '壁', level: 99, perRank: [{ key: 'insightPct', value: 3 }] },
    ],
  },
];

/**
 * A mansion's tier sets what attuning it costs. It is its level in twenties, which for the sixteen
 * mansions of levels 1 to 72 is exactly their constellation's place (they were written a
 * constellation per twenty levels), and for the twelve added at 74 to 99 is the cost of where they
 * are rather than of which quarter of the sky they sit in.
 */
export const MANSIONS: (MansionDef & { constellation: ConstellationDef; tier: number })[] = CONSTELLATIONS.flatMap((c) =>
  c.mansions.map((m) => ({ ...m, constellation: c, tier: Math.floor(m.level / 20) })),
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
