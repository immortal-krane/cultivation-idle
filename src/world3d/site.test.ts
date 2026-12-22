import { describe, expect, it } from 'vitest';
import { REGION_MAP, REGION_MAP_BY_ID } from '../data/map';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { angleDelta, inside, pushOut, step, type Ground, type Held, type Solid } from './controller';
import { builtReach, hiddenLayout, lowestUnder, meets, siteFor, standing, type Piece, type Site } from './site';
import { alongSegment, heightAt, slopeAt, WALK_RADIUS } from './terrain';
import { OUTSKIRTS, TOWN_PLANS } from './townPlan';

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

  it('stands no building, road stone, field or well in the water', () => {
    // Meant to be wet: what the map stands in the water, a house on stilts, and a stilt hut whose
    // deck (2.4 m up its posts) is clear of it.
    const meant = new Set((OUTSKIRTS[id]?.buildings ?? []).filter((b) => b.inWater).map((b) => b.id));
    const water = site.land.waterLevel;
    for (const p of site.pieces) {
      if (p.stilts || p.sunk || meant.has(p.id ?? '') || (p.model === 'stiltHut' && p.y > water - 2)) continue;
      if (!['house', 'hut', 'hall', 'teahouse', 'restaurant', 'auction', 'stall', 'pagoda', 'shrine', 'well', 'tower', 'waystone'].includes(p.kind) && !['fieldPlot', 'warBanner', 'villageWell'].includes(p.model ?? '')) continue;
      for (const c of [p, ...corners(p)]) expect(heightAt(site.land, c.x, c.z), `${p.id ?? p.kind} at ${p.x}, ${p.z} stands in the water`).toBeGreaterThan(water);
    }
    // And the ways out to the houses on the water are dry from end to end.
    for (const way of [...(OUTSKIRTS[id]?.banks ?? []), ...(TOWN_PLANS[id]?.banks ?? [])]) {
      const [a, b] = way.points;
      for (let t = 0; t <= 1; t += 0.05) {
        const x = a[0] + (b[0] - a[0]) * t;
        const z = a[1] + (b[1] - a[1]) * t;
        expect(onDeck(site, x, z, 0.1) || heightAt(site.land, x, z) > water + 0.2, `${way.id} is under water at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(true);
      }
    }
  });

  it('leaves room to walk along every road', () => {
    const roads = site.land.roads ?? [];
    for (const r of roads) {
      const len = Math.hypot(r.b.x - r.a.x, r.b.z - r.a.z) || 1;
      const [ux, uz] = [(r.b.x - r.a.x) / len, (r.b.z - r.a.z) / len];
      // A street may end at a building's foot (Ember Wastes' at its wall tower); where another road goes on from it, it may not.
      const stops = [r.a, r.b].map((e) => !roads.some((q) => q !== r && alongSegment(e.x, e.z, q.a, q.b).d < 1));
      for (let t = stops[0] ? r.width / 2 : 0; t <= len - (stops[1] ? r.width / 2 : 0); t += 0.5) {
        let run = 0;
        let best = 0;
        for (let q = -r.width / 2; q <= r.width / 2; q += 0.1) {
          const x = r.a.x + ux * t - uz * q;
          const z = r.a.z + uz * t + ux * q;
          run = Math.hypot(x, z) < WALK_RADIUS && site.solids.some((o) => Math.hypot(o.x - x, o.z - z) < 40 && Math.abs((x - o.x) * Math.cos(o.rot) - (z - o.z) * Math.sin(o.rot)) <= o.hw && Math.abs((x - o.x) * Math.sin(o.rot) + (z - o.z) * Math.cos(o.rot)) <= o.hd) ? 0 : run + 0.1;
          best = Math.max(best, run);
        }
        expect(best, `the road is shut at ${(r.a.x + ux * t).toFixed(1)}, ${(r.a.z + uz * t).toFixed(1)}`).toBeGreaterThan(Math.min(1.5, r.width * 0.8) - 0.05);
      }
    }
  });

  it('stands nothing over open air, and beds its rock pillars so the boulders at their feet lie on the ground', () => {
    for (const p of site.pieces) {
      const what = `${p.id ?? p.model ?? p.kind} at ${p.x}, ${p.z}`;
      if (p.kind === 'prop' && !p.sunk && !p.foot) expect(p.y - lowestUnder(site.land, p), `${what} hangs over the slope`).toBeLessThan(0.5);
      if (/^(rockSpire|seaStack)/.test(p.model ?? '')) expect(heightAt(site.land, p.x, p.z) - p.y, `${what}: its boulders hang in the air`).toBeGreaterThan(p.model!.startsWith('rock') ? 2 : 1);
    }
  });

  // A spire's crown is three times as wide as its foot: the block round the whole of it stopped you up to
  // 9 m from the stone (docs/LANDS-FIX-PLAN.md, 1).
  it('stops you at the foot of a rock, a tower or a ruin, not in the open ground beside it', () => {
    for (const p of site.pieces.filter((q) => q.solid && /^(rockSpire|seaStack|leviathanSkull|sinkhole|giantHand|palaceTower|cauldron|gatehouse)/.test(q.model ?? q.kind))) {
      const what = `${p.id ?? p.model ?? p.kind} at ${p.x}, ${p.z}`;
      const at = (lx: number, lz: number) => inside(p.x + lx * Math.cos(p.rot) + lz * Math.sin(p.rot), p.z - lx * Math.sin(p.rot) + lz * Math.cos(p.rot), site.solids.filter((s) => Math.hypot(s.x - p.x, s.z - p.z) < Math.hypot(p.w, p.d) / 2));
      const open = [[-1, -1], [1, -1], [1, 1], [-1, 1]].filter(([u, v]) => !at((u * p.w * 0.85) / 2, (v * p.d * 0.85) / 2));
      expect(open.length, `${what}: its empty corners stop you`).toBeGreaterThanOrEqual(2);
      if (p.model === 'gatehouse') {
        for (let z = -p.d / 2; z <= p.d / 2; z += 0.5) expect(at(0, z), `${what}: the way through is shut`).toBe(false);
        for (const side of [-3.5, 3.5]) expect(at(side, 0), `${what}: its stone lets you through`).toBe(true);
      } else expect(at(0, 0), `${what}: its stone lets you through`).toBe(true);
    }
  });

  // The common houses' walls, porches and steps reach up to 1.7 m past their plots, and you stood inside
  // them (docs/LANDS-FIX-PLAN.md, 3). Where each is drawn on a plot `of` this wide: west, east, back, front.
  it('keeps you out of the walls, porch and steps of its houses', () => {
    const DRAWN: Record<string, { of: number; eaves?: number; at: [number, number, number, number]; steps?: [number, number] }> = {
      earthHouse: { of: 8.165, at: [-4.91, 4.91, -3.96, 3.15] },
      apothecary: { of: 7.7, at: [-4.13, 4.13, -3.2, 3.1] },
      fisherHut: { of: 7.4, at: [-4.26, 4.7, -2.2, 2.1], steps: [2, 2.8] },
      wineShop: { of: 7.5, at: [-3.92, 3.92, -3.18, 3.38] },
      snowLodge: { of: 8.9, at: [-5.36, 5.36, -4.79, 3.2], steps: [0, 5.28] },
      auction: { of: 13.8, at: [-6.93, 6.93, -5.2, 4.8], steps: [0, 6.17] },
      shophouse: { of: 4.02, eaves: 0.46, at: [-2.22, 2.22, -4.48, 5.1] },
      greatPagoda: { of: 12.6, eaves: 1.99, at: [-6.3, 6.3, -6.67, 6.2], steps: [0, 7.67] },
      sectPavilion: { of: 10.2, eaves: 1.57, at: [-5.1, 5.1, -4.26, 3.8], steps: [0, 5.15] },
      farmhouse: { of: 8.6, at: [-4.6, 4.5, -3.87, 4] },
      stall: { of: 3.45, at: [-2.6, 2.6, -0.85, 1.07] },
      stiltHut: { of: 6.9, eaves: 0.6, at: [-3.48, 3.48, -3.66, 3], steps: [0, 3.9] },
      thunderBellTower: { of: 12, eaves: 1.56, at: [-6, 6, -6.15, 6], steps: [0, 6.92] },
      thunderHall: { of: 16, eaves: 1.51, at: [-8, 8, -5, 5], steps: [0, 5.69] },
      hall: { of: 11.5, at: [-5.99, 5.99, -4.73, 3.7], steps: [0, 5.03] },
      pagoda: { of: 6.9, at: [-3.8, 3.8, -3.85, 3.3], steps: [0, 4.45] },
      bambooHouse: { of: 7.8, at: [-3.95, 3.95, -3.29, 2.8], steps: [0, 4.19] },
      memorialTemple: { of: 26, eaves: 0.36, at: [-13, 13, -9.42, 8.4], steps: [0, 9.42] },
      thatchCottage: { of: 6.9, at: [-4.3, 4.3, -3.3, 3.3] },
      cityPagodaWest: { of: 14, eaves: 1.26, at: [-7, 7, -7.39, 6.7], steps: [0, 8.02] },
      tollTower: { of: 9, eaves: 2.26, at: [-4.48, 4.48, -4.48, 4.48], steps: [0, 5.51] },
      kunlunKeep: { of: 34, eaves: 0, at: [-16.94, 16.94, -18.31, 16.4], steps: [0, 18.37] },
      oasisPagoda: { of: 10, eaves: 0.62, at: [-5, 5, -5.32, 4.7], steps: [0, 5.63] },
      tidePagoda: { of: 10, eaves: 0.62, at: [-5, 5, -5.32, 4.7], steps: [0, 5.63] },
      pearlHall: { of: 14, eaves: 2.06, at: [-7, 7, -6.06, 6], steps: [0, 6.89] },
      redCordTower: { of: 8, eaves: 3.26, at: [-4, 4, -4, 4], steps: [0, 5.41] },
    };
    for (const p of site.pieces) {
      const drawn = DRAWN[p.stilts && !p.model ? 'stiltHut' : p.model ?? p.kind];
      // (The great hall is as wide again but not as deep: the checker measures it.)
      if (!drawn || !p.solid || (p.kind === 'hall' && p.w > 20)) continue;
      const k = (p.w + (drawn.eaves ?? 2)) / (drawn.of + (drawn.eaves ?? 2));
      const stops = (lx: number, lz: number) => inside(p.x + (lx * Math.cos(p.rot) + lz * Math.sin(p.rot)) * k, p.z + (lz * Math.cos(p.rot) - lx * Math.sin(p.rot)) * k, site.solids.filter((s) => Math.hypot(s.x - p.x, s.z - p.z) < Math.max(6, p.w)), 0);
      const [west, east, back, front] = drawn.at;
      for (const [x, z] of [[west + 0.4, back + 0.4], [east - 0.4, back + 0.4], [west + 0.4, front - 0.4], [east - 0.4, front - 0.4], ...(drawn.steps ? [[drawn.steps[0], drawn.steps[1] - 0.5]] : [])]) {
        expect(stops(x, z), `${p.id ?? p.model} at ${p.x}, ${p.z}: you walk into it at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(true);
      }
    }
  });

  it('does not pull the camera in for a lantern post, a gate pillar or a hanging root', async () => {
    const { cameraAt } = await import('./controller');
    for (const p of site.pieces.filter((q) => q.kind === 'lantern' || q.kind === 'gate' || q.model === 'banyan')) for (const s of standing(p).filter((b) => Math.min(b.hw, b.hd) < 0.5)) {
      // The figure two strides in front of it, the camera behind it.
      const c = cameraAt({ x: s.x, y: 0, z: s.z + 2 }, { yaw: 0, pitch: 0.2, distance: 10 }, () => 0, [s]);
      expect(Math.hypot(c.x - s.x, c.z - (s.z + 2)), `${p.id ?? p.model ?? p.kind} at ${p.x}, ${p.z}`).toBeGreaterThan(9);
    }
  });

  it('keeps you out of a lantern post, a gate pillar and a giant tree\'s trunk and roots, and lets you under the rest', () => {
    const at = (p: Piece, x: number, z: number) => inside(p.x + x * Math.cos(p.rot) + z * Math.sin(p.rot), p.z + z * Math.cos(p.rot) - x * Math.sin(p.rot), site.solids.filter((s) => Math.hypot(s.x - p.x, s.z - p.z) < 25), 0);
    for (const p of site.pieces) {
      const what = `${p.id ?? p.model ?? p.kind} at ${p.x}, ${p.z}`;
      if (p.kind === 'lantern') expect(at(p, 0, -0.43), `${what}: its post`).toBe(true);
      if (p.kind === 'gate' && p.model === undefined) {
        for (const x of [-2.4, 2.4]) expect(at(p, (x * (p.w + 1.4)) / 10.09, 0), `${what}: a pillar`).toBe(true);
        expect(at(p, 0, 0), `${what}: the way through`).toBe(false);
      }
      // A sect's own gate: its stone halves, or its two trees, and the way between them open from front to back.
      const own = ({ soulGate: { solid: [[-7, 3], [7, -3]], way: 3.4, deep: 4 }, beastGate: { solid: [[-3.9, 0], [3.9, 0]], way: 2.2, deep: 1.2 } } as Record<string, { solid: [number, number][]; way: number; deep: number }>)[p.kind === 'gate' ? (p.model ?? '') : ''];
      if (own) {
        for (const [x, z] of own.solid) expect(at(p, x, z), `${what}: solid at ${x}, ${z}`).toBe(true);
        for (const x of [-own.way, 0, own.way]) for (const z of [-own.deep, 0, own.deep]) expect(at(p, x, z), `${what}: the way through at ${x}, ${z}`).toBe(false);
      }
      if (p.model === 'canopyTree' || p.model === 'motherTree') for (const [a, r] of [[50, 5.5], [105, 5.5], [165, 4.8], [285, 4.4]]) expect(at(p, Math.sin((a * Math.PI) / 180) * r, Math.cos((a * Math.PI) / 180) * r), `${what}: its root at ${a} degrees`).toBe(true);
      if (p.model === 'banyan') expect(at(p, 7.1, -3.1) && at(p, -7.6, 3.1), `${what}: its hanging roots`).toBe(true);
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

describe.each(REGIONS)('%s: your back to a wall', (id) => {
  it('never puts the camera inside the building behind you', async () => {
    const { cameraAt } = await import('./controller');
    const { standHeight } = await import('./walker');
    const site = siteFor(id);
    const walls = site.solids.filter((s) => !s.slim);
    let tried = 0;
    for (const o of site.pieces.filter((p) => p.solid && p.kind !== 'post').flatMap(standing)) {
      for (const side of [1, -1]) {
        const x = o.x + Math.sin(o.rot) * (o.hd + 0.45) * side;
        const z = o.z + Math.cos(o.rot) * (o.hd + 0.45) * side;
        if (inside(x, z, site.solids)) continue;
        tried++;
        for (const turn of [0, 0.6, -0.6]) {
          const c = cameraAt({ x, y: standHeight(site, x, z), z }, { yaw: o.rot + (side > 0 ? 0 : Math.PI) + turn, pitch: 0.16, distance: 8.5 }, (a, b) => standHeight(site, a, b), site.solids);
          expect(inside(c.x, c.z, walls, 0.05), `${id} ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(false);
        }
      }
    }
    expect(tried).toBeGreaterThan(20);
  });
});

describe('pieces drawn by code stop you where they stand', () => {
  it('a rib of the fallen god is an arch: you walk under it and stop at its two ends', async () => {
    const { buildSite } = await import('./architecture');
    const site = siteFor('fallenBattlefield');
    const ribs = site.pieces.filter((p) => p.kind === 'ribs');
    expect(ribs).toHaveLength(6);
    for (const rib of ribs) {
      const at = buildSite({ ...site, pieces: [rib] }).body.getAttribute('position');
      expect(inside(rib.x, rib.z, site.solids), 'something stops you in the middle of the arch').toBe(false);
      const feet = Array.from({ length: at.count }, (_, i) => ({ x: at.getX(i), y: at.getY(i) - rib.y, z: at.getZ(i) })).filter((v) => v.y < 0.8 && Math.abs(v.x - rib.x) < 0.7);
      for (const side of [-1, 1]) {
        const ends = feet.filter((v) => Math.sign(v.z - rib.z) === side);
        expect(ends.length).toBeGreaterThan(0);
        expect(ends.some((v) => inside(v.x, v.z, site.solids, 0.05)), `end ${side} of rib ${rib.storeys}`).toBe(true);
      }
    }
  });

  it('a ruin\'s floor holds you up, and the Cloud-Washing Steps are climbed by their steps', async () => {
    const { standHeight } = await import('./walker');
    for (const id of REGIONS) {
      const site = siteFor(id);
      for (const ruin of site.pieces.filter((p) => p.kind === 'ruin')) {
        const at = (lx: number, lz: number) => [ruin.x + lx * Math.cos(ruin.rot) + lz * Math.sin(ruin.rot), ruin.z - lx * Math.sin(ruin.rot) + lz * Math.cos(ruin.rot)] as const;
        const steps = ruin.mark === 'cloudWashingSteps';
        expect(standHeight(site, ...at(2, steps ? -2 : -2.2)) - ruin.y, `${id} ${ruin.mark}`).toBeCloseTo(steps ? 2.1 : 0.5, 1);
        if (!steps) continue;
        // Up the middle, never more than a step at a time, and nothing in the way.
        let was = standHeight(site, ...at(0, 4.4));
        for (let z = 4.4; z > -2.5; z -= 0.1) {
          const now = standHeight(site, ...at(0, z));
          expect(Math.abs(now - was)).toBeLessThan(0.45);
          expect(inside(...at(0, z), site.solids), `blocked at ${z.toFixed(1)}`).toBe(false);
          was = now;
        }
      }
    }
  });

  it('a wall that meets a hillside goes up it, and never stops you from inside the hill', async () => {
    const { buildSite } = await import('./architecture');
    let climbing = 0;
    for (const id of REGIONS) {
      const site = siteFor(id);
      for (const wall of site.pieces.filter((p) => p.kind === 'wall' && !p.model && p.solid)) {
        const at = buildSite({ ...site, pieces: [wall] }).body.getAttribute('position');
        const top = (t: number) => {
          let y = -Infinity;
          for (let i = 0; i < at.count; i++) {
            const along = (at.getX(i) - wall.x) * Math.cos(wall.rot) - (at.getZ(i) - wall.z) * Math.sin(wall.rot);
            if (!wall.climb || Math.abs(along - t) < 3.2) y = Math.max(y, at.getY(i));
          }
          return y;
        };
        if (wall.climb) climbing++;
        for (let t = -wall.w / 2; t <= wall.w / 2; t += 1) {
          const ground = heightAt(site.land, wall.x + Math.cos(wall.rot) * t, wall.z - Math.sin(wall.rot) * t);
          if (wall.storeys === 1) expect(top(t) - ground, `${id} ${wall.id} at ${t}`).toBeGreaterThan(1);
        }
      }
    }
    expect(climbing).toBeGreaterThan(0);
  });

  it('a hidden place stops you once a map has marked it, and not before', async () => {
    const { Walker } = await import('./walker');
    for (const id of REGIONS) {
      const site = siteFor(id);
      for (const spot of hiddenLayout(site)) {
        const w = new Walker(site);
        const solid = spot.solids.filter((s) => !inside(s.x, s.z, site.solids));
        for (const s of solid) expect(inside(s.x, s.z, w.ground.solids!)).toBe(false);
        w.setHidden([spot]);
        for (const s of solid) expect(inside(s.x, s.z, w.ground.solids!), spot.id).toBe(true);
        w.setHidden([]);
        expect(w.ground.solids).toBe(site.solids);
      }
    }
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

describe('a village\'s arch', () => {
  const ARCHED = REGIONS.filter((id) => siteFor(id).pieces.some((p) => p.kind === 'arch'));

  it('is drawn where it stops you, its roof over the camera\'s head', async () => {
    const { buildSite } = await import('./architecture');
    const { cameraAt } = await import('./controller');
    expect(ARCHED).toEqual(expect.arrayContaining(['blackwindMarsh', 'ghostlightFens', 'kunlun', 'southernWilds']));
    for (const id of ARCHED) {
      const site = siteFor(id);
      const arch = site.pieces.find((p) => p.kind === 'arch')!;
      const at = buildSite({ ...site, pieces: [arch] }).body.getAttribute('position');
      const corners = Array.from({ length: at.count }, (_, i) => ({ x: at.getX(i) - arch.x, y: at.getY(i) - arch.y, z: at.getZ(i) }));
      // What is drawn at the ground is its posts, and you stop at each.
      const feet = corners.filter((v) => v.y < 0.1);
      for (const side of [-1, 1]) {
        const post = feet.filter((v) => Math.sign(v.x) === side);
        const mid = post.reduce((sum, v) => sum + v.x, 0) / post.length;
        const solid = site.solids.filter((s) => inside(arch.x + mid, arch.z, [s], 0));
        expect(solid.length, `${id}: a post you walk through at ${mid.toFixed(1)}`).toBe(1);
        // Too thin to hide you: the camera does not come in for it.
        const c = cameraAt({ x: solid[0].x, y: 0, z: solid[0].z - 3 }, { yaw: Math.PI, pitch: 0.16, distance: 8.5 }, () => 0, solid);
        expect(Math.hypot(c.x - solid[0].x, c.z - (solid[0].z - 3)), id).toBeGreaterThan(8);
      }
      // The camera following you in, at its usual height and a good deal higher, passes under the beam.
      const under = Math.min(...corners.filter((v) => Math.abs(v.x) < 2 || v.y > 2.5).map((v) => v.y).filter((y) => y > 0.5));
      for (const pitch of [0.16, 0.3]) {
        const c = cameraAt({ x: 0, y: 0, z: 0 }, { yaw: Math.PI, pitch, distance: 8.5 }, () => 0);
        expect(under, `${id}: the beam at pitch ${pitch}`).toBeGreaterThan(c.y + 0.5);
      }
    }
  });
});
