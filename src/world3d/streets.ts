import { alongSegment, HALF } from './terrain';
import { TOWN_LANES, TOWN_RADIUS, type Piece, type Site } from './site';

/**
 * A town's ground, as the people who walk it have worn it (Cloudrest, 2026-12-04): grey paving down
 * the lane through the market, along the side lanes and up to each door that opens, worn earth where
 * people stand at the stalls and along the roads out, and grass beyond. Before, the land was one
 * green under the whole market, and nothing told you where the doors were.
 *
 * Pure. `strokesOf` lays the town out as strokes (a segment with a half-width, paving or earth),
 * following the lanes, the doors and the roads the site already has, so the art only ever leads to
 * places you can reach. `maskOf` bakes them once into a small picture over the land (paving in red,
 * earth in green) which the ground's own material reads (WalkScene.tsx, Land): no meshes, one stone
 * pattern drawn in the ground's shader, and the sun's shadows still fall on it.
 */

export type StrokeKind = 'pave' | 'earth';
export interface Stroke {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  /** Half its width, in metres. */
  hw: number;
  kind: StrokeKind;
}

/** Which regions have their town's ground worn: those laid out from the map, with their lanes. */
export function hasStreets(site: Site): boolean {
  return !!site.town && !!TOWN_LANES[site.regionId];
}

/** The main lane's half-width: a cart and two walkers abreast. */
export const MAIN_HW = 2.6;
/** A side lane or the way to a door. */
export const LANE_HW = 1.5;
export const DOOR_HW = 1.15;
/** How far worn earth reaches beyond the paving's edge. */
export const FRINGE = 0.6;

const seg = (ax: number, az: number, bx: number, bz: number, hw: number, kind: StrokeKind): Stroke => ({ ax, az, bx, bz, hw, kind });
const dot = (ax: number, az: number, bx: number, bz: number, r: number, kind: StrokeKind): Stroke => seg(ax, az, bx, bz, r, kind);

/** The point of the paved strokes nearest (x, z). */
function nearestPaved(strokes: Stroke[], x: number, z: number): { x: number; z: number } | null {
  let best: { x: number; z: number; d: number } | null = null;
  for (const s of strokes) {
    if (s.kind !== 'pave' || s.hw < LANE_HW) continue;
    const a = { x: s.ax, z: s.az };
    const b = { x: s.bx, z: s.bz };
    const { t, d } = alongSegment(x, z, a, b);
    if (!best || d < best.d) best = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, d };
  }
  return best;
}

/** Where a piece's front is, `dist` out from its middle (a piece faces +z at rot 0). */
const front = (p: Piece, dist: number) => ({ x: p.x + Math.sin(p.rot) * dist, z: p.z + Math.cos(p.rot) * dist });

export function strokesOf(site: Site): Stroke[] {
  if (!hasStreets(site)) return [];
  const lanes = TOWN_LANES[site.regionId];
  const R = TOWN_RADIUS[site.town!.tier];
  const out: Stroke[] = [];
  // The lanes: the main one wide, the others narrower, each segment as laid.
  for (const [name, pts] of Object.entries(lanes)) {
    const hw = name === 'main' ? MAIN_HW : LANE_HW;
    for (let i = 1; i < pts.length; i++) out.push(seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], hw, 'pave'));
  }
  // The roads: paved where they stay by the town or climb to the stairs (the way to the sect),
  // worn earth where they go out into the wilds. Stairs are their own steps.
  const roads = site.land.roads ?? [];
  const stairEnds = roads.filter((r) => r.stairs).flatMap((r) => [r.a, r.b]);
  const touchesStairs = (p: { x: number; z: number }) => stairEnds.some((e) => Math.hypot(e.x - p.x, e.z - p.z) < 1);
  for (const r of roads) {
    if (r.stairs) continue;
    const near = Math.hypot(r.a.x, r.a.z) < R + 25 && Math.hypot(r.b.x, r.b.z) < R + 25;
    const paved = near || touchesStairs(r.a) || touchesStairs(r.b);
    out.push(seg(r.a.x, r.a.z, r.b.x, r.b.z, paved ? r.width / 2 : r.width / 2 - 0.4, paved ? 'pave' : 'earth'));
  }
  const town = site.pieces.filter((p) => Math.hypot(p.x, p.z) < R + 12);
  // To each door that opens (and the shrine and the well): from the doorstep out to where you stand
  // to go in, and on to the nearest lane.
  for (const p of town) {
    const opens = (p.venue && p.venue !== 'market') || p.kind === 'shrine';
    const pavilion = p.kind === 'well';
    if (!opens && !pavilion) continue;
    const step = front(p, pavilion ? 0 : p.d / 2);
    const door = front(p, (pavilion ? Math.max(p.w, p.d) / 2 : p.d / 2) + 1.6);
    if (pavilion) out.push(dot(p.x, p.z, p.x, p.z, Math.max(p.w, p.d) / 2 + 1, 'pave'));
    else out.push(seg(step.x, step.z, door.x, door.z, DOOR_HW, 'pave'));
    const to = nearestPaved(out, door.x, door.z);
    if (to) out.push(seg(door.x, door.z, to.x, to.z, DOOR_HW, 'pave'));
  }
  // The teleportation array is walked onto, not into: a path to its edge.
  for (const d of site.doors) {
    if (!d.teleport || Math.hypot(d.x, d.z) > R + 25) continue;
    const to = nearestPaved(out, d.x, d.z);
    if (to) out.push(seg(d.x, d.z, to.x, to.z, DOOR_HW, 'pave'));
  }
  // Worn earth where people stand: along each stall's front, before the notice board, and round
  // the props folk work at.
  for (const p of town) {
    if (p.kind === 'stall') {
      const f = front(p, p.d / 2 + 0.7);
      const ax = Math.cos(p.rot) * (p.w / 2 + 0.4);
      const az = -Math.sin(p.rot) * (p.w / 2 + 0.4);
      out.push(seg(f.x - ax, f.z - az, f.x + ax, f.z + az, 1.1, 'earth'));
    } else if (p.kind === 'prop') {
      const f = front(p, p.d / 2 + 0.8);
      const board = p.model === 'noticeBoard';
      out.push(dot(f.x, f.z, f.x, f.z, board ? 1.7 : 1.2, 'earth'));
      if (board) {
        const to = nearestPaved(out, f.x, f.z);
        if (to) out.push(seg(f.x, f.z, to.x, to.z, 0.9, 'earth'));
      }
    }
  }
  return out;
}

