import { DAY_REAL_SEC, DAY_START_HOUR, DAYS_PER_MONTH, NIGHT_START_HOUR, SEASON_ORDER, SEASONS } from '../../data/time';
import type { SeasonId, SkillActionDef } from '../../data/types';
import { weatherAt } from '../../world3d/sky';
import { LAND } from '../../world3d/regions';
import type { GameState } from '../state';
import { abilityValue } from './daoAbilities';
import { calendar, calendarAt, currentEra, dayNightCultivation, seasonCultivation } from './time';
import { fieldsHalted, weatherCultivation, weatherNow } from './weather';

// The one sky modifier on an action, and when it ends (the Foundations audit, 8 Dec 2026). Season,
// hour, era and weather already change gathering, cultivation and the fields; the Almanac lists them
// all for planners. This picks the one that matters most to a single action and says how long it has,
// in real time, with the world days beside it so the two clocks are not confused.

/** One modifier the sky gives an action now. `pct` is signed; `endsInSec` is real seconds. */
export interface SkyNow {
  source: 'season' | 'hour' | 'era' | 'weather';
  /** Who gives it: "Spring", "Night", "Era of Rising Qi", "Spring rain". */
  label: string;
  pct: number;
  /** Real seconds until it ends. */
  endsInSec: number;
  /** What it turns into: "summer", "dawn", "the next era", "a change of weather". */
  endsAt: string;
  /** World days until it ends, when that is a whole day or more. */
  worldDays?: number;
}

/** A season to come that favours this action, when nothing does now. */
export interface SkyAhead {
  season: SeasonId;
  pct: number;
  startsInSec: number;
}

const SEASON_SEC = DAY_REAL_SEC * DAYS_PER_MONTH * 3;
const HOUR_SEC = DAY_REAL_SEC / 24;
/** How far ahead the weather is looked for a change: three world days. */
const WEATHER_LOOK_HOURS = 72;

const seasonName = (id: SeasonId) => SEASONS[id].name;
const nextSeasonOf = (id: SeasonId): SeasonId => SEASON_ORDER[(SEASON_ORDER.indexOf(id) + 1) % SEASON_ORDER.length];

/** Real seconds until the season turns. */
export function secUntilSeasonTurns(worldSec: number): number {
  return SEASON_SEC - (Math.max(0, worldSec) % SEASON_SEC);
}

/** Real seconds until day turns to night or night to day. */
export function secUntilDayNightTurns(worldSec: number): number {
  const into = Math.max(0, worldSec) % DAY_REAL_SEC;
  const dawn = DAY_START_HOUR * HOUR_SEC;
  const dusk = NIGHT_START_HOUR * HOUR_SEC;
  if (into < dawn) return dawn - into;
  if (into < dusk) return dusk - into;
  return DAY_REAL_SEC - into + dawn;
}

/** Real seconds until the weather where you stand changes (kind or violence), at most three world days. */
export function secUntilWeatherChanges(state: GameState): number {
  const regionId = state.map?.regionId ?? 'azureFoothills';
  const seed = LAND[regionId]?.seed ?? 1;
  const at = (sec: number) => {
    const cal = calendarAt(sec);
    const w = weatherAt(regionId, Math.floor(sec / DAY_REAL_SEC), cal.hour, cal.season, seed);
    return `${w.kind}:${w.violent ? 1 : 0}`;
  };
  const now = state.time.worldSec;
  const here = at(now);
  const firstHour = (Math.floor(now / HOUR_SEC) + 1) * HOUR_SEC;
  for (let i = 0; i < WEATHER_LOOK_HOURS; i++) {
    const t = firstHour + i * HOUR_SEC;
    if (at(t) !== here) return t - now;
  }
  return firstHour + WEATHER_LOOK_HOURS * HOUR_SEC - now;
}

function worldDaysIn(sec: number): number | undefined {
  const days = Math.floor(sec / DAY_REAL_SEC);
  return days >= 1 ? days : undefined;
}

function strongest(parts: SkyNow[]): SkyNow | null {
  let best: SkyNow | null = null;
  for (const p of parts) if (p.pct !== 0 && (!best || Math.abs(p.pct) > Math.abs(best.pct))) best = p;
  return best;
}

