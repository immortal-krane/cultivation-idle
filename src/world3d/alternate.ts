/**
 * The walk's two heaviest extra drawings take turns (docs/FRAME_TIME_REPORT.md, speed pass
 * 2026-11-20): the water's mirror is drawn on even frames and the sun's shadows on odd ones, so no
 * frame carries both. Each is a frame old at most, which at sixty a second nobody can see.
 */
let frame = 0;

/** Called once a frame, before anything is drawn (WalkScene, Follow). */
export function nextFrame(): number {
  return ++frame;
}

/** The frames the water's mirror is drawn on. */
export function mirrorFrame(): boolean {
  return (frame & 1) === 0;
}

/** The frames the sun's shadows are drawn on. */
export function shadowFrame(): boolean {
  return (frame & 1) === 1;
}
