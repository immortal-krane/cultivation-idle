/**
 * Touch, as rules (docs/SPEC.md (M19), M19.8): what a push on the thumbstick means, and what a pinch
 * does to the camera. Pure, so they are tested without a finger (touch.test.ts).
 */

/** How far the stick moves from its centre, in px. */
export const STICK = 52;
/** Pushed this far out of the whole way, the figure runs. */
export const RUN_AT = 0.85;

/** Where a push on the stick means to walk: forward and right, each -1..1, and whether to run. */
export function stickToHeld(dx: number, dy: number): { forward: number; right: number; sprint: boolean } {
  const d = Math.hypot(dx, dy);
  // A dead zone at the centre, so a thumb resting on it does not creep.
  if (d < STICK * 0.12) return { forward: 0, right: 0, sprint: false };
  const k = Math.min(1, d / STICK) / d;
  return { forward: -dy * k, right: dx * k, sprint: d / STICK >= RUN_AT - 1e-9 };
}

/** A pinch: fingers moving apart bring the camera nearer (a zoom factor under 1), together further. */
export function pinchZoom(before: number, after: number): number {
  if (before <= 0 || after <= 0) return 1;
  return Math.min(1.25, Math.max(0.8, before / after));
}
