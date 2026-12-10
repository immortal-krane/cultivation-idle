import type { LandProfile, Shelf } from './regions';

/**
 * The land of a region, as a height function (docs/SPEC.md (M19)).
 *
 * Pure and deterministic: the same region is the same place every visit, the renderer and the
 * walking rules read one function, and it can be tested without a screen. Three things shape it:
 *
 * - **Hills**, from seeded fractal noise, raised to a power so the low ground is broad and the peaks
 *   are few. The foothills are cut into terraces, as their painting is.
 * - **A clearing at the centre**, where the region's town stands and where you arrive: flat, and
 *   always above the water.
 * - **A ring of mountains at the edge.** You may walk anywhere inside `WALK_RADIUS`; beyond it the
 *   land rises into peaks, so the edge of the world is something you can see rather than a wall.
 */

/** The land is drawn from -HALF to HALF on both axes, in metres. */
export const HALF = 185;
/** How far from the centre you may walk. */
export const WALK_RADIUS = 155;
/** The flat ground at the centre: the town. */
export const CLEARING = 16;
/** How much higher the mountains at the edge stand than the land inside them. */
const RIM = 48;
/** How far, in metres, the hills' noise is pushed about by its warp (baseHeight). */
const WARP = 46;

function hash(ix: number, iz: number, seed: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Value noise in [0, 1). */
function noise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash(ix, iz, seed);
  const b = hash(ix + 1, iz, seed);
  const c = hash(ix, iz + 1, seed);
  const d = hash(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

/** Five octaves of it, in [0, 1). */
export function fbm(x: number, z: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < 5; o++) {
    sum += amp * noise(x * freq, z * freq, seed + o * 101);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

/** The height of the town's clearing: a little above the water, whatever the land around it does. */
export function clearingHeight(land: LandProfile): number {
  return land.waterLevel + (land.clearing ?? 1.2);
}

/**
 * Ground levelled for something built on it: a town, a sect's plateau. Flat to radius `r` at
 * height `h`, easing back into the land over `falloff` metres.
 */
export interface Pad {
  x: number;
  z: number;
  r: number;
  h: number;
  falloff?: number;
  /** A square pad, turned `rot`, `r` from its middle to each side: a raised courtyard (sets.ts). */
  square?: number;
}

/** A road: a strip of ground graded evenly from one end's height to the other's. */
export interface Road {
  /** Stairs: steeper than a road may be, because the steps take it (site.ts). */
  stairs?: boolean;
  /** Carried over a gorge on a bridge (site.ts, outskirts bridges): it shapes no ground under it. */
  over?: boolean;
  a: { x: number; z: number; h: number };
  b: { x: number; z: number; h: number };
  width: number;
}

/**
 * A river: a channel cut below the water line along a winding line, so the region's own water (or
 * lava) fills it. Laid by the site (water.ts), clear of the town and the sect.
 */
export interface River {
  pts: { x: number; z: number }[];
  /** Half the width of its bed, and how far its banks run up to the land, in metres. */
  hw: number;
  bank: number;
  /** The height of its bed. */
  bed: number;
  /** A terrace's channel has water of its own, at this height (channels.ts); a river is filled by the region's water. */
  surface?: number;
  /** A stream across a shelf to a fall's lip (site.ts): water of its own like a channel's, but not one of the terraces' channels. */
  stream?: boolean;
  /** Cut after the ground is levelled, not before: a town's own water, drawn by its plan close by its houses (townPlan.ts). */
  dug?: boolean;
  /** A mill's race: a road does not bridge it by rule; the plan's own bridge spans it. */
  race?: boolean;
  /** Its bounds, widened by its banks, so most of the land can skip it at once. */
  box: { x0: number; x1: number; z0: number; z1: number };
}

/** A lake: a round basin cut below the water line. */
export interface Lake {
  x: number;
  z: number;
  r: number;
  bank: number;
  bed: number;
  /**
   * A pond up on a terrace has water of its own, at this height, above the region's water line
   * (site.ts, pondSpots); a lake without it is filled by the region's water.
   */
  surface?: number;
  /** A seat's garden pond (site.ts): dug into the seat's levelled ground, where other water is cut before it is levelled. */
  garden?: boolean;
}

/** The land shaped by what stands on it (site.ts): its rivers and lakes, its pads, then its roads over them. */
export interface Shaped {
  rivers?: River[];
  lakes?: Lake[];
  pads?: Pad[];
  roads?: Road[];
}

/**
 * How far into open water a point is: 1 in a river's bed or a lake, easing to 0 at the top of their
 * banks, and the bed's height there.
 */
export function wetness(land: Shaped, x: number, z: number): { w: number; bed: number; dug: boolean } {
  let w = 0;
  let bed = 0;
  let dug = false;
  for (const r of land.rivers ?? []) {
    if (x < r.box.x0 || x > r.box.x1 || z < r.box.z0 || z > r.box.z1) continue;
    let d = Infinity;
    for (let i = 0; i < r.pts.length - 1; i++) d = Math.min(d, alongSegment(x, z, r.pts[i], r.pts[i + 1]).d);
    const k = 1 - smoothstep(r.hw, r.hw + r.bank, d);
    if (k > w) {
      w = k;
      bed = r.bed;
      dug = !!r.stream || !!r.dug;
    }
  }
  for (const l of land.lakes ?? []) {
    const k = 1 - smoothstep(l.r, l.r + l.bank, Math.hypot(x - l.x, z - l.z));
    if (k > w) {
      w = k;
      bed = l.bed;
      dug = !!l.garden;
    }
  }
  return { w, bed, dug };
}

/** The ground's height at (x, z), in metres: the land, then anything built on it. */
export function heightAt(land: LandProfile & Shaped, x: number, z: number): number {
  let h = baseHeight(land, x, z);
  // Rivers and lakes first, so a town or a landmark's level ground can still stand by the water.
  const wet = wetness(land, x, z);
  if (wet.w > 0 && h > wet.bed) h += (wet.bed - h) * wet.w;
  for (const p of land.pads ?? []) {
    const d = p.square === undefined ? Math.hypot(x - p.x, z - p.z) : squareDistance(p.square, x - p.x, z - p.z);
    const w = 1 - smoothstep(p.r, p.r + (p.falloff ?? 10), d);
    if (w > 0) h += (p.h - h) * w;
  }
  // A seat's stream and its garden pond are dug into ground already levelled for the seat (site.ts):
  // cut again after the pads, which would otherwise fill them in.
  if (wet.dug && h > wet.bed) h += (wet.bed - h) * wet.w;
  // The nearest road decides: blending each in turn raised a hump where two roads of different
  // grades meet (a road and the stairs it runs into), each reaching a few metres past its end.
  let near: { h: number; w: number; d: number } | null = null;
  for (const r of land.roads ?? []) {
    if (r.over) continue;
    const { t, d } = alongSegment(x, z, r.a, r.b);
    // A road does not dam a river: where it crosses one, a bridge carries it (water.ts).
    const w = (1 - smoothstep(r.width / 2, r.width / 2 + 4, d)) * (1 - wet.w);
    if (w > 0 && (!near || d < near.d)) near = { h: r.a.h + (r.b.h - r.a.h) * t, w, d };
  }
  if (near) h += (near.h - h) * near.w;
  return h;
}

/** How far a point is from a square's middle, side-on: its larger distance along the square's own two axes. */
function squareDistance(rot: number, dx: number, dz: number): number {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return Math.max(Math.abs(dx * c - dz * s), Math.abs(dx * s + dz * c));
}

/** How far along a segment the nearest point is (0..1), and how far away it is. */
export function alongSegment(x: number, z: number, a: { x: number; z: number }, b: { x: number; z: number }) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len2 = dx * dx + dz * dz || 1;
  const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / len2));
  return { t, d: Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t)) };
}

