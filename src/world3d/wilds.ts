import { CACHES_PER_REGION } from '../data/caches';
import { LANDMARKS, SECRETS, SPOTS_PER_REGION, spotAction, type LandmarkDef, type LandmarkKind, type SecretKind } from '../data/explore';
import { GROUND_RADIUS, HUNTING_GROUNDS, type HuntingGroundDef } from '../data/hunt';
import { REGION_MAP_BY_ID } from '../data/map';
import { SKILL_ACTIONS } from '../data/skills';
import { REGION_POS } from '../data/worldMap';
import { angleDelta, inside, type Solid } from './controller';
import type { LandProfile } from './regions';
import { alongSegment, heightAt, slopeAt, type Road, type Shaped, WALK_RADIUS } from './terrain';

/**
 * Where the things worth walking to stand (docs/SPEC.md (M19), M19.5; what they are is
 * data/explore.ts). Pure placement, like the rest of the layout: site.ts builds from it, the scene
 * draws it, and the tests walk to every one of them.
 *
 * - **Roads out.** A waystone at the edge of the region for each neighbour, on the bearing the
 *   world map gives, and a road out to it from the town: the way to the next region is the way it
 *   lies on the map. Roads keep clear of the sect's plateau, and of each other.
 * - **Landmarks** near the bearing and distance each one asks for, on level ground made for it, or
 *   on the heights or at the water's edge if it wants those.
 * - **Gathering spots** spread evenly across the wilds, so every direction has something in it.
 * - **Secrets** where their data says: behind their landmark, on the highest ground, at the shore,
 *   or out at the far edge.
 * - **Hunting grounds** (M19.6): open ground well away from the town, the roads and the landmarks,
 *   where the region's monsters roam.
 */

/** How far out the waystones stand: near the edge, short of the mountains. */
export const WAYSTONE_RADIUS = 112;
/** Nothing out of the town heads straight north, where the sect's plateau is. */
const NORTH_CLEAR = 0.62;
/** Two roads out are never closer than this at the edge. */
const ROAD_SPREAD = 0.62;
const ROAD_WIDTH = 3.2;
/** The steepest a road out climbs: rise over run. */
const MAX_GRADE = 0.28;
/** How far a road out bends from its straight line, in radians at its widest. */
const ROAD_WIND = 0.16;

export interface Waystone {
  /** The region it leads to. */
  to: string;
  x: number;
  z: number;
  /** Stand this close to read it. */
  r: number;
  bearing: number;
}

export interface LandmarkSpot {
  id: string;
  name: string;
  kind: LandmarkKind;
  x: number;
  z: number;
  /** How close counts as having reached it. */
  r: number;
  /** Which way it faces: towards the town. */
  rot: number;
}

export interface GroundSpot {
  id: string;
  name: string;
  x: number;
  z: number;
  r: number;
}

export interface GatherSpot {
  /** Its index in the region: data/explore.ts spotAction(region, i) says what grows there. */
  i: number;
  actionId: string;
  kind: 'herb' | 'ore' | 'tree';
  x: number;
  z: number;
}

export interface SecretSpot {
  id: string;
  kind: SecretKind;
  x: number;
  z: number;
}

function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function seedOf(s: string): number {
  return [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261);
}

/**
 * Roads the map gained on 2026-12-11 (the owner: more paths between the regions) that the walk does
 * not lay yet. Each region's walk is built from its map sheet with its roads pinned, so a new road
 * would cut through towns and landmarks laid without it. Travel along them works from the World page;
 * a road comes off this list when its region's sheet is redone with it.
 */
const NOT_IN_WALK_YET: [string, string][] = [
  ['emberWastes', 'leviathanCoast'],
  ['emberWastes', 'thousandIsles'],
  ['mirageSands', 'thousandIsles'],
  ['azureFoothills', 'frostpeak'],
];

