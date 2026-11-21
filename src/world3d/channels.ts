import type { LandProfile } from './regions';
import { alongSegment, CLEARING, hillHeight, WALK_RADIUS, type River, type Road } from './terrain';
import type { Keep } from './wilds';

/**
 * Irrigation channels along the foothills' terraces (docs/3D-WORLD-PLAN.md, release 1): narrow
 * runs of water through a terrace's field, following the terrace round the hill, with water of their
 * own a hand below the field. Where a road crosses one, a small humped stone footbridge carries it,
 * and every channel has one across its own field as well.
 *
 * A terrace's steps follow the smooth hills' contours (terrain.ts, baseHeight), so a channel is
 * traced along one: from a seed, along the contour each way, kept to it at every step, until it
 * meets something kept clear, the town, the rim, or its length. Pure and seeded: the same channels
 * every visit, tested without a screen.
 */

/** How many channels each region has. */
export const CHANNELS: Record<string, number> = { azureFoothills: 5 };

/** How much a footbridge humps up over its channel, in the middle (site.ts, deckHeight). */
export const FOOTBRIDGE_RISE = 0.45;

/** A channel's half-width, the width of its banks, its depth below the field, and its water's. */
export const CHANNEL = { hw: 0.5, bank: 0.55, depth: 0.55, water: 0.14 } as const;

/** Where along a terrace's step the channel runs: through the middle of its field, both banks the same field. */
const AT_STEP = 0.45;
const STEP = 2;
const MAX_LEN = 80;
const MIN_LEN = 24;

function rand(i: number, k: number, salt: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(k, 668265263) ^ Math.imul(salt, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function gradient(land: LandProfile, x: number, z: number): { gx: number; gz: number } {
  const e = 0.4;
  return {
    gx: (hillHeight(land, x + e, z) - hillHeight(land, x - e, z)) / (2 * e),
    gz: (hillHeight(land, x, z + e) - hillHeight(land, x, z - e)) / (2 * e),
  };
}

/** Moves a point onto the contour at `level`, or null if the hills are too flat there to have one. */
function onContour(land: LandProfile, x: number, z: number, level: number): { x: number; z: number } | null {
  for (let i = 0; i < 6; i++) {
    const { gx, gz } = gradient(land, x, z);
    const g2 = gx * gx + gz * gz;
    if (g2 < 0.004) return null;
    const off = (hillHeight(land, x, z) - level) / g2;
    x -= off * gx;
    z -= off * gz;
    if (Math.abs(off) * Math.sqrt(g2) < 0.01) break;
  }
  return Math.abs(hillHeight(land, x, z) - level) < 0.05 ? { x, z } : null;
}

/**
 * The region's channels, each a line of points along a terrace's foot, with its field's height.
 * `keep`: what they keep clear of (the town, the sect, the ponds, the waystones); `roads` they may
 * cross, and are bridged where they do.
 */
export function layChannels(regionId: string, land: LandProfile, keep: Keep[], avoid: { x: number; z: number; r: number }[] = []): River[] {
  const want = CHANNELS[regionId] ?? 0;
  if (!want || land.terrace <= 0) return [];
  const out: River[] = [];
  const clear = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    if (r < CLEARING + 30 || r > WALK_RADIUS - 14) return false;
    if (keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + 3)) return false;
    if (avoid.some((k) => Math.hypot(x - k.x, z - k.z) < k.r)) return false;
    // Apart from the channels already laid: one to a terrace's stretch.
    return !out.some((c) => c.pts.some((p) => Math.hypot(p.x - x, p.z - z) < 14));
  };
  for (let i = 0; i < 400 && out.length < want; i++) {
    const a = rand(i, 1, land.seed + 91) * Math.PI * 2;
    const d = 50 + rand(i, 2, land.seed + 91) * 85;
    const sx = Math.sin(a) * d;
    const sz = Math.cos(a) * d;
    const q = hillHeight(land, sx, sz) / land.terrace;
    const k = Math.floor(q);
    // Only above the water and below the high ground: the farmed terraces.
    const field = k * land.terrace;
    if (field < land.waterLevel + 1.2 || k < 1) continue;
    const level = (k + AT_STEP) * land.terrace;
    const seed = onContour(land, sx, sz, level);
    if (!seed || !clear(seed.x, seed.z)) continue;
    // Each way along the contour from the seed.
    const halves: { x: number; z: number }[][] = [];
    for (const dir of [1, -1]) {
      const pts: { x: number; z: number }[] = [];
      let p = seed;
      for (let n = 0; n < MAX_LEN / 2 / STEP; n++) {
        const { gx, gz } = gradient(land, p.x, p.z);
        const g = Math.hypot(gx, gz) || 1;
        const next = onContour(land, p.x + (-gz / g) * STEP * dir, p.z + (gx / g) * STEP * dir, level);
        if (!next || !clear(next.x, next.z)) break;
        // A contour that turns back on itself is a knoll's top, not a terrace's run.
        if (pts.length > 2 && Math.hypot(next.x - seed.x, next.z - seed.z) < STEP * 2) break;
        pts.push(next);
        p = next;
      }
      halves.push(pts);
    }
    const pts = [...halves[1].reverse(), seed, ...halves[0]];
    if ((pts.length - 1) * STEP < MIN_LEN) continue;
    const bed = field - CHANNEL.depth;
    const pad = CHANNEL.hw + CHANNEL.bank;
    out.push({
      pts,
      hw: CHANNEL.hw,
      bank: CHANNEL.bank,
      bed,
      surface: field - CHANNEL.water,
      box: {
        x0: Math.min(...pts.map((p) => p.x)) - pad,
        x1: Math.max(...pts.map((p) => p.x)) + pad,
        z0: Math.min(...pts.map((p) => p.z)) - pad,
        z1: Math.max(...pts.map((p) => p.z)) + pad,
      },
    });
  }
  return out;
}

