import { describe, expect, it } from 'vitest';
import { nextEase, SLOW_FRAME_SEC } from './smooth';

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
