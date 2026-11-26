import { describe, expect, it } from 'vitest';
import { GALAXY_RADIUS } from './catalogue';
import { GALAXY_ELEVATION, keepInside, WHOLE_GALAXY_DISTANCE, wholeGalaxyDistance } from './framing';

const FOV = 50;

/**
 * The furthest to one side any point of a disc of this radius is drawn, as a share of half the
 * picture's width (1 is the picture's edge), from a camera `distance` off at the galaxy's slant.
 * Walked round the disc point by point, not by the formula the code uses.
 */
function widest(radius: number, distance: number, aspect: number): number {
  const half = Math.tan((FOV * Math.PI) / 360) * aspect;
  let most = 0;
  for (let i = 0; i < 3600; i++) {
    const a = (i / 3600) * Math.PI * 2;
    const side = radius * Math.cos(a);
    const depth = distance - radius * Math.sin(a) * Math.cos(GALAXY_ELEVATION);
    most = Math.max(most, Math.abs(side / depth) / half);
  }
  return most;
}

describe('the whole galaxy, framed', () => {
  it('is seen from where it always was on a picture wider than it is tall', () => {
    // A desktop's (1032 by 522 at 1366 wide), a tablet on its side, a phone on its side.
    for (const aspect of [1032 / 522, 16 / 9, 4 / 3, 1.2]) {
      expect(wholeGalaxyDistance(aspect, FOV), `aspect ${aspect}`).toBe(WHOLE_GALAXY_DISTANCE);
    }
  });

  it('stands back on a tall narrow picture until the arms fit its width', () => {
    // A phone held upright: 324 by 574 at 390 wide, 254 by 490 at 320, and narrower still.
    for (const aspect of [324 / 574, 254 / 490, 0.4]) {
      const d = wholeGalaxyDistance(aspect, FOV);
      expect(d, `aspect ${aspect}`).toBeGreaterThan(WHOLE_GALAXY_DISTANCE);
      // From 215 the arms' tips are off the picture; from there they are on it, with a little to spare.
      expect(widest(GALAXY_RADIUS, WHOLE_GALAXY_DISTANCE, aspect), `aspect ${aspect}, from 215`).toBeGreaterThan(1);
      const reach = widest(GALAXY_RADIUS, d, aspect);
      expect(reach, `aspect ${aspect}`).toBeLessThan(1);
      expect(reach, `aspect ${aspect}: not from so far that the galaxy is a speck`).toBeGreaterThan(0.9);
    }
  });

  it('does not jump as the picture narrows', () => {
    let last = wholeGalaxyDistance(2, FOV);
    for (let aspect = 2; aspect >= 0.3; aspect -= 0.01) {
      const d = wholeGalaxyDistance(aspect, FOV);
      expect(d).toBeGreaterThanOrEqual(last);
      expect(d - last, `aspect ${aspect.toFixed(2)}`).toBeLessThan(30);
      last = d;
    }
  });

  it('gives the old distance for a picture with no shape yet', () => {
    expect(wholeGalaxyDistance(0, FOV)).toBe(WHOLE_GALAXY_DISTANCE);
    expect(wholeGalaxyDistance(Number.NaN, FOV)).toBe(WHOLE_GALAXY_DISTANCE);
  });
});

describe('a name kept inside the picture', () => {
  it('stays where it was asked for when it fits there', () => {
    expect(keepInside(160, 120, 324)).toBe(160);
    expect(keepInside(60, 120, 324)).toBe(60);
    expect(keepInside(264, 120, 324)).toBe(264);
  });

  it('is moved in by as much as would hang over, and no more', () => {
    // "Thunder & Lightning", 166 wide, over a region 60px from the left edge: it lost 23px.
    expect(keepInside(60, 166, 324)).toBe(83);
    expect(keepInside(300, 166, 324)).toBe(324 - 83);
    // A region just off the picture.
    expect(keepInside(-15, 166, 324)).toBe(83);
    expect(keepInside(340, 166, 324)).toBe(324 - 83);
  });

  it('puts a name longer than the picture in its middle', () => {
    expect(keepInside(10, 400, 324)).toBe(162);
    expect(keepInside(300, 324, 324)).toBe(162);
  });
});
