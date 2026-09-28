// Removes a flat background from a monster portrait, for when ChatGPT was asked for a transparent
// one and painted a plain colour instead.
//
// The monster prompts (art/MONSTER-PROMPTS.txt) ask for a transparent background, and for one flat
// #1a2024 if transparency fails. Image models do not always manage either, and a portrait with a
// square of colour behind it breaks the look: the creature is meant to stand straight on the panel.
// So `npm run art` takes the background out itself when it can tell there is one.
//
// It is deliberately cautious, because the first set of portraits were paintings whose edges fall
// away to a near-black that is, at the border, almost as flat as a plain background. Cutting those
// would eat into the painting. So it acts only when all of these hold:
//
//   - the image has no transparency of its own;
//   - nearly all of its border (95%) is one colour;
//   - that colour is not near-black (some channel at 20 or above) — #1a2024 and white qualify, the
//     old paintings' vignettes do not.
//
// Then it floods inward from the border through pixels close to that colour, clears them, and
// gives the pixels along the cut a partial alpha so the edge is soft rather than stepped.

const FLAT_SHARE = 0.95;
const FLAT_DISTANCE = 20;
const CLEAR_DISTANCE = 30;
const EDGE_DISTANCE = 70;
const NEAR_BLACK = 20;

const dist = (d, i, c) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]);

/** The border's colour if it is flat and not near-black, else null. `data` is RGBA. */
export function flatBackground(data, width, height) {
  const ring = [];
  for (let x = 0; x < width; x++) ring.push(x, (height - 1) * width + x);
  for (let y = 1; y < height - 1; y++) ring.push(y * width, y * width + width - 1);
  for (const p of ring) if (data[p * 4 + 3] < 255) return null; // already transparent: leave it
  const median = [0, 1, 2].map((c) => ring.map((p) => data[p * 4 + c]).sort((a, b) => a - b)[ring.length >> 1]);
  const flat = ring.filter((p) => dist(data, p * 4, median) < FLAT_DISTANCE).length / ring.length;
  if (flat < FLAT_SHARE) return null;
  if (Math.max(...median) < NEAR_BLACK) return null;
  return median;
}

/**
 * Clears a flat background, in place, if there is one. Returns whether it did. `data` is RGBA,
 * `width` × `height`.
 */
export function keyFlatBackground(data, width, height) {
  const bg = flatBackground(data, width, height);
  if (!bg) return false;

  // Flood from every border pixel through the background colour.
  const cleared = new Uint8Array(width * height);
  const stack = [];
  const push = (p) => {
    if (cleared[p] || dist(data, p * 4, bg) >= CLEAR_DISTANCE) return;
    cleared[p] = 1;
    stack.push(p);
  };
  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    push(y * width);
    push(y * width + width - 1);
  }
  while (stack.length) {
    const p = stack.pop();
    const x = p % width;
    if (x > 0) push(p - 1);
    if (x < width - 1) push(p + 1);
    if (p >= width) push(p - width);
    if (p < width * (height - 1)) push(p + width);
  }

  for (let p = 0; p < width * height; p++) if (cleared[p]) data[p * 4 + 3] = 0;

  // Soften the cut: a kept pixel touching a cleared one, and still near the background colour, is
  // mostly background blended with the creature's edge, so it keeps only part of its opacity.
  for (let p = 0; p < width * height; p++) {
    if (cleared[p]) continue;
    const x = p % width;
    const touches = (x > 0 && cleared[p - 1]) || (x < width - 1 && cleared[p + 1]) || (p >= width && cleared[p - width]) || (p < width * (height - 1) && cleared[p + width]);
    if (!touches) continue;
    const d = dist(data, p * 4, bg);
    if (d < EDGE_DISTANCE) data[p * 4 + 3] = Math.round((255 * (d - CLEAR_DISTANCE / 2)) / (EDGE_DISTANCE - CLEAR_DISTANCE / 2));
  }
  return true;
}
