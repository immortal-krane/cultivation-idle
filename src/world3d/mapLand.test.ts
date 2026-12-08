import { describe, expect, it } from 'vitest';
import { inside } from './controller';
import { peopleFor } from './people';
import { AZURE_CLIFF, LAND } from './regions';
import { siteFor } from './site';
import { clearingHeight, heightAt, onShelf, shelfLift, WALK_RADIUS } from './terrain';
import { GROVE, sortGrove } from './trees';

/**
 * The land laid out from the world map (docs/MORTAL-LANDS-FROM-THE-MAP-PLAN.md): what each region's
 * map sheet shows (docs/map-sheets), built. The Azure Foothills first: the cliff between Cloudrest
 * and the sect, Twin Falls coming off it, the stair up.
 */
const foothills = siteFor('azureFoothills');
const land = foothills.land;
const shelf = LAND.azureFoothills.shelves![0];
/** Where the cliff runs at x, read off its line. */
const cliffAt = (x: number) => {
  const i = Math.max(0, AZURE_CLIFF.findIndex((_, k) => k < AZURE_CLIFF.length - 1 && x <= AZURE_CLIFF[k + 1].x));
  const a = AZURE_CLIFF[i], b = AZURE_CLIFF[i + 1];
  return a.z + ((b.z - a.z) * (x - a.x)) / (b.x - a.x);
};

describe('the Azure Foothills\' cliff', () => {
  it('raises the sect\'s shelf thirteen metres over the village, level behind its edge', () => {
    const village = clearingHeight(land);
    expect(shelf.top - village).toBeCloseTo(13, 5);
    for (const x of [-40, -10, 30, 60]) {
      const edge = cliffAt(x);
      // Clear of the stair's cutting and the streams to the falls, which are below the shelf on purpose.
      if (Math.abs(x - 24) < 12) continue;
      expect(heightAt(land, x, edge - 9), `on the shelf at ${x}`).toBeGreaterThan(shelf.top - 0.9);
      expect(heightAt(land, x, edge + 6), `below the cliff at ${x}`).toBeLessThan(shelf.top - 6);
    }
    // The sect stands on it, at its height.
    expect(foothills.sect!.y).toBeCloseTo(shelf.top, 5);
    expect(onShelf(land, foothills.sect!.x, foothills.sect!.z)).toBe(true);
    expect(onShelf(land, 0, 0)).toBe(false);
  });

  it('is a cliff: a few metres from the low ground to the shelf, not a slope', () => {
    for (const x of [-40, 0, 50, 75]) {
      const edge = cliffAt(x);
      expect(shelfLift(shelf, x, edge + shelf.face)).toBeLessThan(0.02);
      expect(shelfLift(shelf, x, edge - shelf.face)).toBeGreaterThan(0.98);
    }
  });

  it('cannot be walked up or off, except by the stair and where a road is cut through it', () => {
    const roads = land.roads ?? [];
    let blocked = 0;
    for (let x = AZURE_CLIFF[0].x + 4; x < AZURE_CLIFF[AZURE_CLIFF.length - 1].x - 4; x += 2) {
      const z = cliffAt(x);
      const onRoad = roads.some((r) => {
        const dx = r.b.x - r.a.x, dz = r.b.z - r.a.z;
        const t = Math.min(1, Math.max(0, ((x - r.a.x) * dx + (z - r.a.z) * dz) / (dx * dx + dz * dz || 1)));
        return Math.hypot(x - (r.a.x + dx * t), z - (r.a.z + dz * t)) < r.width / 2 + 4;
      });
      if (onRoad) continue;
      expect(inside(x, z, foothills.solids, 0.3), `the cliff at ${x}`).toBe(true);
      blocked++;
    }
    expect(blocked).toBeGreaterThan(50);
  });

  it('is climbed by a stair on the way from where you arrive to the sect\'s gate', () => {
    const stair = (land.roads ?? []).find((r) => r.stairs && onShelf(land, r.b.x, r.b.z) && !onShelf(land, r.a.x, r.a.z))!;
    expect(stair).toBeDefined();
    // It climbs the whole cliff, at a grade steps can take.
    expect(stair.b.h).toBeCloseTo(shelf.top, 5);
    const run = Math.hypot(stair.b.x - stair.a.x, stair.b.z - stair.a.z);
    expect((stair.b.h - stair.a.h) / run).toBeLessThan(0.6);
    // Up it, the ground rises all the way and nothing stands in it.
    let last = -Infinity;
    for (let t = 0; t <= 1; t += 0.05) {
      const x = stair.a.x + (stair.b.x - stair.a.x) * t, z = stair.a.z + (stair.b.z - stair.a.z) * t;
      const h = heightAt(land, x, z);
      expect(h).toBeGreaterThanOrEqual(last - 0.05);
      last = h;
      expect(inside(x, z, foothills.solids, 0.4), `the stair at ${t.toFixed(2)}`).toBe(false);
    }
    // The route the tests walk goes by it, and stands clear of everything solid.
    expect(foothills.route.some((p) => Math.hypot(p.x - stair.a.x, p.z - stair.a.z) < 1)).toBe(true);
    for (const p of foothills.route) expect(inside(p.x, p.z, foothills.solids, 0.3)).toBe(false);
    expect(foothills.places.some((p) => p.name === 'The Cliff Stair')).toBe(true);
  });
});

