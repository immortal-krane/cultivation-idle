import type { WeatherKind } from './sky';
import { BUILD_SCALE, HOME_RADIUS, OWN_SECT_REGION, TOWN_RADIUS, type Site } from './site';
import { heightAt, WALK_RADIUS } from './terrain';

/**
 * What the walk sounds like (the sounds are src/audio, recorded ones src/assets/sfx): the ground
 * under your feet, and the loops of the place around you, each as loud as it should be where you
 * stand. Pure, so it can be tested without a speaker.
 */

export type Surface = 'grass' | 'concrete' | 'snow' | 'wood';

/** Snow underfoot in these. */
const SNOWY = new Set(['frostpeak']);
/** No birdsong or crickets in these: too hot, too dead, too high. */
const BARREN = new Set(['emberWastes', 'fallenBattlefield', 'soulValley']);
/** Wind always, and harder. */
const WINDY = new Set(['frostpeak', 'emberWastes', 'fallenBattlefield']);
/** Half the width of an old sect's compound (site.ts, SECT_BASE). */
const SECT_HALF = 24 * BUILD_SCALE;

/** The ground at (x, z): a pier's planks, a town's or a sect's paving, snow, or grass. */
export function surfaceAt(site: Site, x: number, z: number): Surface {
  for (const d of site.decks) {
    const c = Math.cos(d.rot);
    const s = Math.sin(d.rot);
    const lx = (x - d.x) * c - (z - d.z) * s;
    const lz = (x - d.x) * s + (z - d.z) * c;
    if (Math.abs(lx) <= d.hw && Math.abs(lz) <= d.hd) return d.stone ? 'concrete' : 'wood';
  }
  if (site.town && Math.hypot(x, z) < TOWN_RADIUS[site.town.tier]) return 'concrete';
  if (site.regionId === OWN_SECT_REGION && Math.hypot(x, z) < HOME_RADIUS) return 'concrete';
  if (site.sect && Math.abs(x - site.sect.x) < SECT_HALF && Math.abs(z - site.sect.z) < SECT_HALF) return 'concrete';
  return SNOWY.has(site.regionId) ? 'snow' : 'grass';
}

/** Where open water lies (not lava), on a coarse grid, for the river's loop to rise as you near it. */
export function waterPoints(site: Site, step = 6): { x: number; z: number }[] {
  const land = site.land;
  if (land.lava) return [];
  const out: { x: number; z: number }[] = [];
  for (let x = -WALK_RADIUS; x <= WALK_RADIUS; x += step) {
    for (let z = -WALK_RADIUS; z <= WALK_RADIUS; z += step) {
      if (Math.hypot(x, z) <= WALK_RADIUS && heightAt(land, x, z) < land.waterLevel - 0.3) out.push({ x, z });
    }
  }
  return out;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * How loud each loop is where you stand: open country by day, birdsong among green things by day,
 * crickets by night, wind (more on the heights and in the wastes, and in a storm or snow), rain in
 * rain, a town's crowd as you near its middle, water as you near it, lava's crackle in the lava
 * lands. `night` is 0 at noon to 1 at midnight (sky.ts).
 */
export function ambienceLevels(
  site: Site,
  at: { x: number; z: number },
  o: { night: number; weather: WeatherKind; strength: number; water: { x: number; z: number }[] },
): Record<string, number> {
  const day = 1 - o.night;
  const r = site.regionId;
  const living = !BARREN.has(r) && !site.land.lava && !SNOWY.has(r);
  const wet = o.weather === 'rain' || o.weather === 'storm';
  const levels: Record<string, number> = {};
  levels['amb-country'] = 0.12 + 0.25 * day;
  if (living) {
    levels['amb-birds'] = wet ? 0.05 : 0.45 * clamp(day * 1.4 - 0.3);
    levels['amb-night'] = 0.5 * clamp(o.night * 1.6 - 0.5);
  }
  levels['amb-wind'] = 0.1 + (WINDY.has(r) ? 0.35 : 0) + (o.weather === 'storm' ? 0.4 : o.weather === 'snow' || o.weather === 'dust' ? 0.3 : 0);
  if (wet) levels['amb-rain'] = 0.35 + 0.45 * o.strength;
  if (site.town) {
    const R = TOWN_RADIUS[site.town.tier];
    // The crowd thins by night.
    levels['amb-town'] = 0.5 * clamp(1 - Math.hypot(at.x, at.z) / (R + 12)) * (0.4 + 0.6 * day);
  }
  let near = Infinity;
  for (const w of o.water) near = Math.min(near, Math.hypot(w.x - at.x, w.z - at.z));
  if (near < 40) levels['amb-river'] = 0.6 * clamp(1 - near / 40);
  if (site.land.lava) levels['amb-fire'] = 0.4;
  return levels;
}

/** How far apart footfalls are, walking and running (metres). */
export function strideFor(speed: number): number {
  return speed > 7 ? 2.4 : 1.7;
}
