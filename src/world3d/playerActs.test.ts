import { describe, expect, it } from 'vitest';
import { actFor, LAND_SEC, LIFT_SEC, SWIM_DEPTH, type ActInput } from './playerActs';

const still: ActInput = { grounded: true, airFor: 0, sinceLanded: 10, lastAir: 0, depth: 0, speed: 0, busy: null, busyFor: 0, clock: 5 };

describe("the player's body beyond walking and fighting", () => {
  it('does nothing of its own standing on dry ground with nothing to do', () => {
    expect(actFor(still)).toBeNull();
  });
  it('swims in deep water, and treads water standing still in it', () => {
    expect(actFor({ ...still, depth: SWIM_DEPTH + 0.5, speed: 2 })?.clip).toBe('Swim');
    expect(actFor({ ...still, depth: SWIM_DEPTH + 0.5 })?.clip).toBe('Tread');
    expect(actFor({ ...still, depth: SWIM_DEPTH - 0.3, speed: 2 })).toBeNull();
  });
  it('holds the in-air pose through a jump, not for a step off a kerb, and lands from a real one', () => {
    expect(actFor({ ...still, grounded: false, airFor: 0.05 })).toBeNull();
    expect(actFor({ ...still, grounded: false, airFor: 0.4 })).toMatchObject({ clip: 'JumpAir', loop: true });
    expect(actFor({ ...still, sinceLanded: 0.1, lastAir: 0.8 })).toMatchObject({ clip: 'JumpLand', loop: false });
    expect(actFor({ ...still, sinceLanded: LAND_SEC + 0.01, lastAir: 0.8 })).toBeNull();
    expect(actFor({ ...still, sinceLanded: 0.1, lastAir: 0.2 })).toBeNull();
  });
  it('kneels to gather, talks while talking, and picks a thing up once', () => {
    expect(actFor({ ...still, busy: 'gather', busyFor: 1 })?.clip).toBe('Kneel');
    expect(actFor({ ...still, busy: 'talk', busyFor: 1 })?.clip).toBe('Talk');
    expect(actFor({ ...still, busy: 'lift', busyFor: 0.3 })).toMatchObject({ clip: 'Lift', loop: false });
    expect(actFor({ ...still, busy: 'lift', busyFor: LIFT_SEC + 0.1 })).toBeNull();
  });
  it('walks rather than kneels if you set off part-way', () => {
    expect(actFor({ ...still, busy: 'gather', busyFor: 1, speed: 3 })).toBeNull();
  });
});
