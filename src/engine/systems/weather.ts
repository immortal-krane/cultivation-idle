import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../../data/time';
import { AUTUMN_AMBUSH_MULT, FLOOD_LANDS, SEASON_TURN_WORDS, SPRING_FLOOD_DAYS, SUMMER_TOXICITY_MULT, VIOLENT_EFFECTS, WEATHER_EFFECTS, type WeatherEffect } from '../../data/weather';
import type { Modifier } from '../../data/types';
import { MANUALS } from '../../data/manuals';
// The walk's own weather and each land's seed: plain data and a pure function, so the game and the
// walk read the same sky (roadmap stage 57). Neither file touches the 3D renderer.
import { weatherAt, type Weather } from '../../world3d/sky';
import { LAND } from '../../world3d/regions';
import type { GameContext, GameState } from '../state';
import { roomLevel } from './abode';
import { holdsBlessing } from './blessing';
import { calendar, calendarAt } from './time';

/** The weather where you stand now, and what it does. */
export function weatherNow(state: GameState): Weather & { effect: WeatherEffect } {
  return weatherAtSec(state, state.time.worldSec);
}

/** The last hour's sky worked out (weatherAtSec). */
let sky: { regionId: string; day: number; hour: number; w: Weather } = { regionId: '', day: NaN, hour: -1, w: { kind: 'clear', strength: 0, label: '' } };

/** The weather where you stand at a moment of the world's clock. */
function weatherAtSec(state: GameState, sec: number): Weather & { effect: WeatherEffect } {
  const regionId = state.map?.regionId ?? 'azureFoothills';
  const day = Math.floor(sec / DAY_REAL_SEC);
  // The hour as the calendar tells it (calendarAt), without the rest of the calendar.
  const hour = Math.floor(Math.floor((sec / DAY_REAL_SEC - day) * 24 * 60) / 60);
  // The sky of one hour in one land never changes, and each step asks for it several times over.
  if (sky.regionId !== regionId || sky.day !== day || sky.hour !== hour) sky = { regionId, day, hour, w: weatherAt(regionId, day, hour, calendarAt(sec).season, LAND[regionId]?.seed ?? 1) };
  const w = sky.w;
  const calm = WEATHER_EFFECTS[w.kind] ?? WEATHER_EFFECTS.clear;
  return { ...w, effect: (w.violent && VIOLENT_EFFECTS[w.kind]) || calm };
}

/** What violent weather takes, in your totals while it lasts (modifiers.ts). */
export function weatherModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  if (!state.created) return null;
  const w = weatherNow(state);
  return w.violent && w.effect.modifiers?.length ? { source: w.label, modifiers: w.effect.modifiers } : null;
}

/**
 * As the hours turn the weather changes, and with it what violent weather takes: your totals are worked
 * out again then, and the Chronicle says when violent weather comes in where you are.
 */
export function tickWeather(g: GameContext, beforeSec: number): void {
  const s = g.state;
  if (!s.created) return;
  const before = weatherAtSec(s, beforeSec);
  const now = weatherNow(s);
  if (before.kind === now.kind && !!before.violent === !!now.violent) return;
  g.invalidate();
  if (now.violent && !before.violent) g.log(`${now.effect.icon} ${now.effect.words}`, 'warning');
}

/** What the weather adds to cultivation for your manual now. */
export function weatherCultivation(state: GameState): { pct: number; label: string } {
  const w = weatherNow(state);
  const element = MANUALS[state.player.manual]?.element;
  const c = w.effect.cultivation;
  if (c && element && c.elements.includes(element)) return { pct: c.pct, label: `${w.label}, for your manual` };
  return { pct: 0, label: '' };
}

/** How much faster the fields grow in this weather (1 = no change). */
export function weatherFarmingMult(state: GameState): number {
  return 1 + (weatherNow(state).effect.farmingPct ?? 0) / 100;
}

export function weatherTribulationPct(state: GameState): number {
  return weatherNow(state).effect.tribulationPct ?? 0;
}

export function weatherAmbushMult(state: GameState): number {
  return weatherNow(state).effect.ambushMult ?? 1;
}

// ── Each season's cost (the owner chose all four, 2026-11-30) ──

/** Spring floods: the days a road between these two lands gains now. */
export function floodDays(state: GameState, fromId: string, toId: string): number {
  // A blessing cord (systems/blessing.ts): the floods do not slow this one journey.
  if (calendar(state).season !== 'spring' || holdsBlessing(state, 'cord')) return 0;
  return FLOOD_LANDS.includes(fromId) || FLOOD_LANDS.includes(toId) ? SPRING_FLOOD_DAYS : 0;
}

/** Summer heat: how much more toxicity a pill leaves now (1 = no change). */
export function seasonToxicityMult(state: GameState): number {
  return calendar(state).season === 'summer' ? SUMMER_TOXICITY_MULT : 1;
}

/** Autumn storms: the chance of an ambush on the road, multiplied (1 = no change). */
export function seasonAmbushMult(state: GameState): number {
  return calendar(state).season === 'autumn' ? AUTUMN_AMBUSH_MULT : 1;
}

export function weatherInsightPct(state: GameState): number {
  return weatherNow(state).effect.insightPct ?? 0;
}

/** Days left in this season, counting today. */
export function seasonDaysLeft(worldSec: number): number {
  const dayIndex = Math.floor(Math.max(0, worldSec) / DAY_REAL_SEC);
  const seasonDays = DAYS_PER_MONTH * 3;
  return seasonDays - (dayIndex % seasonDays);
}

/** Winter's cost: fields stand still without a Herb Garden to shelter them. */
export function fieldsHalted(state: GameState): boolean {
  return calendar(state).season === 'winter' && roomLevel(state, 'herbGarden') < 1;
}

/** The day before a season turns, the Chronicle says what it brings (once, as the day begins). */
export function tickSeasonWarning(g: GameContext, beforeSec: number): void {
  const now = g.state.time.worldSec;
  if (!g.state.created || seasonDaysLeft(beforeSec) <= 1 || seasonDaysLeft(now) !== 1) return;
  const next = calendarAt(now + DAY_REAL_SEC).season;
  const words = SEASON_TURN_WORDS[next];
  if (words) g.log(`📅 ${words}`, next === 'winter' && roomLevel(g.state, 'herbGarden') < 1 ? 'warning' : 'info');
}