describe('Twin Falls', () => {
  it('are two falls off the cliff above the village, and the rim has none', () => {
    expect(foothills.fall).toBeNull();
    expect(foothills.falls).toHaveLength(2);
    for (const f of foothills.falls) {
      const top = f.path[0], foot = f.path[f.path.length - 1];
      expect(onShelf(land, top.x, top.z)).toBe(true);
      expect(top.y).toBeGreaterThan(shelf.top - 1);
      expect(top.y - foot.y).toBeGreaterThan(10);
      // Above the village: a little west of the way north out of it.
      expect(Math.abs(top.x)).toBeLessThan(30);
    }
    expect(Math.abs(foothills.falls[0].path[0].x - foothills.falls[1].path[0].x)).toBeGreaterThan(8);
    expect(foothills.places.some((p) => p.name === 'Twin Falls')).toBe(true);
  });

  it('fall into a pool that holds its water, fed by a stream to each lip', () => {
    const at = foothills.places.find((p) => p.name === 'Twin Falls')!;
    const pool = (land.lakes ?? []).find((l) => Math.hypot(l.x - at.x, l.z - at.z) < l.r + 4)!;
    expect(pool).toBeDefined();
    expect(pool.surface!).toBeGreaterThan(land.waterLevel);
    // Its way out (BUILT-REGIONS-FIXES.md, Azure 1): one stream leaves it, at its own level, and ends
    // in a washing pool under the steps that holds the same water.
    const all = (land.rivers ?? []).filter((r) => r.stream);
    const outs = all.filter((r) => Math.hypot(r.pts[0].x - pool.x, r.pts[0].z - pool.z) < pool.r + pool.bank);
    expect(outs).toHaveLength(1);
    const out = outs[0];
    expect(out.surface).toBeCloseTo(pool.surface!, 5);
    const end = out.pts[out.pts.length - 1];
    const basin = (land.lakes ?? []).find((l) => l !== pool && Math.hypot(l.x - end.x, l.z - end.z) < l.r + 2)!;
    expect(basin).toBeDefined();
    expect(basin.surface).toBeCloseTo(pool.surface!, 5);
    // The ring round the pool stands above its water everywhere but where the stream leaves.
    const exit = Math.atan2(out.pts[1].z - pool.z, out.pts[1].x - pool.x);
    for (let k = 0; k < 16; k++) {
      const b = (k / 16) * Math.PI * 2;
      if (Math.abs(Math.atan2(Math.sin(b - exit), Math.cos(b - exit))) < 0.6) continue;
      expect(heightAt(land, pool.x + Math.cos(b) * (pool.r + pool.bank + 1), pool.z + Math.sin(b) * (pool.r + pool.bank + 1))).toBeGreaterThan(pool.surface!);
    }
    // Each fall's foot is in it.
    for (const f of foothills.falls) {
      const foot = f.path[f.path.length - 1];
      expect(Math.hypot(foot.x - pool.x, foot.z - pool.z)).toBeLessThan(pool.r + pool.bank);
    }
    // The two that end at a lip; the seat's garden stream comes down to where they part.
    const fed = all.filter((r) => r !== out);
    const streams = fed.filter((r) => foothills.falls.some((f) => Math.hypot(f.path[0].x - r.pts[r.pts.length - 1].x, f.path[0].z - r.pts[r.pts.length - 1].z) < 3));
    expect(streams).toHaveLength(2);
    expect(fed).toHaveLength(3);
    for (const s of fed) {
      expect(s.surface!).toBeGreaterThan(shelf.top - 0.5);
      for (const p of s.pts) expect(onShelf(land, p.x, p.z)).toBe(true);
    }
  });
});

