/**
 * How often the seated figure is redrawn. Anything that moves inside an SVG redraws the whole
 * picture, so on a 144 Hz screen the breathing halo and the travelling qi had the figure, its glow
 * and its points drawn 144 times a second for as long as the page was open: over half of one
 * processor core, spent while the player was away (measured 2026-12-21). Everything on it now moves
 * together, on the beat its painted light already kept (fx/CultivationField.tsx).
 */
export const FIGURE_FPS = 30;

/** Whether enough time has passed for another drawing. A millisecond early counts, or 60 Hz would give 20. */
export function dueFrame(now: number, last: number, fps = FIGURE_FPS): boolean {
  return now - last >= 1000 / fps - 1;
}

const beat = { asked: -1, last: 0, due: false };
/**
 * The one beat the figure and its light are both drawn on: everything that asks in the same frame
 * gets the same answer, so they redraw the picture together and not on alternate frames.
 */
export function onBeat(now: number): boolean {
  if (now !== beat.asked) {
    beat.asked = now;
    beat.due = dueFrame(now, beat.last);
    if (beat.due) beat.last = now;
  }
  return beat.due;
}

/**
 * Moves an SVG's endless CSS animations on by hand, `dt` ms at a time: each is paused the first time
 * it is seen and carried from where it was. One that ends (a ring opening out from a press) is left
 * to the browser, and so is one its own stylesheet has paused. `held` must outlive a rest: an
 * animation paused here stays paused whatever the stylesheet says, until it is stepped again.
 */
export function stepAnimations(root: Element, dt: number, held: WeakSet<Animation>): void {
  if (typeof root.getAnimations !== 'function') return;
  for (const a of root.getAnimations({ subtree: true })) {
    if (!held.has(a)) {
      if (a.playState !== 'running' || a.effect?.getTiming().iterations !== Infinity) continue;
      a.pause();
      held.add(a);
    }
    a.currentTime = Number(a.currentTime ?? 0) + dt;
  }
}
