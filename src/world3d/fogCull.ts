/**
 * What lies wholly past the fog is not drawn (docs/MORTAL-WORLD-LARGER-PLAN.md, "Drawing four times
 * the land"). At the fog's far edge everything is the fog's own colour, so a patch of forest or a
 * piece of ground entirely beyond it would be drawn only to be painted over; skipping it changes
 * nothing you can see. A little margin is kept so nothing at the edge winks out, and so a shadow
 * cast from just past the fog still falls on ground you can see.
 */
export const FOG_MARGIN = 20;

interface At {
  x: number;
  y: number;
  z: number;
}

/** Whether a sphere (centre `c`, radius `r`) lies wholly past `fogFar` from the camera. No fog: never. */
export function pastFog(camera: At, fogFar: number | undefined, c: At, r: number): boolean {
  if (fogFar === undefined || !Number.isFinite(fogFar)) return false;
  const d = Math.hypot(c.x - camera.x, c.y - camera.y, c.z - camera.z);
  return d - r > fogFar + FOG_MARGIN;
}
