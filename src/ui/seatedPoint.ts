import type { Pt } from './bodyArt';

/**
 * Overlay positions on the square seated portraits (art/cultivators/), in a 360-unit frame: the
 * 200 × 360 body the acupoints were written on (data/cycles.ts), seated. `qi`: the qi painting holds
 * its hands in front of the belly around the orb; the body and soul paintings rest them on the knees.
 */
export function seatedPoint({ x, y }: Pt, qi = false): Pt {
  const dx = x - 100;
  const side = Math.sign(dx);
  if (Math.abs(dx) >= 34 && y > 85 && y <= 238) {
    const t = Math.min(1, Math.max(0, (y - 158) / 70));
    const reach = y < 158 ? 57 + (y - 94) * 0.52 : 90 + t * (qi ? -42 : 10);
    return { x: 180 + side * reach, y: 140 + (y - 94) * (qi ? 0.58 : 0.85) };
  }
  if (y > 238 && dx !== 0) {
    const reach = y < 300 ? 27 + (y - 238) * 1.5 : 120 - (y - 300) * 1.55;
    return { x: 180 + side * reach, y: 266 + (y - 238) * 0.58 };
  }
  if (y <= 20) return { x: 180 + dx, y: 22 + y * 1.3 };
  return { x: 180 + dx, y: y < 94 ? 48 + (y - 20) * 1.24 : 140 + (y - 94) * 0.82 };
}
