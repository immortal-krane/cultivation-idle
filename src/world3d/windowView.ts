import type { SeasonId } from '../data/types';

// What the hall's window shows (RoomMode.tsx): the world's own hour and season outside, rather than
// one sky for each realm. Dawn, day, dusk and night by the hour; blossom, rain, leaves and snow by
// the season; and from the immortal ranks, a sea of cloud below the sky instead of land.

export type Weather = 'petals' | 'rain' | 'leaves' | 'snow';

export interface WindowView {
  /** The sky, from the bottom of the window to its top. */
  sky: [string, string];
  /** What drifts past the window, if anything. */
  weather: Weather | null;
  /** Stars, at night. */
  stars: boolean;
}

/** The first realm above the clouds (Earth Immortal). */
const ABOVE_CLOUDS = 9;

const DAY: Record<SeasonId, [string, string]> = {
  spring: ['#cfe6f0', '#7fb2dc'],
  summer: ['#bfe2f4', '#4f97d6'],
  autumn: ['#e8dcc0', '#8aa8c8'],
  winter: ['#e4e8ec', '#9fb2c4'],
};

const SEASON_WEATHER: Record<SeasonId, Weather | null> = { spring: 'petals', summer: 'rain', autumn: 'leaves', winter: 'snow' };

export function windowView(hour: number, season: SeasonId, realm: number): WindowView {
  const night = hour >= 19 || hour < 5;
  let sky: [string, string];
  if (night) sky = ['#2a3470', '#0b0f26'];
  else if (hour < 7) sky = ['#f6d6a4', '#e8a46a'];
  else if (hour >= 17) sky = ['#f0a070', '#5e4a86'];
  else sky = DAY[season];
  const above = realm >= ABOVE_CLOUDS;
  // Above the clouds the window looks out over a sea of them, and the weather is all below you.
  if (above) sky = [night ? '#4a4a70' : '#f4ead0', sky[1]];
  // Summer rain is an afternoon's: the season's weather otherwise drifts by at any hour.
  const weather = above ? null : season === 'summer' && (hour < 13 || hour >= 17) ? null : SEASON_WEATHER[season];
  return { sky, weather, stars: night };
}
