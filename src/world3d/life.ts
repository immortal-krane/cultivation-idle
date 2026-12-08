import type { SeasonId } from '../data/types';
import type { WeatherKind } from './sky';
import type { Site } from './site';

/**
 * The small life of a place (Roadmap: the look of the world), round you as you walk: fireflies after
 * dark, butterflies on a fair day, blossom drifting off the foothills' trees in spring and leaves in
 * autumn, the jungle's pollen, the wastes' embers rising, the fens' ghost lights over the water. Pure: which and how many, by the place, the
 * hour, the season and the weather; LifeScene.tsx draws them.
 */

export type LifeKind = 'fireflies' | 'butterflies' | 'petals' | 'leaves' | 'pollen' | 'embers' | 'ghostlights';

export interface LifeLook {
  /** How many at full strength, round the camera. */
  count: number;
  colours: string[];
  /** Metres: how big each is. */
  size: number;
  /** Shines (glow.ts): fireflies and embers. */
  glow: boolean;
}

export const LIFE_LOOK: Record<LifeKind, LifeLook> = {
  fireflies: { count: 110, colours: ['#e8ff8a', '#c8f070'], size: 0.13, glow: true },
  butterflies: { count: 26, colours: ['#f4f0e0', '#f2d36b', '#8fc4f0', '#e8a0c8'], size: 0.42, glow: false },
  petals: { count: 150, colours: ['#f4a6bd', '#ef93ad', '#f9cdd8'], size: 0.28, glow: false },
  leaves: { count: 110, colours: ['#d98a3a', '#c2562c', '#e0b048'], size: 0.3, glow: false },
  pollen: { count: 110, colours: ['#f4f0c0'], size: 0.06, glow: true },
  embers: { count: 120, colours: ['#ffb060', '#ff7a30'], size: 0.09, glow: true },
  // Pale lights drifting low over the fens' open water, never over the paths (LifeScene.tsx).
  ghostlights: { count: 70, colours: ['#9fe8ff', '#c8fff0', '#b0d8ff'], size: 0.3, glow: true },
};

/** Too hot, too dead or too cold for things that fly: their own life, or none. */
const BARREN = new Set(['emberWastes', 'fallenBattlefield', 'soulValley', 'frostpeak', 'mirageSands', 'cloudpiercer']);
/** Where blossom falls in spring: the foothills' terraces, and the sect you founded. */
const BLOSSOM = new Set(['azureFoothills', 'ownSect', 'willowmere']);
const JUNGLE = new Set(['venomJungle', 'southernWilds']);
/** Where ghost lights drift over the water, by day faintly and thick after dark (docs/map-sheets/ghostlight-fens.md). */
const GHOSTLIT = new Set(['ghostlightFens']);

/**
 * What lives round you, each with how much of it (0 to 1): `night` 0 at noon to 1 at midnight
 * (sky.ts). Nothing that flies in rain or a storm; fireflies only well after dusk; embers wherever
 * there is lava, day and night.
 */
export function lifeAt(site: Site, o: { night: number; season: SeasonId; weather: WeatherKind }): { kind: LifeKind; strength: number }[] {
  const r = site.regionId;
  const out: { kind: LifeKind; strength: number }[] = [];
  if (site.land.lava) out.push({ kind: 'embers', strength: 1 });
  if (GHOSTLIT.has(r)) out.push({ kind: 'ghostlights', strength: 0.4 + 0.6 * o.night });
  if (BARREN.has(r) || site.land.lava) return out;
  const wet = o.weather === 'rain' || o.weather === 'storm';
  const day = 1 - o.night;
  const dark = Math.max(0, Math.min(1, o.night * 1.8 - 0.6));
  if (!wet && dark > 0) out.push({ kind: 'fireflies', strength: dark * (JUNGLE.has(r) ? 1.4 : 1) });
  if (!wet && day > 0.6 && o.weather !== 'snow') out.push({ kind: 'butterflies', strength: Math.min(1, (day - 0.6) * 2.5) });
  if (BLOSSOM.has(r) && o.season === 'spring') out.push({ kind: 'petals', strength: wet ? 0.5 : 1 });
  if (o.season === 'autumn' && !JUNGLE.has(r)) out.push({ kind: 'leaves', strength: wet ? 0.6 : 1 });
  if (JUNGLE.has(r) && day > 0.4) out.push({ kind: 'pollen', strength: wet ? 0.3 : 0.8 });
  return out.filter((l) => l.strength > 0.02);
}
