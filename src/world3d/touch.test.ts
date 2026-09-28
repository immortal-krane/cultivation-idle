import { describe, expect, it } from 'vitest';
import { pinchZoom, RUN_AT, STICK, stickToHeld } from './touch';

/** Walking with a finger (touch.ts). */

describe('the thumbstick', () => {
  it('walks the way it is pushed: up is forward, right is right', () => {
    const up = stickToHeld(0, -STICK * 0.5);
    expect(up.forward).toBeCloseTo(0.5);
    expect(up.right).toBeCloseTo(0);
    const right = stickToHeld(STICK * 0.5, 0);
    expect(right.right).toBeCloseTo(0.5);
    expect(right.forward).toBeCloseTo(0);
    expect(stickToHeld(0, STICK).forward).toBeCloseTo(-1);
  });

  it('runs only when pushed to the edge, and never faster than the keys', () => {
    expect(stickToHeld(0, -STICK * 0.5).sprint).toBe(false);
    expect(stickToHeld(0, -STICK * RUN_AT).sprint).toBe(true);
    const far = stickToHeld(STICK * 3, -STICK * 3);
    expect(Math.hypot(far.forward, far.right)).toBeCloseTo(1);
  });

  it('does not creep under a thumb resting at its centre', () => {
    expect(stickToHeld(2, -3)).toEqual({ forward: 0, right: 0, sprint: false });
  });
});

describe('a pinch', () => {
  it('brings the camera nearer as the fingers part, further as they close, a step at a time', () => {
    expect(pinchZoom(100, 120)).toBeLessThan(1);
    expect(pinchZoom(120, 100)).toBeGreaterThan(1);
    expect(pinchZoom(100, 1000)).toBe(0.8);
    expect(pinchZoom(0, 100)).toBe(1);
  });
});
