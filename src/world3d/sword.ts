import { clipSec, DEFAULT_TIMING, eventSec, type Timing } from './swordClips';

/**
 * The sword you carry in the walk (docs/3D-WORLD-PLAN.md, release 1, "The weapon as a carried
 * object"). Pure: what state it is in and what moves it on. The walker keeps it (walker.ts), the
 * figure plays the clips and puts the sword on the belt or in the hand (swordDriver.ts).
 *
 * - Four states: sheathed, drawing, drawn, sheathing.
 * - The sword is in the hand from the frame the hand closes on the hilt (each draw's `grip`, made
 *   with the clips: swordClips.ts) and back on the belt from the frame it is seated. One sword,
 *   one place at a time: nothing here can put it in both, or in neither.
 * - The Draw/Sheathe key (a device setting) starts a draw or a sheathe, or turns one back.
 * - A cut or an art while sheathed is drawn with its own clip (the draw-cut, Drawing Moon), so it
 *   answers at once and the hand is still seen taking the hilt.
 * - A roll or a flinch before the hand has the hilt leaves it at the belt; one while sheathing,
 *   before it is seated, leaves it in the hand.
 * - It goes back by itself a few seconds after the fight is over: nothing near is coming for you.
 * - Stepping inside a building puts it away at once.
 *
 * Walk state, not saved state: whether it is drawn lives in the walk and is forgotten with it.
 * Nothing here changes a number in a fight.
 */

export type SwordState = 'sheathed' | 'drawing' | 'drawn' | 'sheathing';

/** Which clip is doing the drawing: the plain draw, a Strike's draw-cut, or Drawing Moon. */
export type DrawWay = 'draw' | 'cut' | 'moon';

export interface Sword {
  state: SwordState;
  /** Seconds in this state. */
  t: number;
  /** Seconds since you last fought, and nothing came for you. */
  quiet: number;
  /** While drawing: which draw. */
  via?: DrawWay;
}

/** How long the plain draw and the sheathe take (their clips). */
export const DRAW_SEC = clipSec('SwordDraw');
export const SHEATHE_SEC = clipSec('SwordSheathe');
/** When the sword is seated again in a sheathe (back on the belt). */
export const SEAT_SEC = eventSec('SwordSheathe', 'release', SHEATHE_SEC * 0.6);
/** How long after the last blow, with nothing coming for you, it goes back by itself. */
export const REST_SEC = 6;

/** When the hand closes on the hilt in each draw. */
export const GRIP_SEC: Record<DrawWay, number> = gripsOf(DEFAULT_TIMING);

/**
 * The same times for one model's own clips (swordClips.ts, timingFor). Every function below takes
 * the model's timing, the shared one when it is left out.
 */
function gripsOf(T: Timing): Record<DrawWay, number> {
  const draw = clipSec('SwordDraw', T);
  return {
    draw: eventSec('SwordDraw', 'grip', draw * 0.35, T),
    cut: eventSec('SwordDrawCut', 'grip', 0.25, T),
    moon: eventSec('SwordMoon', 'grip', 0.35, T),
  };
}
const GRIPS = new WeakMap<Timing, Record<DrawWay, number>>();
const timesOf = (T: Timing) => {
  let g = GRIPS.get(T);
  if (!g) GRIPS.set(T, (g = gripsOf(T)));
  return { grip: g, draw: clipSec('SwordDraw', T), sheathe: clipSec('SwordSheathe', T), seat: eventSec('SwordSheathe', 'release', clipSec('SwordSheathe', T) * 0.6, T) };
};

export const SHEATHED: Sword = { state: 'sheathed', t: 0, quiet: 0 };

const gripOf = (s: Sword, T: Timing) => timesOf(T).grip[s.via ?? 'draw'];

/** On by `dt` seconds. `threatened`: something in the hunt is coming for you now. */
export function swordStep(s: Sword, dt: number, threatened: boolean, T: Timing = DEFAULT_TIMING): Sword {
  const { draw, sheathe } = timesOf(T);
  const t = s.t + dt;
  const quiet = threatened ? 0 : s.quiet + dt;
  // The plain draw runs its whole clip into the ready stance; a fighting draw is done once the
  // hand has the hilt (the cut or the sweep that follows is the move's own).
  if (s.state === 'drawing' && t >= (s.via && s.via !== 'draw' ? gripOf(s, T) : draw)) return { state: 'drawn', t: 0, quiet };
  if (s.state === 'sheathing' && t >= sheathe) return { state: 'sheathed', t: 0, quiet };
  if (s.state === 'drawn' && quiet >= REST_SEC) return { state: 'sheathing', t: 0, quiet };
  return { ...s, t, quiet };
}

/** The Draw/Sheathe key: out if it is away or going away, away if it is out or coming out. */
export function swordToggle(s: Sword, T: Timing = DEFAULT_TIMING): Sword {
  switch (s.state) {
    case 'sheathed':
      return { state: 'drawing', t: 0, quiet: 0, via: 'draw' };
    case 'drawing':
      // Before the hand has the hilt the draw is simply not finished; after, it goes back.
      return s.t < gripOf(s, T) ? { state: 'sheathed', t: 0, quiet: s.quiet } : { state: 'sheathing', t: 0, quiet: s.quiet };
    case 'drawn':
      return { state: 'sheathing', t: 0, quiet: s.quiet };
    case 'sheathing':
      // Not yet seated: still in the hand, so it simply stays out. Seated: drawn again.
      return s.t < timesOf(T).seat ? { state: 'drawn', t: 0, quiet: 0 } : { state: 'drawing', t: 0, quiet: 0, via: 'draw' };
  }
}

/**
 * A cut, a heavy blow or an art. Returns the sword after it, and whether the move starts at the
 * belt (`fromSheath`: it plays its drawing clip, the draw-cut or Drawing Moon from the sheath) or
 * with the sword already in the hand. Either way the fight's quiet starts over.
 */
export function swordFight(s: Sword, way: Exclude<DrawWay, 'draw'> = 'cut'): { sword: Sword; fromSheath: boolean } {
  if (inHand(s)) return { sword: { state: 'drawn', t: 0, quiet: 0 }, fromSheath: false };
  return { sword: { state: 'drawing', t: 0, quiet: 0, via: way }, fromSheath: true };
}

/** A roll or a flinch: a draw not yet in the hand is left at the belt, a sheathe not yet seated in the hand. */
export function swordInterrupt(s: Sword, T: Timing = DEFAULT_TIMING): Sword {
  if (s.state === 'drawing' && s.t < gripOf(s, T)) return { state: 'sheathed', t: 0, quiet: s.quiet };
  if (s.state === 'drawing') return { state: 'drawn', t: 0, quiet: 0 };
  if (s.state === 'sheathing' && s.t < timesOf(T).seat) return { state: 'drawn', t: 0, quiet: s.quiet };
  if (s.state === 'sheathing') return SHEATHED;
  return s;
}

/** Into a building, onto a seat: put away at once. */
export function swordAway(): Sword {
  return SHEATHED;
}

/** Whether the sword is in the hand (true) or on the belt: from the grip of a draw, until a sheathe seats it. */
export function inHand(s: Sword, T: Timing = DEFAULT_TIMING): boolean {
  if (s.state === 'drawn') return true;
  if (s.state === 'drawing') return s.t >= gripOf(s, T);
  if (s.state === 'sheathing') return s.t < timesOf(T).seat;
  return false;
}

/** The paths that carry a jian: only the sword path. The fist's hands are empty; other weapons come later. */
export function carriesSword(path: string): boolean {
  return path === 'jian';
}
