import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GlowPool } from './fxPool';

/** A fight's effects keep their materials between blows (fxPool.ts), so their shader is compiled once. */
describe("a fight's effects", () => {
  it('reuse the materials of the blows before, recoloured, so the next blow compiles nothing', () => {
    const pool = new GlowPool();
    const first = [pool.take('#ff0000'), pool.take('#00ff00', 0.5)];
    pool.give(first);
    const again = pool.take('#0000ff', 0.4);
    expect(first).toContain(again);
    expect(again.color.getHexString()).toBe('0000ff');
    expect(again.opacity).toBe(0.4);
    expect(again.userData.base).toBe(0.4);
  });

  it('are added light, drawn in one pass, and let go together when the walk ends', () => {
    const pool = new GlowPool();
    const m = pool.take('#ffffff');
    expect(m.blending).toBe(THREE.AdditiveBlending);
    expect(m.forceSinglePass).toBe(true);
    let gone = 0;
    m.addEventListener('dispose', () => gone++);
    pool.give([m]);
    pool.dispose();
    expect(gone).toBe(1);
  });
});
