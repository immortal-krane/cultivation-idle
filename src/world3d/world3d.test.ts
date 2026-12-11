import { describe, expect, it } from 'vitest';
import { OWN_SECT_REGION } from './site';
import { REGION_MAP } from '../data/map';
import { angleDelta, cameraAt, clampOrbit, DIST_MAX, DIST_MIN, PITCH_MAX, PITCH_MIN, RUN, startAt, step, WALK, type Ground, type Held, type Mover } from './controller';
import { Vector3 } from 'three';
import { LAND, landFor } from './regions';
import { CLEARING, clearingHeight, HALF, heightAt, scatter, slopeAt, WALK_RADIUS } from './terrain';

/** The walking mode's rules, without a screen (docs/SPEC.md (M19)). */

const still: Held = { forward: 0, right: 0, sprint: false, jump: false };
const ground = (id: string): Ground => {
  const land = landFor(id);
  return { height: (x, z) => heightAt(land, x, z), waterLevel: land.waterLevel, lava: land.lava };
};
/** Holds the keys for `seconds`, stepping at 60 frames a second, with the camera fixed. */
function hold(m: Mover, held: Held, seconds: number, g: Ground, yaw = Math.PI): Mover {
  for (let t = 0; t < seconds; t += 1 / 60) m = step(m, held, yaw, 1 / 60, g);
  return m;
}

describe('the land', () => {
  it('has a profile for every region on the map, and one for the mountain your own sect stands on', () => {
    expect(Object.keys(LAND).sort()).toEqual([...REGION_MAP.map((r) => r.id), OWN_SECT_REGION].sort());
  });

  it('is the same place every visit', () => {
    const land = LAND.azureFoothills;
    expect(heightAt(land, 37.5, -12.25)).toBe(heightAt(land, 37.5, -12.25));
    expect(scatter(land, 50, 1)).toEqual(scatter(land, 50, 1));
  });

  it.each(Object.keys(LAND))('%s has a flat clearing above the water at its centre', (id) => {
    const land = LAND[id];
    for (const [x, z] of [[0, 0], [8, 0], [0, -10], [-9, 7]]) {
      expect(heightAt(land, x, z)).toBeCloseTo(clearingHeight(land), 5);
    }
    expect(clearingHeight(land)).toBeGreaterThan(land.waterLevel);
    expect(slopeAt(land, 0, 0)).toBeLessThan(0.01);
  });

  it.each(Object.keys(LAND))('%s rises into mountains past where you may walk', (id) => {
    const land = LAND[id];
    // Out on the rim, well above anything inside it.
    let inside = 0;
    for (let a = 0; a < Math.PI * 2; a += 0.3) inside = Math.max(inside, heightAt(land, Math.cos(a) * 60, Math.sin(a) * 60));
    for (let a = 0; a < Math.PI * 2; a += 0.3) {
      expect(heightAt(land, Math.cos(a) * (HALF - 2), Math.sin(a) * (HALF - 2))).toBeGreaterThan(inside);
    }
  });

  it('has some water to see, and puts no tree in it or in the town', () => {
    const land = LAND.azureFoothills;
    let wet = 0;
    for (let x = -WALK_RADIUS; x < WALK_RADIUS; x += 4) for (let z = -WALK_RADIUS; z < WALK_RADIUS; z += 4) if (heightAt(land, x, z) < land.waterLevel) wet++;
    expect(wet, 'no water anywhere').toBeGreaterThan(0);
    const trees = scatter(land, land.trees.count, 1);
    expect(trees.length).toBeGreaterThan(land.trees.count * 0.8);
    for (const t of trees) {
      expect(t.y).toBeGreaterThanOrEqual(land.waterLevel);
      expect(Math.hypot(t.x, t.z)).toBeGreaterThan(CLEARING);
    }
  });
});