/**
 * The hills alone: smooth, before the foothills are cut into terraces, the clearing is levelled and
 * the rim raised. A terrace's steps follow its contours, so the channels along them do too (channels.ts).
 */
export function hillHeight(land: LandProfile, x: number, z: number): number {
  const wx = x + (fbm(x * 0.012, z * 0.012, land.seed + 211) - 0.5) * WARP;
  const wz = z + (fbm(x * 0.012, z * 0.012, land.seed + 223) - 0.5) * WARP;
  const n = Math.min(1, Math.max(0, (fbm(wx * land.scale, wz * land.scale, land.seed) - 0.3) / 0.45));
  return land.amp * Math.pow(n, 1.3);
}

/**
 * How far onto a shelf a point is: 0 on the low ground before its cliff, 1 on the raised land behind
 * it, in between on the cliff's face and past the ends of its line, where the raised land eases down.
 */
export function shelfLift(shelf: Shelf, x: number, z: number): number {
  const { d, ends } = shelfAt(shelf, x, z);
  return smoothstep(-shelf.face / 2, shelf.face / 2, d) * ends;
}

/**
 * Where a point stands against a shelf's cliff: how far from its line (`d`, in metres, positive up
 * on the shelf and negative out in front of it), and how much of the cliff is left there (`ends`: 1
 * along the line, easing to 0 past either end of it).
 */
