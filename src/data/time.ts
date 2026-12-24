import { RANK, VALENCE } from './palette';
import type { Element, SeasonId } from './types';

/** Real seconds in one in-game day [T]. A year is 360 days = 24 real hours. */
export const DAY_REAL_SEC = 240;
/** Real seconds in one day of the Steam walk (DayClock.cs): six of the game's own, so people have time to walk home in it. */
export const WALK_DAY_SEC = 1440;
export const DAYS_PER_MONTH = 30;
export const MONTHS_PER_YEAR = 12;
export const DAYS_PER_YEAR = DAYS_PER_MONTH * MONTHS_PER_YEAR;
export const YEAR_REAL_SEC = DAY_REAL_SEC * DAYS_PER_YEAR;
/** Characters begin at this age. */
export const STARTING_AGE = 16;

export const SEASONS: Record<SeasonId, { name: string; icon: string; description: string }> = {
  spring: { name: 'Spring', icon: '🌸', description: 'Wood herbs flourish (+20% Wood herb yield).' },
  summer: { name: 'Summer', icon: '☀️', description: 'Fire qi blazes (+10% cultivation with Fire manuals, +20% Flame Heart Lily).' },
  autumn: { name: 'Autumn', icon: '🍂', description: 'Metal qi sharpens (+10% cultivation with Metal manuals, +10% mining yield).' },
  winter: { name: 'Winter', icon: '❄️', description: 'Water qi deepens (+10% cultivation with Water manuals, −10% herb yield).' },
};

export const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

export const MONTH_NAMES = [
  'Early Spring', 'Mid Spring', 'Late Spring',
  'Early Summer', 'Mid Summer', 'Late Summer',
  'Early Autumn', 'Mid Autumn', 'Late Autumn',
  'Early Winter', 'Mid Winter', 'Late Winter',
];

/** The twelve double-hours (shichen). Index 0 is 23:00–01:00. */
export const SHICHEN = ['Zi · Rat', 'Chou · Ox', 'Yin · Tiger', 'Mao · Rabbit', 'Chen · Dragon', 'Si · Snake', 'Wu · Horse', 'Wei · Goat', 'Shen · Monkey', 'You · Rooster', 'Xu · Dog', 'Hai · Pig'];

export const DAY_START_HOUR = 6;
export const NIGHT_START_HOUR = 18;

export const YANG_ELEMENTS: Element[] = ['fire', 'wood', 'metal', 'lightning', 'wind'];
export const YIN_ELEMENTS: Element[] = ['water', 'ice'];
export const DAY_NIGHT_FAVOURED_PCT = 15;
export const DAY_NIGHT_OPPOSED_PCT = -10;

export const ALMANAC = [
  // Gold for the best day only: it is the one reading worth changing your plans over, and the
  // rest of the scale is the ordinary good-to-bad valence. See src/data/palette.ts.
  // `verse` is the line written on the fortune stick you draw (DailyFortune.tsx).
  { min: 10, name: 'Great Fortune', color: RANK[4], verdict: 'Auspicious for breakthroughs and seeking treasure.', verse: 'The dragon lifts its head; every gate stands open.' },
  { min: 4, name: 'Fortune', color: VALENCE.good, verdict: 'A favourable day.', verse: 'Spring water finds the valley without being asked.' },
  { min: -3, name: 'Balanced', color: VALENCE.neutral, verdict: 'Neither heaven nor earth leans.', verse: 'The scales are level. What you add is what you get.' },
  { min: -9, name: 'Misfortune', color: VALENCE.poor, verdict: 'Tread carefully.', verse: 'Clouds over the pass. Walk, but look where you step.' },
  { min: -Infinity, name: 'Great Misfortune', color: VALENCE.hostile, verdict: 'Avoid breakthroughs today.', verse: 'The heavens frown. Sit still and let this day go by.' },
];

export function almanacFor(dailyFortune: number) {
  return ALMANAC.find((a) => dailyFortune >= a.min)!;
}
