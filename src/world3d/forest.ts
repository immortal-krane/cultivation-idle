import { inChannel } from './channels';
import type { Round } from './controller';
import { besideTrunks, keepTo, windBent } from './placement';
import { hiddenLayout, type Site } from './site';
import { streetAt, type StreetMask } from './streets';
import { heightAt, scatter, type Placed } from './terrain';
import { groveFor, sortGrove, type TreeModel } from './trees';
import { GROUND_HEIGHT, growRule, undergrowthFor, type GroundModel } from './undergrowth';
import { LANDMARK_SIZE } from './wilds';

/**
 * Where a land's trees and big stones stand, and which of them stop you. Pure: WalkScene draws what
 * is laid here and hands the walker the trunks, so what you see and what you bump into are one list.
 */

/** Nothing wild grows on a find, in front of a waystone, through a landmark, in a terrace's water or on the street. */
export function growsWild(site: Site, street: StreetMask | null): (p: { x: number; z: number }) => boolean {
  const keep = [
    ...site.spots.map((x) => ({ x: x.x, z: x.z, r: 3 })),
    ...site.secrets.map((x) => ({ x: x.x, z: x.z, r: 3 })),
    // Only the middle of a hidden place: a bare glade would give it away before a map marks it.
    ...hiddenLayout(site).map((x) => ({ x: x.x, z: x.z, r: 3 })),
    ...site.waystones.map((x) => ({ x: x.x, z: x.z, r: 6 })),
    // A landmark stands in a glade of its own, so it can be seen from the path to it.
    ...site.landmarks.map((x) => ({ x: x.x, z: x.z, r: LANDMARK_SIZE[x.kind] + 10 })),
    // Nothing grows in a terrace pond (site.ts, pondSpots).
    ...(site.land.lakes ?? []).filter((l) => l.surface !== undefined).map((l) => ({ x: l.x, z: l.z, r: l.r + l.bank })),
    // A hunting ground is open ground, where you can see what is coming (M19.6).
    ...site.grounds.map((g) => ({ x: g.x, z: g.z, r: g.r * 0.8 })),
  ];
  // Nor in a terrace's channel (channels.ts).
  const channels = (site.land.rivers ?? []).filter((r) => r.surface !== undefined);
  return (p) => !keep.some((k) => Math.hypot(p.x - k.x, p.z - k.z) < k.r) && !inChannel(channels, p.x, p.z, 0.6) && !onStreet(street, p.x, p.z);
}

/** Whether a point is on a town's paving or its worn earth (streets.ts). */
export function onStreet(street: StreetMask | null, x: number, z: number): boolean {
  const at = streetAt(street, x, z);
  return at.pave > 0.2 || at.earth > 0.55;
}

/**
 * The land's trees. A marsh's dead trees stand in its water; nothing stands in lava. On a windy
 * region's ridges the trees lean one way (placement.ts, windBent). Where the region's map paints a
 * grove (site.ts, GROVES), those trees stand as planted, and nothing of the forest's own among them.
 */
export function treesOf(site: Site, clear: (p: { x: number; z: number }) => boolean, many: number): Placed[] {
  const land = site.land;
  const wild = scatter(land, Math.round(land.trees.count * many), 1, { inWater: land.trees.kind === 'dead' && !land.lava })
    .filter(clear)
    .filter((t) => !site.planted.some((p) => Math.hypot(p.x - t.x, p.z - t.z) < 4.5));
  const planted = site.planted.map((p) => ({ x: p.x, z: p.z, y: heightAt(land, p.x, p.z), scale: p.scale, turn: (p.x * 7.3 + p.z * 3.1) % (Math.PI * 2), model: p.model }));
  return [...windBent(site.regionId, { land }, wild), ...planted];
}

/** The land's loose stones. */
export function rocksOf(site: Site, clear: (p: { x: number; z: number }) => boolean, many: number): Placed[] {
  return scatter(site.land, Math.round(site.land.rocks.count * many), 2, { maxSlope: 1.6 }).filter(clear);
}