describe('Cloudrest, the village under the falls', () => {
  const town = foothills.town!;
  /** Everything standing in the village: the sect's own gate and walls are far up on the shelf. */
  const inTown = foothills.pieces.filter((p) => Math.hypot(p.x, p.z) < 50);
  const built = inTown.filter((p) => ['house', 'restaurant', 'teahouse', 'auction', 'shrine'].includes(p.kind));

  it('has no wall and no gates: loose houses round a square, as the map paints it', () => {
    expect(inTown.filter((p) => p.kind === 'wall' || p.kind === 'gate')).toHaveLength(0);
    expect(built.length).toBeGreaterThanOrEqual(10);
    // Not rows: the buildings face many ways.
    expect(new Set(built.map((p) => p.rot.toFixed(1))).size).toBeGreaterThanOrEqual(6);
  });

  it('keeps every shop and service the town had', () => {
    for (const v of town.venues) {
      expect(foothills.places.some((p) => p.venue === v), `a place for the ${v}`).toBe(true);
      expect(foothills.doors.some((d) => d.venue === v), `a door for the ${v}`).toBe(true);
    }
    expect(inTown.filter((p) => p.kind === 'stall')).toHaveLength(4);
    expect(inTown.some((p) => p.kind === 'well')).toBe(true);
    expect(inTown.some((p) => p.model === 'apothecary')).toBe(true);
    expect(inTown.filter((p) => p.model === 'shophouse')).toHaveLength(2);
  });

  it('stands where the map has it: the hall north-west, the eating houses south, the shrine towards the cliff', () => {
    const auction = inTown.find((p) => p.venue === 'auction')!;
    expect(auction.x).toBeLessThan(-10);
    expect(auction.z).toBeLessThan(-5);
    for (const v of ['restaurant', 'teahouse'] as const) expect(inTown.find((p) => p.venue === v)!.z, v).toBeGreaterThan(12);
    expect(inTown.find((p) => p.venue === 'restaurant')!.x).toBeLessThan(0);
    expect(inTown.find((p) => p.venue === 'teahouse')!.x).toBeGreaterThan(0);
    const shrine = inTown.find((p) => p.kind === 'shrine')!;
    expect(shrine.x).toBeGreaterThan(10);
    expect(shrine.z).toBeLessThan(-8);
  });

  it('leaves the lane through the square open, from the south road to the way up to the stair', () => {
    for (let z = 44; z >= -36; z -= 1) expect(inside(0, z, foothills.solids, 1.2), `the lane at ${z}`).toBe(false);
    // You can reach each door from the lane without squeezing past a wall.
    for (const d of foothills.doors.filter((x) => Math.hypot(x.x, x.z) < 50)) expect(inside(d.x, d.z, foothills.solids, 0.3), d.name).toBe(false);
  });

  it('is all on the village\'s level ground, however far out a house stands', () => {
    const level = clearingHeight(land);
    for (const p of built) {
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const lx = (sx * p.w) / 2, lz = (sz * p.d) / 2;
        const x = p.x + lx * Math.cos(p.rot) + lz * Math.sin(p.rot), z = p.z - lx * Math.sin(p.rot) + lz * Math.cos(p.rot);
        expect(Math.abs(heightAt(land, x, z) - level), `${p.model ?? p.kind} at ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`).toBeLessThan(0.35);
      }
    }
  });
});

