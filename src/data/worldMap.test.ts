import { describe, expect, it } from 'vitest';
import { REGION_MAP } from './map';
import { UPPER_POS } from './upperMap';
import { SECT_BY_ID } from './sects';
import { SETTLEMENTS } from './settlements';
import { HUNTING_GROUNDS } from './hunt';
import { GROUND_POS, MAP_HEIGHT, MAP_WIDTH, PLACE_LAYOUT, REGION_LOOK, REGION_POS, SECT_OFFSET } from './worldMap';

/**
 * The world map's geography, checked rather than eyeballed.
 *
 * A region with no position is a region the map silently leaves out; two places drawn on top of
 * each other are two buttons nobody can tell apart; and roads that cross more than they must make
 * a map that reads as a wiring diagram.
 */

function cross(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }, d: { x: number; y: number }) {
  const o = (p: typeof a, q: typeof a, r: typeof a) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return o(c, d, a) * o(c, d, b) < 0 && o(a, b, c) * o(a, b, d) < 0;
}

describe('the world map', () => {
  it('places every region, inside the canvas, with a look', () => {
    for (const r of REGION_MAP) {
      const p = REGION_POS[r.id];
      expect(p, `${r.id} has no place on the map`).toBeDefined();
      expect(REGION_LOOK[r.id], `${r.id} has no colour or land name`).toBeDefined();
      // Room for a label and a sect banner on every side.
      expect(p.x).toBeGreaterThan(70);
      expect(p.x).toBeLessThan(MAP_WIDTH - 70);
      expect(p.y).toBeGreaterThan(60);
      expect(p.y).toBeLessThan(MAP_HEIGHT - 60);
    }
    expect(Object.keys(REGION_POS).sort()).toEqual(REGION_MAP.map((r) => r.id).sort());
  });

  it('keeps places far enough apart to tell them apart', () => {
    // Sixteen towns on the painting stand on the towns painted for them, so this is a floor, not a
    // spacing: the closest pair (the marsh and the fens) is 112 apart. That their names never meet
    // at any width is measured in the browser (e2e/world.spec.ts).
    const ids = Object.keys(REGION_POS);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = REGION_POS[ids[i]];
        const b = REGION_POS[ids[j]];
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${ids[i]} and ${ids[j]} are drawn on top of each other`).toBeGreaterThan(110);
      }
    }
  });

  it('crosses roads only where the road network forces it to', () => {
    // The network is not planar: no layout draws it with zero crossings. One is the minimum, and
    // one is what this layout has. A second is a layout that got worse.
    const roads: [string, string][] = [];
    for (const r of REGION_MAP) for (const n of r.neighbours) if (r.id < n) roads.push([r.id, n]);
    let crossings = 0;
    for (let i = 0; i < roads.length; i++) {
      for (let j = i + 1; j < roads.length; j++) {
        const [a, b] = roads[i];
        const [c, d] = roads[j];
        if (new Set([a, b, c, d]).size < 4) continue;
        if (cross(REGION_POS[a], REGION_POS[b], REGION_POS[c], REGION_POS[d])) crossings++;
      }
    }
    expect(crossings).toBeLessThanOrEqual(1);
  });

  it('draws a town and a sect for every region that has one', () => {
    for (const t of SETTLEMENTS) expect(REGION_POS[t.regionId] ?? UPPER_POS[t.regionId], `${t.name} stands in a region neither map draws`).toBeDefined();
    for (const r of REGION_MAP) if (r.heldBy) expect(SECT_BY_ID[r.heldBy], `${r.id} is held by a sect that does not exist`).toBeDefined();
    // The sect banner sits above the town's dot, where the name (which hangs below) cannot be.
    expect(SECT_OFFSET.y).toBeLessThan(-30);
    for (const [id, l] of Object.entries(PLACE_LAYOUT)) {
      expect(l.sect.y, `${id}'s gate is not above its town, so it can land on the name`).toBeLessThan(-30);
      expect(REGION_POS[id].y + l.sect.y, `${id}'s gate is off the top of the map`).toBeGreaterThan(20);
    }
  });

  it('names every mortal hunting ground on the painting, inside the canvas', () => {
    for (const g of HUNTING_GROUNDS.filter((x) => REGION_POS[x.regionId])) {
      const p = GROUND_POS[g.id];
      expect(p, `${g.name} has no spot on the painting`).toBeDefined();
      expect(p.x).toBeGreaterThan(40);
      expect(p.x).toBeLessThan(MAP_WIDTH - 40);
      expect(p.y).toBeGreaterThan(10);
      expect(p.y).toBeLessThan(MAP_HEIGHT - 10);
    }
  });
});
