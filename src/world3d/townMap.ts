import { buildingModelName } from './buildingModels';
import type { Piece, Site } from './site';
import { heightAt, scatter } from './terrain';
import { anchorAt, type AnchorName, type Edition, type TownPlan } from './townPlan';

/**
 * What reads a town once site.ts has laid it: the buildings the maps draw, and the layout the Steam
 * game stands the same models on (shared/layout/<town>.json, npm run layout). Both come from the one
 * `Site`, so an edit to the town's file (towns/) moves the walk, the map and the Steam town together.
 */

/** A building as the maps draw it: its footprint from above. */
export interface MapMark { id: string; x: number; z: number; w: number; d: number; rot: number; venue: boolean }

/**
 * The buildings of a town laid out from its own file, for the corner map and the region's map; null
 * for a town on the rule every town once shared, which the maps draw as one square.
 */
export function townMarks(site: Pick<Site, 'pieces'>): MapMark[] | null {
  const marks = site.pieces
    .filter((p) => p.id && p.kind !== 'lantern')
    .map((p) => ({ id: p.id!, x: p.x, z: p.z, w: p.w, d: p.d, rot: p.rot, venue: Boolean(p.venue && p.kind !== 'stall') }));
  return marks.length ? marks : null;
}

const ANCHORS: AnchorName[] = ['door', 'stepFoot', 'sign', 'keeper', 'prompt'];

/** One piece as the Steam game reads it (unity/, SceneBuilder.cs): the fields it had, and its id and anchors. */
function exported(p: Piece, has: (name: string) => boolean, plan?: TownPlan) {
  const model = buildingModelName(p, has) ?? (p.model && has(p.model) ? p.model : null);
  const anchors: Record<string, { x: number; y: number; z: number }> = {};
  if (p.id && model) {
    for (const name of ANCHORS) {
      const a = anchorAt(model, name, p);
      if (a) anchors[name] = { x: a.x, y: p.y + a.up, z: a.z };
    }
  }
  const from = plan && p.id ? [...plan.buildings, ...plan.stalls, ...plan.lanterns].find((b) => b.id === p.id) : undefined;
  return {
    id: p.id ?? null,
    edition: (from?.edition ?? 'all') as Edition,
    kind: p.kind, model,
    x: p.x, y: p.y, z: p.z, rot: p.rot, w: p.w, d: p.d,
    venue: p.venue ?? null, label: p.label ?? null, solid: p.solid,
    ...(Object.keys(anchors).length ? { anchors } : {}),
  };
}

/**
 * A town's layout for the Steam game: everything shared/layout/cloudrest.json has held since the
 * prototype (the same names, so its importer reads this unchanged), with each planned thing's id,
 * edition and anchors added, and the town's lanes and routes.
 */
export function layoutOf(site: Site, has: (name: string) => boolean, plan?: TownPlan) {
  const R = 150;
  const STEP = 2;
  const heights: number[] = [];
  for (let z = -R; z <= R; z += STEP) for (let x = -R; x <= R; x += STEP) heights.push(Math.round(heightAt(site.land, x, z) * 1000) / 1000);
  const trees = scatter(site.land, Math.round(site.land.trees.count * 1.6), 1, {})
    .filter((t) => !site.pieces.some((p) => p.solid && Math.hypot(p.x - t.x, p.z - t.z) < Math.max(p.w, p.d) / 2 + 3))
    .map((t) => ({ x: t.x, z: t.z, y: heightAt(site.land, t.x, t.z) }));
  return {
    regionId: site.regionId,
    town: plan?.id ?? null,
    note: 'Made by npm run layout from the walk (src/world3d/towns/ and site.ts). Do not edit: change the town\'s file and run it again.',
    eaves: 2,
    spawn: site.spawn,
    route: site.route,
    doors: site.doors,
    places: site.places,
    pieces: site.pieces.map((p) => exported(p, has, plan)),
    lanes: plan?.lanes ?? [],
    routes: plan?.routes ?? [],
    // What a town with water and a walking route adds. Steam draws the reserved ground's districts; the web game leaves it open.
    stops: plan?.stops ?? [],
    water: { level: site.land.waterLevel, rivers: (site.land.rivers ?? []).map((r) => ({ pts: r.pts, hw: r.hw, bed: r.bed, race: !!r.race })) },
    bridges: plan?.bridges ?? [],
    decks: site.decks,
    reserved: plan?.reserved ?? [],
    planted: site.planted,
    trees,
    grove: site.land.trees,
    colours: site.land.colours,
    heightGrid: { min: -R, step: STEP, size: (2 * R) / STEP + 1, heights },
  };
}
