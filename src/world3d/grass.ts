import type { SeasonId } from '../data/types';
import type { Site } from './site';
import { alongSegment, heightAt } from './terrain';
import { surfaceAt } from './walkSound';

/**
 * The grass round you as you walk (Roadmap: the look of the world): tufts that lean in the wind,
 * in the colours of the region's own ground, thick in the jungle, tall reeds in the marsh, dry and
 * sparse on the battlefield, none in the snow or the wastes. Pure: how much, how tall, what colour,
 * and whether any grows at a spot; GrassScene.tsx draws it.
 */

export interface GrassLook {
  /** Tufts per square metre, at most. */
  density: number;
  /** Metres. */
  height: number;
  /** Reeds: fewer, taller blades standing straighter. */
  reeds?: boolean;
}

export const GRASS: Record<string, GrassLook | null> = {
  ownSect: { density: 1.4, height: 0.5 },
  azureFoothills: { density: 1.5, height: 0.55 },
  blackwindMarsh: { density: 0.9, height: 1.1, reeds: true },
  emberWastes: null,
  frostpeak: null,
  leviathanCoast: { density: 0.9, height: 0.6 },
  soulValley: { density: 0.45, height: 0.45 },
  venomJungle: { density: 1.8, height: 0.85 },
  fallenBattlefield: { density: 0.8, height: 0.55 },
  willowmere: { density: 1.6, height: 0.7, reeds: true },
  redDust: { density: 0.7, height: 0.45 },
  kunlun: { density: 1.3, height: 0.6 },
  mirageSands: null,
  thousandIsles: { density: 1.1, height: 0.55 },
  ghostlightFens: { density: 0.9, height: 1.0, reeds: true },
  cloudpiercer: { density: 0.5, height: 0.4 },
  southernWilds: { density: 1.7, height: 0.9 },
};

export function grassFor(regionId: string, season: SeasonId): GrassLook | null {
  const look = GRASS[regionId] ?? null;
  // Thinner and shorter in winter, the jungle aside.
  if (!look || season !== 'winter' || regionId === 'venomJungle') return look;
  return { ...look, density: look.density * 0.55, height: look.height * 0.75 };
}

/**
 * The grass's colours, from the ground it grows on (regions.ts): darker than the ground at the
 * root, lighter at the tip, golden at the tip in autumn and paler in winter; reeds paler. Hex.
 */
export function grassColours(ground: { low: string; mid: string }, season: SeasonId, reeds = false): { root: string; tip: string } {
  // Reeds are paler than the dark marsh they stand in: olive at the root, dry tan at the tip.
  const root = reeds ? mix(ground.mid, '#6b6a40', 0.4) : mix(ground.low, '#000000', 0.25);
  let tip = reeds ? mix(ground.mid, '#b3a46a', 0.6) : mix(ground.mid, '#ffffff', 0.12);
  if (season === 'autumn') tip = mix(tip, '#d9b450', 0.45);
  if (season === 'winter') tip = mix(tip, '#c8c4b0', 0.4);
  return { root, tip };
}

function mix(a: string, b: string, k: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

/**
 * Whether grass grows at (x, z): not on paving, planks or snow (walkSound.ts), not in the water or
 * right at its edge, not on a road, not where a gathering spot or a waystone stands.
 */
export function grassAt(site: Site, x: number, z: number, keep: { x: number; z: number; r: number }[] = []): boolean {
  if (surfaceAt(site, x, z) !== 'grass') return false;
  const land = site.land;
  if (land.lava) return false;
  // Reeds stand in the shallows; grass stops at the bank.
  const wade = GRASS[site.regionId]?.reeds ? -0.5 : 0.25;
  if (heightAt(land, x, z) < land.waterLevel + wade) return false;
  for (const rd of land.roads ?? []) if (alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + 0.4) return false;
  for (const p of land.pads ?? []) if (Math.hypot(x - p.x, z - p.z) < p.r) return false;
  for (const k of keep) if (Math.hypot(x - k.x, z - k.z) < k.r) return false;
  return true;
}

/** How far the grass reaches from the figure, and the side of the square it is laid in. Metres. */
export const GRASS_REACH = 26;
export const GRASS_BOX = GRASS_REACH * 2;

/**
 * Where a tuft stands along one axis when the figure is at `c`: its place on the world's own grid
 * (`seed`, within one square), wrapped into the square round the figure. It only changes when the
 * tuft falls off one side of the square and comes back on the other.
 *
 * Worked out as the seed moved a whole number of squares, never from where the figure is: measured
 * from the figure it came out a hair different at every step (the last digit of the sum), so while
 * you walked nearly every tuft looked moved and was worked out again each frame, 3,000 of them for
 * the half dozen that had really crossed the edge (found 2026-11-30, with the frame-time test).
 */
export function tuftAxis(seed: number, c: number): number {
  return seed + Math.ceil((c - GRASS_REACH - seed) / GRASS_BOX) * GRASS_BOX;
}

/**
 * Where each tuft was last placed, x then z: not a number until it has been placed. At full
 * precision, because it is compared with where the tuft stands now (staleTufts): kept at half
 * precision no place ever matched, and every tuft was worked out again on every frame (found
 * 2026-11-28, a third of the frame in Cloudrest).
 */
export function tuftRecord(count: number): Float64Array {
  return new Float64Array(count * 2).fill(NaN);
}

/** How many tufts are not where the record has them, with the figure at (cx, cz): those to place again. */
export function staleTufts(record: ArrayLike<number>, seeds: { x: number; z: number }[], cx: number, cz: number): number {
  let stale = 0;
  for (let i = 0; i < seeds.length; i++) {
    if (record[i * 2] !== tuftAxis(seeds[i].x, cx) || record[i * 2 + 1] !== tuftAxis(seeds[i].z, cz)) stale++;
  }
  return stale;
}
