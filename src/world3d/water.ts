import type { LandProfile } from './regions';
import { alongSegment, HALF, type Lake, type River, type Road } from './terrain';
import type { Keep } from './wilds';

/**
 * Rivers, lakes and the bridges over them (docs/SPEC.md, "The land, made more real").
 *
 * A region's water used to be wherever its noise happened to dip below the water line: puddles,
 * and in most regions no running water at all. Each region now has a river that comes in through a
 * gorge in the mountains, winds across the land clear of the town and the sect, and leaves by
 * another; most have a lake on it too. They are channels cut below the water line (terrain.ts,
 * `wetness`), so the region's own water fills them, and in the Ember Wastes that water is lava.
 * Where a road crosses one, a stone bridge carries it over.
 *
 * Seeded like everything else here: the same river in the same place on every visit.
 */

/**
 * Each region's water: the river's half-width, and whether a lake sits on it. Cloudpiercer has none:
 * its monastery stands on a saddle of rock over a sea of cloud (docs/map-sheets/cloudpiercer.md).
 */
const WATER_OF: Record<string, { hw: number; lake: boolean }> = {
  azureFoothills: { hw: 4.5, lake: true },
  blackwindMarsh: { hw: 6, lake: true },
  emberWastes: { hw: 3.5, lake: false },
  frostpeak: { hw: 3.5, lake: true },
  leviathanCoast: { hw: 5, lake: false },
  soulValley: { hw: 4, lake: true },
  venomJungle: { hw: 5, lake: true },
  fallenBattlefield: { hw: 4, lake: false },
  willowmere: { hw: 6.5, lake: true },
  redDust: { hw: 4.5, lake: false },
  kunlun: { hw: 3.5, lake: true },
  mirageSands: { hw: 2.5, lake: true },
  thousandIsles: { hw: 4, lake: false },
  ghostlightFens: { hw: 6, lake: true },
  southernWilds: { hw: 5, lake: true },
};

const BANK = 6;
/** The steepest a bridge's approach may be, as rise over run: a little gentler than a road out's. */
const RAMP_GRADE = 0.3;
/** The longest bridge's half-length: a stone span, not a viaduct. */
const MAX_HALF = 18;
const DEPTH = 1.3;

