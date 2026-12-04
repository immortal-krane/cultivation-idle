import { HEAVENS_CALENDAR_LEVEL } from './heavensWill';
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

/**
 * A mansion goes further for a diviner past level 99 (Aprix: fewer bonuses to spend on than ranks to
 * gain): a rank more at each of these levels of Divination.
 */
export const MANSION_RANK_LEVELS = [105, 115];

/**
 * Readings of the stars (Aprix: a use for stars, like exchanging them for opportunities): threads and
 * fragments that have nothing left to attune spent on what the heavens are about to do. Each once a
 * real day, the threads a share of a fortune's reroll at your realm.
 */
export interface ReadingDef {
  id: string;
  name: string;
  text: string;
  /** Times the thread cost of a reroll, and star fragments. */
  threads: number;
  fragments: number;
  /** The Divination level it opens at. */
  level: number;
  buff?: { name: string; modifiers: Modifier[]; durationSec: number };
  /** A Secret of the Heavens: years of life too, at Qi Refining, scaled like a burn (systems/legacy.ts yearsPrice). */
  years?: number;
}
export const READINGS: ReadingDef[] = [
  // Heaven's Will (data/heavensWill.ts): the one reading that tells you about the world, not yourself.
  { id: 'heavensCalendar', name: 'Heaven’s Calendar', text: 'Which of heaven’s tides are its will and which only chance, when each ends, and what comes next.', threads: 2, fragments: 0, level: HEAVENS_CALENDAR_LEVEL },
  { id: 'fortunateHunt', name: 'The Hunter’s Star', text: 'Where the beasts will be careless: better drops for an hour.', threads: 2, fragments: 0, level: 10, buff: { name: 'The Hunter’s Star', modifiers: [{ key: 'lootChancePct', value: 25 }], durationSec: 3600 } },
  { id: 'auspiciousHour', name: 'The Auspicious Hour', text: 'An hour heaven looks away: breakthroughs and tribulations go easier.', threads: 3, fragments: 0, level: 20, buff: { name: 'The Auspicious Hour', modifiers: [{ key: 'breakthroughChance', value: 6 }, { key: 'tribulationResistPct', value: 10 }], durationSec: 3600 } },
  { id: 'fatedMeeting', name: 'A Fated Meeting', text: 'An opportunity comes to you, chosen by the stars.', threads: 4, fragments: 1, level: 30 },
  { id: 'hiddenTreasure', name: 'A Hidden Treasure', text: 'A lead on a treasure: one you are looking for, if the stars can find it.', threads: 6, fragments: 1, level: 45 },
  { id: 'threadsToStars', name: 'Weave the Threads', text: 'Threads with nothing left to bind, woven into a Star Fragment.', threads: 8, fragments: 0, level: 60 },
  // Secrets of the Heavens (docs/LIFESPAN-CURRENCY-PLAN.md): what heaven keeps, bought with years of life.
  { id: 'secretOfDao', name: 'A Secret of the Dao', text: 'Heaven lets slip what an hour of contemplation would find, into the Dao you work on.', threads: 6, fragments: 1, level: 50, years: 10 },
  { id: 'futureGlimpsed', name: 'A Future Glimpsed', text: 'You see what you will understand, and understand it now: a sudden enlightenment.', threads: 8, fragments: 1, level: 65, years: 15 },
  { id: 'heavenLooksAway', name: 'Heaven Looks Away', text: 'Heaven turns its face from you for one storm: your next tribulation comes at its gentlest.', threads: 10, fragments: 2, level: 80, years: 25 },
];
export const READING_BY_ID: Record<string, ReadingDef> = Object.fromEntries(READINGS.map((r) => [r.id, r]));

/** Cost of attuning a mansion from `rank` to `rank + 1`. */
export function attuneCost(mansionId: string, rank: number): { threads: number; fragments: number } {
  const m = MANSION_BY_ID[mansionId];
  const threads = Math.round(20 * Math.pow(3, rank) * (1 + m.tier));
  const fragments = rank === 3 ? 1 : rank === 4 ? 3 : 0;
  return { threads, fragments };
}

export const REROLL_THREADS_PER_REALM = 25;
