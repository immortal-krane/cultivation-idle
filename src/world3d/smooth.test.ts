import { describe, expect, it } from 'vitest';
import { middleFrame, nextEase, nextRecover, RECOVER_SEC, SLOW_FRAME_SEC } from './smooth';

// The walk keeps itself smooth (smooth.ts): the owner found it laggy.
describe('keeping the walk smooth', () => {
  const full = { dpr: 1.5, reflecting: true, light: false };

  it('gives nothing up while the frames are quick enough', () => {
    expect(nextEase(1 / 60, full)).toBeNull();
    expect(nextEase(SLOW_FRAME_SEC, full)).toBeNull();
  });

  it('gives up the least missed thing first, and one at a time', () => {
    const slow = 1 / 30;
    expect(nextEase(slow, full)).toBe('sharpness');
    expect(nextEase(slow, { ...full, dpr: 1 })).toBe('reflections');
    expect(nextEase(slow, { ...full, dpr: 1, reflecting: false })).toBe('lighter');
    expect(nextEase(slow, { dpr: 1, reflecting: false, light: true })).toBeNull();
    // On an ordinary screen the sharpness is the ink drawn at the screen's own size: that goes first too.
    expect(nextEase(slow, { ...full, dpr: 1, crisp: true })).toBe('sharpness');
    expect(nextEase(slow, { ...full, dpr: 1, crisp: false })).toBe('reflections');
  });
});

describe('keeping the walk smooth, without flicker', () => {
  it('judges by the middle frame, so a model arriving or a sheet opening is not a slow machine', () => {
    const quick = Array.from({ length: 170 }, () => 1 / 60);
    // A walk's first seconds: ten frames of a fifth of a second as the models arrive.
    const spikes = Array.from({ length: 10 }, () => 0.2);
    expect(middleFrame([...quick, ...spikes])).toBeCloseTo(1 / 60);
    // The same window averaged counted it as under forty a second.
    const avg = [...quick, ...spikes].reduce((a, b) => a + b, 0) / (quick.length + spikes.length);
    expect(avg).toBeGreaterThan(SLOW_FRAME_SEC);
    expect(nextEase(middleFrame([...quick, ...spikes]), { dpr: 1, reflecting: true, light: false })).toBeNull();
  });

  it('tries the last thing given up back after a long smooth while, once a visit for each', () => {
    expect(nextRecover(RECOVER_SEC - 1, ['sharpness', 'reflections'], [])).toBeNull();
    expect(nextRecover(RECOVER_SEC, ['sharpness', 'reflections'], [])).toBe('reflections');
    // Tried back once and given up again: it stays given up.
    expect(nextRecover(RECOVER_SEC * 3, ['sharpness', 'reflections'], ['reflections'])).toBeNull();
    expect(nextRecover(RECOVER_SEC, [], [])).toBeNull();
  });
});