function rand(seed: number, i: number): number {
  let h = Math.imul(seed ^ 0x9e3779b9, 2654435761) ^ Math.imul(i + 1, 1597334677);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function boxOf(pts: { x: number; z: number }[], pad: number): River['box'] {
  return {
    x0: Math.min(...pts.map((p) => p.x)) - pad,
    x1: Math.max(...pts.map((p) => p.x)) + pad,
    z0: Math.min(...pts.map((p) => p.z)) - pad,
    z1: Math.max(...pts.map((p) => p.z)) + pad,
  };
}

/**
 * The region's river: across the land from one side of the mountains to the other, along a line
 * that passes the centre at a distance, winding as it goes, and keeping clear of everything in
 * `keep` (the town, the sect, the harbour). Null for a region with no river, or none that fits.
 */
export function layRiver(regionId: string, land: LandProfile, keep: Keep[], roads: Road[] = []): River | null {
  const def = WATER_OF[regionId];
  if (!def) return null;
  const reach = HALF + 24;
  // A river that a road crosses is the better river: it gets a bridge, and the far bank is a walk
  // over it rather than a wade. One that crosses none is taken only if no other fits.
  let fallback: River | null = null;
  for (let attempt = 0; attempt < 120; attempt++) {
    const r = (k: number) => rand(land.seed * 31 + attempt, k);
    const across = r(1) * Math.PI * 2;
    const dir = { x: Math.cos(across), z: Math.sin(across) };
    const side = { x: -dir.z, z: dir.x };
    const off = (r(2) < 0.5 ? -1 : 1) * (48 + r(3) * 46);
    const amp = 7 + r(4) * 9;
    const wave = (Math.PI * 2) / (60 + r(5) * 40);
    const phase = r(6) * Math.PI * 2;
    const pts: { x: number; z: number }[] = [];
    for (let s = -reach; s <= reach; s += 5) {
      const bend = off + Math.sin(s * wave + phase) * amp + Math.sin(s * wave * 2.3 + phase * 1.7) * amp * 0.35;
      pts.push({ x: dir.x * s + side.x * bend, z: dir.z * s + side.z * bend });
    }
    const clear = pts.every((p) => keep.every((k) => Math.hypot(p.x - k.x, p.z - k.z) > k.r + def.hw + BANK));
    if (!clear) continue;
    const river: River = { pts, hw: def.hw, bank: BANK, bed: land.waterLevel - DEPTH, box: boxOf(pts, def.hw + BANK) };
    if (!crossesCleanly(river, roads)) continue;
    if (crossings(roads, [river]).length || !roads.length) return river;
    fallback ??= river;
  }
  return fallback;
}

/**
 * Whether a river meets the roads only where it can be bridged: each crossing near square (a
 * slanting one would want a bridge longer than a stone span), and no length of road near the water
 * except the approaches to a crossing. A river beside a road would wash it out.
 */
function crossesCleanly(river: River, roads: Road[]): boolean {
  const hits = crossings(roads, [river]);
  for (const { road, c } of hits) {
    const rd = roads[road];
    const len = Math.hypot(rd.b.x - rd.a.x, rd.b.z - rd.a.z) || 1;
    const sin = (river.hw + river.bank) / (c.half - 1);
    if (c.half >= MAX_HALF || sin < 0.6 || len < 0.1) return false;
  }
  const near = river.hw + river.bank + 2;
  for (let ri = 0; ri < roads.length; ri++) {
    const rd = roads[ri];
    const mine = hits.filter((h) => h.road === ri || sameLine(roads[h.road], rd));
    const len = Math.hypot(rd.b.x - rd.a.x, rd.b.z - rd.a.z);
    for (let s = 0; s <= len; s += 2) {
      const t = len ? s / len : 0;
      const x = rd.a.x + (rd.b.x - rd.a.x) * t;
      const z = rd.a.z + (rd.b.z - rd.a.z) * t;
      let d = Infinity;
      for (let i = 0; i < river.pts.length - 1; i++) d = Math.min(d, alongSegment(x, z, river.pts[i], river.pts[i + 1]).d);
      if (d >= near) continue;
      // In the water or on its bank: only where a bridge's deck covers it.
      // The road has to run straight across, inside its bridge's deck: a road that turns in the
      // water would leave the deck and walk into the river.
      if (d < river.hw + river.bank + 1 && !mine.some(({ c }) => onSpan(c, x, z, rd.width / 2 + 0.3))) return false;
      // Near the water: only on the approach to a crossing, which a slanting crossing makes longer.
      if (!mine.some(({ c }) => Math.hypot(x - c.x, z - c.z) <= ((c.half - 1) * near) / (river.hw + river.bank) + 3)) return false;
    }
  }
  return true;
}

/** Within a bridge's span: along its length and no further to the side than `side`. */
function onSpan(c: Crossing, x: number, z: number, side: number): boolean {
  const cs = Math.cos(c.rot);
  const sn = Math.sin(c.rot);
  return Math.abs((x - c.x) * cs - (z - c.z) * sn) <= side && Math.abs((x - c.x) * sn + (z - c.z) * cs) <= c.half;
}

/** Two lengths of the same road: one ends where the other begins. A crossing on either serves both. */
function sameLine(a: Road, b: Road): boolean {
  const at = (p: { x: number; z: number }, q: { x: number; z: number }) => Math.hypot(p.x - q.x, p.z - q.z) < 1e-6;
  return at(a.a, b.b) || at(a.b, b.a);
}

/** The roads as places a lake keeps clear of. */
export function roadKeep(roads: Road[]): Keep[] {
  const out: Keep[] = [];
  for (const rd of roads) {
    const len = Math.hypot(rd.b.x - rd.a.x, rd.b.z - rd.a.z);
    for (let s = 0; s <= len; s += 4) {
      const t = len ? s / len : 0;
      out.push({ x: rd.a.x + (rd.b.x - rd.a.x) * t, z: rd.a.z + (rd.b.z - rd.a.z) * t, r: rd.width / 2 + 3 });
    }
  }
  return out;
}

/** A lake where the river widens, out towards the edge of the land, clear of `keep`. */
export function layLake(regionId: string, land: LandProfile, river: River, keep: Keep[]): Lake | null {
  if (!WATER_OF[regionId]?.lake) return null;
  const order = river.pts
    .map((p, i) => ({ p, i, key: rand(land.seed * 17, i) }))
    .filter(({ p }) => {
      const d = Math.hypot(p.x, p.z);
      return d > 70 && d < 112;
    })
    .sort((a, b) => a.key - b.key);
  for (const { p, i } of order) {
    const r = 12 + rand(land.seed * 19, i) * 8;
    if (keep.every((k) => Math.hypot(p.x - k.x, p.z - k.z) > k.r + r + BANK)) return { x: p.x, z: p.z, r, bank: BANK + 2, bed: land.waterLevel - DEPTH - 0.4 };
  }
  return null;
}

/**
 * A lava flow, for a land of lava with no river a road can bridge. A river runs edge to edge and,
 * unbridged, would cut the land in two, since lava cannot be waded. A flow wells up from a molten
 * pool partway out and runs to one edge only, between the roads, so there is always a way around its
 * head. Null when none fits clear of `keep` (the town, the sect, every road).
 */
export function layLavaFlow(land: LandProfile, keep: Keep[], roads: Road[]): { river: River; pool: Lake } | null {
  const hw = 3;
  const reach = HALF + 24;
  for (let attempt = 0; attempt < 160; attempt++) {
    const r = (k: number) => rand(land.seed * 43 + attempt, k);
    const angle = r(1) * Math.PI * 2;
    const out = { x: Math.cos(angle), z: Math.sin(angle) };
    const side = { x: -out.z, z: out.x };
    const start = 62 + r(2) * 34;
    const amp = 4 + r(3) * 6;
    const wave = (Math.PI * 2) / (40 + r(4) * 30);
    const phase = r(5) * Math.PI * 2;
    const pts: { x: number; z: number }[] = [];
    for (let s = start; s <= reach; s += 5) {
      // It leaves the pool straight and starts to wander further out.
      const bend = Math.sin(s * wave + phase) * amp * Math.min(1, (s - start) / 20);
      pts.push({ x: out.x * s + side.x * bend, z: out.z * s + side.z * bend });
    }
    const pool: Lake = { x: pts[0].x, z: pts[0].z, r: 8 + r(6) * 4, bank: BANK + 2, bed: land.waterLevel - DEPTH - 0.4 };
    const clearOf = (x: number, z: number, room: number) => keep.every((k) => Math.hypot(x - k.x, z - k.z) > k.r + room);
    if (!pts.every((p) => clearOf(p.x, p.z, hw + BANK)) || !clearOf(pool.x, pool.z, pool.r + pool.bank)) continue;
    const river: River = { pts, hw, bank: BANK, bed: land.waterLevel - DEPTH, box: boxOf(pts, hw + BANK) };
    if (crossings(roads, [river]).length) continue;
    return { river, pool };
  }
  return null;
}

/** Where a road crosses a river: the point, which way the road runs there, and how far the water reaches along it. */
export interface Crossing {
  x: number;
  z: number;
  /** The road's heading there, as a deck's `rot`. */
  rot: number;
  /** Half the bridge's length: across the bed and most of the banks, measured along the road. */
  half: number;
}

function intersect(a: { x: number; z: number }, b: { x: number; z: number }, c: { x: number; z: number }, d: { x: number; z: number }) {
  const r = { x: b.x - a.x, z: b.z - a.z };
  const s = { x: d.x - c.x, z: d.z - c.z };
  const den = r.x * s.z - r.z * s.x;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c.x - a.x) * s.z - (c.z - a.z) * s.x) / den;
  const u = ((c.x - a.x) * r.z - (c.z - a.z) * r.x) / den;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { x: a.x + r.x * t, z: a.z + r.z * t, t, along: s };
}