/**
 * What grows and lies under the trees, a list for each kind in the region's mix (undergrowth.ts).
 * Each kind on its own scatter, so a bush and a fern never land on the same spot, then kept to where
 * that kind grows (GROW): more are tried than wanted, and the first that keep the rule stand.
 */
export function plantsOf(site: Site, clear: (p: { x: number; z: number }) => boolean, many: number, trees: Placed[]): Placed[][] {
  const land = site.land;
  return undergrowthFor(site.regionId).map(([model, count], i) => {
    const want = Math.round(count * many);
    const rule = growRule(site.regionId, model);
    const ctx = { land, trunks: trees };
    if (rule.onTrunk) return besideTrunks(trees, want, 300 + i * 7, 0.45, ctx, rule, 1.4).filter(clear);
    const tried = scatter(land, want * 4, 300 + i * 7, { maxSlope: 1.6, inWater: (rule.aboveWater?.[0] ?? 0) < 0.2 });
    return keepTo(rule, ctx, tried).filter(clear).slice(0, want);
  });
}

/** How wide each tree's trunk is from its middle at a scale of 1, knee to chest, in metres, measured from the models. */
const TRUNK_R: Record<TreeModel, number> = {
  huangshanPine: 0.47, plumBlossom: 0.5, tallPine: 0.45, willow: 0.5, deadTree: 0.6, snowFir: 0.45, banyan: 0.5, bamboo: 0.26, charredTrunk: 0.45,
  roundLeaf: 0.53, roundLeafTall: 0.54, twisted: 0.6, twistedTall: 0.4, greenPine: 0.27, greenPineTall: 0.35, bareTree: 0.36, bareTreeTall: 0.42,
  redTwisted: 0.6, redTwistedTall: 0.4, datePalm: 0.47, wisteria: 0.43,
};

/** A loose stone at a scale of 1 (WalkScene's twelve-sided one): its half-height, how deep it is bedded, and how wide it is at the shin. */
const STONE = { half: 0.9, bedded: 0.15, r: 0.75 };
/** The boulder models at a scale of 1: where the middle of the stone lies from the model's own, and how wide it is. */
const BOULDER: Partial<Record<GroundModel, { x: number; z: number; r: number }>> = {
  rock1: { x: 0.2, z: 0.46, r: 0.7 },
  rock2: { x: 0.4, z: 0.05, r: 0.6 },
  rock3: { x: 0.52, z: 0.14, r: 1 },
  mossyBoulder: { x: 0.5, z: -0.15, r: 1 },
};
/** A stone lower than this above the ground, in metres, is stepped over. */
const STEP_OVER = 0.6;

/** What of a land's trees and stones stops you: every trunk, and each stone too tall to step over. */
export function trunksOf(site: Site, trees: Placed[], rocks: Placed[], plants: Placed[][]): Round[] {
  const out: Round[] = [];
  for (const [model, list] of sortGrove(groveFor(site.regionId), trees)) for (const t of list) out.push({ x: t.x, z: t.z, r: TRUNK_R[model] * t.scale });
  const tall = site.land.rocks.tall ? 2.6 : 1;
  for (const s of rocks) if (STONE.half * tall * s.scale - STONE.bedded >= STEP_OVER) out.push({ x: s.x, z: s.z, r: STONE.r * s.scale });
  undergrowthFor(site.regionId).forEach(([model], i) => {
    const b = BOULDER[model];
    if (!b) return;
    for (const s of plants[i] ?? []) {
      if (GROUND_HEIGHT[model] * s.scale - STONE.bedded < STEP_OVER) continue;
      const c = Math.cos(s.turn) * s.scale;
      const n = Math.sin(s.turn) * s.scale;
      out.push({ x: s.x + b.x * c + b.z * n, z: s.z + b.z * c - b.x * n, r: b.r * s.scale });
    }
  });
  return out;
}
