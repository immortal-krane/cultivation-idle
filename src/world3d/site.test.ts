import { describe, expect, it } from 'vitest';
import { REGION_MAP, REGION_MAP_BY_ID } from '../data/map';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { angleDelta, inside, pushOut, step, type Ground, type Held, type Solid } from './controller';
import { builtReach, meets, siteFor, type Piece, type Site } from './site';
import { alongSegment, heightAt, slopeAt, WALK_RADIUS } from './terrain';

/** Within a deck's footprint: a pier, or a bridge (water.ts), where you stand above the ground. */
function onDeck(site: Site, x: number, z: number, margin = 2): boolean {
  return site.decks.some((d) => {
    const c = Math.cos(d.rot);
    const s = Math.sin(d.rot);
    return Math.abs((x - d.x) * c - (z - d.z) * s) <= d.hw + margin && Math.abs((x - d.x) * s + (z - d.z) * c) <= d.hd + margin;
  });
}

/** The layout of every region (site.ts), checked as a place somebody has to walk through. */

const REGIONS = REGION_MAP.map((r) => r.id);
/** Buildings and other things with a real footprint; walls, posts and lanterns are allowed to meet. */
const BUILT: Piece['kind'][] = ['house', 'hut', 'hall', 'teahouse', 'restaurant', 'auction', 'stall', 'pagoda', 'shrine', 'well', 'tower', 'prop', 'chimney', 'boat', 'skull', 'sword', 'bell', 'cauldron', 'array', 'serpent', 'moon'];

function corners(p: Piece) {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
    const lx = (u * p.w) / 2;
    const lz = (v * p.d) / 2;
    return { x: p.x + lx * c + lz * s, z: p.z - lx * s + lz * c };
  });
}

/** Two rotated rectangles overlap unless some edge direction separates them. */
function overlaps(a: Piece, b: Piece): boolean {
  const ca = corners(a);
  const cb = corners(b);
  for (const poly of [ca, cb]) {
    for (let i = 0; i < 4; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % 4];
      const nx = p2.z - p1.z;
      const nz = p1.x - p2.x;
      const proj = (pts: { x: number; z: number }[]) => pts.map((p) => p.x * nx + p.z * nz);
      const pa = proj(ca);
      const pb = proj(cb);
      if (Math.max(...pa) <= Math.min(...pb) + 1e-6 || Math.max(...pb) <= Math.min(...pa) + 1e-6) return false;
    }
  }
  return true;
}

describe('bumping into things', () => {
  it('pushes the figure out of a wall to its nearest face', () => {
    const box: Solid = { x: 0, z: 0, hw: 2, hd: 1, rot: 0 };
    // 0.9 from the east face (with the body's radius), 1.2 from the south: out through the east.
    const p = pushOut(1.5, 0.2, [box]);
    expect(p.x).toBeCloseTo(2.4, 5);
    expect(p.z).toBeCloseTo(0.2, 5);
    expect(inside(p.x, p.z, [box])).toBe(false);
  });

  it('works for a turned building too', () => {
    const box: Solid = { x: 5, z: 5, hw: 3, hd: 1, rot: Math.PI / 2 };
    // Turned a quarter, it runs along z: a point just east of its middle is inside.
    expect(inside(5.5, 6.5, [box])).toBe(true);
    const p = pushOut(5.5, 6.5, [box]);
    expect(inside(p.x, p.z, [box])).toBe(false);
  });

  it('slides along a wall walked into at an angle, rather than stopping dead', () => {
    const wallAhead: Solid = { x: 0, z: -3, hw: 10, hd: 0.5, rot: 0 };
    const g: Ground = { height: () => 0, waterLevel: -5, solids: [wallAhead] };
    let m = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, facing: Math.PI, grounded: true };
    const held: Held = { forward: 1, right: 1, sprint: false, jump: false };
    for (let i = 0; i < 120; i++) m = step(m, held, Math.PI, 1 / 60, g);
    expect(m.z).toBeGreaterThan(-3 + 0.5); // never through it
    expect(m.x).toBeGreaterThan(3); // but along it
  });
});