/** Every place a road crosses a river. */
export function crossings(roads: Road[], rivers: River[]): { road: number; c: Crossing }[] {
  const out: { road: number; c: Crossing }[] = [];
  roads.forEach((rd, i) => {
    for (const rv of rivers) {
      for (let k = 0; k < rv.pts.length - 1; k++) {
        const hit = intersect(rd.a, rd.b, rv.pts[k], rv.pts[k + 1]);
        if (!hit) continue;
        const dx = rd.b.x - rd.a.x;
        const dz = rd.b.z - rd.a.z;
        const len = Math.hypot(dx, dz) || 1;
        const ux = dx / len;
        const uz = dz / len;
        const rl = Math.hypot(hit.along.x, hit.along.z) || 1;
        // The sine of the angle between road and river: a slanting crossing is a longer bridge.
        const sin = Math.abs(ux * (hit.along.z / rl) - uz * (hit.along.x / rl));
        // Bank to bank, so the road never has to climb the bank itself.
        const half = Math.min(MAX_HALF, (rv.hw + rv.bank) / Math.max(0.35, sin) + 1);
        out.push({ road: i, c: { x: hit.x, z: hit.z, rot: Math.atan2(ux, uz), half } });
      }
    }
  });
  return out;
}

/**
 * The roads with a bridge in them. Near each crossing a road is cut into short lengths, then the
 * ground it runs on is raised to the bridge's deck across the river and eased back down over a
 * ramp either side, so it climbs onto the bridge rather than meeting it as a step. The deck sits a
 * little above the water, or level with the banks where the river runs in a cutting.
 */
