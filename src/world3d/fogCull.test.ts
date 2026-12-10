import { describe, expect, it } from 'vitest';
import { FOG_MARGIN, pastFog } from './fogCull';

describe('what lies past the fog', () => {
  const eye = { x: 0, y: 2, z: 0 };
  it('skips a patch wholly beyond the fog and its margin', () => {
    expect(pastFog(eye, 200, { x: 300, y: 0, z: 0 }, 50)).toBe(true);
  });
  it('keeps a patch that reaches back inside the fog, or only just past it', () => {
    expect(pastFog(eye, 200, { x: 240, y: 0, z: 0 }, 50)).toBe(false);
    expect(pastFog(eye, 200, { x: 200 + FOG_MARGIN + 30, y: 2, z: 0 }, 31)).toBe(false);
  });
  it('keeps everything when there is no fog', () => {
    expect(pastFog(eye, undefined, { x: 5000, y: 0, z: 0 }, 1)).toBe(false);
    expect(pastFog(eye, Infinity, { x: 5000, y: 0, z: 0 }, 1)).toBe(false);
  });
});