describe('walking', () => {
  it('starts on the ground, in the town', () => {
    const g = ground('azureFoothills');
    const m = startAt(g);
    expect(m.y).toBeCloseTo(g.height(m.x, m.z), 5);
    expect(m.grounded).toBe(true);
  });

  it('walks the way the camera looks, and faces that way', () => {
    const g = ground('azureFoothills');
    // The camera looks along -z (yaw PI): forward is -z.
    const m = hold(startAt(g), { ...still, forward: 1 }, 1, g, Math.PI);
    expect(m.z).toBeLessThan(6 - 3);
    expect(Math.abs(m.x)).toBeLessThan(0.01);
    expect(Math.abs(angleDelta(m.facing, Math.PI))).toBeLessThan(0.05);
    // Turn the camera a quarter turn (looking along +x): forward is now +x.
    const n = hold(startAt(g), { ...still, forward: 1 }, 1, g, Math.PI / 2);
    expect(n.x).toBeGreaterThan(3);
  });

  it('strafes to the camera’s right with D', () => {
    const g = ground('azureFoothills');
    // Looking along -z, the right-hand side is +x.
    const m = hold(startAt(g), { ...still, right: 1 }, 1, g, Math.PI);
    expect(m.x).toBeGreaterThan(3);
  });

  it('runs faster than it walks, and stops when the keys are let go', () => {
    const g = ground('azureFoothills');
    const walked = hold(startAt(g), { ...still, forward: 1 }, 2, g);
    const ran = hold(startAt(g), { ...still, forward: 1, sprint: true }, 2, g);
    expect(Math.hypot(walked.vx, walked.vz)).toBeCloseTo(WALK, 0);
    expect(Math.hypot(ran.vx, ran.vz)).toBeCloseTo(RUN, 0);
    const stopped = hold(ran, still, 1, g);
    expect(Math.hypot(stopped.vx, stopped.vz)).toBeLessThan(0.1);
  });

  it('jumps, and comes back down onto the ground', () => {
    const g = ground('azureFoothills');
    let m = step(startAt(g), { ...still, jump: true }, Math.PI, 1 / 60, g);
    expect(m.grounded).toBe(false);
    m = hold(m, still, 0.2, g);
    expect(m.y).toBeGreaterThan(g.height(m.x, m.z) + 0.5);
    m = hold(m, still, 1.5, g);
    expect(m.grounded).toBe(true);
    expect(m.y).toBeCloseTo(g.height(m.x, m.z), 5);
  });

  it('keeps its feet on the hills, up and down, the whole way', () => {
    const g = ground('azureFoothills');
    let m = startAt(g);
    let worstBelow = 0;
    for (let t = 0; t < 20; t += 1 / 60) {
      m = step(m, { ...still, forward: 1, sprint: true }, 0.7, 1 / 60, g);
      worstBelow = Math.max(worstBelow, g.height(m.x, m.z) - m.y);
    }
    expect(worstBelow, 'the figure sank into the ground').toBeLessThan(1e-6);
  });

  it('cannot leave the region: it slides along the edge instead', () => {
    const g = ground('fallenBattlefield');
    const m = hold(startAt(g), { ...still, forward: 1, sprint: true }, 30, g, 0.3);
    expect(Math.hypot(m.x, m.z)).toBeLessThanOrEqual(WALK_RADIUS + 1e-6);
  });

  it('wades through water at half speed, and cannot walk into lava', () => {
    const land = LAND.azureFoothills;
    const g = ground('azureFoothills');
    // Find a spot of deep water, deep for a few steps in every direction, so half a second of
    // walking does not carry the figure out onto the bank.
    const deep = (x: number, z: number) => heightAt(land, x, z) < land.waterLevel - 1;
    let wet: { x: number; z: number } | null = null;
    // The foothills' deep water is the lake in the south: the north is the sect's shelf now.
    for (let x = -100; x < 100 && !wet; x += 1) for (let z = -100; z < 140 && !wet; z += 1) if (Math.hypot(x, z) < WALK_RADIUS - 8 && [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([dx, dz]) => deep(x + dx, z + dz))) wet = { x, z };
    expect(wet).not.toBeNull();
    const m = hold({ ...startAt(g, wet!.x, wet!.z), y: heightAt(land, wet!.x, wet!.z) }, { ...still, forward: 1 }, 0.5, g);
    expect(Math.hypot(m.vx, m.vz)).toBeLessThan(WALK * 0.6);

    const lavaLand = LAND.emberWastes;
    const lava = ground('emberWastes');
    // A line from the town out to lava, found by searching outward in every direction.
    let edge: { x: number; z: number; yaw: number } | null = null;
    for (let a = 0; a < Math.PI * 2 && !edge; a += 0.05) {
      for (let r = 20; r < 100 && !edge; r += 0.5) {
        const x = Math.sin(a) * r;
        const z = Math.cos(a) * r;
        if (heightAt(lavaLand, x, z) < lavaLand.waterLevel) edge = { x: Math.sin(a) * (r - 3), z: Math.cos(a) * (r - 3), yaw: a };
      }
    }
    expect(edge, 'the wastes have no lava to test against').not.toBeNull();
    // Walk straight into it: the figure stops on the shore.
    const n = hold({ ...startAt(lava, edge!.x, edge!.z) }, { ...still, forward: 1 }, 3, lava, edge!.yaw);
    expect(heightAt(lavaLand, n.x, n.z)).toBeGreaterThanOrEqual(lavaLand.waterLevel);
  });
});

