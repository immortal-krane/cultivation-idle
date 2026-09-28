import { describe, expect, it } from 'vitest';
import { clipFor, fitToHeight, pickClips } from './playerModel';

/** Taking in a player model made outside the game (playerModel.ts). */

describe('a model’s animations', () => {
  it('are found by the words in their names, whatever tool named them', () => {
    expect(pickClips(['Breathing Idle', 'Walking', 'Fast Run', 'Sword Slash'])).toEqual({ idle: 'Breathing Idle', walk: 'Walking', run: 'Fast Run', strike: 'Sword Slash' });
    expect(pickClips(['idle_01', 'walk_cycle', 'Punch'])).toEqual({ idle: 'idle_01', walk: 'walk_cycle', run: 'walk_cycle', strike: 'Punch' });
  });

  it('borrow what is missing: a lone clip still walks', () => {
    expect(pickClips(['mixamo.com'])).toEqual({ idle: null, walk: 'mixamo.com', run: 'mixamo.com', strike: null });
    expect(pickClips(['Run'])).toEqual({ idle: null, walk: 'Run', run: 'Run', strike: null });
    expect(pickClips([])).toEqual({ idle: null, walk: null, run: null, strike: null });
  });

  it('play by speed: standing, walking, running, and a strike over all of them', () => {
    const c = pickClips(['Idle', 'Walk', 'Run', 'Attack']);
    expect(clipFor(c, 0, false).clip).toBe('Idle');
    expect(clipFor(c, 5, false).clip).toBe('Walk');
    expect(clipFor(c, 10, false).clip).toBe('Run');
    expect(clipFor(c, 10, true).clip).toBe('Attack');
    // A walk sped up or slowed to match the feet, within reason.
    expect(clipFor(c, 2.5, false).rate).toBeCloseTo(0.6);
    expect(clipFor(c, 5, false).rate).toBeCloseTo(1);
  });
});

describe('a model’s size', () => {
  it('is scaled to the figure’s height, feet on the ground, whatever units it was made in', () => {
    const cm = fitToHeight({ minY: 0, maxY: 180 });
    expect(180 * cm.scale).toBeCloseTo(2.35);
    const off = fitToHeight({ minY: -0.9, maxY: 0.9 });
    expect(-0.9 * off.scale + off.lift).toBeCloseTo(0);
  });
});
