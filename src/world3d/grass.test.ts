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

  it('has only those to place at every step of a walk, however uneven the steps', () => {
    // A tuft's place was once measured from the figure, and came out a hair different at each new
    // place the figure stood (the last digit of a sum): walking, nine tufts in ten looked moved every
    // frame and were worked out again, for the handful that had crossed the edge (found 2026-11-30).
    // The step above did not show it: half a metre exactly, along one axis, happens to round alike.
    const record = tuftRecord(tufts.length);
    let cx = 30.137;
    let cz = 20.411;
    placeAll(record, tufts, cx, cz);
    for (let frame = 0; frame < 200; frame++) {
      // A run's stride a frame, never the same twice.
      const before = [cx, cz];
      cx += 0.0731 + (frame % 7) * 0.0113;
      cz -= 0.0412 + (frame % 5) * 0.0097;
      // Those that truly crossed an edge: off one side of the square at the last place, back on the other at this.
      let crossed = 0;
      tufts.forEach((s) => {
        if (Math.abs(tuftAxis(s.x, cx) - tuftAxis(s.x, before[0])) > 1 || Math.abs(tuftAxis(s.z, cz) - tuftAxis(s.z, before[1])) > 1) crossed++;
      });
      expect(staleTufts(record, tufts, cx, cz), `frame ${frame}`).toBe(crossed);
      expect(crossed).toBeLessThan(tufts.length / 40);
      placeAll(record, tufts, cx, cz);
    }
  });

  it('stands a tuft in the same place whichever side the figure comes to it from', () => {
    for (const s of tufts.slice(0, 400)) {
      const here = tuftAxis(s.x, s.x + 3.3);
      for (const c of [s.x - 20.01, s.x - 7.777, s.x + 0.001, s.x + 11.9, s.x + 25.4]) expect(tuftAxis(s.x, c)).toBe(here);
    }
  });
});