/**
 * The one sky modifier on a gathering action's chance to double (systems/time.ts, gatherTimeBonusPct):
 * the season, the hour or the era, whichever is largest. Null when the sky gives it nothing now.
 */
export function gatherSkyNow(state: GameState, def: SkillActionDef): SkyNow | null {
  const sec = state.time.worldSec;
  const cal = calendar(state);
  const ownSeason = def.seasonBonusPct?.[cal.season] ?? 0;
  const ownNight = !cal.isDay ? (def.nightBonusPct ?? 0) : 0;
  // The Wheel of Heaven multiplies what the sky gives, as gatherTimeBonusPct does.
  const wheel = ownSeason + ownNight > 0 ? 1 + abilityValue(state, 'celestialCycle') / 100 : 1;
  let season = ownSeason * wheel;
  if (def.skill === 'herbGathering' && cal.season === 'winter') season -= 10;
  if (def.skill === 'mining' && cal.season === 'autumn') season += 10;
  const seasonLeft = secUntilSeasonTurns(sec);
  const nightLeft = secUntilDayNightTurns(sec);
  const { era, leftSec } = currentEra(state);
  return strongest([
    { source: 'season', label: seasonName(cal.season), pct: Math.round(season), endsInSec: seasonLeft, endsAt: seasonName(nextSeasonOf(cal.season)).toLowerCase(), worldDays: worldDaysIn(seasonLeft) },
    { source: 'hour', label: 'Night', pct: Math.round(ownNight * wheel), endsInSec: nightLeft, endsAt: 'dawn' },
    { source: 'era', label: era.name, pct: era.gather[def.skill] ?? 0, endsInSec: leftSec, endsAt: 'the next era', worldDays: worldDaysIn(leftSec) },
  ]);
}

/** When nothing favours it now: the next season that does, and when it comes. */
export function gatherSkyAhead(state: GameState, def: SkillActionDef): SkyAhead | null {
  const bonus = def.seasonBonusPct;
  if (!bonus) return null;
  const cal = calendar(state);
  let wait = secUntilSeasonTurns(state.time.worldSec);
  let season = nextSeasonOf(cal.season);
  for (let i = 0; i < 3; i++) {
    const pct = bonus[season] ?? 0;
    if (pct > 0) return { season, pct, startsInSec: wait };
    wait += SEASON_SEC;
    season = nextSeasonOf(season);
  }
  return null;
}

/** The one sky modifier on cultivation now: the hour, the season or the weather, whichever is largest. */
export function cultivationSkyNow(state: GameState): SkyNow | null {
  const sec = state.time.worldSec;
  const cal = calendar(state);
  const hour = dayNightCultivation(state);
  const season = seasonCultivation(state);
  const weather = weatherCultivation(state);
  const seasonLeft = secUntilSeasonTurns(sec);
  return strongest([
    { source: 'hour', label: hour.label, pct: hour.pct, endsInSec: secUntilDayNightTurns(sec), endsAt: cal.isDay ? 'dusk' : 'dawn' },
    { source: 'season', label: season.label, pct: season.pct, endsInSec: seasonLeft, endsAt: seasonName(nextSeasonOf(cal.season)).toLowerCase(), worldDays: worldDaysIn(seasonLeft) },
    { source: 'weather', label: weather.label, pct: weather.pct, endsInSec: secUntilWeatherChanges(state), endsAt: 'a change of weather' },
  ]);
}

/** What the sky does to the fields now, and when it ends: winter's halt, or the rain. Null when nothing. */
export function fieldsSkyNow(state: GameState): SkyNow | null {
  const sec = state.time.worldSec;
  if (fieldsHalted(state)) {
    const left = secUntilSeasonTurns(sec);
    return { source: 'season', label: 'Winter', pct: -100, endsInSec: left, endsAt: 'spring', worldDays: worldDaysIn(left) };
  }
  const w = weatherNow(state);
  const pct = w.effect.farmingPct ?? 0;
  if (!pct) return null;
  return { source: 'weather', label: w.label, pct, endsInSec: secUntilWeatherChanges(state), endsAt: 'a change of weather' };
}
