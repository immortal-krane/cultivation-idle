/**
 * Keeping the walk smooth on whatever it runs on (docs/SPEC.md, "The land, made more real").
 *
 * The walk draws a great deal: the land, hundreds of trees, a town, the ink pass, and water that
 * mirrors all of it. A strong machine does that at sixty frames a second; a weaker one, or a very
 * large screen, did not, and the owner found it laggy. Rather than make everyone choose, the walk
 * watches how long its frames take and, while they are slow, gives things up one at a time, the
 * least missed first: the extra sharpness (the finer pixels of a dense screen, and the ink lines
 * drawn at the screen's own size), then the mirrored water, then the lighter drawing altogether
 * (the same as pressing Lighter, and said so).
 *
 * It judges by the middle frame of the last few seconds, not their average: a model arriving, a
 * shader compiled or a sheet opened is a frame or two of a hundred milliseconds, and an average
 * counted them as a slow machine (December 2026). What it gives up is for this visit only: the
 * player's own Lighter setting is theirs, and is not written over. And once the frames have held
 * sixty a second for a while, it tries the last thing back, once a visit for each: if the frames
 * slow again it gives it up again and keeps it given up, so it never flickers between the two.
 */

/** Frames slower than this, on average, are too slow: under about forty a second. */
export const SLOW_FRAME_SEC = 0.025;
/** How long a window it averages over, and how long it waits after arriving before it judges. */
export const WINDOW_SEC = 3;
export const SETTLE_SEC = 5;

export type Ease = 'sharpness' | 'reflections' | 'lighter' | null;

/** Frames at least this quick (sixty a second, give or take the screen) are smooth enough to try more. */
export const SMOOTH_FRAME_SEC = 0.0175;
/** How long they must stay that quick before something given up is tried again. */
export const RECOVER_SEC = 20;

/** The middle of a window's frame times. */
export function middleFrame(frames: readonly number[]): number {
  if (!frames.length) return 0;
  const s = [...frames].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

/**
 * What to try back, after `smoothFor` seconds of quick frames: the last thing given up this visit,
 * unless it has been tried back once already (it was given up again, so it stays given up).
 */
export function nextRecover(smoothFor: number, given: readonly Exclude<Ease, null>[], triedBack: readonly Exclude<Ease, null>[]): Ease {
  if (smoothFor < RECOVER_SEC || !given.length) return null;
  const last = given[given.length - 1];
  return triedBack.includes(last) ? null : last;
}

/** What the walk has given up and tried back this visit, kept by the walk (WalkMode) across redraws. */
export interface SmoothMemory {
  given: Exclude<Ease, null>[];
  triedBack: Exclude<Ease, null>[];
}

/** The next thing to give up, given how slow the frames are and what is still on. */
export function nextEase(avgFrameSec: number, now: { dpr: number; reflecting: boolean; light: boolean; crisp?: boolean }): Ease {
  if (avgFrameSec <= SLOW_FRAME_SEC) return null;
  if (now.dpr > 1 || now.crisp) return 'sharpness';
  if (now.reflecting) return 'reflections';
  if (!now.light) return 'lighter';
  return null;
}

/**
 * How finely the walk is drawn: the canvas's pixel ratio, or the range it is kept within.
 *
 * A phone's lighter drawing was drawn at one pixel for every point of the screen, on screens of two
 * and three, then stretched: soft, with stair-stepped edges on the figure, the trees and the hills
 * against the sky (the phone HUD's rendering check, 2026-12-04). It now draws at up to one and a
 * half, which costs a little over twice the pixels of one rather than four times those of two, and
 * KeepSmooth (Scenery.tsx) takes it back to one on a phone whose frames run slow, as it always took
 * back the full drawing's sharpness. The lightest drawing, and the lighter one on a computer, stay at
 * one: they are what a struggling machine is offered.
 */
export function canvasDpr(sharp: boolean, light: boolean, bare: boolean, touch: boolean): number | [number, number] {
  if (!sharp || bare) return 1;
  if (light) return touch ? [1, 1.5] : 1;
  return touch ? [1, 2] : [1, 1.5];
}
