import { describe, expect, it } from 'vitest';
import { buildingModelName, eavesOf, fitBuilding, SIGN_AT, signOn, type Box } from './buildingModels';
import { angleDelta, inside, step, type Ground, type Held } from './controller';
import { peopleFor } from './people';
import { BUILD_SCALE, siteFor, type Piece, type Site } from './site';
import { heightAt } from './terrain';
import { layoutOf, townMarks } from './townMap';
import { anchorAt, anchorLocal, BUILDING_ANCHORS, checkPlan, fitOf, TOWN_PLANS, type TownPlan } from './townPlan';

/**
 * Towns laid out from one hand-edited file each (townPlan.ts, towns/): the file is sound, the
 * Teahouse sits properly on its ground, and one edit to the file moves the door, the prompt, the
 * sign, the keeper, what you bump into, the map and the Steam layout together.
 */

const cloudrest = TOWN_PLANS.azureFoothills;
const has = () => true;
const copy = (p: TownPlan): TownPlan => JSON.parse(JSON.stringify(p));
const teahouseOf = (s: Site) => s.pieces.find((p) => p.id === 'cloudrest.teahouse')!;

/** Walks from point to point as a player holding W would, and says how many points were reached. */
function walk(site: Site, points: { x: number; z: number }[]): { reached: number; at: string } {
  const g: Ground = { height: (x, z) => heightAt(site.land, x, z), waterLevel: site.land.waterLevel, lava: site.land.lava, solids: site.solids };
  let m = { x: points[0].x, y: g.height(points[0].x, points[0].z), z: points[0].z, vx: 0, vz: 0, vy: 0, facing: 0, grounded: true };
  const held: Held = { forward: 1, right: 0, sprint: true, jump: false };
  let next = 1;
  for (let t = 0; t < 120 && next < points.length; t += 1 / 30) {
    const goal = points[next];
    if (Math.hypot(goal.x - m.x, goal.z - m.z) < 1.5) {
      next++;
      continue;
    }
    const yaw = Math.atan2(goal.x - m.x, goal.z - m.z);
    m = step(m, held, m.facing + angleDelta(m.facing, yaw), 1 / 30, g);
  }
  return { reached: next, at: `${m.x.toFixed(1)}, ${m.z.toFixed(1)}` };
}

/** A route of the plan as points: a building is its prompt, in front of its door. */
function routePoints(site: Site, via: (string | [number, number])[]) {
  return via.map((v) => {
    if (typeof v !== 'string') return { x: v[0], z: v[1] };
    const door = site.doors.find((d) => d.of === v)!;
    return { x: door.x, z: door.z };
  });
}

describe('the town files', () => {
  it.each(Object.values(TOWN_PLANS))('$id is sound: ids, shapes, nothing on anything else, lanes clear of walls', (plan) => {
    expect(checkPlan(plan, BUILD_SCALE)).toEqual([]);
  });

  it('says what is wrong with a bad one', () => {
    const twice = copy(cloudrest);
    twice.buildings[1].id = twice.buildings[0].id;
    expect(checkPlan(twice, BUILD_SCALE).join(' ')).toContain('used twice');
    const stacked = copy(cloudrest);
    Object.assign(stacked.buildings.find((b) => b.id === 'cloudrest.teahouse')!, { x: 24, z: 5 });
    expect(checkPlan(stacked, BUILD_SCALE).join(' ')).toContain('cloudrest.teahouse stands on cloudrest.apothecary');
    const blocked = copy(cloudrest);
    Object.assign(blocked.buildings.find((b) => b.id === 'cloudrest.well')!, { x: 0, z: 20 });
    expect(checkPlan(blocked, BUILD_SCALE).join(' ')).toContain('cloudrest.lane.main runs within');
    const radians = copy(cloudrest);
    radians.buildings[0].edition = 'web' as never;
    expect(checkPlan(radians, BUILD_SCALE).join(' ')).toContain("'all' or 'steam'");
  });

  it('keeps a Steam-only building out of the web town and in the Steam layout', () => {
    const plan = copy(cloudrest);
    plan.buildings.push({ id: 'cloudrest.house.steamOnly', type: 'house', x: -36, z: -24, rot: 90, edition: 'steam' });
    expect(checkPlan(plan, BUILD_SCALE)).toEqual([]);
    expect(siteFor('azureFoothills', { plan }).pieces.some((p) => p.id === 'cloudrest.house.steamOnly')).toBe(false);
    const steam = siteFor('azureFoothills', { plan, edition: 'steam' });
    expect(layoutOf(steam, has, plan).pieces.find((p) => p.id === 'cloudrest.house.steamOnly')?.edition).toBe('steam');
  });
});