export function roadNotInWalk(a: string, b: string): boolean {
  return NOT_IN_WALK_YET.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/**
 * The bearing of each road out: where the neighbour lies on the world map, turned out of the
 * sect's way and spread so that no two roads run together.
 */
export function wayBearings(regionId: string): { to: string; bearing: number }[] {
  const here = REGION_POS[regionId];
  const def = REGION_MAP_BY_ID[regionId];
  if (!here || !def) return [];
  const ways = def.neighbours
    .filter((id) => REGION_POS[id] && !roadNotInWalk(regionId, id))
    // On the map, down is south; in the world, south is +z. So the bearing reads straight off.
    .map((to) => ({ to, bearing: Math.atan2(REGION_POS[to].x - here.x, REGION_POS[to].y - here.y) }));
  const clearNorth = !!def.heldBy;
  for (let pass = 0; pass < 40; pass++) {
    if (clearNorth) {
      for (const w of ways) {
        const off = angleDelta(Math.PI, w.bearing);
        if (Math.abs(off) < NORTH_CLEAR) w.bearing = Math.PI + Math.sign(off || 1) * NORTH_CLEAR;
      }
    }
    ways.sort((a, b) => a.bearing - b.bearing);
    for (let i = 0; i < ways.length; i++) {
      const a = ways[i];
      const b = ways[(i + 1) % ways.length];
      if (a === b) continue;
      const gap = angleDelta(a.bearing, b.bearing);
      if (gap >= 0 && gap < ROAD_SPREAD) {
        const push = (ROAD_SPREAD - gap) / 2 + 1e-3;
        a.bearing -= push;
        b.bearing += push;
      }
    }
    for (const w of ways) w.bearing = angleDelta(0, w.bearing);
  }
  for (const w of ways) w.bearing = BEARING_OF[regionId]?.[w.to] ?? w.bearing;
  return ways;
}

/**
 * A road out whose region's map draws it somewhere the rule above would not: in Blackwind Marsh the
 * Blood Moon Palace stands north-west, where the Willowmere road would leave, so it leaves just east
 * of the palace wall, north by north-west, as the map draws it (docs/map-sheets/blackwind-marsh.md).
 */
const BEARING_OF: Record<string, Record<string, number>> = {
  blackwindMarsh: { willowmere: Math.atan2(-15, -110) },
};

/**
 * A road from the edge of the town out along a bearing: short straight lengths, each graded to
 * the land under it and smoothed, so it follows the hills rather than cutting through them, and
 * rides just above any water it crosses, as a causeway.
 */
export function roadOut(land: LandProfile & Shaped, from: number, bearing: number, to: number): Road[] {
  // A road winds: a long, gentle bend each way between the town and its waystone, as roads do that
  // follow the land rather than a ruler. Straight at both ends, so it still leaves the gate and
  // arrives at the waystone head on. Which way it bends is the bearing's own, so it never changes.
  const sway = (Math.sin(bearing * 7.31 + land.seed) > 0 ? 1 : -1) * ROAD_WIND;
  const at = (r: number) => {
    const k = (r - from) / Math.max(1, to - from);
    const b = bearing + Math.sin(Math.PI * k) * Math.sin(Math.PI * 2 * k) * sway;
    return { x: Math.sin(b) * r, z: Math.cos(b) * r };
  };
  const rs: number[] = [];
  for (let r = from; r < to; r += 10) rs.push(r);
  rs.push(to);
  const pts = rs.map((r) => ({ ...at(r), h: Math.max(heightAt(land, at(r).x, at(r).z), land.waterLevel + 0.35) }));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < pts.length - 1; i++) pts[i].h = (pts[i - 1].h + 2 * pts[i].h + pts[i + 1].h) / 4;
  }
  // Graded like a road, not a goat track: where the hills are steeper than that, it cuts through
  // them or runs out on an embankment.
  for (let i = 1; i < pts.length; i++) {
    const run = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    pts[i].h = Math.min(pts[i - 1].h + run * MAX_GRADE, Math.max(pts[i - 1].h - run * MAX_GRADE, pts[i].h));
  }
  const out: Road[] = [];
  for (let i = 0; i < pts.length - 1; i++) out.push({ a: pts[i], b: pts[i + 1], width: ROAD_WIDTH });
  return out;
}

/**
 * A road through the points given, where a region's map draws one (site.ts): graded to the land
 * under it as a road out is, each length no steeper than a road may be.
 */
