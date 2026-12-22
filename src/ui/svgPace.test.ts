import { describe, expect, it } from 'vitest';
import { dueFrame, onBeat, stepAnimations } from './svgPace';

/** How many drawings a second a screen of `hz` gets out of dueFrame. */
function drawnPerSecond(hz: number): number {
  let last = 0;
  let drawn = 0;
  for (let i = 1; i <= hz; i++) {
    const now = (i * 1000) / hz;
    if (dueFrame(now, last)) {
      last = now;
      drawn++;
    }
  }
  return drawn;
}

describe('the seated figure keeps one steady beat', () => {
  it('draws about 30 times a second whatever the screen', () => {
    for (const hz of [60, 120, 144, 240]) {
      expect(drawnPerSecond(hz), `${hz} Hz`).toBeGreaterThanOrEqual(28);
      expect(drawnPerSecond(hz), `${hz} Hz`).toBeLessThanOrEqual(31);
    }
  });

  it('gives everything that asks in one frame the same answer', () => {
    for (let i = 1; i < 40; i++) {
      const now = 10_000 + i * 7;
      expect(onBeat(now)).toBe(onBeat(now));
    }
  });

  it('carries endless animations on from where they were, and leaves an ending or resting one alone', () => {
    const make = (iterations: number, playState = 'running') => {
      const a = { currentTime: 500, playState, effect: { getTiming: () => ({ iterations }) }, pause: () => { a.playState = 'paused'; } };
      return a;
    };
    const breath = make(Infinity);
    const ring = make(1);
    const resting = make(Infinity, 'paused');
    const root = { getAnimations: () => [breath, ring, resting] } as unknown as Element;
    const held = new WeakSet<Animation>();
    stepAnimations(root, 33, held);
    stepAnimations(root, 33, held);
    expect(breath).toMatchObject({ playState: 'paused', currentTime: 566 });
    expect(ring).toMatchObject({ playState: 'running', currentTime: 500 });
    expect(resting).toMatchObject({ playState: 'paused', currentTime: 500 });
  });
});