function shelfAt(shelf: Shelf, x: number, z: number): { d: number; ends: number } {
  if (shelf.closed) return loopAt(shelf.pts, x, z);
  let best = Infinity;
  let side = 0;
  let beyond = 0;
  const n = shelf.pts.length;
  for (let i = 0; i < n - 1; i++) {
    const a = shelf.pts[i];
    const b = shelf.pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len2 = dx * dx + dz * dz || 1;
    const raw = ((x - a.x) * dx + (z - a.z) * dz) / len2;
    // The first and last stretches run on past their ends, so the raised land has an edge all the way out.
    const t = (i === 0 && raw < 0) || (i === n - 2 && raw > 1) ? raw : Math.min(1, Math.max(0, raw));
    const d = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
    if (d < best) {
      best = d;
      // North of a line drawn west to east is the high side.
      side = dx * (z - a.z) - dz * (x - a.x) < 0 ? 1 : -1;
      const len = Math.sqrt(len2);
      beyond = t < 0 ? -t * len : t > 1 ? (t - 1) * len : 0;
    }
  }
  return { d: side * best, ends: 1 - smoothstep(0, shelf.taper, beyond) };
}

/** As shelfAt, round a closed loop: how far from its line, positive inside it; no ends to ease past. */
function loopAt(pts: { x: number; z: number }[], x: number, z: number): { d: number; ends: number } {
  let best = Infinity;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[j];
    const b = pts[i];
    best = Math.min(best, alongSegment(x, z, a, b).d);
    if ((b.z > z) !== (a.z > z) && x < ((a.x - b.x) * (z - b.z)) / (a.z - b.z) + b.x) inside = !inside;
  }
  return { d: inside ? best : -best, ends: 1 };
}

/** Whether a point is up on one of the land's shelves, or on a cliff's face. */
export function onShelf(land: LandProfile, x: number, z: number): boolean {
  return (land.shelves ?? []).some((s) => shelfLift(s, x, z) > 0.02);
}