describe('a building and its anchors', () => {
  it('fits a model the way the drawing code does', () => {
    for (const [name, m] of Object.entries(BUILDING_ANCHORS)) {
      const p = { w: 7 * BUILD_SCALE, d: 7 * BUILD_SCALE };
      expect(fitOf(m!.box, p), name).toEqual(fitBuilding(m!.box as Box, p, eavesOf(name)));
    }
  });

  it('draws Cloudrest\'s venues by the models whose anchors it uses, at one scale every way', () => {
    const site = siteFor('azureFoothills');
    for (const id of ['cloudrest.teahouse', 'cloudrest.restaurant']) {
      const p = site.pieces.find((q) => q.id === id)!;
      const name = buildingModelName(p, has)!;
      expect(name).toBe(p.kind);
      const { scale } = fitOf(BUILDING_ANCHORS[name]!.box, p);
      // Its proportions are the model's own: not stretched wider than it is deep or tall.
      expect(scale[1]).toBeCloseTo(scale[0], 6);
      expect(scale[2]).toBeCloseTo(scale[0], 6);
    }
  });

  it('hangs the name where it has always hung', () => {
    const p = teahouseOf(siteFor('azureFoothills'));
    const measured = signOn(BUILDING_ANCHORS.teahouse!.box as Box, p, SIGN_AT.teahouse!).local;
    const anchored = anchorLocal('teahouse', 'sign', p)!;
    expect(anchored[1]).toBeCloseTo(measured[1], 1);
    expect(anchored[2] + 0.2).toBeCloseTo(measured[2], 1);
  });
});

describe('the Teahouse on its ground', () => {
  const site = siteFor('azureFoothills');
  const p = teahouseOf(site);
  const at = (name: Parameters<typeof anchorAt>[1]) => anchorAt('teahouse', name, p)!;

  it('seats its threshold: the foot of its steps is on the ground, and its floor a step or two above', () => {
    const foot = at('stepFoot');
    expect(Math.abs(heightAt(site.land, foot.x, foot.z) - p.y)).toBeLessThan(0.15);
    expect(at('door').up).toBeGreaterThan(0.3);
    expect(at('door').up).toBeLessThan(0.9);
  });

  it('has a foundation as deep as the ground falls away under it, and no deeper', () => {
    let lowest = Infinity;
    for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
      const c = Math.cos(p.rot), s = Math.sin(p.rot);
      lowest = Math.min(lowest, heightAt(site.land, p.x + u * p.w * c + v * p.d * s, p.z - u * p.w * s + v * p.d * c));
    }
    expect((p.foot ?? 0) + 0.16).toBeGreaterThanOrEqual(p.y - lowest);
    expect(p.foot ?? 0).toBeLessThan(1.2);
  });

  it('blocks you at its walls, not at its eaves', () => {
    const solid = site.solids.find((s) => s.x === p.x && s.z === p.z)!;
    const { scale } = fitOf(BUILDING_ANCHORS.teahouse!.box, p);
    const box = BUILDING_ANCHORS.teahouse!.box;
    // The roof reaches a metre past what stops you, so you can stand under it.
    expect(((box.max[0] - box.min[0]) * scale[0]) / 2 - solid.hw).toBeGreaterThan(1);
    // It stops you at the foot of the steps, within half a stride: the platform and steps are part of it.
    const foot = anchorLocal('teahouse', 'stepFoot', p)!;
    expect(Math.abs(foot[2] - solid.hd)).toBeLessThan(0.5);
  });

  it('leaves room at the door for you, the camera and a companion', () => {
    const prompt = at('prompt');
    const foot = at('stepFoot');
    const keeper = at('keeper');
    expect(Math.hypot(prompt.x - foot.x, prompt.z - foot.z)).toBeGreaterThan(1.5);
    expect(Math.hypot(prompt.x - keeper.x, prompt.z - keeper.z)).toBeGreaterThan(2);
    // Nothing solid within two strides of where you stand, nor where a companion stands behind you.
    const behind = { x: prompt.x + Math.sin(p.rot) * 2.2, z: prompt.z + Math.cos(p.rot) * 2.2 };
    for (const spot of [prompt, behind, keeper]) {
      for (const [dx, dz] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) expect(inside(spot.x + dx, spot.z + dz, site.solids), `${spot.x.toFixed(1)}, ${spot.z.toFixed(1)}`).toBe(false);
    }
    // Level enough to stand on.
    expect(Math.abs(heightAt(site.land, prompt.x, prompt.z) - p.y)).toBeLessThan(0.3);
  });
});

