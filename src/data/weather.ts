import type { Element, Modifier } from './types';

/**
 * What the weather does in the game (roadmap stage 57, docs/STAGE-57-WORLD-PLAN.md, Release 1). The
 * weather itself is the walk's (world3d/sky.ts, weatherAt): the same land, day and hour always have
 * the same sky, so the walk and the game agree. One weather at a time, where you are.
 */

export type WeatherKindId = 'clear' | 'mist' | 'rain' | 'storm' | 'snow' | 'ash' | 'dust' | 'motes';

export interface WeatherEffect {
  icon: string;
  /** What it does, in a few words, or that it does nothing. */
  words: string;
  /** Fields grow this much faster (%). */
  farmingPct?: number;
  /** A manual of one of these elements cultivates this much faster (%). */
  cultivation?: { elements: Element[]; pct: number };
  /** Tribulations this much easier (% resist). */
  tribulationPct?: number;
  /** The chance of an ambush on a road set out on in it, multiplied. */
  ambushMult?: number;
  /** This much more Dao insight (%). */
  insightPct?: number;
  /** What violent weather takes (docs/TRAPS-AND-WEATHER-PLAN.md), counted in your totals while it lasts. */
  modifiers?: Modifier[];
}

export const WEATHER_EFFECTS: Record<WeatherKindId, WeatherEffect> = {
  clear: { icon: '🌤️', words: 'Clear skies change nothing.' },
  mist: { icon: '🌫️', words: 'Mist hides you on the road: half the chance of an ambush.', ambushMult: 0.5 },
  rain: { icon: '🌧️', words: 'Rain on the fields: they grow a quarter faster.', farmingPct: 25 },
  storm: { icon: '⛈️', words: 'A storm: a lightning manual cultivates 10% faster, and tribulations are 5% easier.', cultivation: { elements: ['lightning'], pct: 10 }, tribulationPct: 5 },
  snow: { icon: '🌨️', words: 'Snow: an ice or water manual cultivates 10% faster.', cultivation: { elements: ['ice', 'water'], pct: 10 } },
  ash: { icon: '🌋', words: 'Falling ash: a fire manual cultivates 10% faster.', cultivation: { elements: ['fire'], pct: 10 } },
  dust: { icon: '💨', words: 'Dust on the wind changes nothing.' },
  motes: { icon: '✨', words: 'Motes of qi: 5% more Dao insight.', insightPct: 5 },
};

/**
 * Violent weather (docs/TRAPS-AND-WEATHER-PLAN.md; Adorian): about one day in six a land's weather
 * turns (world3d/sky.ts, VIOLENT_CHANCE). It gives more of what it gave, and takes something.
 */
export const VIOLENT_EFFECTS: Partial<Record<WeatherKindId, WeatherEffect>> = {
  storm: { icon: '🌪️', words: 'A tempest: a lightning manual cultivates 20% faster and tribulations are 5% easier, but the wind throws your blows wide (accuracy −10%).', cultivation: { elements: ['lightning'], pct: 20 }, tribulationPct: 5, modifiers: [{ key: 'accuracyPct', value: -10 }] },
  snow: { icon: '❄️', words: 'A blizzard: an ice or water manual cultivates 20% faster, but the cold stiffens you (attack speed −10%).', cultivation: { elements: ['ice', 'water'], pct: 20 }, modifiers: [{ key: 'attackSpeedPct', value: -10 }] },
  ash: { icon: '🌋', words: 'Ashfall: a fire manual cultivates 20% faster, but every breath burns (vitality regeneration −30%).', cultivation: { elements: ['fire'], pct: 20 }, modifiers: [{ key: 'hpRegenPct', value: -30 }] },
  dust: { icon: '🌪️', words: 'A dust storm: you can hardly see your foe (accuracy −10%).', modifiers: [{ key: 'accuracyPct', value: -10 }] },
  mist: { icon: '🌫️', words: 'Blinding fog: a quarter of the ambushes on the road, but your blows go astray (accuracy −5%).', ambushMult: 0.25, modifiers: [{ key: 'accuracyPct', value: -5 }] },
  rain: { icon: '⛈️', words: 'A downpour: fields grow half again as fast, but the mud drags at your feet (evasion −5%).', farmingPct: 50, modifiers: [{ key: 'evasionPct', value: -5 }] },
};

/**
 * Each season's cost (roadmap stage 57, the owner chose all four, 2026-11-30), said the day before
 * it comes and shown on the Almanac while it lasts.
 */
/** Spring floods: a road into or out of one of these lands takes this many days more. */
export const SPRING_FLOOD_DAYS = 1;
/** The river, marsh and fen lands that flood in spring. */
export const FLOOD_LANDS = ['willowmere', 'blackwindMarsh', 'ghostlightFens', 'venomJungle'];
/** Summer heat: a pill leaves this much more toxicity. */
export const SUMMER_TOXICITY_MULT = 1.2;
/** Autumn storms: the chance of an ambush on the road, multiplied. */
export const AUTUMN_AMBUSH_MULT = 1.5;

export const SEASON_COST_WORDS: Record<string, string> = {
  spring: 'Spring floods: roads into Willowmere, Blackwind Marsh, the Ghostlight Fens and the Myriad Venom Jungle take a day longer.',
  summer: 'Summer heat: every pill leaves a fifth more toxicity.',
  autumn: 'Autumn storms: half again the chance of an ambush on the road.',
  winter: 'Winter: fields stop growing unless a Herb Garden in your Cave Abode shelters them.',
};

export const SEASON_TURN_WORDS: Record<string, string> = {
  spring: 'Spring comes tomorrow. The fields wake, and the rivers rise: roads into Willowmere, Blackwind Marsh, the Ghostlight Fens and the Myriad Venom Jungle take a day longer.',
  summer: 'Summer comes tomorrow. Fire qi blazes, and in the heat every pill leaves a fifth more toxicity.',
  autumn: 'Autumn comes tomorrow. Metal qi sharpens, and autumn storms stir half again the ambushes on the road.',
  winter: 'Winter comes tomorrow: fields stop growing unless a Herb Garden in your Cave Abode shelters them.',
};
