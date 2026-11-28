import { describe, expect, it } from 'vitest';
import { GRASS_BOX, GRASS_REACH, staleTufts, tuftAxis, tuftRecord } from './grass';

/**
 * The grass's bookkeeping (grass.ts): which tufts have moved to a new spot and must be worked out
 * again. Working one out costs (whether grass may grow there, how high the ground is), so it must
 * be done for the few that moved, not for all of them every frame.
 */

/** Tufts on a jittered grid across one square, as GrassScene lays them. */
function seeds(cells: number): { x: number; z: number }[] {
  const step = GRASS_BOX / cells;
  const out: { x: number; z: number }[] = [];
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const h1 = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
      const h2 = Math.sin(i * 269.5 + j * 183.3) * 43758.5453;
      out.push({ x: (i + h1 - Math.floor(h1)) * step, z: (j + h2 - Math.floor(h2)) * step });
    }
  }
  return out;
}

/** Places every tuft for a figure at (cx, cz), as a frame that places them all does. */
function placeAll(record: Float64Array | Float32Array, tufts: { x: number; z: number }[], cx: number, cz: number) {
  tufts.forEach((s, i) => {
    record[i * 2] = tuftAxis(s.x, cx);
    record[i * 2 + 1] = tuftAxis(s.z, cz);
  });
}

describe('the grass round the figure', () => {
  const tufts = seeds(64);

  it('keeps every tuft inside the square round the figure', () => {
    for (const [cx, cz] of [[0, 0], [12.345, -7.891], [-203.7, 151.2]]) {
      for (const s of tufts) {
        expect(tuftAxis(s.x, cx)).toBeGreaterThanOrEqual(cx - GRASS_REACH);
        expect(tuftAxis(s.x, cx)).toBeLessThan(cx + GRASS_REACH);
        expect(tuftAxis(s.z, cz)).toBeGreaterThanOrEqual(cz - GRASS_REACH);
        expect(tuftAxis(s.z, cz)).toBeLessThan(cz + GRASS_REACH);
      }
    }
  });

  it('has every tuft to place when the walk opens', () => {
    expect(staleTufts(tuftRecord(tufts.length), tufts, 3.2, -1.7)).toBe(tufts.length);
  });

  it('has none to place again while the figure stands still', () => {
    // The record once kept each place at half precision and compared it with the full one, so no
    // tuft ever matched: all 4,096 were worked out again every frame, standing still or not, which
    // was a third of the frame in Cloudrest (found 2026-11-28).
    for (const [cx, cz] of [[0, 0], [12.345, -7.891], [-203.7, 151.2]]) {
      const record = tuftRecord(tufts.length);
      placeAll(record, tufts, cx, cz);
      expect(staleTufts(record, tufts, cx, cz), `standing at ${cx}, ${cz}`).toBe(0);
    }
  });

  it('has only the tufts that crossed the edge to place after a step', () => {
    const record = tuftRecord(tufts.length);
    placeAll(record, tufts, 12.345, -7.891);
    // Half a metre on: about one tuft in a hundred falls off one side and comes back on the other.
    const stale = staleTufts(record, tufts, 12.845, -7.891);
    expect(stale).toBeGreaterThan(0);
    expect(stale).toBeLessThan(tufts.length / 20);
  });
});
