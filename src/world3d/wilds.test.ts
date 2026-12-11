import { describe, expect, it } from 'vitest';
import { LANDMARK_BY_ID, SECRET_BY_ID, SPOTS_PER_REGION } from '../data/explore';
import { REGION_MAP, REGION_MAP_BY_ID } from '../data/map';
import { REGION_POS } from '../data/worldMap';
import { angleDelta, inside } from './controller';
import { siteFor, TOWN_RADIUS, type Site } from './site';
import { standHeight } from './walker';
import { alongSegment, heightAt, slopeAt, WALK_RADIUS } from './terrain';
import { GROUND_RADIUS } from '../data/hunt';
import { FALLS, groundsOf, LANDMARK_SIZE, roadNotInWalk, WAYSTONE_RADIUS } from './wilds';

/** The wilds (wilds.ts, M19.5), checked by walking to every one of them. */

const REGIONS = REGION_MAP.map((r) => r.id);

/**
 * Where a region's approved map places something against the rules below on purpose: the Milestone
 * of All Roads stands in Red Dust's square (docs/map-sheets/red-dust.md), and the Black Water is
 * hunted in Blackwind's Moon Water, waded (docs/map-sheets/blackwind-marsh.md, 5).
 */
const LANDMARKS_IN_TOWN = new Set(['milestoneOfRoads']);
const GROUNDS_IN_WATER = new Set(['blackWater']);

/**
 * Every cell of a 1.5 m grid you can walk to from where you arrive: out of walls and off lava,
 * inside the edge. Water is waded, so it does not stop you.
 */
function reachable(site: Site): (x: number, z: number) => boolean {
  const STEP = 1.5;
  const N = Math.ceil(WALK_RADIUS / STEP);
  const key = (i: number, j: number) => (i + N) * (2 * N + 1) + (j + N);
  const open = (i: number, j: number) => {
    const x = i * STEP;
    const z = j * STEP;
    if (Math.hypot(x, z) > WALK_RADIUS) return false;
    // Lava stops you, unless a bridge carries you over it.
    if (site.land.lava && standHeight(site, x, z) < site.land.waterLevel + 0.1) return false;
    return !inside(x, z, site.solids);
  };
  const seen = new Set<number>();
  const start = [Math.round(site.spawn.x / STEP), Math.round(site.spawn.z / STEP)];
  const queue = [start];
  seen.add(key(start[0], start[1]));
  while (queue.length) {
    const [i, j] = queue.pop()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di;
      const nj = j + dj;
      const k = key(ni, nj);
      if (seen.has(k) || Math.abs(ni) > N || Math.abs(nj) > N || !open(ni, nj)) continue;
      seen.add(k);
      queue.push([ni, nj]);
    }
  }
  // Near enough to a reached cell to stand beside it.
  return (x, z) => {
    for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) if (seen.has(key(Math.round(x / STEP) + di, Math.round(z / STEP) + dj))) return true;
    return false;
  };
}

