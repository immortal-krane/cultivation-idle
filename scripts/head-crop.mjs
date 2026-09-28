// Where to crop a character portrait so the face fills its circle.

/**
 * The square around a bust's head and shoulders, found from its transparency; null for an opaque
 * image, which is cropped by fixed fractions instead.
 *
 * A portrait is shown in a circle 48-88px across, so the face has to fill it. The top of the
 * figure is the top of the head; the head's centre is where the figure's opaque pixels balance
 * across the upper part of it; and the square is sized to the figure's height, so a bust drawn
 * small or large comes out the same. `data` is RGBA, W × H, before any resize.
 */
export function headCrop(data, W, H) {
  const solid = (x, y) => data[(y * W + x) * 4 + 3] > 128;
  let clear = 0;
  for (let x = 0; x < W; x += 8) if (!solid(x, 0)) clear++;
  if (clear < (W / 8) * 0.5) return null; // opaque: no figure to find
  let top = -1;
  let bottom = -1;
  for (let y = 0; y < H && top < 0; y++) for (let x = 0; x < W; x += 2) if (solid(x, y)) { top = y; break; }
  for (let y = H - 1; y >= 0 && bottom < 0; y--) for (let x = 0; x < W; x += 2) if (solid(x, y)) { bottom = y; break; }
  if (top < 0) return null;
  const figure = bottom - top + 1;
  // Balance point of the band where the face is, below any bun or hairpin at the very top and
  // above the shoulders.
  let sum = 0;
  let n = 0;
  for (let y = Math.round(top + figure * 0.1); y < top + figure * 0.45; y += 2) for (let x = 0; x < W; x += 2) if (solid(x, y)) { sum += x; n++; }
  const cx = n ? sum / n : W / 2;
  // Head and upper chest. Measured on the first real bust (Lin Tian, 1254px): at 0.78 of its
  // height the face was a small thing in the middle of the circle; at 0.62 it fills it.
  const side = Math.min(W, H, Math.round(figure * 0.62));
  const left = Math.max(0, Math.min(W - side, Math.round(cx - side / 2)));
  const y0 = Math.max(0, Math.min(H - side, Math.round(top - side * 0.06)));
  return { left, top: y0, width: side, height: side };
}
