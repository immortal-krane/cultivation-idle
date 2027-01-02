// The Stair That Goes Down goes down: every piece begins where the one above it ends, and the door is at the foot of it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHIPPED_SPOTS } from '../spots/shipped';

interface Step { model: string; at: [number, number]; y: number; facing: number }
const place = (JSON.parse(readFileSync('shared/world/spots/cloudpiercer.json', 'utf8')) as { places: Record<string, { entries: { places: { model: string; near: number[] }[]; climbs: { steps: Step[] }[] }; run: { things: Record<string, { at: [number, number] }> } }> }).places.stairThatGoesDown;
const steps = place.entries.climbs[0].steps, run = { stepsStonePad: [1.8, 0], stepsStone20: [3, 2] } as Record<string, [number, number]>;
const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('the Stair That Goes Down', () => {
  it('is a place of the game', () => { expect(SHIPPED_SPOTS.some((s) => s.id === 'cloudpiercer:stairThatGoesDown')).toBe(true); });
  it('goes down without a gap', () => {
    for (let i = 1; i < steps.length; i++) {
      const a = steps[i - 1], b = steps[i], [la] = run[a.model], [lb, rise] = run[b.model];
      expect(far(a.at, b.at)).toBeCloseTo((la + lb) / 2, 1);
      expect(a.y - b.y).toBeCloseTo(rise, 5);
    }
    expect(steps[0].y - steps[steps.length - 1].y).toBe(6);
  });
  it('has its brooms at the head and its door at the foot', () => {
    const head = steps[0].at, foot = steps[steps.length - 1].at, t = place.run.things;
    for (const k of ['brooms', 'first']) expect(far(t[k].at, head), k).toBeLessThan(5);
    for (const k of ['door', 'tablet', 'landing']) expect(far(t[k].at, foot), k).toBeLessThan(10);
  });
  it('has no stair that climbs into the air', () => { expect(place.entries.places.filter((p) => p.model.startsWith('placeStair'))).toHaveLength(0); });
});
