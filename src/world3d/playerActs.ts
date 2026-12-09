/**
 * What the player's body does beyond walking and fighting: in the air, landing, swimming, kneeling
 * to gather, picking something up, talking. The clips are Quaternius' Universal Animation Library
 * (CC0), put on the player models by scripts/blender/motions/retarget.py (--set player). A fighting
 * move, and the sword in hand, come first (swordPlay.ts, swordWant): these play only with the sword
 * at the belt.
 */

/** What you are busy with, set by the walk (WalkMode.tsx). */
export type Busy = 'gather' | 'lift' | 'talk';

export interface ActInput {
  grounded: boolean;
  /** Seconds since leaving the ground (0 on it). */
  airFor: number;
  /** Seconds since last touching down, and how long that time in the air was. */
  sinceLanded: number;
  lastAir: number;
  /** How deep the water is where you stand (0 on dry land). */
  depth: number;
  speed: number;
  busy: Busy | null;
  busyFor: number;
  clock: number;
}

export interface Act {
  clip: string;
  /** Seconds into the clip; a looping clip wraps it. */
  t: number;
  loop: boolean;
}

/** Deeper than this, you swim: the body is held at the surface (ModelFigure.tsx, SWIM_SINK). */
export const SWIM_DEPTH = 1.2;
/** How far below the surface the feet hang while swimming. */
export const SWIM_SINK = 1.15;
/** A hop shorter than this lands without a stagger; the landing itself lasts LAND_SEC. */
const LAND_AFTER = 0.35;
export const LAND_SEC = 0.35;
/** Picking something up: the library's pick-up, over its own length. */
export const LIFT_SEC = 0.83;
/** A step off a ledge is not a jump: the in-air pose waits this long. */
const AIR_AFTER = 0.12;

export function actFor(i: ActInput): Act | null {
  if (i.depth > SWIM_DEPTH) return { clip: i.speed > 0.4 ? 'Swim' : 'Tread', t: i.clock, loop: true };
  if (!i.grounded && i.airFor > AIR_AFTER) return { clip: 'JumpAir', t: i.airFor, loop: true };
  // The landing's first part, a little quicker than the library's: you are back in control at once.
  if (i.grounded && i.lastAir > LAND_AFTER && i.sinceLanded < LAND_SEC) return { clip: 'JumpLand', t: i.sinceLanded * 1.6, loop: false };
  if (i.speed > 0.4) return null;
  if (i.busy === 'gather') return { clip: 'Kneel', t: i.busyFor, loop: true };
  if (i.busy === 'talk') return { clip: 'Talk', t: i.busyFor, loop: true };
  if (i.busy === 'lift' && i.busyFor < LIFT_SEC) return { clip: 'Lift', t: i.busyFor, loop: false };
  return null;
}