/** The baked strokes: a square picture over the land, `size` texels a side, paving in R, earth in G. */
export interface StreetMask {
  size: number;
  half: number;
  data: Uint8Array;
}

/** A little unevenness along an edge, so the paving's border is worn, not ruled. Deterministic. */
function wobble(x: number, z: number): number {
  const h = Math.sin(x * 1.7 + z * 2.3) * 0.5 + Math.sin(x * 0.53 - z * 0.71) * 0.5;
  return h * 0.22;
}

/** How much a texel at distance `d` from a stroke of half-width `hw` is covered: soft over `soft` metres. */
function cover(d: number, hw: number, soft: number): number {
  return Math.max(0, Math.min(1, (hw - d) / soft + 0.5));
}

/**
 * Bakes the strokes. Each stroke only touches the texels round it, so a town's worth costs a few
 * milliseconds once, at the walk's start.
 */
export function maskOf(strokes: Stroke[], size = 1024, half = HALF): StreetMask {
  const data = new Uint8Array(size * size * 4);
  const cell = (half * 2) / size;
  const pave = new Float32Array(size * size);
  const earth = new Float32Array(size * size);
  for (const s of strokes) {
    const reach = s.hw + (s.kind === 'pave' ? FRINGE : 0) + 0.6;
    const x0 = Math.max(0, Math.floor((Math.min(s.ax, s.bx) - reach + half) / cell));
    const x1 = Math.min(size - 1, Math.ceil((Math.max(s.ax, s.bx) + reach + half) / cell));
    const z0 = Math.max(0, Math.floor((Math.min(s.az, s.bz) - reach + half) / cell));
    const z1 = Math.min(size - 1, Math.ceil((Math.max(s.az, s.bz) + reach + half) / cell));
    const a = { x: s.ax, z: s.az };
    const b = { x: s.bx, z: s.bz };
    for (let j = z0; j <= z1; j++) {
      const z = -half + (j + 0.5) * cell;
      for (let i = x0; i <= x1; i++) {
        const x = -half + (i + 0.5) * cell;
        const d = alongSegment(x, z, a, b).d + wobble(x, z);
        const k = j * size + i;
        if (s.kind === 'pave') {
          pave[k] = Math.max(pave[k], cover(d, s.hw, 0.45));
          earth[k] = Math.max(earth[k], cover(d, s.hw + FRINGE, 0.8));
        } else earth[k] = Math.max(earth[k], cover(d, s.hw, 0.9));
      }
    }
  }
  for (let k = 0; k < size * size; k++) {
    data[k * 4] = Math.round(pave[k] * 255);
    data[k * 4 + 1] = Math.round(earth[k] * 255);
    data[k * 4 + 3] = 255;
  }
  return { size, half, data };
}

/** The mask where you stand: paving and earth, 0 to 1 (for the grass, which does not grow there). */
export function streetAt(mask: StreetMask | null, x: number, z: number): { pave: number; earth: number } {
  if (!mask) return { pave: 0, earth: 0 };
  const i = Math.floor(((x + mask.half) / (mask.half * 2)) * mask.size);
  const j = Math.floor(((z + mask.half) / (mask.half * 2)) * mask.size);
  if (i < 0 || j < 0 || i >= mask.size || j >= mask.size) return { pave: 0, earth: 0 };
  const k = (j * mask.size + i) * 4;
  return { pave: mask.data[k] / 255, earth: mask.data[k + 1] / 255 };
}