describe.each(REGIONS)('%s', (id) => {
  const site = siteFor(id);
  const canReach = reachable(site);
  const dry = (x: number, z: number) => heightAt(site.land, x, z) > site.land.waterLevel;

  describe('the roads out', () => {
    it('has a waystone for each neighbour, near where that neighbour lies on the map', () => {
      // Every road the walk lays (roads the map gained since, not laid in the walk yet, wait: wilds.ts).
      expect(site.waystones.map((w) => w.to).sort()).toEqual(REGION_MAP_BY_ID[id].neighbours.filter((n) => !roadNotInWalk(id, n)).sort());
      for (const w of site.waystones) {
        const map = Math.atan2(REGION_POS[w.to].x - REGION_POS[id].x, REGION_POS[w.to].y - REGION_POS[id].y);
        // Moved, if at all, only far enough to clear the sect or another road.
        expect(Math.abs(angleDelta(map, w.bearing)), `the road to ${w.to}`).toBeLessThan(0.75);
        expect(Math.hypot(w.x, w.z)).toBeCloseTo(WAYSTONE_RADIUS, 5);
      }
    });

    it('keeps the roads apart, and out of the sect’s way', () => {
      const b = site.waystones.map((w) => w.bearing);
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) expect(Math.abs(angleDelta(b[i], b[j]))).toBeGreaterThan(0.6);
      // The sect stands north, behind the town, unless the region's map seats it elsewhere (SEAT_PLAN).
      if (site.sect) {
        const sect = Math.hypot(site.sect.x, site.sect.z) > 1 ? Math.atan2(site.sect.x, site.sect.z) : Math.PI;
        for (const x of b) expect(Math.abs(angleDelta(sect, x)), 'a road out runs into the sect').toBeGreaterThan(0.6);
      }
    });

    it('runs every road from the town to its waystone with nothing standing in it', () => {
      const R = site.town ? TOWN_RADIUS[site.town.tier] : 14;
      for (const w of site.waystones) {
        // A road winds, so it is followed back from the stone rather than looked for on a bearing:
        // its last length ends just past the stone, and each length begins where the one before ended.
        const roads = site.land.roads ?? [];
        const end = { x: Math.sin(w.bearing) * (WAYSTONE_RADIUS + 2), z: Math.cos(w.bearing) * (WAYSTONE_RADIUS + 2) };
        const along: typeof roads = [];
        let at: typeof roads[number] | undefined = roads.find((r) => Math.hypot(r.b.x - end.x, r.b.z - end.z) < 1e-6);
        while (at && along.length < 200) {
          along.unshift(at);
          const head = at.a;
          at = roads.find((r) => Math.hypot(r.b.x - head.x, r.b.z - head.z) < 1e-6);
        }
        expect(along.length, `the road to ${w.to}`).toBeGreaterThan(0);
        // Unbroken, from just outside the town to the stone; or from before the sect's hall, where the
        // region's map draws the road from the sect's seat (site.ts, SEAT_PLAN: the foothills' to Soul Valley);
        // or from a walled city's gate, or from where you arrive, where the map draws it so (CITY_PLAN).
        const start = along[0].a;
        const hall = site.doors.find((d) => d.sect);
        const fromSeat = !!hall && Math.hypot(start.x - hall.x, start.z - hall.z) < 15;
        const fromGate = site.pieces.some((p) => (p.kind === 'gatehouse' || p.kind === 'gate') && Math.hypot(start.x - p.x, start.z - p.z) < 12);
        const fromArrival = Math.hypot(start.x - site.spawn.x, start.z - site.spawn.z) < 12;
        if (!fromSeat && !fromGate && !fromArrival) expect(Math.hypot(start.x, start.z), `the road to ${w.to} starts away from the town`).toBeLessThan((R + 1) * Math.SQRT2 + 5);
        expect(Math.hypot(along.at(-1)!.b.x, along.at(-1)!.b.z)).toBeGreaterThan(WAYSTONE_RADIUS);
        for (const r of along) {
          for (let t = 0; t <= 1; t += 0.1) {
            const x = r.a.x + (r.b.x - r.a.x) * t;
            const z = r.a.z + (r.b.z - r.a.z) * t;
            expect(inside(x, z, site.solids), `something stands in the road to ${w.to} at ${x.toFixed(0)}, ${z.toFixed(0)}`).toBe(false);
            // A causeway or a bridge over water, never a ford through lava.
            expect(standHeight(site, x, z)).toBeGreaterThan(site.land.waterLevel + 0.2);
          }
        }
        expect(canReach(w.x, w.z), `the waystone to ${w.to} cannot be reached`).toBe(true);
      }
    });
  });

  describe('the landmarks', () => {
    it('stands all three, far apart and out of town, each a named place', () => {
      expect(site.landmarks.map((l) => l.id).sort()).toEqual(Object.values(LANDMARK_BY_ID).filter((l) => l.regionId === id).map((l) => l.id).sort());
      for (const l of site.landmarks) {
        expect(site.places.some((p) => p.name === l.name && Math.hypot(p.x - l.x, p.z - l.z) < 1)).toBe(true);
        if (l.kind === 'pier' || l.kind === 'fallenGod') continue;
        const R = site.town ? TOWN_RADIUS[site.town.tier] : 14;
        if (!LANDMARKS_IN_TOWN.has(l.id)) expect(Math.hypot(l.x, l.z), `${l.name} is in the town`).toBeGreaterThan(R + 10);
        if (site.sect) expect(Math.hypot(l.x - site.sect.x, l.z - site.sect.z), `${l.name} is in the sect`).toBeGreaterThan(30);
      }
      for (let i = 0; i < site.landmarks.length; i++) {
        for (let j = i + 1; j < site.landmarks.length; j++) {
          const a = site.landmarks[i];
          const b = site.landmarks[j];
          expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.name} / ${b.name}`).toBeGreaterThan(30);
        }
      }
    });

    it('builds each on level, dry ground, and lets you walk up to it', () => {
      for (const l of site.landmarks) {
        if (l.kind === 'pier' || l.kind === 'fallenGod') continue;
        expect(slopeAt(site.land, l.x, l.z), `${l.name} is on a slope`).toBeLessThan(0.15);
        expect(dry(l.x, l.z), `${l.name} is under water`).toBe(true);
        // Somewhere on its edge you can stand.
        const edge = LANDMARK_SIZE[l.kind] + 1.5;
        const ok = [...Array(16).keys()].some((k) => canReach(l.x + Math.sin((k / 16) * Math.PI * 2) * edge, l.z + Math.cos((k / 16) * Math.PI * 2) * edge));
        expect(ok, `${l.name} cannot be reached`).toBe(true);
      }
    });
  });

  describe('the secrets', () => {
    it('hides all three where their hints say, and where you can get to them', () => {
      expect(site.secrets).toHaveLength(3);
      for (const s of site.secrets) {
        const def = SECRET_BY_ID[s.id];
        expect(dry(s.x, s.z), `${s.id} is under water`).toBe(true);
        expect(inside(s.x, s.z, site.solids), `${s.id} is inside something`).toBe(false);
        expect(canReach(s.x, s.z), `${s.id} cannot be reached`).toBe(true);
        if (typeof def.where === 'object') {
          const l = site.landmarks.find((m) => m.id === (def.where as { near: string }).near)!;
          expect(Math.hypot(s.x - l.x, s.z - l.z), `${s.id} is not by ${l.name}`).toBeLessThan(LANDMARK_SIZE[l.kind] + 8);
        } else if (def.where === 'far') {
          expect(Math.hypot(s.x, s.z), `${s.id} is not far out`).toBeGreaterThan(100);
        } else if (def.where === 'high') {
          // Higher than nearly all the ground you can stand on (the very top may be a landmark's).
          const h = heightAt(site.land, s.x, s.z);
          let higher = 0;
          let all = 0;
          for (let x = -116; x <= 116; x += 8) {
            for (let z = -116; z <= 116; z += 8) {
              // The sect's own plateau is built ground, not the wilds a cache is hidden in.
              if (site.sect && Math.hypot(x - site.sect.x, z - site.sect.z) < 45) continue;
              if (Math.hypot(x, z) > 118 || !dry(x, z)) continue;
              all++;
              if (heightAt(site.land, x, z) > h) higher++;
            }
          }
          expect(higher / all, `${s.id} is not on high ground`).toBeLessThan(0.15);
        }
      }
    });

    it('keeps each one off the roads, where nobody would miss it', () => {
      for (const s of site.secrets) for (const r of site.land.roads ?? []) expect(alongSegment(s.x, s.z, r.a, r.b).d, s.id).toBeGreaterThan(r.width / 2);
    });
  });

  describe('the hunting grounds', () => {
    it('lays out both, clear of the town, the roads, the landmarks and each other', () => {
      expect(site.grounds.map((g) => g.id).sort()).toEqual(groundsOf(id).map((g) => g.id).sort());
      for (const g of site.grounds) {
        expect(site.places.some((p) => p.name === g.name)).toBe(true);
        expect(Math.hypot(g.x - site.spawn.x, g.z - site.spawn.z), `${g.name} is on top of the town`).toBeGreaterThan(GROUND_RADIUS + 10);
        if (site.sect) expect(Math.hypot(g.x - site.sect.x, g.z - site.sect.z), `${g.name} is in the sect`).toBeGreaterThan(GROUND_RADIUS + 20);
        for (const r of site.land.roads ?? []) expect(alongSegment(g.x, g.z, r.a, r.b).d, `a road runs through ${g.name}`).toBeGreaterThan(GROUND_RADIUS * 0.5);
        for (const l of site.landmarks) expect(Math.hypot(g.x - l.x, g.z - l.z), `${g.name} is on ${l.name}`).toBeGreaterThan(GROUND_RADIUS * 0.6);
      }
      if (site.grounds.length === 2) expect(Math.hypot(site.grounds[0].x - site.grounds[1].x, site.grounds[0].z - site.grounds[1].z)).toBeGreaterThan(GROUND_RADIUS * 1.5);
    });

    it('is mostly dry underfoot, never lava, and you can walk into it', () => {
      for (const g of site.grounds) {
        let dryCount = 0;
        let all = 0;
        for (let x = -g.r; x <= g.r; x += 3) {
          for (let z = -g.r; z <= g.r; z += 3) {
            if (Math.hypot(x, z) > g.r * 0.9) continue;
            all++;
            const h = heightAt(site.land, g.x + x, g.z + z);
            if (h > site.land.waterLevel) dryCount++;
            else expect(site.land.lava, `lava in ${g.name}`).toBeFalsy();
          }
        }
        if (!GROUNDS_IN_WATER.has(g.id)) expect(dryCount / all, `${g.name} is under water`).toBeGreaterThan(0.6);
        expect(canReach(g.x, g.z), `${g.name} cannot be reached`).toBe(true);
      }
    });
  });

  describe('the waterfall', () => {
    it('comes down the rim where the region has one, on a bearing of its own', () => {
      const kind = FALLS[id];
      if (!kind) {
        expect(site.fall).toBeNull();
        return;
      }
      const f = site.fall!;
      expect(!!f.lava).toBe(!!kind.lava);
      expect(!!f.up).toBe(!!kind.up);
      const top = f.path[0];
      const foot = f.path.at(-1)!;
      // From high on the rim down to where the land levels: a real drop.
      expect(Math.hypot(top.x, top.z)).toBeGreaterThan(WALK_RADIUS + 10);
      expect(Math.hypot(foot.x, foot.z)).toBeLessThan(WALK_RADIUS);
      expect(top.y - foot.y, 'the fall does not fall').toBeGreaterThan(10);
      // Its own stretch of the rim: not down a road out, nor behind the sect. Where the region's map
      // places it (FALLS, at), between two roads out, it keeps well clear of both on the ground.
      if (kind.at !== undefined) {
        expect(f.bearing).toBeCloseTo(kind.at, 5);
        for (const p of f.path) for (const r of site.land.roads ?? []) expect(alongSegment(p.x, p.z, r.a, r.b).d, 'the fall comes down on a road').toBeGreaterThan(r.width / 2 + 15);
      } else for (const w of site.waystones) expect(Math.abs(angleDelta(w.bearing, f.bearing))).toBeGreaterThan(0.35);
      if (site.sect) expect(Math.abs(angleDelta(Math.PI, f.bearing))).toBeGreaterThan(0.35);
      // Its foot is somewhere you can walk to.
      expect(canReach(foot.x, foot.z), 'the foot of the fall cannot be reached').toBe(true);
    });
  });

  describe('the gathering spots', () => {
    it('spreads them out over the wilds, each on dry ground you can walk to', () => {
      expect(site.spots).toHaveLength(SPOTS_PER_REGION);
      expect(site.spots.map((s) => s.i)).toEqual([...Array(SPOTS_PER_REGION).keys()]);
      for (const s of site.spots) {
        expect(dry(s.x, s.z)).toBe(true);
        expect(inside(s.x, s.z, site.solids)).toBe(false);
        expect(canReach(s.x, s.z), `spot ${s.i} cannot be reached`).toBe(true);
        for (const r of site.land.roads ?? []) expect(alongSegment(s.x, s.z, r.a, r.b).d).toBeGreaterThan(r.width / 2);
      }
      for (let i = 0; i < site.spots.length; i++) {
        for (let j = i + 1; j < site.spots.length; j++) {
          expect(Math.hypot(site.spots[i].x - site.spots[j].x, site.spots[i].z - site.spots[j].z)).toBeGreaterThan(20);
        }
      }
      // Every quarter of the region has some.
      for (let q = 0; q < 4; q++) expect(site.spots.filter((s) => Math.floor(((Math.atan2(s.x, s.z) + Math.PI) / (Math.PI * 2)) * 4) % 4 === q).length, `quarter ${q}`).toBeGreaterThan(1);
    });
  });
});