export function bridgeRoads(roads: Road[], rivers: River[], waterLevel: number): { roads: Road[]; bridges: (Crossing & { h: number; width: number })[] } {
  const hits = crossings(roads, rivers).map((x) => x.c);
  if (!hits.length) return { roads, bridges: [] };
  const RAMP = 20;
  const reach = (c: Crossing) => c.half + RAMP + 2;
  // Short lengths near a crossing, sharing their ends, so one point raised raises both roads at it.
  const out: Road[] = [];
  for (const rd of roads) {
    const len = Math.hypot(rd.b.x - rd.a.x, rd.b.z - rd.a.z);
    const near = hits.some((c) => alongSegment(c.x, c.z, rd.a, rd.b).d < reach(c));
    const n = near ? Math.max(1, Math.ceil(len / 3)) : 1;
    let prev = rd.a;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const next = i === n ? rd.b : { x: rd.a.x + (rd.b.x - rd.a.x) * t, z: rd.a.z + (rd.b.z - rd.a.z) * t, h: rd.a.h + (rd.b.h - rd.a.h) * t };
      out.push({ ...rd, a: prev, b: next });
      prev = next;
    }
  }
  const points = [...new Set(out.flatMap((r) => [r.a, r.b]))];
  const bridges: (Crossing & { h: number; width: number })[] = [];
  for (const c of hits) {
    // The banks' own height where the road meets them, so a bridge over a cutting is not sunk in it.
    const banks = points.filter((p) => {
      const d = Math.hypot(p.x - c.x, p.z - c.z);
      return d >= c.half && d <= c.half + 4;
    });
    const bankH = banks.length ? banks.reduce((sum, p) => sum + p.h, 0) / banks.length : waterLevel;
    const h = Math.max(waterLevel + 1.4, bankH);
    for (const p of points) {
      const d = Math.hypot(p.x - c.x, p.z - c.z);
      if (d <= c.half + 1) p.h = h;
      else if (d < c.half + 1 + RAMP) p.h = h + (p.h - h) * ((d - c.half - 1) / RAMP);
    }
    const width = roads.find((r) => alongSegment(c.x, c.z, r.a, r.b).d < 0.5)?.width ?? 3.2;
    bridges.push({ ...c, h, width: width + 1 });
  }
  // Then graded like any road: where a ramp would be steeper than a road may be, its far end is
  // brought nearer the deck's height, working outward until every length is walkable.
  const onDeck = (p: { x: number; z: number }) => hits.some((c) => Math.hypot(p.x - c.x, p.z - c.z) <= c.half + 1);
  const fromDeck = (p: { x: number; z: number }) => Math.min(...hits.map((c) => Math.hypot(p.x - c.x, p.z - c.z)));
  for (let pass = 0; pass < 40; pass++) {
    let moved = false;
    for (const r of out) {
      // Stairs are steep on purpose, and climb to a plateau whose height is fixed.
      if (r.stairs) continue;
      const len = Math.hypot(r.b.x - r.a.x, r.b.z - r.a.z) || 1;
      if (Math.abs(r.b.h - r.a.h) / len <= RAMP_GRADE) continue;
      const [near, far] = fromDeck(r.a) <= fromDeck(r.b) ? [r.a, r.b] : [r.b, r.a];
      if (onDeck(far)) continue;
      far.h = near.h + Math.sign(far.h - near.h) * RAMP_GRADE * len;
      moved = true;
    }
    if (!moved) break;
  }
  return { roads: out, bridges };
}
