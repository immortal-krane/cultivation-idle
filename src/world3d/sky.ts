import type { SeasonId } from '../data/types';
import type { LandProfile } from './regions';

/**
 * Time of day and weather, from the game's own clock (docs/SPEC.md (M19), M19.7).
 *
 * Pure, like the land: the scene reads these each frame and the tests read them without a screen.
 * The clock is the idle game's (a day is four minutes), so the light you walk in is the same hour
 * the Cultivation page says it is: the sun comes up at six and goes down at six, the lanterns are
 * lit after dark, and the night is blue rather than black, because you still have to see where
 * you are going.
 */

export interface SkyLight {
  /** Where the light comes from: a unit vector towards the sun (or the moon). */
  dir: { x: number; y: number; z: number };
  /** How strong the direct light and the light from the sky are, as multiples of full day. */
  sun: number;
  sky: number;
  /** The direct light's colour: warm at dawn and dusk, white at noon, blue under the moon. */
  colour: string;
  /** How far towards night the whole scene is: 0 at noon, 1 at midnight. */
  night: number;
  /** How far towards the gold of dawn or dusk: 0 in full day and full night. */
  golden: number;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function mix(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/**
 * The light at a moment of the day: `dayProgress` is 0 at midnight, 0.25 at six in the morning,
 * 0.5 at noon, 0.75 at six in the evening.
 */
export function skyAt(dayProgress: number, land: LandProfile): SkyLight {
  const h = ((dayProgress % 1) + 1) % 1;
  // The sun's arc: up at 0.25, highest at 0.5, down at 0.75, from the east across the south.
  const a = (h - 0.25) * Math.PI * 2;
  const up = Math.sin(a);
  // Day: fully light from a little after sunrise to a little before sunset, with a long twilight
  // either side (a first try went from day to night in the blink of the six o'clock bell).
  const day = smooth(-0.25, 0.2, up);
  const night = 1 - day;
  // Gold: the hour either side of the sun crossing the horizon.
  const golden = Math.max(0, 1 - Math.abs(up) / 0.3) * (up > -0.15 ? 1 : 0);
  // By night the light comes from the moon, high and opposite the sun.
  const moon = up < 0;
  const dir = moon ? { x: -Math.cos(a) * 0.5, y: 0.8, z: 0.35 } : { x: Math.cos(a) * 0.8, y: Math.max(0.12, up), z: 0.45 };
  const len = Math.hypot(dir.x, dir.y, dir.z);
  const colour = moon ? '#b4c6ec' : mix(land.colours.sun, '#ffb070', golden * 0.8);
  return {
    dir: { x: dir.x / len, y: dir.y / len, z: dir.z / len },
    // Moonlight is bright enough to walk by: the jungle under its canopy was black at 0.4.
    sun: 0.6 + 0.4 * day,
    sky: 0.75 + 0.25 * day,
    colour,
    night,
    golden,
  };
}

/** The lowest the sun's light comes from (the y of its direction before it is made unit length). */
export const LIGHT_FLOOR = 0.3;

/**
 * Where the sun's light and shadows come from: the hour's direction, but never lower than
 * LIGHT_FLOOR, about seventeen degrees. At the hour's own height, a seventh of a radian at dawn, every
 * rise in the land threw a shadow forty paces long, and a valley at first light was one shadow with
 * the cultivator lost in it (the phone HUD's rendering check, 2026-12-04, Cloudrest in morning mist).
 * The sun's disc, the gold of the light and the mist keep the hour as it is.
 */
export function lightFrom(dir: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
  if (dir.y >= LIGHT_FLOOR) return dir;
  // The same bearing, raised to the floor, still one long.
  const flat = Math.hypot(dir.x, dir.z) || 1;
  const k = Math.sqrt(1 - LIGHT_FLOOR * LIGHT_FLOOR) / flat;
  return { x: dir.x * k, y: LIGHT_FLOOR, z: dir.z * k };
}

/** A colour of the land's darkened towards night and warmed towards dusk: its fog, its sky. */
export function tint(colour: string, light: SkyLight): string {
  const nightBlue = mix(colour, '#26314c', 0.58);
  const dusk = mix(colour, '#e0946a', 0.35);
  return mix(mix(colour, dusk, light.golden), nightBlue, light.night);
}

export type WeatherKind = 'clear' | 'mist' | 'rain' | 'storm' | 'snow' | 'ash' | 'dust' | 'motes';

export interface Weather {
  kind: WeatherKind;
  /** 0..1: how much of it. */
  strength: number;
  /** Said at the top of the screen, with the place. */
  label: string;
  /** Turned violent today (docs/TRAPS-AND-WEATHER-PLAN.md): at full strength, and it takes as well as gives. */
  violent?: boolean;
}

/** About one day in six, a land's weather turns violent for the whole day (Adorian: "the weather is very chill"). */
export const VIOLENT_CHANCE = 1 / 6;
/** What each weather is called when it turns. Clear skies and the valley's motes never do. */
export const VIOLENT_LABELS: Partial<Record<WeatherKind, string>> = {
  storm: 'Tempest',
  snow: 'Blizzard',
  ash: 'Ashfall',
  dust: 'Dust storm',
  mist: 'Blinding fog',
  rain: 'Downpour',
};

function dayHash(regionSeed: number, day: number): number {
  let x = Math.imul(regionSeed ^ day, 2654435761);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
}

/**
 * The weather in a region on a day, from its data's own words (data/map.ts): mist until noon in
 * the foothills, the marsh's still mist, ash on the wastes, snow on the peak, storms with no season
 * on the coast, the jungle's rain, the battlefield's dust, and in the valley, which has no weather,
 * motes of qi drifting the wrong way. The eight painted lands have theirs: rain on the paddies, red
 * dust at the crossroads, sandstorms, squalls over the isles, the fens' fog and snow above the clouds. The same region, day and hour always have the same weather.
 */
export function weatherAt(regionId: string, day: number, hour: number, season: SeasonId, seed: number): Weather {
  const w = calmWeatherAt(regionId, day, hour, season, seed);
  const label = VIOLENT_LABELS[w.kind];
  // Rolled apart from the weather itself, so turning violent never changes which weather a day has.
  if (label && dayHash(seed ^ 0x5bd1e995, day) < VIOLENT_CHANCE) return { kind: w.kind, strength: 1, label, violent: true };
  return w;
}

function calmWeatherAt(regionId: string, day: number, hour: number, season: SeasonId, seed: number): Weather {
  const r = dayHash(seed, day);
  switch (regionId) {
    case 'azureFoothills':
      if (hour < 12) return { kind: 'mist', strength: 0.8, label: 'Morning mist' };
      return season === 'spring' && r < 0.4 ? { kind: 'rain', strength: 0.45, label: 'Spring rain' } : { kind: 'clear', strength: 0, label: 'Clear' };
    case 'blackwindMarsh':
      return { kind: 'mist', strength: 0.9, label: 'Still mist' };
    case 'emberWastes':
      return { kind: 'ash', strength: 0.6 + r * 0.4, label: 'Falling ash' };
    case 'frostpeak':
      return r < 0.55 || season === 'winter' ? { kind: 'snow', strength: season === 'winter' ? 1 : 0.6, label: 'Snow' } : { kind: 'clear', strength: 0, label: 'Clear and cold' };
    case 'leviathanCoast':
      return r < 0.5 ? { kind: 'storm', strength: 0.9, label: 'Storm' } : { kind: 'rain', strength: 0.4, label: 'Sea rain' };
    case 'soulValley':
      return { kind: 'motes', strength: 0.7, label: 'No weather at all' };
    case 'venomJungle':
      return r < 0.6 ? { kind: 'rain', strength: 0.7, label: 'Warm rain' } : { kind: 'mist', strength: 0.6, label: 'Steam' };
    case 'fallenBattlefield':
      return { kind: 'dust', strength: 0.5 + r * 0.4, label: 'Dust on the wind' };
    case 'willowmere':
      return r < 0.45 ? { kind: 'rain', strength: 0.4, label: 'Soft rain' } : hour < 9 ? { kind: 'mist', strength: 0.6, label: 'River mist' } : { kind: 'clear', strength: 0, label: 'Clear' };
    case 'redDust':
      return r < 0.5 ? { kind: 'dust', strength: 0.35 + r * 0.5, label: 'Red dust on the wind' } : { kind: 'clear', strength: 0, label: 'Dry and bright' };
    case 'kunlun':
      return r < 0.25 ? { kind: 'snow', strength: season === 'winter' ? 0.9 : 0.4, label: 'Highland snow' } : { kind: 'clear', strength: 0, label: 'Wind from the west' };
    case 'mirageSands':
      return r < 0.3 ? { kind: 'dust', strength: 0.8, label: 'Sandstorm' } : { kind: 'clear', strength: 0, label: 'Heat shimmer' };
    case 'thousandIsles':
      return r < 0.3 ? { kind: 'rain', strength: 0.6, label: 'A passing squall' } : { kind: 'clear', strength: 0, label: 'Bright sea' };
    case 'ghostlightFens':
      return { kind: 'mist', strength: hour < 6 || hour >= 18 ? 0.95 : 0.7, label: 'Fen fog' };
    case 'cloudpiercer':
      return r < 0.4 ? { kind: 'snow', strength: 0.6, label: 'Snow above the clouds' } : { kind: 'clear', strength: 0, label: 'Above the storms' };
    case 'southernWilds':
      return r < 0.5 ? { kind: 'rain', strength: 0.5, label: 'Rain on the canopy' } : { kind: 'mist', strength: 0.5, label: 'Green haze' };
    default:
      return { kind: 'clear', strength: 0, label: 'Clear' };
  }
}
