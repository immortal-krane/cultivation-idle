import { describe, expect, it } from 'vitest';
import { clipFor, fitToHeight, outlinedTriangles, pickClips , clipForMove } from './playerModel';
import type { Move } from './moves';

/** Taking in a player model made outside the game (playerModel.ts). */

describe('a model’s animations', () => {
  it('are found by the words in their names, whatever tool named them', () => {
    expect(pickClips(['Breathing Idle', 'Walking', 'Fast Run', 'Sword Slash'])).toMatchObject({ idle: 'Breathing Idle', walk: 'Walking', run: 'Fast Run', strike: 'Sword Slash' });
    expect(pickClips(['idle_01', 'walk_cycle', 'Punch'])).toMatchObject({ idle: 'idle_01', walk: 'walk_cycle', run: 'walk_cycle', strike: 'Punch' });
  });

  it('borrow what is missing: a lone clip still walks', () => {
    expect(pickClips(['mixamo.com'])).toMatchObject({ idle: null, walk: 'mixamo.com', run: 'mixamo.com', strike: null, combo: [] });
    expect(pickClips(['Run'])).toMatchObject({ idle: null, walk: 'Run', run: 'Run', strike: null });
    expect(pickClips([])).toMatchObject({ idle: null, walk: null, run: null, strike: null, heavy: null, dodge: null });
  });

  it('find the fighting moves where a model has them, and fall back on the strike where it does not', () => {
    const full = pickClips(['Idle', 'Walk', 'Run', 'Attack', 'Slash2', 'Slash3', 'Heavy', 'Cast', 'Dodge', 'Flinch']);
    const move = (kind: Move['kind'], combo = 0): Move => ({ kind, left: 0.3, total: 0.5, seq: 1, combo });
    expect([0, 1, 2, 3].map((n) => clipForMove(full, move('strike', n)))).toEqual(['Attack', 'Slash2', 'Slash3', 'Attack']);
    expect(clipForMove(full, move('heavy'))).toBe('Heavy');
    expect(clipForMove(full, move('dodge'))).toBe('Dodge');
    const plain = pickClips(['Idle', 'Walk', 'Run', 'Attack']);
    expect(clipForMove(plain, move('strike', 2))).toBe('Attack');
    expect(clipForMove(plain, move('cast'))).toBe('Attack');
    expect(clipForMove(plain, move('dodge'))).toBeNull();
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

describe('a model’s ink outline', () => {
  /** A strip of `n` triangles starting at x, as separate corners the way a file stores them. */
  function strip(x: number, n: number, pos: number[], idx: number[]) {
    for (let i = 0; i < n; i++) {
      // Each triangle repeats the last corner of the one before, at the same place: one part.
      const base = pos.length / 3;
      pos.push(x + i, 0, 0, x + i + 1, 0, 0, x + i, 1, 0);
      idx.push(base, base + 1, base + 2);
    }
  }

  it('goes round the big parts, and not the small ones that would smear the face', () => {
    const pos: number[] = [];
    const idx: number[] = [];
    strip(0, 98, pos, idx); // the body: 98 of 100 triangles
    strip(500, 2, pos, idx); // an eye, apart from it: 2 of 100
    const kept = outlinedTriangles(pos, idx, 0.05);
    expect(kept.length / 3).toBe(98);
    expect(kept.every((v) => pos[3 * v] < 500)).toBe(true);
  });

  it('counts corners at the same place as one, however the file splits them', () => {
    const pos: number[] = [];
    const idx: number[] = [];
    strip(0, 3, pos, idx);
    strip(3, 3, pos, idx); // touches the first strip at x = 3, so the six are one part
    expect(outlinedTriangles(pos, idx, 0.6).length / 3).toBe(6);
  });
});
