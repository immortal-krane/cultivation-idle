import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error - a plain .mjs build script, with no type declarations
import { flatBackground, keyFlatBackground } from './key-background.mjs';

/**
 * Taking a flat background out of a monster portrait (scripts/key-background.mjs).
 *
 * Two ways for this to go wrong, both silent in the game: a portrait painted on a plain colour
 * keeps a square behind the creature, or a painting whose edges fade to black gets holes cut in it.
 * Each is checked on a drawn image, and the second on the real portraits already in art/monsters.
 */

const W = 64;
const H = 64;

/** An RGBA image: `bg` everywhere, and a red disc of radius 18 in the middle. */
function creatureOn(bg: (x: number, y: number) => [number, number, number]) {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const inside = Math.hypot(x - 32, y - 32) < 18;
      const [r, g, b] = inside ? [200, 60, 50] : bg(x, y);
      data.set([r, g, b, 255], i);
    }
  }
  return data;
}
const alpha = (d: Uint8ClampedArray, x: number, y: number) => d[(y * W + x) * 4 + 3];

describe('taking a flat background out of a portrait', () => {
  it('clears the #1a2024 the prompts fall back to, and keeps the creature', () => {
    const d = creatureOn(() => [26, 32, 36]);
    expect(keyFlatBackground(d, W, H)).toBe(true);
    for (const [x, y] of [[0, 0], [63, 0], [0, 63], [63, 63], [10, 32]]) expect(alpha(d, x, y), `background left at ${x},${y}`).toBe(0);
    for (const [x, y] of [[32, 32], [20, 32], [32, 44]]) expect(alpha(d, x, y), `creature cut at ${x},${y}`).toBe(255);
  });

  it('clears a white background too', () => {
    const d = creatureOn(() => [250, 250, 250]);
    expect(keyFlatBackground(d, W, H)).toBe(true);
    expect(alpha(d, 0, 0)).toBe(0);
    expect(alpha(d, 32, 32)).toBe(255);
  });

  it('does not cut into a painting whose edges fade to near-black', () => {
    // The first set of portraits: flat almost-black at the border, as flat as a plain background.
    const d = creatureOn(() => [3, 2, 2]);
    expect(keyFlatBackground(d, W, H)).toBe(false);
    expect(alpha(d, 0, 0)).toBe(255);
  });

  it('leaves a painted scene alone', () => {
    const d = creatureOn((x, y) => [40 + x * 2, 60 + y, 90]);
    expect(keyFlatBackground(d, W, H)).toBe(false);
  });

  it('leaves an image that already has transparency alone', () => {
    const d = creatureOn(() => [26, 32, 36]);
    d[3] = 0;
    expect(keyFlatBackground(d, W, H)).toBe(false);
  });

  it('would not touch any portrait already in art/monsters that is a painting', async () => {
    // Every portrait so far is one of the old dark paintings or a transparent icon; neither may be
    // keyed. A new portrait on a flat colour is keyed on purpose, so only near-black-edged files
    // (the paintings) are held to this.
    const dir = 'art/monsters';
    if (!existsSync(dir)) return;
    const sharp = (await import('sharp')).default;
    const cut: string[] = [];
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.png'))) {
      const { data, info } = await sharp(`${dir}/${f}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const corner = [data[0], data[1], data[2]];
      if (Math.max(...corner) >= 20) continue; // not one of the dark paintings
      if (flatBackground(data, info.width, info.height)) cut.push(f);
    }
    expect(cut, 'these paintings would have their dark edges cut out').toEqual([]);
  }, 60_000);
});
