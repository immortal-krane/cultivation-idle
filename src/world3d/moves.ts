import type { FormId } from './swordForms';

/**
 * What the figure does with its body in a fight (Roadmap: combat moves): a strike, a heavy blow,
 * an art cast, a roll out of the way, a flinch when something lands. Pure: the walker keeps the move
 * under way (walker.ts), the model plays the clip for it (playerModel.ts), and the effects draw what
 * it looks like (CombatFx.tsx).
 *
 * The player models carry a clip for each (art/models/player-*.glb, made on Meshy and trimmed to
 * the busy part of the move): Attack, Slash2 and Slash3 for the three strikes of a combo, Heavy for
 * a burst, Cast for an art, Dodge and Flinch. A model without them plays its one Attack for all of
 * it, and the stand-in figure swings its arm.
 */

export type MoveKind = 'strike' | 'heavy' | 'cast' | 'dodge' | 'flinch' | 'parry' | 'riposte';

export interface Move {
  kind: MoveKind;
  /** Seconds left of it, and how long it lasts. */
  left: number;
  total: number;
  /** Which move this is, counted from the start of the walk: a new one restarts its clip. */
  seq: number;
  /** For a strike, its place in the combo (0, 1, 2; a swordsman's Four Currents has a fourth, 3). */
  combo: number;
  /** For an art with a form of its own (swordForms.ts): which. */
  form?: FormId;
  /** A swordsman's move that begins by drawing from the sheath (the draw-cut, Drawing Moon). */
  fromSheath?: boolean;
}

/** How long each move takes to play. A strike fits between two blows (STRIKE_SEC, data/hunt.ts). */
export const MOVE_SEC: Record<MoveKind, number> = { strike: 0.5, heavy: 0.8, cast: 0.85, dodge: 0.55, flinch: 0.4, parry: 0.42, riposte: 0.88 };

/** A strike follows on from the last as the next of a combo if it comes within this many seconds. */
export const COMBO_WINDOW = 1.2;

/** The roll: how far it carries you, and how soon you can roll again. While rolling, a blow misses. */
export const DODGE_DIST = 4.5;
export const DODGE_COOLDOWN = 1.1;

/**
 * Something for the effects to draw (CombatFx.tsx): a cut's arc in front of you, a heavy blow's arc
 * and the shock of it along the ground, an art's light at what it was cast at, sparks where a blow
 * landed, the dust of a roll. Where, which way, what colour, and when (the walk's own clock).
 */
export interface FxEvent {
  id: number;
  /** The sword arts' forms add a thrust's streak, a thrown crescent, petals and a ring of water (swordForms.ts). */
  kind: 'arc' | 'heavy' | 'cast' | 'spark' | 'dust' | 'streak' | 'crescent' | 'petal' | 'ripple';
  x: number;
  y: number;
  z: number;
  facing: number;
  color: string;
  /** For an arc, which cut of the combo it is (they sweep different ways). */
  combo: number;
  born: number;
}

/** How long each effect lasts, in seconds. */
export const FX_SEC: Record<FxEvent['kind'], number> = { arc: 0.28, heavy: 0.55, cast: 0.7, spark: 0.3, dust: 0.45, streak: 0.35, crescent: 0.55, petal: 0.45, ripple: 0.9 };

/** Which moves a flinch does not interrupt: you do not flinch out of a roll or a heavy blow. */
export function flinchable(m: Move | null): boolean {
  return !m || m.kind === 'strike' || m.kind === 'flinch' || m.kind === 'riposte';
}