describe('the Azure Cloud seat on the shelf', () => {
  const sect = foothills.sect!;
  const onShelfPieces = foothills.pieces.filter((p) => onShelf(land, p.x, p.z) && p.x < 95);
  const by = (model: string) => onShelfPieces.filter((p) => p.model === model);
  const gate = by('gateHall')[0];
  const people = peopleFor(foothills).npcs;

  it('is the buildings the map paints, each at the size it is painted, with no wall round them', () => {
    expect(gate.kind).toBe('hall');
    expect([gate.w, gate.d]).toEqual([25.4, 13]);
    expect(gate.sect).toBe('azureCloud');
    expect(gate.label).toBeTruthy();
    expect(by('greatPagoda').map((p) => [p.w, p.d])).toEqual([[12.6, 12.6]]);
    expect(by('sectPavilion')).toHaveLength(2);
    expect(by('stoneTower')).toHaveLength(2);
    expect(by('pineKnoll')).toHaveLength(1);
    expect(onShelfPieces.filter((p) => p.kind === 'wall' || p.kind === 'gate')).toHaveLength(0);
    // All on the seat's level ground.
    for (const p of [gate, ...by('greatPagoda'), ...by('sectPavilion'), ...by('stoneTower'), ...by('pineKnoll')]) {
      expect(Math.abs(p.y - sect.y), p.model).toBeLessThan(0.1);
      expect(p.foot ?? 0, `${p.model} hangs over a drop`).toBeLessThan(0.3);
    }
    // The pagoda and the pavilions east of the gate hall, the towers west, the pine behind.
    for (const p of [...by('greatPagoda'), ...by('sectPavilion')]) expect(p.x).toBeGreaterThan(gate.x + 30);
    for (const p of by('stoneTower')) expect(p.x).toBeLessThan(gate.x - 40);
    expect(by('pineKnoll')[0].z).toBeLessThan(gate.z - 40);
  });

  it('is entered under the gate hall\'s arch, between stone you cannot walk through', () => {
    for (let z = gate.z + gate.d / 2 + 3; z >= gate.z - gate.d / 2 - 3; z -= 0.5) expect(inside(gate.x, z, foothills.solids, 0.6), `the way through at ${z}`).toBe(false);
    for (const sx of [-1, 1]) {
      expect(inside(gate.x + sx * 6, gate.z, foothills.solids, 0.3)).toBe(true);
      expect(inside(gate.x + sx * 12, gate.z + 5, foothills.solids, 0.3)).toBe(true);
    }
    // The way the tests walk goes through it and into the court.
    const last = foothills.route[foothills.route.length - 1];
    expect(last.z).toBeLessThan(gate.z - gate.d / 2);
    expect(foothills.route.some((p) => Math.abs(p.x - gate.x) < 0.1 && p.z > gate.z + gate.d / 2)).toBe(true);
  });

  it('keeps the hall you go into, its head and elders by the door and clear of the way', () => {
    const door = foothills.doors.find((d) => d.sect)!;
    expect(door.x).toBeCloseTo(gate.x, 5);
    expect(door.z).toBeCloseTo(gate.z + gate.d / 2 + 1.6, 5);
    expect(inside(door.x, door.z, foothills.solids, 0.3)).toBe(false);
    const elders = people.filter((n) => n.kind === 'elder');
    expect(elders).toHaveLength(3);
    for (const e of elders) {
      expect(Math.hypot(e.x - door.x, e.z - door.z), e.name).toBeLessThan(9);
      expect(Math.abs(e.x - gate.x), `${e.name} stands in the way through`).toBeGreaterThan(3.6);
      expect(inside(e.x, e.z, foothills.solids, 0.4), e.name).toBe(false);
    }
  });

  it('keeps its sword, its lanterns, its rivals in the court and its disciples at their dummies', () => {
    expect(onShelfPieces.filter((p) => p.kind === 'sword')).toHaveLength(1);
    expect(onShelfPieces.filter((p) => p.kind === 'lantern')).toHaveLength(6);
    const court = gate.z - gate.d / 2;
    for (const n of people.filter((p) => p.kind === 'cast' && onShelf(land, p.x, p.z))) {
      expect(n.z, `${n.name} is not in the court`).toBeLessThan(court);
      expect(inside(n.x, n.z, foothills.solids, 0.4), n.name).toBe(false);
    }
    const drilling = people.filter((n) => n.kind === 'disciple');
    expect(drilling).toHaveLength(4);
    const dummies = by('practiceDummy');
    expect(dummies).toHaveLength(3);
    for (const d of dummies) {
      // Someone stands facing it, a pace or two off.
      expect(drilling.some((n) => Math.hypot(n.x + Math.sin(n.facing) * 2.2 - d.x, n.z + Math.cos(n.facing) * 2.2 - d.z) < 0.3), 'a dummy nobody strikes').toBe(true);
    }
    for (const n of drilling) expect(inside(n.x, n.z, foothills.solids, 0.4)).toBe(false);
  });

  it('has a garden stream from its pond down to the falls, open water all the way, bridged where a path crosses', () => {
    // The seat's garden stream, up on the shelf (the falls' pool lets a stream out far below).
    const garden = (land.rivers ?? []).filter((r) => r.stream).sort((p, q) => q.surface! - p.surface! || q.pts.length - p.pts.length)[0];
    // The seat's own pond, up on the shelf: the falls' washing pool below is dug the same way.
    const pond = (land.lakes ?? []).filter((l) => l.garden).sort((p, q) => q.surface! - p.surface!)[0];
    expect(Math.hypot(garden.pts[0].x - pond.x, garden.pts[0].z - pond.z)).toBeLessThan(1);
    // It ends where the two streams to the falls begin.
    const parts = (land.rivers ?? []).filter((r) => r.stream && r !== garden && r.surface === garden.surface).map((r) => r.pts[0]);
    expect(parts).toHaveLength(2);
    const end = garden.pts[garden.pts.length - 1];
    for (const p of parts) expect(Math.hypot(p.x - end.x, p.z - end.z)).toBeLessThan(0.1);
    // Nothing fills it in or stands in it: its bed is under its water from end to end.
    for (let i = 0; i < garden.pts.length - 1; i++) {
      const a = garden.pts[i], b = garden.pts[i + 1];
      for (let t = 0; t <= 1; t += 0.1) {
        const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
        expect(heightAt(land, x, z), `the stream at ${x.toFixed(0)}, ${z.toFixed(0)}`).toBeLessThan(garden.surface! - 0.2);
        expect(inside(x, z, foothills.solids, garden.hw)).toBe(false);
      }
    }
    expect(heightAt(land, pond.x + 2.5, pond.z - 2.5)).toBeLessThan(pond.surface! - 0.5);
    // Two paths cross it, and each has its footbridge.
    const bridges = onShelfPieces.filter((p) => p.kind === 'footbridge');
    expect(bridges).toHaveLength(2);
    for (const f of bridges) expect(foothills.decks.some((d) => Math.hypot(d.x - f.x, d.z - f.z) < 0.1)).toBe(true);
  });

  it('leaves the gathering spots where players know them, all but the one the cliff\'s edge took', () => {
    const live: [number, number, number][] = [[3, 60.1, -99.2], [7, -32.5, 38.4], [11, -61.6, -86.1], [14, 73.3, -60.1], [18, -42.9, -55], [19, 38.2, -59.5], [0, -75.5, -35.4], [23, 59.6, 65.9]];
    for (const [i, x, z] of live) expect(Math.hypot(foothills.spots[i].x - x, foothills.spots[i].z - z), `spot ${i}`).toBeLessThan(0.2);
    expect(foothills.spots).toHaveLength(24);
    for (const s of foothills.spots) expect(inside(s.x, s.z, foothills.solids, 1), `spot ${s.i}`).toBe(false);
    // The tenth was at the lip of the east fall: it is on the shelf nearby.
    expect(Math.hypot(foothills.spots[10].x + 7.7, foothills.spots[10].z + 54)).toBeLessThan(20);
  });
});

