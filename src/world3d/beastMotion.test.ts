import { describe, expect, it } from 'vitest';
import { beastPose, hoverLift, LUNGE_SEC } from './beastMotion';
import { monsterModelFor } from './playerModel';

// How a beast's model moves in the hunt (beastMotion.ts): the game is its puppeteer.

const at = (o: Partial<Parameters<typeof beastPose>[0]>) =>
  beastPose({ mode: 'roam', age: 0, speed: 0, windup: 0, falling: 1, t: 0.7, height: 2, ...o });

describe('a beast drawn from its model', () => {
  it('breathes standing still, and its stride lifts and rocks it on the move', () => {
    const still = at({ speed: 0 });
    expect(still.bob).toBe(0);
    expect(still.squash).not.toBe(1);
    const strides = [0.3, 0.5, 0.9, 1.3].map((t) => at({ speed: 4, t }));
    expect(Math.max(...strides.map((p) => p.bob))).toBeGreaterThan(0);
    expect(strides.some((p) => p.roll !== 0)).toBe(true);
  });

  it('rears back as it winds up, further the closer the blow, then lunges forward', () => {
    const early = at({ mode: 'windup', windup: 0.2 });
    const late = at({ mode: 'windup', windup: 0.9 });
    expect(late.lean).toBeLessThan(early.lean);
    expect(late.pitch).toBeLessThan(0);
    const lunge = at({ mode: 'recover', age: LUNGE_SEC / 2 });
    expect(lunge.lean).toBeGreaterThan(0);
    // And it is back on its feet once the lunge is over.
    expect(at({ mode: 'recover', age: LUNGE_SEC * 2 }).lean).toBe(0);
  });

  it('topples onto its side as it dies', () => {
    expect(at({ mode: 'dead', falling: 1 }).tip).toBe(0);
    expect(at({ mode: 'dead', falling: 0 }).tip).toBeCloseTo(Math.PI / 2);
  });

  it('moves in proportion to its size, so a giant lunges as far for its height as a rabbit does', () => {
    const small = at({ mode: 'recover', age: LUNGE_SEC / 2, height: 1 });
    const big = at({ mode: 'recover', age: LUNGE_SEC / 2, height: 4 });
    expect(big.lean / 4).toBeCloseTo(small.lean / 1);
  });

  it('floats if it is a thing that floats, and stands if it is not', () => {
    expect(hoverLift('wailingGhost', 2, 0)).toBeGreaterThan(0.3);
    expect(hoverLift('greyWolf', 2, 0)).toBe(0);
    // It drifts, but never down to the ground.
    const drift = [0, 0.5, 1, 1.5, 2].map((t) => hoverLift('flameWisp', 2, t));
    expect(new Set(drift.map((v) => v.toFixed(3))).size).toBeGreaterThan(1);
    expect(Math.min(...drift)).toBeGreaterThan(0.5);
  });

  it('has no model until one is shipped, and is drawn as its card meanwhile', () => {
    expect(monsterModelFor('noSuchBeast')).toBeNull();
  });
});
