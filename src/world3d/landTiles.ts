import * as THREE from 'three';
import { HALF } from './terrain';

/**
 * The ground in tiles (docs/MORTAL-WORLD-LARGER-PLAN.md, "Drawing four times the land"). One mesh
 * for the whole land was drawn whole every frame, the far side included; in tiles, the renderer
 * skips a tile out of view or past the fog, and a tile far off is drawn from a third of the points.
 *
 * Each tile is built twice: `fine`, about a metre and a half a square as the land always was, and
 * `coarse`, three times wider. Where a fine tile meets a coarse one their edges do not quite agree,
 * so every tile hangs a skirt of ground a few metres down from its edges, hiding the seam.
 */

/** About this wide, in metres; the land is cut into whole tiles of equal size. */
export const TILE_TARGET = 64;
/** The fine tiles' square, as the single mesh's was. */
export const FINE_STEP = 1.45;
/** A coarse tile has one point in three of a fine one's, each way. */
export const COARSE_EVERY = 3;
/** How far the skirt hangs below a tile's edge. */
export const SKIRT = 4;
/** Past this distance from the camera, a tile is drawn coarse. */
export const COARSE_FROM = 110;

export interface TileSpec {
  /** The tile's middle, where its mesh stands (so the drawing's distance is measured from there). */
  cx: number;
  cz: number;
  size: number;
  /** Squares across, in the fine drawing (a multiple of COARSE_EVERY). */
  fine: number;
}

/** The tiles that cover the land from -half to half on both axes. */
export function tileSpecs(half = HALF): TileSpec[] {
  const count = Math.max(1, Math.round((half * 2) / TILE_TARGET));
  const size = (half * 2) / count;
  const fine = Math.max(COARSE_EVERY, Math.round(size / FINE_STEP / COARSE_EVERY) * COARSE_EVERY);
  const out: TileSpec[] = [];
  for (let i = 0; i < count; i++)
    for (let j = 0; j < count; j++) out.push({ cx: -half + size * (i + 0.5), cz: -half + size * (j + 0.5), size, fine });
  return out;
}

/**
 * One tile's ground, `squares` across, in its own frame (its middle at 0, 0): heights and colours
 * from the land's own functions at the world's x and z, and a skirt round its edges.
 */
export function tileGeometry(t: TileSpec, squares: number, height: (x: number, z: number) => number, colour: (x: number, z: number, y: number) => THREE.Color): THREE.BufferGeometry {
  const n = squares + 1;
  const step = t.size / squares;
  const pos: number[] = [];
  const col: number[] = [];
  const index: number[] = [];
  const at = (i: number, j: number) => i * n + j;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const lx = -t.size / 2 + i * step;
      const lz = -t.size / 2 + j * step;
      const x = t.cx + lx;
      const z = t.cz + lz;
      const y = height(x, z);
      pos.push(lx, y, lz);
      const c = colour(x, z, y);
      col.push(c.r, c.g, c.b);
    }
  for (let i = 0; i < squares; i++)
    for (let j = 0; j < squares; j++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i + 1, j + 1);
      const d = at(i, j + 1);
      // Faces upward (counter-clockwise seen from above, +y).
      index.push(a, d, b, b, d, c);
    }
  // The skirt: each edge point again, SKIRT lower, and a strip between them.
  const edge: number[] = [];
  for (let j = 0; j < n; j++) edge.push(at(0, j));
  for (let i = 1; i < n; i++) edge.push(at(i, n - 1));
  for (let j = n - 2; j >= 0; j--) edge.push(at(n - 1, j));
  for (let i = n - 2; i >= 1; i--) edge.push(at(i, 0));
  const first = pos.length / 3;
  for (const e of edge) {
    pos.push(pos[e * 3], pos[e * 3 + 1] - SKIRT, pos[e * 3 + 2]);
    col.push(col[e * 3], col[e * 3 + 1], col[e * 3 + 2]);
  }
  for (let k = 0; k < edge.length; k++) {
    const top0 = edge[k];
    const top1 = edge[(k + 1) % edge.length];
    const low0 = first + k;
    const low1 = first + ((k + 1) % edge.length);
    // Both sides: seen from inside the tile or from its neighbour.
    index.push(top0, low0, top1, top1, low0, low1, top0, top1, low0, top1, low1, low0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
