import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { COARSE_EVERY, SKIRT, tileGeometry, tileSpecs } from './landTiles';
import { HALF } from './terrain';

describe('the ground in tiles', () => {
  it('covers the whole land with equal tiles, edge to edge', () => {
    const tiles = tileSpecs();
    const size = tiles[0].size;
    expect(tiles.every((t) => t.size === size)).toBe(true);
    expect(Math.min(...tiles.map((t) => t.cx - t.size / 2))).toBeCloseTo(-HALF);
    expect(Math.max(...tiles.map((t) => t.cz + t.size / 2))).toBeCloseTo(HALF);
    expect(tiles.length).toBe(Math.round((HALF * 2) / size) ** 2);
    // About a metre and a half a square, and coarsened in whole steps.
    expect(size / tiles[0].fine).toBeGreaterThan(1.2);
    expect(size / tiles[0].fine).toBeLessThan(1.7);
    expect(tiles[0].fine % COARSE_EVERY).toBe(0);
  });

  it('stands each point at the land\'s height at its place in the world, and hangs a skirt below its edges', () => {
    const [t] = tileSpecs(60);
    const height = (x: number, z: number) => 0.1 * x + 0.05 * z;
    const g = tileGeometry(t, 6, height, () => new THREE.Color('#888'));
    const pos = g.getAttribute('position');
    const n = 7;
    for (let k = 0; k < n * n; k++) expect(pos.getY(k)).toBeCloseTo(height(t.cx + pos.getX(k), t.cz + pos.getZ(k)));
    // The skirt: one point under each edge point, SKIRT lower.
    expect(pos.count).toBe(n * n + 4 * (n - 1));
    const under = pos.getY(n * n);
    expect(under).toBeCloseTo(pos.getY(0) - SKIRT);
  });

  it('meets its neighbour on the same line where both are drawn alike', () => {
    const tiles = tileSpecs(60);
    const height = (x: number, z: number) => Math.sin(x * 0.1) + Math.cos(z * 0.07);
    const a = tiles.find((t) => t.cx < 0 && t.cz < 0)!;
    const b = tiles.find((t) => t.cx > 0 && t.cz === a.cz)!;
    const ga = tileGeometry(a, 6, height, () => new THREE.Color());
    const gb = tileGeometry(b, 6, height, () => new THREE.Color());
    const right = (g: THREE.BufferGeometry, t: typeof a, side: number) => {
      const p = g.getAttribute('position');
      const out: number[] = [];
      for (let k = 0; k < 49; k++) if (Math.abs(t.cx + p.getX(k) - side) < 1e-6) out.push(p.getY(k));
      return out;
    };
    expect(right(ga, a, a.cx + a.size / 2)).toEqual(right(gb, b, b.cx - b.size / 2));
  });
});
