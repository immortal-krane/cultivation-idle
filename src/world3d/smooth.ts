/**
 * Keeping the walk smooth on whatever it runs on (docs/SPEC.md, "The land, made more real").
 *
 * The walk draws a great deal: the land, hundreds of trees, a town, the ink pass, and water that
 * mirrors all of it. A strong machine does that at sixty frames a second; a weaker one, or a very
 * large screen, did not, and the owner found it laggy. Rather than make everyone choose, the walk
 * watches how long its frames take and, while they are slow, gives things up one at a time, the
 * least missed first: the extra sharpness (the finer pixels of a dense screen, and the ink lines
 * drawn at the screen's own size), then the mirrored water, then the lighter drawing altogether
 * (the same as pressing Lighter, and said so). It never steps back up on its own, so it
 * does not flicker between the two.
 */

/** Frames slower than this, on average, are too slow: under about forty a second. */
export const SLOW_FRAME_SEC = 0.025;
/** How long a window it averages over, and how long it waits after arriving before it judges. */
export const WINDOW_SEC = 3;
export const SETTLE_SEC = 5;

export type Ease = 'sharpness' | 'reflections' | 'lighter' | null;

/** The next thing to give up, given how slow the frames are and what is still on. */
export function nextEase(avgFrameSec: number, now: { dpr: number; reflecting: boolean; light: boolean; crisp?: boolean }): Ease {
  if (avgFrameSec <= SLOW_FRAME_SEC) return null;
  if (now.dpr > 1 || now.crisp) return 'sharpness';
  if (now.reflecting) return 'reflections';
  if (!now.light) return 'lighter';
  return null;
}