export function roadAlong(land: LandProfile & Shaped, through: { x: number; z: number }[], width = ROAD_WIDTH): Road[] {
  const pts = through.map((p) => ({ ...p, h: Math.max(heightAt(land, p.x, p.z), land.waterLevel + 0.35) }));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < pts.length - 1; i++) pts[i].h = (pts[i - 1].h + 2 * pts[i].h + pts[i + 1].h) / 4;
  }
  for (let i = 1; i < pts.length; i++) {
    const run = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    pts[i].h = Math.min(pts[i - 1].h + run * MAX_GRADE, Math.max(pts[i - 1].h - run * MAX_GRADE, pts[i].h));
  }
  const out: Road[] = [];
  for (let i = 0; i < pts.length - 1; i++) out.push({ a: pts[i], b: pts[i + 1], width });
  return out;
}

/** Something already standing that a new thing keeps clear of: `r` is how far. */
export interface Keep {
  x: number;
  z: number;
  r: number;
}

function clearOf(x: number, z: number, land: LandProfile & Shaped, keep: Keep[], margin: number): boolean {
  if ((land.pads ?? []).some((p) => Math.hypot(x - p.x, z - p.z) < p.r + (p.falloff ?? 10) * 0.5 + margin)) return false;
  if ((land.roads ?? []).some((rd) => alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + margin + 1)) return false;
  return !keep.some((k) => Math.hypot(x - k.x, z - k.z) < k.r + margin);
}

/** How much ground each landmark takes: level ground this far round it is made for it. */
export const LANDMARK_SIZE: Record<LandmarkKind, number> = {
  stele: 3, splitStone: 4, oldTree: 6, deadTree: 4, ruin: 6, statue: 5, stones: 8, pool: 7, crater: 9, swords: 8, jaw: 7, tideBell: 4, furnace: 4, banner: 3, fallenGod: 20, pier: 8,
};

/** Near water: dry here, but open water a few steps away. */
function atShore(land: LandProfile & Shaped, x: number, z: number): boolean {
  const h = heightAt(land, x, z);
  if (h < land.waterLevel + 0.4 || h > land.waterLevel + 2) return false;
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) if (heightAt(land, x + Math.sin(a) * 9, z + Math.cos(a) * 9) < land.waterLevel - 0.4) return true;
  return false;
}

/**
 * Where a landmark goes: near its bearing and distance, on dry ground clear of everything already
 * laid out and of the other landmarks. `high` takes the highest such ground in a wide sweep;
 * `shore` wants water a few steps away.
 */
export function landmarkSpot(land: LandProfile & Shaped, def: LandmarkDef, solids: Solid[], keep: Keep[]): { x: number; z: number } {
  const size = LANDMARK_SIZE[def.kind];
  const seed = seedOf(def.id);
  let best: { x: number; z: number; h: number } | null = null;
  const tries = def.seek === 'high' ? 900 : 1200;
  for (let i = 0; i < tries; i++) {
    const widen = 1 + i / 90;
    const a = def.bearing + (hash(seed, i * 2) - 0.5) * 0.7 * widen;
    const r = Math.min(116 - size, Math.max(34, def.dist + (hash(seed, i * 2 + 1) - 0.5) * 22 * widen));
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (!clearOf(x, z, land, keep, size + 3)) continue;
    if (inside(x, z, solids, size + 2)) continue;
    const h = heightAt(land, x, z);
    if (def.seek === 'shore') {
      if (!atShore(land, x, z)) continue;
    } else if (h < land.waterLevel + 0.6) continue;
    if (slopeAt(land, x, z) > 0.7) continue;
    if (def.seek !== 'high') return { x, z };
    if (!best || h > best.h) best = { x, z, h };
  }
  if (best) return best;
  // A shore that the sweep never found: settle for dry ground in the same direction.
  if (def.seek === 'shore') return landmarkSpot(land, { ...def, seek: undefined }, solids, keep);
  return { x: Math.sin(def.bearing) * def.dist, z: Math.cos(def.bearing) * def.dist };
}

export function landmarksOf(regionId: string): LandmarkDef[] {
  return LANDMARKS.filter((l) => l.regionId === regionId);
}

