import type { Site } from './site';

/**
 * Koi in the ponds (docs/3D-WORLD-PLAN.md, release 1): scenery, cheap, and only where the painting
 * has them, the foothills and the lands like them. Each fish swims a slow loop of its own under the
 * surface of a lake, wandering in and out a little as it goes, and the body's wave is drawn by the
 * graphics card (KoiScene.tsx). Pure: where each fish is at a moment, so it is tested without a screen.
 */

/** The regions with koi in their lakes. */
export const KOI_REGIONS = new Set(['azureFoothills', 'ownSect', 'willowmere', 'thousandIsles']);

/** Their colours: the red-orange, the white, the gold and the white with red of a koi pond. */
export const KOI_COLOURS = ['#e0592a', '#f2ede2', '#e9a93a', '#d9473a', '#f4d8a8'];

export interface Koi {
  /** The middle of its loop, and its loop's two radii. */
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  /** Radians a second round its loop: negative is the other way round. */
  speed: number;
  phase: number;
  /** How far under the water line it swims, in metres. */
  depth: number;
  length: number;
  colour: string;
  /** The height of its water: a terrace pond's own, or the region's water line. */
  surface: number;
}

function rand(i: number, k: number, salt: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(k, 668265263) ^ Math.imul(salt, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The koi of a place: a shoal in each lake, kept well inside its banks. None in a dark or wild land. */
export function koiOf(site: Site, perLake = 14): Koi[] {
  if (!KOI_REGIONS.has(site.regionId)) return [];
  const out: Koi[] = [];
  for (const [l, lake] of (site.land.lakes ?? []).entries()) {
    for (let i = 0; i < perLake; i++) {
      const salt = site.land.seed * 31 + l;
      const reach = lake.r * 0.7;
      // The loop's middle, and its size, both inside the lake: a fish never swims onto the bank.
      const a = rand(i, 1, salt) * Math.PI * 2;
      const off = rand(i, 2, salt) * reach * 0.45;
      const room = reach - off;
      out.push({
        cx: lake.x + Math.cos(a) * off,
        cz: lake.z + Math.sin(a) * off,
        rx: room * (0.4 + rand(i, 3, salt) * 0.6),
        rz: room * (0.4 + rand(i, 4, salt) * 0.6),
        speed: (0.12 + rand(i, 5, salt) * 0.16) * (rand(i, 6, salt) < 0.5 ? -1 : 1),
        phase: rand(i, 7, salt) * Math.PI * 2,
        depth: 0.25 + rand(i, 8, salt) * 0.45,
        length: 0.55 + rand(i, 9, salt) * 0.4,
        colour: KOI_COLOURS[Math.floor(rand(i, 10, salt) * KOI_COLOURS.length)],
        surface: lake.surface ?? site.land.waterLevel,
      });
    }
  }
  return out;
}

/** Where a fish is at `t` seconds, and which way it faces (radians about the up axis, 0 along +z). */
export function koiAt(k: Koi, t: number): { x: number; z: number; depth: number; heading: number } {
  const a = k.phase + t * k.speed;
  // Wandering in and out of its loop a little, so the shoal does not turn like a wheel.
  const wander = 1 + 0.12 * Math.sin(a * 2.3 + k.phase);
  const x = k.cx + Math.cos(a) * k.rx * wander;
  const z = k.cz + Math.sin(a) * k.rz * wander;
  // Facing along its way: the loop's tangent, the way it is going round.
  const dx = -Math.sin(a) * k.rx * Math.sign(k.speed);
  const dz = Math.cos(a) * k.rz * Math.sign(k.speed);
  return { x, z, depth: k.depth + 0.08 * Math.sin(t * 0.7 + k.phase), heading: Math.atan2(dx, dz) };
}