/** A small stone footbridge where a road crosses a channel: where, which way, how long, and its deck's height. */
export interface Footbridge {
  x: number;
  z: number;
  rot: number;
  width: number;
  length: number;
  deck: number;
  water: number;
}

/** Where the roads cross the channels: a footbridge for each, across the channel and its banks. */
export function footbridges(roads: Road[], channels: River[], roadHeight: (x: number, z: number) => number): Footbridge[] {
  const out: Footbridge[] = [];
  for (const rd of roads) {
    for (const ch of channels) {
      for (let k = 0; k < ch.pts.length - 1; k++) {
        const a = ch.pts[k];
        const b = ch.pts[k + 1];
        const rx = rd.b.x - rd.a.x;
        const rz = rd.b.z - rd.a.z;
        const sx = b.x - a.x;
        const sz = b.z - a.z;
        const den = rx * sz - rz * sx;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((a.x - rd.a.x) * sz - (a.z - rd.a.z) * sx) / den;
        const u = ((a.x - rd.a.x) * rz - (a.z - rd.a.z) * rx) / den;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const x = rd.a.x + rx * t;
        const z = rd.a.z + rz * t;
        if (out.some((f) => Math.hypot(f.x - x, f.z - z) < 3)) continue;
        const len = Math.hypot(rx, rz) || 1;
        const sin = Math.abs((rx / len) * (sz / Math.hypot(sx, sz)) - (rz / len) * (sx / Math.hypot(sx, sz)));
        const span = ((ch.hw + ch.bank) * 2) / Math.max(0.4, sin) + 1.2;
        out.push({ x, z, rot: Math.atan2(rx, rz), width: rd.width + 0.6, length: span, deck: Math.max(roadHeight(x, z), (ch.surface ?? ch.bed) + CHANNEL.water), water: ch.surface ?? ch.bed });
      }
    }
  }
  return out;
}

/**
 * A footbridge across the middle of each channel no road crosses: the field's own crossing, so
 * every channel can be crossed dry-shod and each has its arch.
 */
export function fieldCrossings(channels: River[], taken: Footbridge[], ground: (x: number, z: number) => number): Footbridge[] {
  const out: Footbridge[] = [];
  for (const ch of channels) {
    if (taken.some((f) => inChannel([ch], f.x, f.z, 1))) continue;
    const water = ch.surface ?? ch.bed;
    const field = water + CHANNEL.water;
    const length = (ch.hw + ch.bank) * 2 + 1.4;
    // From the middle outward, the first place both ends come down on the channel's own field: on a
    // steep stretch the field is narrower than a bridge, and an end would stand on the next terrace.
    const mid = Math.floor(ch.pts.length / 2);
    for (let k = 0; k < ch.pts.length; k++) {
      const i = mid + (k % 2 ? -(k + 1) / 2 : k / 2);
      if (i < 1 || i > ch.pts.length - 2) continue;
      const a = ch.pts[i - 1];
      const b = ch.pts[i + 1];
      const p = ch.pts[i];
      // Across the channel: at right angles to its run.
      const rot = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
      const ends = [1, -1].map((s) => ground(p.x + Math.sin(rot) * (length / 2) * s, p.z + Math.cos(rot) * (length / 2) * s));
      if (ends.every((h) => Math.abs(h - field) < 0.25)) {
        out.push({ x: p.x, z: p.z, rot, width: 1.8, length, deck: field, water });
        break;
      }
    }
  }
  return out;
}

/** Whether a point is on a channel or its banks: nothing grows or stands there. */
export function inChannel(channels: River[], x: number, z: number, margin = 0): boolean {
  for (const c of channels) {
    if (x < c.box.x0 - margin || x > c.box.x1 + margin || z < c.box.z0 - margin || z > c.box.z1 + margin) continue;
    for (let i = 0; i < c.pts.length - 1; i++) if (alongSegment(x, z, c.pts[i], c.pts[i + 1]).d < c.hw + c.bank + margin) return true;
  }
  return false;
}
