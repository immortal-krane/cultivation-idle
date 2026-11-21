import type { LandProfile } from './regions';
import { alongSegment, heightAt, slopeAt, type Placed, type Shaped } from './terrain';

/**
 * Where a kind of thing may stand (docs/3D-WORLD-PLAN.md, "Placement rules, not even scatter").
 *
 * The undergrowth used to be spread over the land by count, so a fern stood as readily on a bare
 * ridge as by a stream. Each kind now says where it grows: how high above the water, on how steep a
 * slope, how near a path, a trunk or the water's edge, on a ridge or in a hollow. Pure, so the rules
 * are tested without a screen, like the herd.
 */

export interface PlaceRule {
  /** Metres above the water line, from and to. Below 0 is in the water (reeds in the shallows). */
  aboveWater?: [number, number];
  /** Rise over run, from and to: 0 is flat ground, 1 is 45 degrees. */
  slope?: [number, number];
  /** Stays at least this far from a road's edge, in metres. */
  roadGap?: number;
  /** Grows only within this many metres of a trunk (shelf fungus, ferns in shade). */
  nearTrunk?: number;
  /** Grows only on ground this much higher than the land round it (wind-bent pines on ridges). */
  ridge?: number;
  /** Grows only in ground this much lower than the land round it (moss, ferns in a hollow). */
  hollow?: number;
}

export interface PlaceContext {
  land: LandProfile & Shaped;
  /** The trunks already standing, for `nearTrunk`. */
  trunks?: { x: number; z: number }[];
}

/** How far round a point the land is looked at to tell a ridge from a hollow, in metres. */
export const RIDGE_REACH = 7;

/**
 * How much higher a point stands than the ground round it, in metres: positive on a ridge or a
 * knoll, negative in a hollow or a stream's cut, 0 on even ground.
 */
export function prominence(land: LandProfile & Shaped, x: number, z: number): number {
  const h = heightAt(land, x, z);
  let sum = 0;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    sum += heightAt(land, x + Math.cos(a) * RIDGE_REACH, z + Math.sin(a) * RIDGE_REACH);
  }
  return h - sum / 6;
}

/** Whether a point keeps a rule. The cheap tests first: most points fail on height or slope. */
export function fits(rule: PlaceRule, ctx: PlaceContext, x: number, z: number, y = heightAt(ctx.land, x, z)): boolean {
  const { land } = ctx;
  if (rule.aboveWater) {
    const up = y - land.waterLevel;
    if (up < rule.aboveWater[0] || up > rule.aboveWater[1]) return false;
  }
  if (rule.slope) {
    const s = slopeAt(land, x, z);
    if (s < rule.slope[0] || s > rule.slope[1]) return false;
  }
  if (rule.roadGap !== undefined && (land.roads ?? []).some((r) => alongSegment(x, z, r.a, r.b).d < r.width / 2 + rule.roadGap!)) return false;
  if (rule.nearTrunk !== undefined) {
    const reach = rule.nearTrunk;
    if (!(ctx.trunks ?? []).some((t) => Math.abs(t.x - x) < reach && Math.abs(t.z - z) < reach && Math.hypot(t.x - x, t.z - z) < reach)) return false;
  }
  if (rule.ridge !== undefined || rule.hollow !== undefined) {
    const p = prominence(land, x, z);
    if (rule.ridge !== undefined && p < rule.ridge) return false;
    if (rule.hollow !== undefined && p > -rule.hollow) return false;
  }
  return true;
}

/** Keeps the placed things that keep the rule. */
export function keepTo(rule: PlaceRule | undefined, ctx: PlaceContext, placed: Placed[]): Placed[] {
  return rule ? placed.filter((p) => fits(rule, ctx, p.x, p.z, p.y)) : placed;
}

/**
 * Things a trunk stands close beside (shelf fungus on it, ferns in its shade): each placed against a
 * trunk, seeded so it is the same every visit, rather than scattered and hoped near one.
 */
export function besideTrunks(trunks: Placed[], count: number, salt: number, gap: number, ctx: PlaceContext, rule?: PlaceRule, lift = 0): Placed[] {
  const out: Placed[] = [];
  if (!trunks.length) return out;
  for (let i = 0; out.length < count && i < count * 4; i++) {
    const t = trunks[Math.floor(rand(i, 1, salt) * trunks.length)];
    const a = rand(i, 2, salt) * Math.PI * 2;
    const d = gap * (0.5 + rand(i, 3, salt) * 0.6);
    const x = t.x + Math.cos(a) * d;
    const z = t.z + Math.sin(a) * d;
    const y = heightAt(ctx.land, x, z);
    if (rule && !fits(rule, ctx, x, z, y)) continue;
    // Facing out from the trunk, as a fungus grows on its side.
    // `lift`: up the trunk rather than at its foot, as a bracket fungus grows.
    out.push({ x, z, y: y + rand(i, 5, salt) * lift, scale: 0.7 + rand(i, 4, salt) * 0.6, turn: -a + Math.PI / 2 });
  }
  return out;
}

function rand(i: number, k: number, salt: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(k, 668265263) ^ Math.imul(salt, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The way the wind leans a region's trees, as a compass angle in radians, and how far (radians). */
export interface Wind {
  from: number;
  lean: number;
}

/** The regions whose trees the wind has bent, and its way (a compass angle it blows from). */
export const WIND: Record<string, Wind> = {
  azureFoothills: { from: Math.PI * 0.85, lean: 0.24 },
  ownSect: { from: Math.PI * 0.85, lean: 0.16 },
  frostpeak: { from: Math.PI * 1.3, lean: 0.2 },
  cloudpiercer: { from: Math.PI * 1.1, lean: 0.22 },
  kunlun: { from: Math.PI * 1.2, lean: 0.18 },
};

/** Which way the wind pushes a tree's top: away from where it blows from. */
export function leanTo(wind: Wind): number {
  return wind.from + Math.PI;
}

/** The trees of a region, each with the lean the wind has given it (none where there is no wind). */
export function windBent(regionId: string, ctx: PlaceContext, trees: Placed[]): Placed[] {
  const wind = WIND[regionId];
  if (!wind) return trees;
  return trees.map((p) => {
    const lean = leanFor(wind, ctx, p);
    return lean > 0.01 ? { ...p, lean, leanTo: leanTo(wind) } : p;
  });
}

/**
 * Trees on a ridge lean away from the wind, more the higher the ridge (the foothills' painting: the
 * pines on the crests all bend one way). Sheltered trees stand straight.
 */
export function leanFor(wind: Wind, ctx: PlaceContext, p: Placed): number {
  const rise = prominence(ctx.land, p.x, p.z);
  return wind.lean * Math.min(1, Math.max(0, (rise - 0.4) / 2.2));
}

/** How wide a patch of trees or undergrowth is, in metres (patches). */
export const PATCH = 124;

/**
 * Things standing on the land, split into square patches of the world, each drawn as a batch of its
 * own so the renderer can skip a patch out of view: behind the camera, or beyond the sun's shadow.
 * One batch for a whole region's forest was drawn whole in every pass, even the half behind you.
 */
export function patches<T extends { x: number; z: number }>(placed: T[], size = PATCH): T[][] {
  const by = new Map<string, T[]>();
  for (const p of placed) {
    const key = `${Math.floor(p.x / size)},${Math.floor(p.z / size)}`;
    let list = by.get(key);
    if (!list) by.set(key, (list = []));
    list.push(p);
  }
  return [...by.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, list]) => list);
}