describe('moving the Teahouse 4 m and turning it 15 degrees, in the file alone', () => {
  const before = siteFor('azureFoothills');
  const plan = copy(cloudrest);
  const entry = plan.buildings.find((b) => b.id === 'cloudrest.teahouse')!;
  const TURN = 15;
  const MOVE = { x: 0, z: 4 };
  entry.x += MOVE.x;
  entry.z += MOVE.z;
  entry.rot += TURN;
  const after = siteFor('azureFoothills', { plan });
  const a = teahouseOf(before);
  const b = teahouseOf(after);

  /** Where a point fixed to the old Teahouse ends up on the moved one. */
  const carried = (x: number, z: number) => {
    const t = (TURN * Math.PI) / 180;
    const dx = x - a.x;
    const dz = z - a.z;
    return { x: b.x + dx * Math.cos(t) + dz * Math.sin(t), z: b.z - dx * Math.sin(t) + dz * Math.cos(t) };
  };
  const near = (got: { x: number; z: number }, want: { x: number; z: number }) => {
    expect(got.x).toBeCloseTo(want.x, 5);
    expect(got.z).toBeCloseTo(want.z, 5);
  };

  it('is still a sound plan', () => {
    expect(checkPlan(plan, BUILD_SCALE)).toEqual([]);
  });

  it('moves the building itself, and nothing else in town', () => {
    expect(b.x - a.x).toBeCloseTo(MOVE.x, 6);
    expect(b.z - a.z).toBeCloseTo(MOVE.z, 6);
    expect(b.rot - a.rot).toBeCloseTo((TURN * Math.PI) / 180, 6);
    const rest = (s: Site) => s.pieces.filter((p) => p.id && p.id !== 'cloudrest.teahouse').map((p) => [p.id, p.x, p.z, p.rot]);
    expect(rest(after)).toEqual(rest(before));
  });

  it('moves the entrance and its prompt', () => {
    const was = before.doors.find((d) => d.of === 'cloudrest.teahouse')!;
    const now = after.doors.find((d) => d.of === 'cloudrest.teahouse')!;
    near(now, carried(was.x, was.z));
    near(anchorAt('teahouse', 'door', b)!, carried(anchorAt('teahouse', 'door', a)!.x, anchorAt('teahouse', 'door', a)!.z));
  });

  it('moves the sign', () => {
    const s0 = anchorAt('teahouse', 'sign', a)!;
    const s1 = anchorAt('teahouse', 'sign', b)!;
    near(s1, carried(s0.x, s0.z));
    expect(s1.up).toBeCloseTo(s0.up, 6);
  });

  it('moves the keeper, still facing the way the front does', () => {
    const k0 = peopleFor(before).npcs.find((n) => n.id === 'keeper:teahouse')!;
    const k1 = peopleFor(after).npcs.find((n) => n.id === 'keeper:teahouse')!;
    near(k1, carried(k0.x, k0.z));
    expect(k1.facing).toBeCloseTo(b.rot, 6);
  });

  it('moves what you bump into', () => {
    const s1 = after.solids.find((s) => s.x === b.x && s.z === b.z)!;
    expect(s1.rot).toBeCloseTo(b.rot, 6);
    expect(before.solids.some((s) => s.x === b.x && s.z === b.z)).toBe(false);
    // Where its middle was is open ground now, unless the new footprint still covers it.
    expect(inside(a.x - 3, a.z - 3.4, after.solids)).toBe(false);
  });

  it('moves it on the map', () => {
    const m = townMarks(after)!.find((x) => x.id === 'cloudrest.teahouse')!;
    expect([m.x, m.z, m.rot]).toEqual([b.x, b.z, b.rot]);
    expect(m.venue).toBe(true);
  });

  it('moves it in the Steam layout, door and anchors and all', () => {
    const l0 = layoutOf(before, has, cloudrest);
    const l1 = layoutOf(after, has, plan);
    const p0 = l0.pieces.find((p) => p.id === 'cloudrest.teahouse')!;
    const p1 = l1.pieces.find((p) => p.id === 'cloudrest.teahouse')!;
    expect([p1.x, p1.z, p1.rot]).toEqual([b.x, b.z, b.rot]);
    expect(p1.model).toBe('teahouse');
    for (const name of ['door', 'stepFoot', 'sign', 'keeper', 'prompt']) near(p1.anchors![name], carried(p0.anchors![name].x, p0.anchors![name].z));
    near(l1.doors.find((d) => d.venue === 'teahouse')!, carried(l0.doors.find((d) => d.venue === 'teahouse')!.x, l0.doors.find((d) => d.venue === 'teahouse')!.z));
  });

  it('still stands on its ground with room at the door', () => {
    const foot = anchorAt('teahouse', 'stepFoot', b)!;
    expect(Math.abs(heightAt(after.land, foot.x, foot.z) - b.y)).toBeLessThan(0.15);
    const prompt = anchorAt('teahouse', 'prompt', b)!;
    expect(inside(prompt.x, prompt.z, after.solids)).toBe(false);
  });

  it('can still be walked from the south gate to the sect, and by the town\'s own routes', () => {
    for (const s of [before, after]) {
      expect(walk(s, s.route).reached).toBe(s.route.length);
      for (const r of plan.routes) {
        const pts = routePoints(s, r.via);
        const done = walk(s, pts);
        expect(done.reached, `${r.id}: stuck near ${done.at}`).toBe(pts.length);
      }
    }
  });
});

