import { describe, expect, it } from 'vitest';
// @ts-expect-error - a plain .mjs build script, with no type declarations
import { headCrop } from './head-crop.mjs';

/**
 * Cropping a transparent bust to its head (scripts/head-crop.mjs), on drawn busts: a head and a
 * pair of shoulders on a transparent ground, placed off-centre and at different sizes, as a
 * painting that did not follow the framing exactly would be.
 */

const S = 400;

function bust(headX: number, headTop: number, headR: number) {
  const d = new Uint8ClampedArray(S * S * 4);
  const cy = headTop + headR;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const head = Math.hypot(x - headX, y - cy) < headR;
      // Shoulders: a trapezoid from under the chin to the bottom edge, widening as it goes.
      const t = y - (cy + headR * 0.9);
      const shoulders = t > 0 && Math.abs(x - headX) < headR * 1.1 + t * 1.2;
      if (head || shoulders) d.set([180, 150, 120, 255], (y * S + x) * 4);
    }
  }
  return d;
}

describe('cropping a portrait to its head', () => {
  for (const [label, hx, top, r] of [
    ['centred', 200, 30, 70],
    ['off to the left', 140, 30, 70],
    ['drawn small, low in the frame', 220, 150, 40],
  ] as const) {
    it(`keeps the whole head in the square, near the top: ${label}`, () => {
      const c = headCrop(bust(hx, top, r), S, S);
      expect(c).not.toBeNull();
      expect(c.width).toBe(c.height);
      // The whole head is inside, with the square not much wider than the head and shoulders.
      expect(c.left).toBeLessThanOrEqual(hx - r);
      expect(c.left + c.width).toBeGreaterThanOrEqual(hx + r);
      expect(c.top).toBeLessThanOrEqual(top);
      expect(top - c.top, 'too much empty space above the head').toBeLessThan(c.height * 0.12);
      // Roughly centred on the head.
      expect(Math.abs(c.left + c.width / 2 - hx)).toBeLessThan(c.width * 0.12);
    });
  }

  it('leaves an opaque painting to the fixed crop', () => {
    const d = new Uint8ClampedArray(S * S * 4).fill(255);
    expect(headCrop(d, S, S)).toBeNull();
  });
});
