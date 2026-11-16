import { ALL_DAO_ORDER, DAOS, type DaoId } from '../../data/daos';
import { SMALL_DAO_THEMES } from '../../data/smallDaos';
import { MAIN_DAO_REGION, REGION_BY_NAME, WORLD_REGIONS, type RegionPlace } from '../../data/worlds';

/**
 * The Three Thousand, one entry and one fixed place each (roadmap stage 42). Loaded with the galaxy
 * page only: the small Daos' names are long, and nothing else in the game needs them.
 *
 * The order is fixed: the game's own Daos first, then the small Daos in the order they arrive. A
 * world's place comes from its index and nothing else, so it never moves between visits or lives.
 */

export interface WorldEntry {
  index: number;
  name: string;
  region: string;
  /** One of the game's own Daos. */
  daoId?: DaoId;
  /** A small Dao: its place in the order they arrive (universe.ts, smallDaos). */
  small?: number;
}

export const WORLDS: WorldEntry[] = [
  ...ALL_DAO_ORDER.map((id, i) => ({ index: i, name: DAOS[id].name, region: MAIN_DAO_REGION[id], daoId: id })),
  ...SMALL_DAO_THEMES.flatMap((theme) => theme.daos.map((name) => ({ name, region: theme.name }))).map((w, n) => ({
    index: ALL_DAO_ORDER.length + n,
    name: w.name,
    region: w.region,
    small: n,
  })),
];

/**
 * The Daos that joined the game's own after the galaxy first opened (stage 42, release 2). A world's
 * place comes from its seed; these take seeds after the first three thousand, and the rest keep the
 * seed they opened with, so no world already on the map moves.
 */
const LATER_DAOS: DaoId[] = ['whip', 'fan'];
const FIRST_MAIN = ALL_DAO_ORDER.filter((id) => !LATER_DAOS.includes(id));

export function worldSeed(w: WorldEntry): number {
  if (w.daoId !== undefined) {
    const later = LATER_DAOS.indexOf(w.daoId);
    return later >= 0 ? 3000 + later : FIRST_MAIN.indexOf(w.daoId);
  }
  return FIRST_MAIN.length + (w.small ?? 0);
}

// ── Layout ───────────────────────────────────────────────

/** The galaxy's radius, in scene units. */
export const GALAXY_RADIUS = 100;
/** How far each arm winds, heart to rim (radians), and where the arms begin. */
export const ARM_WIND = 2.7 * Math.PI;
export const ARM_INNER = 0.1;

/** A small, fast, seeded random source: the same seed, the same sequence, on every machine. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A normally distributed number, from two uniform ones. */
export function gauss(rand: () => number): number {
  const u = Math.max(1e-9, rand());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/** A point on an arm at distance t (0 heart, 1 rim), on the galaxy's plane (y = 0). */
export function armPoint(arm: 0 | 1, t: number): [number, number, number] {
  const r = GALAXY_RADIUS * (ARM_INNER + (1 - ARM_INNER) * t);
  const a = arm * Math.PI + ARM_WIND * t;
  return [Math.cos(a) * r, 0, Math.sin(a) * r];
}

/** The middle of a region. */
export function regionCentre(place: RegionPlace): [number, number, number] {
  if ('arm' in place) return armPoint(place.arm, place.t);
  if ('core' in place) return place.core === 0 ? [-5, 2, 3] : [5, -1.5, -3];
  return [0, 0, 0];
}

/** Every world's place, three numbers each, in WORLDS order. */
export function worldPositions(): Float32Array {
  const out = new Float32Array(WORLDS.length * 3);
  for (const w of WORLDS) {
    const rand = seeded(9157 + worldSeed(w) * 7919);
    const place = REGION_BY_NAME[w.region].place;
    const main = w.daoId !== undefined;
    let x: number, y: number, z: number;
    if ('arm' in place) {
      // Along the arm, a little either side of the region's middle, and across it a loose band.
      const t = Math.max(0.02, Math.min(1.02, place.t + gauss(rand) * (main ? 0.012 : 0.026)));
      [x, , z] = armPoint(place.arm, t);
      const spread = main ? 2.2 : 4.2;
      x += gauss(rand) * spread;
      z += gauss(rand) * spread;
      y = gauss(rand) * (main ? 0.6 : 1.4) * (1.2 - 0.6 * t);
    } else if ('core' in place) {
      const [cx, cy, cz] = regionCentre(place);
      const s = main ? 2.6 : 4.5;
      x = cx + gauss(rand) * s;
      y = cy + gauss(rand) * s * 0.55;
      z = cz + gauss(rand) * s;
    } else {
      // The halo: scattered outside the arms, above and below the plane.
      const a = rand() * Math.PI * 2;
      const r = GALAXY_RADIUS * (1.08 + rand() * 0.28);
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      y = gauss(rand) * 14;
    }
    out[w.index * 3] = x;
    out[w.index * 3 + 1] = y;
    out[w.index * 3 + 2] = z;
  }
  return out;
}

/** Each region's middle as its worlds actually fall (the halo's is drawn at its edge, for a label). */
export function regionCentres(positions: Float32Array): Record<string, [number, number, number]> {
  const out: Record<string, [number, number, number]> = {};
  for (const r of WORLD_REGIONS) {
    if ('halo' in r.place) {
      out[r.name] = [GALAXY_RADIUS * 0.85, 18, -GALAXY_RADIUS * 0.85];
      continue;
    }
    let x = 0, y = 0, z = 0, n = 0;
    for (const w of WORLDS) {
      if (w.region !== r.name) continue;
      x += positions[w.index * 3];
      y += positions[w.index * 3 + 1];
      z += positions[w.index * 3 + 2];
      n++;
    }
    out[r.name] = [x / n, y / n, z / n];
  }
  return out;
}