describe('the Steam layout', () => {
  const site = siteFor('azureFoothills');
  const layout = layoutOf(site, has, cloudrest);

  it('keeps every name the Steam scene builder reads', () => {
    // unity/AscendantDaoSteam/Assets/Editor/SceneBuilder.cs (worktree agitated-almeida-5aeeab).
    for (const key of ['heightGrid', 'spawn', 'doors', 'eaves', 'pieces', 'trees', 'planted', 'places']) expect(layout).toHaveProperty(key);
    const piece = layout.pieces.find((p) => p.venue === 'restaurant')!;
    for (const key of ['kind', 'model', 'x', 'y', 'z', 'rot', 'w', 'd', 'venue', 'label', 'solid']) expect(piece).toHaveProperty(key);
    expect(layout.heightGrid.heights.length).toBe(layout.heightGrid.size ** 2);
  });

  it('gives every planned thing its id, once', () => {
    const ids = [...cloudrest.buildings, ...cloudrest.stalls, ...cloudrest.lanterns].map((b) => b.id);
    for (const id of ids) expect(layout.pieces.some((p: { id: string | null }) => p.id === id), id).toBe(true);
    const venues = layout.pieces.filter((p: { venue: string | null; kind: Piece['kind'] }) => p.venue && p.kind !== 'stall');
    expect(new Set(venues.map((p: { id: string | null }) => p.id)).size).toBe(venues.length);
  });
});