describe('the foothills\' roads, fields and blossom', () => {
  const roads = land.roads ?? [];
  /** The road to a neighbour, followed back from its stone to where it begins. */
  const roadTo = (to: string) => {
    const w = foothills.waystones.find((s) => s.to === to)!;
    const end = { x: Math.sin(w.bearing) * 114, z: Math.cos(w.bearing) * 114 };
    const along: typeof roads = [];
    let at = roads.find((r) => Math.hypot(r.b.x - end.x, r.b.z - end.z) < 1e-6);
    while (at && along.length < 200) {
      along.unshift(at);
      const head = at.a;
      at = roads.find((r) => Math.hypot(r.b.x - head.x, r.b.z - head.z) < 1e-6);
    }
    return along;
  };
  const nearRoad = (x: number, z: number, list = roads) => Math.min(...list.map((r) => {
    const dx = r.b.x - r.a.x, dz = r.b.z - r.a.z;
    const t = Math.min(1, Math.max(0, ((x - r.a.x) * dx + (z - r.a.z) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - (r.a.x + dx * t), z - (r.a.z + dz * t)) - r.width / 2;
  }));

  it('runs a lane from the village square to each road out, with nothing standing in it', () => {
    const main = roads.find((r) => r.a.x === 0 && r.b.x === 0 && r.a.z > 30 && r.b.z < -30)!;
    expect(main, 'the lane through the square').toBeDefined();
    for (const to of ['redDust', 'blackwindMarsh', 'willowmere']) {
      const along = roadTo(to);
      const start = along[0].a;
      // It begins in the square, or off the lane through it.
      expect(Math.abs(start.x), `the lane to ${to}`).toBeLessThan(5);
      expect(Math.abs(start.z), `the lane to ${to}`).toBeLessThan(36);
      for (const r of along) {
        for (let t = 0; t <= 1; t += 0.1) {
          const x = r.a.x + (r.b.x - r.a.x) * t, z = r.a.z + (r.b.z - r.a.z) * t;
          expect(inside(x, z, foothills.solids, 1), `something stands in the lane to ${to} at ${x.toFixed(0)}, ${z.toFixed(0)}`).toBe(false);
        }
      }
    }
    // No lane runs over a door's threshold or where a keeper stands.
    const lanes = roads.filter((r) => Math.hypot(r.a.x, r.a.z) < 42 && Math.hypot(r.b.x, r.b.z) < 42 && r !== main);
    for (const d of foothills.doors.filter((x) => x.venue && x.venue !== 'market')) expect(nearRoad(d.x, d.z, lanes), d.name).toBeGreaterThan(1.5);
  });

  it('takes the road to Soul Valley from the gate hall, west between the towers, and leaves the cliff whole', () => {
    const along = roadTo('soulValley');
    const door = foothills.doors.find((d) => d.sect)!;
    expect(Math.hypot(along[0].a.x - door.x, along[0].a.z - door.z)).toBeLessThan(15);
    for (const r of along) for (const p of [r.a, r.b]) expect(onShelf(land, p.x, p.z)).toBe(true);
    const towers = foothills.pieces.filter((p) => p.model === 'stoneTower');
    for (const t of towers) {
      const gap = nearRoad(t.x, t.z, along) - t.w / 2;
      expect(gap, 'a tower stands in the road').toBeGreaterThan(1);
      expect(gap, 'a tower stands far from the road').toBeLessThan(8);
    }
    // One north of it and one south.
    const side = towers.map((t) => Math.sign(t.z - along.reduce((best, r) => (Math.abs(r.a.x - t.x) < Math.abs(best.a.x - t.x) ? r : best)).a.z));
    expect(side.sort()).toEqual([-1, 1]);
    // Only the stair climbs the cliff: every other road keeps to the shelf or to the low ground.
    for (const r of roads) if (!r.stairs) expect(onShelf(land, r.a.x, r.a.z), `a road climbs the cliff at ${r.a.x.toFixed(0)}, ${r.a.z.toFixed(0)}`).toBe(onShelf(land, r.b.x, r.b.z));
    for (const x of [-66, -62, -58]) expect(inside(x, cliffAt(x), foothills.solids, 0.3), `the cliff at ${x}`).toBe(true);
  });

  it('lays four small fields south-west of the village, level, by the roads and off the hunting ground', () => {
    const fields = foothills.pieces.filter((p) => p.model === 'fieldPlot');
    expect(fields).toHaveLength(4);
    const out = [...roadTo('willowmere'), ...roadTo('blackwindMarsh')];
    expect(fields.filter((f) => nearRoad(f.x, f.z, roadTo('willowmere')) < 16)).toHaveLength(3);
    for (const f of fields) {
      expect(f.solid, 'a field can be walked over').toBe(false);
      expect(f.x).toBeLessThan(-25);
      expect(f.z).toBeGreaterThan(0);
      expect(nearRoad(f.x, f.z, out), 'a field far from any road').toBeLessThan(16);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) {
        const lx = (sx * f.w) / 2, lz = (sz * f.d) / 2;
        const x = f.x + lx * Math.cos(f.rot) + lz * Math.sin(f.rot), z = f.z - lx * Math.sin(f.rot) + lz * Math.cos(f.rot);
        expect(Math.abs(heightAt(land, x, z) - f.y), `a field's corner at ${x.toFixed(0)}, ${z.toFixed(0)}`).toBeLessThan(0.3);
        expect(nearRoad(x, z), 'a field in a road').toBeGreaterThan(0.5);
      }
      for (const g of foothills.grounds) expect(Math.hypot(g.x - f.x, g.z - f.z), `a field in ${g.name}`).toBeGreaterThan(g.r + 3);
      for (const o of fields) if (o !== f) expect(Math.hypot(o.x - f.x, o.z - f.z)).toBeGreaterThan(19);
    }
  });

  it('plants blossom trees along the channel west of the village, off the water and the paths', () => {
    const planted = foothills.planted;
    expect(planted.length).toBeGreaterThanOrEqual(10);
    const channels = (land.rivers ?? []).filter((r) => r.surface !== undefined && !r.stream);
    for (const t of planted) {
      expect(t.model).toBe('plumBlossom');
      expect(t.x).toBeLessThan(-45);
      const toWater = Math.min(...channels.flatMap((c) => c.pts.map((p) => Math.hypot(p.x - t.x, p.z - t.z))));
      expect(toWater, 'a blossom tree far from the water').toBeLessThan(10);
      expect(toWater, 'a blossom tree in the water').toBeGreaterThan(1.5);
      expect(nearRoad(t.x, t.z)).toBeGreaterThan(1.5);
      expect(inside(t.x, t.z, foothills.solids, 1)).toBe(false);
      for (const s of foothills.spots) expect(Math.hypot(s.x - t.x, s.z - t.z)).toBeGreaterThan(3);
    }
    // They are drawn as blossom, whatever the forest's own mix would have made of each place.
    const sorted = sortGrove(GROVE.azureFoothills, planted);
    expect(sorted.get('plumBlossom')).toHaveLength(planted.length);
  });
});

describe('what the map moved, and what it left', () => {
  it('stands the great old tree under the cliff and the ruined steps in the mist of the falls', () => {
    const pine = foothills.landmarks.find((l) => l.id === 'patriarchPine')!;
    const steps = foothills.landmarks.find((l) => l.id === 'cloudWashingSteps')!;
    const falls = foothills.places.find((p) => p.name === 'Twin Falls')!;
    for (const l of [pine, steps]) {
      expect(onShelf(land, l.x, l.z), l.name).toBe(false);
      // Under the cliff: within a short walk of its foot.
      expect(l.z - cliffAt(l.x), l.name).toBeLessThan(16);
      expect(l.z - cliffAt(l.x), l.name).toBeGreaterThan(3);
    }
    expect(pine.x).toBeGreaterThan(30);
    expect(Math.hypot(steps.x - falls.x, steps.z - falls.z)).toBeLessThan(30);
  });

  it('leaves the Sword Courtyard, the farms, the ponds and the hunting grounds on the lower land', () => {
    const yard = foothills.places.find((p) => p.name === 'The Sword Courtyard')!;
    expect(Math.hypot(yard.x - 131, yard.z + 10)).toBeLessThan(3);
    const farms = foothills.places.filter((p) => p.name === 'A terrace farmhouse');
    expect(farms).toHaveLength(3);
    // Two where they were; the third, which stood where the cliff now runs, up on the shelf's east end.
    expect(farms.filter((f) => !onShelf(land, f.x, f.z))).toHaveLength(2);
    expect(farms.filter((f) => onShelf(land, f.x, f.z) && f.x > 90)).toHaveLength(1);
    const ponds = (land.lakes ?? []).filter((l) => l.surface !== undefined && l.r < 5 && !l.garden);
    expect(ponds).toHaveLength(2);
    for (const p of ponds) expect(onShelf(land, p.x, p.z)).toBe(false);
    for (const g of foothills.grounds) expect(onShelf(land, g.x, g.z), g.name).toBe(false);
    // The terraces' channels keep to the terraces.
    for (const r of (land.rivers ?? []).filter((x) => x.surface !== undefined && !x.stream)) for (const p of r.pts) expect(onShelf(land, p.x, p.z)).toBe(false);
  });
});

describe('walking to everything, now there is a cliff in the way', () => {
  const STEP = 1;
  const N = Math.ceil(WALK_RADIUS / STEP);
  const key = (i: number, j: number) => (i + N) * (2 * N + 1) + (j + N);
  /**
   * Every metre of ground you can walk to from where you arrive, a figure's width clear of anything
   * solid (the cliff's face is solid: site.ts, cliffSolids). `shut` closes ground of the test's choosing.
   */
  const walked = (shut: (x: number, z: number) => boolean = () => false) => {
    const seen = new Set<number>();
    const start: [number, number] = [Math.round(foothills.spawn.x / STEP), Math.round(foothills.spawn.z / STEP)];
    const queue = [start];
    seen.add(key(...start));
    while (queue.length) {
      const [i, j] = queue.pop()!;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = i + di, nj = j + dj;
        const x = ni * STEP, z = nj * STEP;
        if (seen.has(key(ni, nj)) || Math.hypot(x, z) > WALK_RADIUS || inside(x, z, foothills.solids, 0.3) || shut(x, z)) continue;
        seen.add(key(ni, nj));
        queue.push([ni, nj]);
      }
    }
    /** Within `near` metres of ground you can stand on. */
    return (x: number, z: number, near = 1.5) => {
      const k = Math.ceil(near / STEP);
      for (let di = -k; di <= k; di++) for (let dj = -k; dj <= k; dj++) if (seen.has(key(Math.round(x / STEP) + di, Math.round(z / STEP) + dj))) return true;
      return false;
    };
  };
  const canReach = walked();
  const stair = (land.roads ?? []).find((r) => r.stairs && onShelf(land, r.b.x, r.b.z) && !onShelf(land, r.a.x, r.a.z))!;

  it('reaches every door, in the village and up at the seat', () => {
    expect(foothills.doors.length).toBeGreaterThan(4);
    for (const d of foothills.doors) expect(canReach(d.x, d.z), `the door to ${d.name}`).toBe(true);
    expect(onShelf(land, foothills.doors.find((d) => d.sect)!.x, foothills.doors.find((d) => d.sect)!.z)).toBe(true);
  });

  it('reaches everybody: townsfolk, keepers, the sect\'s head and elders, the disciples and the rivals', () => {
    const everyone = peopleFor(foothills).npcs;
    expect(everyone.filter((n) => onShelf(land, n.x, n.z)).length).toBeGreaterThan(7);
    for (const n of everyone) {
      // Near enough to speak to (a keeper stands behind a stall's counter).
      expect(canReach(n.x, n.z, 2.5), `${n.name} at ${n.x.toFixed(0)}, ${n.z.toFixed(0)}`).toBe(true);
      for (const p of n.route ?? []) expect(canReach(p.x, p.z), `${n.name}'s walk`).toBe(true);
    }
  });

  it('reaches every gathering spot, landmark, hidden thing, hunting ground, road stone and named place', () => {
    for (const s of foothills.spots) expect(canReach(s.x, s.z), `gathering spot ${s.i} at ${s.x.toFixed(0)}, ${s.z.toFixed(0)}`).toBe(true);
    for (const s of foothills.secrets) expect(canReach(s.x, s.z), s.id).toBe(true);
    for (const g of foothills.grounds) expect(canReach(g.x, g.z), g.name).toBe(true);
    for (const w of foothills.waystones) expect(canReach(w.x, w.z, 3), `the road stone to ${w.to}`).toBe(true);
    // A place is named when you come within its radius, so its edge is enough (a building's middle is solid).
    for (const p of [...foothills.places, ...foothills.landmarks.map((l) => ({ ...l, r: l.r + 2 }))]) expect(canReach(p.x, p.z, p.r), p.name).toBe(true);
  });

  it('gets up the cliff\'s face by the Cliff Stair alone, or the long way round either end of it', () => {
    const onStair = (x: number, z: number) => {
      const dx = stair.b.x - stair.a.x, dz = stair.b.z - stair.a.z;
      const t = Math.min(1, Math.max(0, ((x - stair.a.x) * dx + (z - stair.a.z) * dz) / (dx * dx + dz * dz)));
      return t > 0.3 && t < 0.7 && Math.hypot(x - (stair.a.x + dx * t), z - (stair.a.z + dz * t)) < stair.width / 2 + 4;
    };
    const hall = foothills.doors.find((d) => d.sect)!;
    expect(canReach(hall.x, hall.z)).toBe(true);
    // The cliff's face is whole from end to end: with the stair shut and the ground past its two
    // ends shut too, there is no way up.
    const west = AZURE_CLIFF[0].x, east = AZURE_CLIFF[AZURE_CLIFF.length - 1].x;
    const faceOnly = walked((x, z) => onStair(x, z) || x < west || x > east);
    expect(faceOnly(hall.x, hall.z), 'the cliff\'s face can be climbed somewhere other than the stair').toBe(false);
    // With only the stair shut the seat is still reached, round either end of the cliff, where the
    // shelf runs out into hills as high as itself: west, where the road from the gate hall goes
    // down to Soul Valley, and east, past the terrace farm.
    expect(walked((x, z) => onStair(x, z) || x > east)(hall.x, hall.z), 'no way round the west end').toBe(true);
    expect(walked((x, z) => onStair(x, z) || x < west)(hall.x, hall.z), 'no way round the east end').toBe(true);
    // And nothing on the low ground needs the stair: the village's doors are reached all the same.
    for (const d of foothills.doors.filter((x) => !onShelf(land, x.x, x.z))) expect(faceOnly(d.x, d.z), d.name).toBe(true);
  });
});
