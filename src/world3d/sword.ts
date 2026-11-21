/**
 * The sword you carry in the walk (docs/3D-WORLD-PLAN.md, release 1, "The weapon as a carried
 * object"). Pure: what state it is in and what moves it on. The walker keeps it (walker.ts), the
 * figure draws it at the hip or in the hand (ModelFigure.tsx, the models' markers made by
 * scripts/blender/carried-sword.py).
 *
 * - Four states: sheathed, drawing, drawn, sheathing.
 * - The Draw/Sheathe key (a device setting) starts a draw or a sheathe.
 * - A cut or an art while sheathed draws at once: the draw and the first cut are one motion, so
 *   no time is lost for not pressing a key first.
 * - It goes back by itself a few seconds after the fight is over: nothing near is coming for you.
 * - Stepping inside a building puts it away at once.
 *
 * Walk state, not saved state: whether it is drawn lives in the walk and is forgotten with it.
 * Nothing here changes a number in a fight.
 */

export type SwordState = 'sheathed' | 'drawing' | 'drawn' | 'sheathing';

export interface Sword {
  state: SwordState;
  /** Seconds in this state. */
  t: number;
  /** Seconds since you last fought, and nothing came for you. */
  quiet: number;
}

/** How long drawing and sheathing take. */
export const DRAW_SEC = 0.45;
export const SHEATHE_SEC = 0.55;
/** How long after the last blow, with nothing coming for you, it goes back by itself. */
export const REST_SEC = 6;

export const SHEATHED: Sword = { state: 'sheathed', t: 0, quiet: 0 };

/** On by `dt` seconds. `threatened`: something in the hunt is coming for you now. */
export function swordStep(s: Sword, dt: number, threatened: boolean): Sword {
  const t = s.t + dt;
  const quiet = threatened ? 0 : s.quiet + dt;
  if (s.state === 'drawing' && t >= DRAW_SEC) return { state: 'drawn', t: 0, quiet };
  if (s.state === 'sheathing' && t >= SHEATHE_SEC) return { state: 'sheathed', t: 0, quiet };
  if (s.state === 'drawn' && quiet >= REST_SEC) return { state: 'sheathing', t: 0, quiet };
  return { ...s, t, quiet };
}

/** The Draw/Sheathe key: drawn or drawing goes back, sheathed or sheathing comes out. */
export function swordToggle(s: Sword): Sword {
  const out = s.state === 'sheathed' || s.state === 'sheathing';
  return out ? { state: 'drawing', t: 0, quiet: 0 } : { state: 'sheathing', t: 0, quiet: s.quiet };
}

/** A cut, a heavy blow or an art: in the hand at once, and the fight's quiet starts over. */
export function swordFight(s: Sword): Sword {
  return s.state === 'drawn' ? { ...s, quiet: 0 } : { state: 'drawn', t: 0, quiet: 0 };
}

/** Into a building, onto a seat: put away at once. */
export function swordAway(): Sword {
  return SHEATHED;
}

/**
 * Whether the sword is in the hand (true) or at the hip: it changes hands halfway through a draw
 * or a sheathe, when the hand is at the scabbard's mouth.
 */
export function inHand(s: Sword): boolean {
  if (s.state === 'drawn') return true;
  if (s.state === 'drawing') return s.t >= DRAW_SEC * 0.5;
  if (s.state === 'sheathing') return s.t < SHEATHE_SEC * 0.5;
  return false;
}

/**
 * How far the right arm reaches across to the left hip, 0 to 1: up to 1 at the moment the sword
 * changes hands, and back. The figure bends its arm by this (ModelFigure.tsx).
 */
export function reach(s: Sword): number {
  if (s.state !== 'drawing' && s.state !== 'sheathing') return 0;
  const total = s.state === 'drawing' ? DRAW_SEC : SHEATHE_SEC;
  const k = Math.min(1, s.t / total);
  // Up quickly, down a little slower: a hand to the hilt, then the blade carried out (or home).
  return k < 0.5 ? Math.sin((k / 0.5) * (Math.PI / 2)) : Math.cos(((k - 0.5) / 0.5) * (Math.PI / 2));
}

/** The paths that carry a jian: only the sword path. The fist's hands are empty; other weapons come later. */
export function carriesSword(path: string): boolean {
  return path === 'jian';
}
