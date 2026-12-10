import timing from './swordClips.json';
import playerFemaleTiming from './swordClipsPlayerFemale.json';
import playerMaleTiming from './swordClipsPlayerMale.json';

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
 * - SwordPlum, SwordFlowing, SwordMyriad (only some models): Plum Blossom Sword, Flowing Water
 *   Sword and Ten Thousand Swords Return to One as clips of their own, cuts in a row, each landing
 *   at `hit1`, `hit2`, ... A model without them plays those arts as it always has.
 *
 * Each model has its timing. Most share swordClips.json (made by build.py); the male
 * and female players are made from the owner's own Mixamo clips (scripts/blender/swordplay/mixamo_clips.py
 * and mixamo_timing.py write swordClipsPlayerMale.json and swordClipsPlayerFemale.json), so their
 * clips are timed by those files. Hers stands ready in her own Mixamo sword idle.
 *
 * Damage never waits on any of this: a blow is rolled the moment it is asked for (WalkMode.tsx).
 * These times only place the sword and the trails.
 */

export type SwordClip =
  | 'SwordDraw' | 'SwordSheathe' | 'SwordReady' | 'SwordDrawCut'
  | 'SwordCut1' | 'SwordCut2' | 'SwordCut3' | 'SwordCut4'
  | 'SwordRecover1' | 'SwordRecover2' | 'SwordRecover3' | 'SwordRecover4'
  | 'SwordMoon' | 'SwordMoonDrawn' | 'SwordMoonSlant' | 'SwordMoonSlantDrawn'
  | 'SwordThrust' | 'SwordGuard' | 'SwordGuardEnd' | 'SwordParry' | 'SwordRiposte'
  | 'SwordPlum' | 'SwordFlowing' | 'SwordMyriad';

/**
 * One model's sword timing. `finishHold`: how long a cut's finish is held before its way back
 * (FINISH_HOLD when absent); a model whose cuts run on into their follow-through holds none.
 * `hang`: how the sheathed sword hangs, tip down (the default) or level. The male player's is level:
 * his draw takes the hilt with the blade level, and the belt holds it as his hand finds it, so the
 * sword leaves the belt without a jump (the owner's choice, 2026-12-09).
 */
export type Timing = { fps: number; finishHold?: number; hang?: 'down' | 'level'; clips: Record<string, { frames: number; seconds: number } & Record<string, number>> };

/** The timing every swordsman's model shares unless it has its own. */
export const DEFAULT_TIMING = timing as Timing;

const BY_MODEL: Record<string, Timing> = {
  'player-male': { ...(playerMaleTiming as Timing), finishHold: 0, hang: 'level' },
  'player-female': { ...(playerFemaleTiming as Timing), finishHold: 0, hang: 'level' },
};

/** A model's sword timing, by its file's name (player-male, discipleFemale, ...). */
export function timingFor(model: string | null | undefined): Timing {
  return (model && BY_MODEL[model]) || DEFAULT_TIMING;
}

/** How long a clip lasts, in seconds. */
export function clipSec(clip: SwordClip, T: Timing = DEFAULT_TIMING): number {
  return T.clips[clip]?.seconds ?? 0.5;
}

/** When something happens in a clip (grip, release, hit, ...), in seconds, or `fallback`. */
export function eventSec(clip: SwordClip, event: string, fallback = 0, T: Timing = DEFAULT_TIMING): number {
  const f = T.clips[clip]?.[event];
  return typeof f === 'number' ? f / T.fps : fallback;
}

/** Whether a model has a clip at all (the arts' own clips are only in some). */
export function hasClip(clip: SwordClip, T: Timing = DEFAULT_TIMING): boolean {
  return !!T.clips[clip];
}

/** The times a clip's blade lands (`hit1`, `hit2`, ...), in seconds. */
export function hitsSec(clip: SwordClip, T: Timing = DEFAULT_TIMING): number[] {
  const out: number[] = [];
  for (let i = 1; typeof T.clips[clip]?.[`hit${i}`] === 'number'; i++) out.push(T.clips[clip][`hit${i}`] / T.fps);
  return out;
}

/** The combo's cuts and their ways back, in order. */
export const CUTS: SwordClip[] = ['SwordCut1', 'SwordCut2', 'SwordCut3', 'SwordCut4'];
export const RECOVERS: SwordClip[] = ['SwordRecover1', 'SwordRecover2', 'SwordRecover3', 'SwordRecover4'];

/** How long a cut's finish is held before it goes back to ready: the next cut starts from it. */
export const FINISH_HOLD = 0.3;
export const finishHold = (T: Timing = DEFAULT_TIMING): number => T.finishHold ?? FINISH_HOLD;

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
