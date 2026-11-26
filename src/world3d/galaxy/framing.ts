import { GALAXY_RADIUS } from './catalogue';

// How the whole galaxy is framed, and where a region's name may lie over it. Kept apart from the
// scene (GalaxyScene.tsx) so it can be tested without three.js.

/** The slant the whole galaxy is seen at, in radians above its plane (the owner's picture was Andromeda). */
export const GALAXY_ELEVATION = 0.62;

/** From how far a wide picture sees the whole galaxy. */
export const WHOLE_GALAXY_DISTANCE = 215;

/** What has to fit a narrow picture's width: the arms to their tips, and the scatter of stars just past them. */
const FIT_RADIUS = GALAXY_RADIUS * 1.04;

/**
 * From how far the camera sees the whole galaxy, for a picture of this shape (its width over its
 * height) and this field of view (degrees, top to bottom).
 *
 * A picture wider than it is tall holds the galaxy with room to spare from 215, and is left there. A
 * tall narrow one (a phone held upright) sees less to either side, and from 215 the arms ran off
 * both edges with the regions on them: "the whole galaxy" was its middle (AD-0084). There the camera
 * stands back until the disc fits the picture's width.
 *
 * The disc is seen at a slant, so its widest point on screen is not at its middle but a little
 * nearer the camera: a point at angle θ round the disc lies R·cos θ to the side and
 * d − R·cos(slant)·sin θ away, which is widest where sin θ = R·cos(slant) / d, at
 * R / √(d² − (R·cos(slant))²) of the depth. Setting that to half the picture's width gives d.
 */
export function wholeGalaxyDistance(aspect: number, fovDeg: number): number {
  // Half the picture's width, for each unit of depth.
  const half = Math.tan((fovDeg * Math.PI) / 360) * aspect;
  if (!(half > 0)) return WHOLE_GALAXY_DISTANCE;
  const near = FIT_RADIUS * Math.cos(GALAXY_ELEVATION);
  return Math.max(WHOLE_GALAXY_DISTANCE, Math.hypot(FIT_RADIUS / half, near));
}

/**
 * Where the middle of something `length` long may lie along a side `room` long so that all of it is
 * inside: where it was asked for, or as near to that as keeps it whole. Something longer than the
 * side is put in the middle, to lose as little as it can from either end.
 */
export function keepInside(at: number, length: number, room: number): number {
  if (length >= room) return room / 2;
  const half = length / 2;
  return Math.min(room - half, Math.max(half, at));
}
