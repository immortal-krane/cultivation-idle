/**
 * Where an acupoint lands on the painted meridian body (art/scenes/meridians.png).
 *
 * The acupoints are defined in data/cycles.ts on a 200 × 360 body that was drawn for them. The
 * painting has different proportions — a long torso, hands hanging well below the hips, feet set
 * apart under wide trousers — so one straight scale cannot put every point on the body: fit the
 * head and the feet, and the hands float in mid-air. So points are mapped piecewise, against
 * landmarks measured off the painting's own silhouette (its transparency, row by row) and checked
 * by drawing every mapped point back onto it:
 *
 *   centre line x 509 · crown y 68 · brow 138 · chin 228 · shoulder tops 305 · elbows 570
 *   palms 790–830 · navel 545 · dantian 615 · hip joints 775 · crotch 990 · below the knee 1060
 *   ankles 1390 · soles 1480 · arms leave the torso at 450
 *
 * Each point was placed where it belongs on a body rather than where a uniform stretch would put
 * it: Baihui on the crown, Yintang between the brows, Shenque at the navel just above the sash,
 * Quchi at the elbows, Laogong and the Heavenly Palms in the palms, Yongquan in the soles. Points on
 * the arms (|dx| ≥ 34 in the drawn body) follow the arm, joint to joint; everything else follows the
 * body down the centre line, spreading out through the hips and legs because this body stands with
 * its feet apart. The output is in the painting's own pixels.
 *
 * The painting is fingerprinted in meridianChart.json, and the build ships only that painting: a
 * new one draws the game's own figure until these landmarks are re-measured on it. `bodyArt.test.ts`
 * checks every acupoint lands on the painted body itself, not merely near it.
 */

import chart from './meridianChart.json';

/** The size of the painting the landmarks below were measured on, in its own pixels. */
export const CHART = { width: chart.width, height: chart.height } as const;

export interface Pt {
  x: number;
  y: number;
}

/** The figure and its effects, with headroom for the largest immortal halo. */
export const ART_VIEW = { x: 80, y: -200, width: 858, height: 1800 } as const;
export const ART_CENTRE_X = 509;

/** Piecewise-linear lookup through (in, out) pairs, clamped at both ends. */
function through(points: [number, number][], v: number): number {
  if (v <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (v <= x1) return y0 + ((v - x0) / (x1 - x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}

/** Down the body: drawn-figure y → painting y. */
const BODY_Y: [number, number][] = [
  [0, 24], // the top of the bun
  [20, 68], // the crown
  [30, 95],
  [44, 138], // between the brows
  [62, 235], // the neck
  [94, 290],
  [100, 300], // the hollow of the throat
  [118, 390],
  [142, 440],
  [162, 480],
  [172, 510],
  [178, 545], // the navel
  [196, 615], // the dantian, on the sash
  [212, 660],
  [234, 745],
  [244, 775], // the hip joints
  [250, 795],
  [300, 1060], // just below the knees
  [326, 1330],
  [350, 1480], // the soles
];

/** How far out from the centre line the body is, per unit of drawn-figure offset, by height. */
const BODY_SPREAD: [number, number][] = [
  [0, 1.9], // the head is narrow
  [62, 1.9],
  [100, 2.5], // the chest
  [160, 2.8],
  [172, 3.2], // the waist, where the girdle vessel runs down each side
  [196, 3.2],
  [234, 4], // the hips
  [244, 4.75],
  [300, 5.55], // the legs, set apart
  [326, 5],
  [350, 7.4], // the feet, turned out
];

/** Along the arm: drawn-figure y → (distance out from the centre line, painting y). */
const ARM_DX: [number, number][] = [
  [92, 120], // the top of the shoulder
  [158, 190], // the elbow
  [218, 256], // the centre of the palm
  [238, 259], // the heel of the fingers
];
const ARM_Y: [number, number][] = [
  [92, 310],
  [158, 570],
  [218, 790],
  [238, 830],
];

export function toArt(p: Pt): Pt {
  const dx = p.x - 100;
  if (Math.abs(dx) >= 34) {
    return { x: ART_CENTRE_X + Math.sign(dx) * through(ARM_DX, p.y), y: through(ARM_Y, p.y) };
  }
  return { x: ART_CENTRE_X + dx * through(BODY_SPREAD, p.y), y: through(BODY_Y, p.y) };
}

/** How much bigger a marker is drawn in painting pixels than in the drawn figure's units. */
export const ART_SCALE = CHART.height / 360;

/** Interpolate in the same coordinates as the drawn segments, including a blocked route's return. */
export function pointOnRoute(points: readonly Pt[], progress: number, blocked = -1): Pt {
  const phase = ((progress % 1) + 1) % 1;
  const distance = blocked >= 0
    ? (phase < 0.5 ? phase * 2 : (1 - phase) * 2) * blocked
    : phase * points.length;
  const i = blocked >= 0
    ? Math.min(Math.floor(distance), Math.max(0, blocked - 1))
    : Math.floor(distance) % points.length;
  const a = points[i];
  const b = points[blocked >= 0 ? Math.min(i + 1, blocked) : (i + 1) % points.length];
  const t = Math.min(1, distance - i);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