/** Dry, fairly level, inside the edge, out of every wall. */
function standable(land: LandProfile & Shaped, solids: Solid[], x: number, z: number, maxSlope = 0.6): boolean {
  if (Math.hypot(x, z) > 121) return false;
  if (heightAt(land, x, z) < land.waterLevel + 0.3) return false;
  if (slopeAt(land, x, z) > maxSlope) return false;
  return !inside(x, z, solids, 1);
}

const SKILL_KIND = { herbGathering: 'herb', mining: 'ore', woodcutting: 'tree' } as const;

/**
 * Gathering spots, spread evenly over the wilds: each new one as far as possible from those
 * already placed, so no direction is empty and none are bunched.
 */
export function placeSpots(regionId: string, land: LandProfile & Shaped, solids: Solid[], keep: Keep[], pinned?: [number, number][]): GatherSpot[] {
  const seed = seedOf(regionId) ^ 0x51;
  const pool: { x: number; z: number }[] = [];
  for (let i = 0; pool.length < 500 && i < 6000; i++) {
    const a = hash(seed, i * 2) * Math.PI * 2;
    const r = 34 + Math.sqrt(hash(seed, i * 2 + 1)) * 84;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (!clearOf(x, z, land, keep, 3)) continue;
    if (!standable(land, solids, x, z)) continue;
    pool.push({ x, z });
  }
  let chosen: { x: number; z: number }[] = [];
  if (pinned) {
    // Where the land has been rebuilt from its map (site.ts, PINNED): each spot stays where players
    // know it, if it can still be stood on; one that cannot goes to the nearest free ground that is
    // not on top of another spot, so what was gathered in a place is still gathered near it.
    const kept: ({ x: number; z: number } | null)[] = pinned.map(([x, z]) => (clearOf(x, z, land, keep, 3) && standable(land, solids, x, z) ? { x, z } : null));
    kept.forEach((spot, i) => {
      if (spot) return;
      const [x, z] = pinned[i];
      const others = kept.filter((k): k is { x: number; z: number } => !!k);
      // As far from every other spot as spots are kept apart everywhere (wilds.test.ts: 20 m).
      const free = pool.filter((p) => others.every((o) => Math.hypot(o.x - p.x, o.z - p.z) > 21));
      free.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
      kept[i] = free[0] ?? { x, z };
    });
    chosen = kept as { x: number; z: number }[];
  } else if (pool.length) chosen.push(pool[0]);
  while (chosen.length < SPOTS_PER_REGION && chosen.length < pool.length) {
    let far = pool[0];
    let farD = -1;
    for (const p of pool) {
      const d = Math.min(...chosen.map((c) => Math.hypot(c.x - p.x, c.z - p.z)));
      if (d > farD) {
        farD = d;
        far = p;
      }
    }
    chosen.push(far);
  }
  return chosen.map((p, i) => {
    const actionId = spotAction(regionId, i)!;
    const skill = SKILL_ACTIONS[actionId]?.skill as keyof typeof SKILL_KIND;
    return { i, actionId, kind: SKILL_KIND[skill] ?? 'herb', ...p };
  });
}

