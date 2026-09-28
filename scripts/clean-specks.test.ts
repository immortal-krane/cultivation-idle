import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error - a plain .mjs build script, with no type declarations
import { cleanSpecks } from './clean-specks.mjs';

/**
 * Stray marks off a transparent portrait (scripts/clean-specks.mjs): the fake signature in a
 * corner goes; the creature, and any piece of it near it, stays.
 */

const S = 200;

function picture(draw: (x: number, y: number) => boolean) {
  const d = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (draw(x, y)) d.set([120, 90, 60, 255], (y * S + x) * 4);
  return d;
}
const a = (d: Uint8ClampedArray, x: number, y: number) => d[(y * S + x) * 4 + 3];
const body = (x: number, y: number) => Math.hypot(x - 100, y - 90) < 55;

describe('cleaning stray marks off a portrait', () => {
  it('removes a signature in the corner, and keeps the creature', () => {
    // A row of small letter-like blocks in the bottom-left corner.
    const d = picture((x, y) => body(x, y) || (y >= 188 && y <= 192 && x >= 4 && x <= 40 && x % 6 < 4));
    expect(cleanSpecks(d, S, S)).toBeGreaterThan(0);
    expect(a(d, 5, 190), 'the signature is still there').toBe(0);
    expect(a(d, 100, 90), 'the creature was cut').toBe(255);
  });

  it('removes a signature written right beside the creature, along the bottom edge', () => {
    // The kneeling statue's case: the lettering sits close to the statue's base, nearer than an
    // ember is allowed to be, so only its shape - a row of little marks along an edge - gives it away.
    const base = (x: number, y: number) => x >= 60 && x <= 140 && y >= 40 && y <= 194;
    const d = picture((x, y) => base(x, y) || (y >= 189 && y <= 193 && x >= 20 && x <= 52 && x % 7 < 4));
    expect(cleanSpecks(d, S, S)).toBeGreaterThanOrEqual(3);
    // On the letters themselves (x % 7 < 4), not the gaps between them.
    for (const x of [22, 29, 36, 43, 50]) expect(a(d, x, 191), `a letter left at x ${x}`).toBe(0);
    expect(a(d, 60, 191), 'the statue was cut').toBe(255);
  });

  it('keeps a piece of the creature that floats near it, like an ember or a drop', () => {
    const d = picture((x, y) => body(x, y) || Math.hypot(x - 100, y - 152) < 3);
    expect(cleanSpecks(d, S, S)).toBe(0);
    expect(a(d, 100, 152)).toBe(255);
  });

  it('keeps the fin tips of a creature painted in pieces, even in a row along the edge', () => {
    // The rift serpent's case: the creature is cut through by a band of nothing, so its largest
    // piece is only part of it, and the torn tips below that piece lie in a row near the bottom
    // edge like letters. They are inside the creature's whole outline, so they stay.
    const top = (x: number, y: number) => x >= 40 && x <= 160 && y >= 20 && y <= 100;
    const tail = (x: number, y: number) => x >= 40 && x <= 100 && y >= 110 && y <= 195;
    const d = picture((x, y) => top(x, y) || tail(x, y) || (y >= 189 && y <= 193 && x >= 110 && x <= 150 && x % 7 < 4));
    expect(cleanSpecks(d, S, S)).toBe(0);
    for (const x of [112, 119, 126, 133]) expect(a(d, x, 191), `a fin tip taken at x ${x}`).toBe(255);
  });

  it('keeps anything large, wherever it is', () => {
    // A big second shape far from the first: a creature in two parts, not a speck.
    const d = picture((x, y) => body(x, y) || (x > 170 && y > 170));
    expect(cleanSpecks(d, S, S)).toBe(0);
    expect(a(d, 190, 190)).toBe(255);
  });

  it('finds the signature on the real kneeling statue, and nothing on the rest', async () => {
    const dir = 'art/monsters';
    if (!existsSync(`${dir}/kneelingStatue.png`)) return;
    const sharp = (await import('sharp')).default;
    const { readdirSync } = await import('node:fs');
    const cleaned: string[] = [];
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.png'))) {
      const { data, info } = await sharp(`${dir}/${f}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      if (cleanSpecks(data, info.width, info.height) > 0) cleaned.push(f);
    }
    expect(cleaned).toEqual(['kneelingStatue.png']);
  }, 120_000);
});