describe.each(REGIONS)('%s', (id) => {
  const site = siteFor(id);
  const town = SETTLEMENT_BY_REGION[id];
  const heldBy = REGION_MAP_BY_ID[id].heldBy;

  it('is the same place every visit', () => {
    expect(siteFor(id)).toBe(site);
  });

  it('keeps everything inside the region', () => {
    for (const p of site.pieces) for (const c of corners(p)) expect(Math.hypot(c.x, c.z), `${p.kind} at ${p.x}, ${p.z}`).toBeLessThan(WALK_RADIUS);
  });

  it('never builds one thing on top of another', () => {
    const built = site.pieces.filter((p) => BUILT.includes(p.kind));
    const clashes: string[] = [];
    for (let i = 0; i < built.length; i++) for (let j = i + 1; j < built.length; j++) if (!meets(built[i], built[j]) && overlaps(builtReach(built[i]), builtReach(built[j]))) clashes.push(`${built[i].kind}@${built[i].x},${built[i].z} / ${built[j].kind}@${built[j].x},${built[j].z}`);
    expect(clashes).toEqual([]);
  });

  it('stands its buildings on level ground', () => {
    // (What lies sunk in the land as it fell, a leviathan's bones or a rock spire, has no level ground
    // of its own; nor does a house on stilts over the water, whose posts reach the bed wherever it is.)
    for (const p of site.pieces.filter((q) => BUILT.includes(q.kind) && q.kind !== 'boat' && !q.sunk && !q.stilts)) {
      for (const c of corners(p)) expect(Math.abs(heightAt(site.land, c.x, c.z) - p.y), `${p.kind} at ${p.x}, ${p.z} hangs over a slope`).toBeLessThan(1.2);
    }
  });

  it('has a building for every venue its town has', () => {
    if (!town) {
      expect(site.pieces.some((p) => p.venue)).toBe(false);
      return;
    }
    for (const v of town.venues) {
      const found = site.pieces.filter((p) => p.venue === v);
      expect(found.length, `${town.name} has no ${v}`).toBeGreaterThan(0);
      if (v !== 'market') expect(found).toHaveLength(1);
      expect(site.places.some((pl) => pl.venue === v)).toBe(true);
    }
  });

  it('puts the sect that holds the region on its plateau, with its gate and its sign', () => {
    if (!heldBy) {
      expect(site.sect).toBeNull();
      return;
    }
    expect(site.sect?.id).toBe(heldBy);
    // Its gate, or for a seat built from the world map the hall that carries its name: the gate hall
    // that is its way in, or the main hall behind a gate you only pass through.
    expect(site.pieces.some((p) => (p.kind === 'gate' || p.kind === 'hall') && p.sect === heldBy)).toBe(true);
    // Up on its plateau, except a seat the map paints on an island in its own water (the Blood Moon
    // Palace) or inside its city's wall, on the rock the whole city stands on (Cinderforge's Black Keep).
    const island = id === 'blackwindMarsh';
    const inCity = id === 'emberWastes';
    expect(site.sect!.y, 'the sect is not above the town').toBeGreaterThan(heightAt(site.land, 0, 0) + (island ? 0 : inCity ? -0.5 : 5));
  });

  it('grades its roads gently enough to walk', () => {
    for (const r of site.land.roads ?? []) {
      const len = Math.hypot(r.b.x - r.a.x, r.b.z - r.a.z);
      // A road climbs gently; the stairs up to a sect may be steeper, as stairs are.
      expect(Math.abs(r.b.h - r.a.h) / len).toBeLessThan(r.stairs ? 0.6 : 0.4);
      // And the ground along it really is the road's grade, except where a bridge carries it over
      // a river: there the ground under it is the river's bank, and you walk on the deck.
      for (let t = 0.1; t < 0.95; t += 0.2) {
        const x = r.a.x + (r.b.x - r.a.x) * t;
        const z = r.a.z + (r.b.z - r.a.z) * t;
        expect(alongSegment(x, z, r.a, r.b).d).toBeLessThan(1e-6);
        if (onDeck(site, x, z)) continue;
        expect(slopeAt(site.land, x, z)).toBeLessThan(0.6);
      }
    }
  });

  it('has a door for every venue, one for the sect’s hall and one onto its teleportation array, each where you can stand', () => {
    const venues = town?.venues ?? [];
    for (const v of venues) expect(site.doors.filter((d) => d.venue === v), `no door into the ${v}`).toHaveLength(1);
    expect(site.doors.filter((d) => d.sect).length).toBe(heldBy ? 1 : 0);
    expect(site.doors.filter((d) => d.teleport)).toHaveLength(1);
    expect(site.doors).toHaveLength(venues.length + (heldBy ? 1 : 0) + 1);
    for (const d of site.doors) {
      expect(inside(d.x, d.z, site.solids), `the door to ${d.name} is inside a wall`).toBe(false);
      expect(slopeAt(site.land, d.x, d.z), `the door to ${d.name} is on a slope`).toBeLessThan(0.15);
    }
    // Never two doors offered at once.
    for (let i = 0; i < site.doors.length; i++)
      for (let j = i + 1; j < site.doors.length; j++) {
        const a = site.doors[i];
        const b = site.doors[j];
        expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.name} and ${b.name} overlap`).toBeGreaterThan(a.r + b.r);
      }
  });

  it('lands you on clear, level ground', () => {
    expect(inside(site.spawn.x, site.spawn.z, site.solids)).toBe(false);
    expect(slopeAt(site.land, site.spawn.x, site.spawn.z)).toBeLessThan(0.1);
  });

  it('can be walked from where you arrive, through the town, up to the sect’s courtyard', async () => {
    // Standing on the decks as the walk does: Cinderforge is reached over its bridge.
    const { standHeight } = await import('./walker');
    const g: Ground = { height: (x, z) => standHeight(site, x, z), waterLevel: site.land.waterLevel, lava: site.land.lava, solids: site.solids };
    let m = { x: site.spawn.x, y: g.height(site.spawn.x, site.spawn.z), z: site.spawn.z, vx: 0, vz: 0, vy: 0, facing: site.spawn.facing, grounded: true };
    let next = 0;
    const held: Held = { forward: 1, right: 0, sprint: true, jump: false };
    let t = 0;
    for (; t < 120 && next < site.route.length; t += 1 / 30) {
      const goal = site.route[next];
      if (Math.hypot(goal.x - m.x, goal.z - m.z) < 1.5) {
        next++;
        continue;
      }
      // Steer straight at the next point on the way, as a player holding W and turning would.
      const yaw = Math.atan2(goal.x - m.x, goal.z - m.z);
      m = step(m, held, m.facing + angleDelta(m.facing, yaw), 1 / 30, g);
    }
    expect(next, `stuck on the way to ${JSON.stringify(site.route[next])}, near ${m.x.toFixed(1)}, ${m.z.toFixed(1)}, ${m.y.toFixed(1)}`).toBe(site.route.length);
  });
});

describe('lava in the Ember Wastes', () => {
  const site = siteFor('emberWastes');

  it('has a lava flow, which it once went without', () => {
    expect(site.land.lava).toBe(true);
    expect(site.land.rivers?.length ?? 0).toBeGreaterThan(0);
  });

  it('never cuts the land in two: every landmark can be walked to from where you arrive', () => {
    // A flood across the land on a two-metre grid, stopping only at lava.
    const cell = 2;
    const key = (i: number, j: number) => `${i},${j}`;
    const open = (i: number, j: number) => {
      const x = i * cell;
      const z = j * cell;
      return Math.hypot(x, z) < WALK_RADIUS && heightAt(site.land, x, z) >= site.land.waterLevel;
    };
    const start: [number, number] = [Math.round(site.spawn.x / cell), Math.round(site.spawn.z / cell)];
    const seen = new Set([key(...start)]);
    const queue = [start];
    while (queue.length) {
      const [i, j] = queue.pop()!;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n: [number, number] = [i + di, j + dj];
        if (!seen.has(key(...n)) && open(...n)) {
          seen.add(key(...n));
          queue.push(n);
        }
      }
    }
    const reached = (x: number, z: number) => {
      const i = Math.round(x / cell);
      const j = Math.round(z / cell);
      return [-2, -1, 0, 1, 2].some((a) => [-2, -1, 0, 1, 2].some((b) => seen.has(key(i + a, j + b))));
    };
    expect(site.landmarks.length).toBeGreaterThan(0);
    for (const l of site.landmarks) expect(reached(l.x, l.z), `${l.id} is cut off by lava`).toBe(true);
  });
});

describe('the camera among buildings', () => {
  it('comes in front of a wall between it and the figure, instead of behind it', async () => {
    const { cameraAt } = await import('./controller');
    const wallBehind: Solid = { x: 0, z: 5, hw: 6, hd: 0.5, rot: 0 };
    // The figure at the origin, the camera looking north (-z) from behind (+z), a wall 5 m back.
    const c = cameraAt({ x: 0, y: 0, z: 0 }, { yaw: Math.PI, pitch: 0.2, distance: 12 }, () => 0, [wallBehind]);
    expect(c.z).toBeLessThan(5 - 0.5);
    expect(c.z).toBeGreaterThan(0);
    // With nothing in the way it keeps its distance.
    const free = cameraAt({ x: 0, y: 0, z: 0 }, { yaw: Math.PI, pitch: 0.2, distance: 12 }, () => 0, []);
    expect(free.z).toBeGreaterThan(11);
  });
});

describe('the harbour', () => {
  it('has a pier you can walk out along, standing on its deck above the water', async () => {
    const { Walker } = await import('./walker');
    const site = siteFor('leviathanCoast');
    // The harbour's own pier, not one the map lays out across the flats (an outskirts piece, with an id).
    const pier = site.pieces.find((p) => p.kind === 'pier' && !p.id)!;
    const deck = site.decks.find((d) => Math.hypot(d.x - pier.x, d.z - pier.z) < 0.01)!;
    expect(pier && deck).toBeTruthy();
    // The far end of the pier is over deep water.
    const endX = pier.x + Math.sin(pier.rot) * (pier.d / 2 - 1);
    const endZ = pier.z + Math.cos(pier.rot) * (pier.d / 2 - 1);
    expect(heightAt(site.land, endX, endZ)).toBeLessThan(site.land.waterLevel - 0.5);
    // Walk from the town out along it.
    const w = new Walker(site);
    const start = { x: Math.sin(pier.rot) * 20, z: Math.cos(pier.rot) * 20 };
    w.mover = { ...w.mover, x: start.x, z: start.z, y: w.ground.height(start.x, start.z) };
    w.orbit = { ...w.orbit, yaw: pier.rot };
    w.hold({ forward: 1, right: 0, sprint: false, jump: false });
    for (let i = 0; i < 60 * 30 && Math.hypot(w.mover.x - endX, w.mover.z - endZ) > 1.5; i++) {
      w.orbit = { ...w.orbit, yaw: Math.atan2(endX - w.mover.x, endZ - w.mover.z) };
      w.tick(1 / 60);
    }
    expect(Math.hypot(w.mover.x - endX, w.mover.z - endZ), 'never reached the end of the pier').toBeLessThan(1.5);
    expect(w.mover.y, 'standing in the sea, not on the deck').toBeCloseTo(deck.h, 5);
  });
});