/** The secrets, each where its data says to look. */
export function placeSecrets(regionId: string, land: LandProfile & Shaped, solids: Solid[], keep: Keep[], landmarks: LandmarkSpot[], ways: Waystone[]): SecretSpot[] {
  const out: SecretSpot[] = [];
  const taken = (): Keep[] => [...keep, ...out.map((s) => ({ ...s, r: 22 })), ...landmarks.map((l) => ({ ...l, r: LANDMARK_SIZE[l.kind] + 14 })), ...ways.map((w) => ({ ...w, r: 20 }))];
  for (const def of SECRETS.filter((s) => s.regionId === regionId)) {
    const seed = seedOf(def.id);
    let at: { x: number; z: number } | null = null;
    if (typeof def.where === 'object') {
      // Behind the landmark, seen from the town: you have to walk round it.
      const l = landmarks.find((m) => m.id === (def.where as { near: string }).near);
      if (l) {
        const out0 = Math.atan2(l.x, l.z);
        const dist = LANDMARK_SIZE[l.kind] + 2.5;
        for (let i = 0; i < 24 && !at; i++) {
          const a = out0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.3;
          for (const d of [dist, dist + 2, dist + 4]) {
            const x = l.x + Math.sin(a) * d;
            const z = l.z + Math.cos(a) * d;
            if (standable(land, solids, x, z, 0.8) && !(land.roads ?? []).some((rd) => alongSegment(x, z, rd.a, rd.b).d < rd.width / 2 + 1)) {
              at = { x, z };
              break;
            }
          }
        }
      }
    } else if (def.where === 'high') {
      let best: { x: number; z: number; h: number } | null = null;
      for (let x = -116; x <= 116; x += 4) {
        for (let z = -116; z <= 116; z += 4) {
          const r = Math.hypot(x, z);
          if (r < 40 || r > 118) continue;
          if (!clearOf(x, z, land, taken(), 2) || !standable(land, solids, x, z)) continue;
          const h = heightAt(land, x, z);
          if (!best || h > best.h) best = { x, z, h };
        }
      }
      at = best;
    } else {
      const shore = def.where === 'shore';
      for (let i = 0; i < 3000 && !at; i++) {
        const a = hash(seed, i * 2) * Math.PI * 2;
        const r = shore ? 36 + hash(seed, i * 2 + 1) * 80 : 108 + hash(seed, i * 2 + 1) * 11;
        const x = Math.sin(a) * r;
        const z = Math.cos(a) * r;
        if (!clearOf(x, z, land, taken(), 2) || !standable(land, solids, x, z)) continue;
        if (shore && !atShore(land, x, z)) continue;
        at = { x, z };
      }
      // A region with no shore to speak of hides it at the far edge instead.
      for (let i = 0; i < 3000 && !at; i++) {
        const a = hash(seed, i * 2 + 7) * Math.PI * 2;
        const x = Math.sin(a) * 110;
        const z = Math.cos(a) * 110;
        if (clearOf(x, z, land, taken(), 2) && standable(land, solids, x, z)) at = { x, z };
      }
    }
    if (at) out.push({ id: def.id, kind: def.kind, x: at.x, z: at.z });
  }
  return out;
}

export function groundsOf(regionId: string): HuntingGroundDef[] {
  return HUNTING_GROUNDS.filter((g) => g.regionId === regionId);
}

/**
 * Where a hunting ground goes: near its bearing and distance, on ground that is mostly dry (and
 * nowhere near lava), far enough from roads, the town, the sect and the landmarks that nothing
 * roaming it wanders into them. If nowhere is that clear, the clearance is eased a step at a time.
 */
export function groundSpot(land: LandProfile & Shaped, def: HuntingGroundDef, solids: Solid[], keep: Keep[]): { x: number; z: number } {
  const seed = seedOf(def.id);
  const R = GROUND_RADIUS;
  for (const ease of [1, 0.75, 0.5, 0.25]) {
    for (let i = 0; i < 900; i++) {
      const widen = 1 + i / 120;
      const a = def.bearing + (hash(seed, i * 2) - 0.5) * 0.8 * widen;
      const r = Math.min(122 - R * 0.6, Math.max(40, def.dist + (hash(seed, i * 2 + 1) - 0.5) * 24 * widen));
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      if (!clearOf(x, z, land, keep, R * 0.75 * ease)) continue;
      if (inside(x, z, solids, R * 0.5 * ease)) continue;
      // Mostly dry underfoot, and no lava anywhere in it: three rings, out to its edge.
      let dry = 0;
      let all = 0;
      let lava = false;
      for (const ring of [0.35, 0.65, 0.95]) {
        for (let k = 0; k < 16 && !lava; k++) {
          const h = heightAt(land, x + Math.sin((k / 16) * Math.PI * 2) * R * ring, z + Math.cos((k / 16) * Math.PI * 2) * R * ring);
          all++;
          if (h > land.waterLevel + 0.2) dry++;
          else if (land.lava) lava = true;
        }
      }
      if (lava || dry < all * 0.75 || heightAt(land, x, z) < land.waterLevel + 0.3) continue;
      return { x, z };
    }
  }
  return { x: Math.sin(def.bearing) * def.dist, z: Math.cos(def.bearing) * def.dist };
}

/** A waterfall down the mountains at the edge of a region (M19.7), and which way it runs. */
export interface Fall {
  bearing: number;
  /** Its course, from the top of the fall to its foot, a little above the ground. */
  path: { x: number; y: number; z: number }[];
  /** Lava rather than water (the wastes); upward rather than down (the valley, where qi runs the wrong way). */
  lava?: boolean;
  up?: boolean;
}

