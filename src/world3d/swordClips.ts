import timing from './swordClips.json';

/**
 * The sword clips the swordsmen's models carry, and when things happen in them, in seconds. Made
 * in Blender with the models (scripts/blender/swordplay/build.py writes swordClips.json beside
 * this), so the game and the clips cannot disagree about when the hand takes the hilt.
 *
 * - SwordDraw: a glance to the hilt, the hand across and closed on it, a beat, the blade out along
 *   the scabbard's line, then the ready stance. `grip`: the frame the hand holds the hilt, when the
 *   sword goes from the belt to the hand.
 * - SwordSheathe: the point to the mouth, home along the line, a beat, the hand lets go. `release`:
 *   seated, when the sword goes back to the belt.
 * - SwordDrawCut: a Strike from the sheath, the draw and the first cut in one.
 * - SwordCut1..4 (Four Currents Sword: chop, horizontal, rising, thrust), each from the last one's
 *   finish, and SwordRecover1..4 from each finish back to ready.
 * - SwordMoon (from the sheath) and SwordMoonDrawn (from ready): Drawing Moon's sweep.
 * - SwordThrust: Cloud-Piercing Thrust; the figure travels between `lunge_from` and `lunge_to`.
 * - SwordGuard, SwordGuardEnd, SwordParry, SwordRiposte: Returning Mirror.
 * - SwordReady: the ready stance, a loop.
 *
 * Damage never waits on any of this: a blow is rolled the moment it is asked for (WalkMode.tsx).
 * These times only place the sword and the trails.
 */

export type SwordClip =
  | 'SwordDraw' | 'SwordSheathe' | 'SwordReady' | 'SwordDrawCut'
  | 'SwordCut1' | 'SwordCut2' | 'SwordCut3' | 'SwordCut4'
  | 'SwordRecover1' | 'SwordRecover2' | 'SwordRecover3' | 'SwordRecover4'
  | 'SwordMoon' | 'SwordMoonDrawn' | 'SwordMoonSlant' | 'SwordMoonSlantDrawn'
  | 'SwordThrust' | 'SwordGuard' | 'SwordGuardEnd' | 'SwordParry' | 'SwordRiposte';

type Timing = { fps: number; clips: Record<string, { frames: number; seconds: number } & Record<string, number>> };
const T = timing as Timing;

/** How long a clip lasts, in seconds. */
export function clipSec(clip: SwordClip): number {
  return T.clips[clip]?.seconds ?? 0.5;
}

/** When something happens in a clip (grip, release, hit, ...), in seconds, or `fallback`. */
export function eventSec(clip: SwordClip, event: string, fallback = 0): number {
  const f = T.clips[clip]?.[event];
  return typeof f === 'number' ? f / T.fps : fallback;
}

/** The combo's cuts and their ways back, in order. */
export const CUTS: SwordClip[] = ['SwordCut1', 'SwordCut2', 'SwordCut3', 'SwordCut4'];
export const RECOVERS: SwordClip[] = ['SwordRecover1', 'SwordRecover2', 'SwordRecover3', 'SwordRecover4'];

/** How long a cut's finish is held before it goes back to ready: the next cut starts from it. */
export const FINISH_HOLD = 0.3;

/**
 * Drawing Moon's sweep: level or slanted (rising a little from left to right). Both are in the
 * models. Slanted, because the walk's camera sits behind and a little above: a level arc is seen
 * almost edge-on from there and reads as a line, a slanted one shows its curve.
 */
export const MOON_SLANT = true;
export const moonClip = (fromSheath: boolean): SwordClip =>
  MOON_SLANT ? (fromSheath ? 'SwordMoonSlant' : 'SwordMoonSlantDrawn') : fromSheath ? 'SwordMoon' : 'SwordMoonDrawn';

/** Every clip a model needs before the game plays its sword clips rather than the old ones. */
export const NEEDED: SwordClip[] = ['SwordDraw', 'SwordSheathe', 'SwordReady', 'SwordDrawCut', ...CUTS, ...RECOVERS, 'SwordMoon', 'SwordMoonDrawn', 'SwordThrust', 'SwordGuard', 'SwordGuardEnd', 'SwordParry', 'SwordRiposte'];