describe('the camera', () => {
  it('stays in its bounds', () => {
    expect(clampOrbit({ yaw: 0, pitch: -1, distance: 99 })).toEqual({ yaw: 0, pitch: PITCH_MIN, distance: DIST_MAX });
  });

  it('frames the figure low in the picture, and can look up at the sky over it', () => {
    const flat = () => 0;
    const target = { x: 0, y: 0, z: 0 };
    // How far below the middle of the picture the shoulders sit, as a share of half the picture
    // (the walk's camera sees 55 degrees from top to bottom).
    const below = (pitch: number, distance: number) => {
      const c = cameraAt(target, { yaw: 0, pitch, distance }, flat);
      const view = new Vector3(c.look.x - c.x, c.look.y - c.y, c.look.z - c.z).normalize();
      const toShoulders = new Vector3(-c.x, 1.5 - c.y, -c.z).normalize();
      const up = new Vector3(0, 1, 0).sub(view.clone().multiplyScalar(view.y)).normalize();
      const along = toShoulders.dot(view);
      return { share: -toShoulders.dot(up) / along / Math.tan((27.5 * Math.PI) / 180), c, view };
    };
    for (const distance of [DIST_MIN, 8.5, DIST_MAX]) {
      for (const pitch of [PITCH_MIN, 0, 0.16, 0.6, PITCH_MAX]) {
        const { share, c } = below(pitch, distance);
        // Below the middle, and still in the picture.
        expect(share).toBeGreaterThan(0.2);
        expect(share).toBeLessThan(0.9);
        expect(c.y).toBeGreaterThan(0.4);
      }
    }
    // All the way up, the camera looks up well above the horizon.
    expect(below(PITCH_MIN, 8.5).view.y).toBeGreaterThan(0.3);
  });

  it('never sinks into a hill between it and the figure', () => {
    const land = LAND.frostpeak;
    const h = (x: number, z: number) => heightAt(land, x, z);
    for (let a = 0; a < Math.PI * 2; a += 0.5) {
      const target = { x: Math.cos(a) * 80, y: h(Math.cos(a) * 80, Math.sin(a) * 80), z: Math.sin(a) * 80 };
      const c = cameraAt(target, { yaw: a, pitch: PITCH_MIN, distance: DIST_MAX }, h);
      expect(c.y).toBeGreaterThan(h(c.x, c.z));
    }
  });
});

describe('a walk, frame by frame', () => {
  it('covers the same ground on a slow machine as on a fast one', async () => {
    const { Walker } = await import('./walker');
    const { siteFor } = await import('./site');
    const fast = new Walker(siteFor('azureFoothills'));
    const slow = new Walker(siteFor('azureFoothills'));
    for (const w of [fast, slow]) w.hold({ ...still, forward: 1 });
    for (let i = 0; i < 120; i++) fast.tick(1 / 60);
    for (let i = 0; i < 30; i++) slow.tick(1 / 15);
    // Two seconds either way: within a few centimetres of each other.
    expect(Math.hypot(fast.mover.x - slow.mover.x, fast.mover.z - slow.mover.z)).toBeLessThan(0.3);
  });
});