/** The land alone, before anything is built on it. */
export function baseHeight(land: LandProfile, x: number, z: number): number {
  // Fractal noise bunches between 0.3 and 0.7 (measured over every region), which made shallow,
  // samey land with no water in it at all. Stretched to fill 0..1, then bent so the low ground
  // is broad and the high ground rarer.
  // The noise is sampled through a gentle warp of itself, so ridges bend and valleys wander the way
  // land worn by water does, instead of sitting in the round blobs plain noise makes.
  let h = hillHeight(land, x, z);
  if (land.terrace > 0) {
    const q = h / land.terrace;
    const f = q - Math.floor(q);
    // Mostly flat steps with a steep rise at the end of each: farmed terraces.
    h = (Math.floor(q) + smoothstep(0.78, 1, f)) * land.terrace;
  }
  // A shelf: level ground at its height behind its cliff, keeping a little of any hill that stood higher.
  // Every shelf's foot is pressed down before any is raised, so one shelf's apron does not press down
  // the top of another beside it (Cloudpiercer's saddle between its spires).
  const at = (land.shelves ?? []).map((s) => ({ s, ...shelfAt(s, x, z) }));
  for (const { s, d, ends } of at) {
    // In front of the cliff the ground is pressed down to its foot, easing back to the land over the apron.
    if (s.foot !== undefined && d < s.face / 2 && h > s.foot) h += (s.foot - h) * (1 - smoothstep(0, s.apron ?? 20, -d)) * ends;
  }
  for (const { s, d, ends } of at) {
    const k = smoothstep(-s.face / 2, s.face / 2, d) * ends;
    if (k > 0) h += (Math.max(s.top, s.top + (h - s.top) * 0.3) - h) * k;
  }
  const r = Math.hypot(x, z);
  // The clearing: flat at the centre, easing into the land around it.
  h = clearingHeight(land) + (h - clearingHeight(land)) * smoothstep(CLEARING, CLEARING + 14, r);
  // The rim: peaks rising past the edge of where you may walk.
  const rim = smoothstep(WALK_RADIUS - 6, HALF, r);
  h += rim * rim * RIM * (0.75 + 0.5 * fbm(x * 0.05, z * 0.05, land.seed + 7));
  return h;
}

/** The slope at (x, z), as rise over run: 0 is flat, 1 is 45 degrees. */
export function slopeAt(land: LandProfile & Shaped, x: number, z: number): number {
  const e = 0.5;
  const dx = (heightAt(land, x + e, z) - heightAt(land, x - e, z)) / (2 * e);
  const dz = (heightAt(land, x, z + e) - heightAt(land, x, z - e)) / (2 * e);
  return Math.hypot(dx, dz);
}

export interface Placed {
  x: number;
  z: number;
  y: number;
  scale: number;
  turn: number;
  /** Bent by the wind (placement.ts, windBent): how far its top leans, in radians, and which way. */
  lean?: number;
  leanTo?: number;
  /** A tree planted where a region's map paints it (site.ts, GROVES): the model it is, whatever the forest's mix would have made it. */
  model?: string;
}

/**
 * Where things stand: trees, rocks. Seeded, so a tree is in the same place every visit. Nothing in
 * the water (unless it is a dead tree in a marsh, which stands in it), nothing on a cliff, nothing
 * in the town's clearing, nothing out on the rim beyond where you can walk to see it up close.
 */
export function scatter(land: LandProfile & Shaped, count: number, salt: number, opts: { inWater?: boolean; maxSlope?: number } = {}): Placed[] {
  const out: Placed[] = [];
  const maxSlope = opts.maxSlope ?? 0.9;
  for (let i = 0; out.length < count && i < count * 12; i++) {
    const x = (hash(i, 1, land.seed + salt) * 2 - 1) * (WALK_RADIUS + 14);
    const z = (hash(i, 2, land.seed + salt) * 2 - 1) * (WALK_RADIUS + 14);
    const r = Math.hypot(x, z);
    if (r < CLEARING + 6 || r > WALK_RADIUS + 14) continue;
    // Nothing growing in a town, on a sect's plateau or in the road.
    if ((land.pads ?? []).some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 4)) continue;
    if ((land.roads ?? []).some((rd) => alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + 2.5)) continue;
    const y = heightAt(land, x, z);
    if (!opts.inWater && y < land.waterLevel + 0.2) continue;
    if (slopeAt(land, x, z) > maxSlope) continue;
    out.push({ x, z, y, scale: 0.7 + hash(i, 3, land.seed + salt) * 0.7, turn: hash(i, 4, land.seed + salt) * Math.PI * 2 });
  }
  return out;
}