/** Which regions have a fall, and of what. The marsh and the battlefield are too flat for one. */
export const FALLS: Record<string, { lava?: boolean; up?: boolean; at?: number }> = {
  // The foothills', Frostpeak's, Kunlun's and Soul Valley's falls come off the cliff inside the land (site.ts, CLIFF_FALLS), not down the rim.
  venomJungle: {},
  // Leviathan Coast's comes down the north-west, the high falls at its river's head; the east is sea (docs/map-sheets/leviathan-coast.md, 8).
  leviathanCoast: { at: Math.atan2(-60, -170) },
  emberWastes: { lava: true },
  // The Ghostlight Fens' is Mistfall, off the north cliffs above the fen (docs/map-sheets/ghostlight-fens.md, 8).
  ghostlightFens: { at: Math.PI },
  cloudpiercer: {},
  southernWilds: {},
  // Red Dust's comes down the cliffs below Kunlun, north-east, into its pool (docs/map-sheets/red-dust.md, 11).
  redDust: { at: Math.atan2(89, -103) },
};

/**
 * Where a region's fall comes down: the bearing furthest from everything with a bearing of its own
 * (the roads out, the sect to the north, the hunting grounds, the landmarks), so it has the rim to
 * itself; then its course down the mountain's face, from high on the rim to where the land levels.
 */
export function fallFor(regionId: string, land: LandProfile & Shaped, taken: number[]): Fall | null {
  const kind = FALLS[regionId];
  if (!kind) return null;
  const { at, ...look } = kind;
  let best = at ?? 0;
  let bestGap = -1;
  for (let a = -Math.PI; at === undefined && a < Math.PI; a += Math.PI / 90) {
    const gap = Math.min(...taken.map((t) => Math.abs(angleDelta(a, t))));
    if (gap > bestGap) {
      bestGap = gap;
      best = a;
    }
  }
  const path: Fall['path'] = [];
  // From high on the rim (20 m beyond where you can walk) down to the land inside it.
  for (let r = WALK_RADIUS + 20; r >= WALK_RADIUS - 12; r -= 1.5) {
    const x = Math.sin(best) * r;
    const z = Math.cos(best) * r;
    path.push({ x, y: heightAt(land, x, z) + 0.35, z });
  }
  return { bearing: best, path, ...look };
}


/** A buried cache (data/caches.ts): one of a day's few in this land, found by walking near it. */
export interface CacheSpot {
  i: number;
  x: number;
  z: number;
}

/**
 * Where a land's caches are buried today: spread out over the wilds, clear of everything else found
 * there, and somewhere new each day, so there is always ground worth walking.
 */
export function placeCaches(regionId: string, day: number, land: LandProfile & Shaped, solids: Solid[], keep: Keep[]): CacheSpot[] {
  const seed = seedOf(regionId) ^ Math.imul(day + 1, 0x9e3779b1);
  const out: CacheSpot[] = [];
  for (let n = 0; out.length < CACHES_PER_REGION && n < 4000; n++) {
    const a = hash(seed, n * 2) * Math.PI * 2;
    const r = 30 + Math.sqrt(hash(seed, n * 2 + 1)) * 86;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (!clearOf(x, z, land, [...keep, ...out.map((c) => ({ x: c.x, z: c.z, r: 40 }))], 3)) continue;
    if (!standable(land, solids, x, z)) continue;
    out.push({ i: out.length, x, z });
  }
  return out;
}

/** Which way, and roughly how far, something lies from where you stand: "far to the north-east". */
export function bearingWords(fromX: number, fromZ: number, toX: number, toZ: number): string {
  const d = Math.hypot(toX - fromX, toZ - fromZ);
  // North is -z in the walk (the camera starts looking up the street, along -z).
  const angle = Math.atan2(toX - fromX, -(toZ - fromZ));
  const names = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const dir = names[(Math.round(angle / (Math.PI / 4)) + 8) % 8];
  if (d < 12) return 'close by, here somewhere';
  return `${d > 70 ? 'far ' : d > 30 ? '' : 'not far '}to the ${dir}`;
}
