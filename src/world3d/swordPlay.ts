import type { Move } from './moves';
import type { Act } from './playerActs';
import { inHand, swordAway, type Sword } from './sword';
import { clipSec, CUTS, DEFAULT_TIMING, eventSec, finishHold, hasClip, moonClip, RECOVERS, type SwordClip, type Timing } from './swordClips';

/**
 * What a swordsman's body is doing, frame by frame: which clip plays and how far into it, for the
 * whole body or the upper body over the legs' own walk. Pure, so it can be tested; the figure plays
 * it (swordDriver.ts).
 *
 * - A fighting move plays its clip from its start; a cut of the combo then holds its finish a moment
 *   (the next cut starts from it) and goes back to ready by its own clip.
 * - Out of a fight the sword's state chooses: the draw, the sheathe, the ready stance, or the old
 *   idle, walk and run with the sword at the belt.
 * - Walking or running during anything but a roll or a lunge, the legs walk and the upper body does
 *   the sword's work.
 */

/** The model's own clips, by what they are for (playerModel.ts, pickClips), named here by role. */
export type OldClip = 'idle' | 'walk' | 'run' | 'dodge' | 'flinch' | 'cast';

export interface Layer {
  /** A sword clip, a plain one the driver finds by role, or one played by name (playerActs.ts). */
  clip: SwordClip | OldClip | ActClip;
  /** Seconds into the clip. For the old locomotion clips, the driver keeps its own phase instead. */
  t: number;
  /** Wrapped round the clip's length (an act that loops: swimming, talking). */
  loop?: boolean;
}

/** The clips played by name for what the body does beyond walking and fighting (playerActs.ts). */
export type ActClip = 'JumpAir' | 'JumpLand' | 'Swim' | 'Tread' | 'Kneel' | 'Lift' | 'Talk';

export interface Want {
  /** The whole body, or the upper body when `legs` is set. */
  body: Layer;
  /** The legs, walking or running under the upper body; absent for the whole body. */
  legs?: 'walk' | 'run';
  /** Changes when the picture changes: a new move, a new clip. The driver crossfades on a change. */
  key: string;
  /** How long that crossfade takes. */
  fade: number;
  /** The sword is in the hand (else on the belt). */
  held: boolean;
}

export interface Guarding {
  /** Holding the guard now, and since when (the walk's clock). */
  up: boolean;
  since: number;
  /** When the guard was last let go. */
  endedAt: number;
}

export interface PlayInput {
  sword: Sword;
  move: Move | null;
  /** How fast the figure is going over the ground. */
  speed: number;
  riding: boolean;
  guard: Guarding;
  clock: number;
  /** Jumping, swimming, gathering, talking (playerActs.ts, actFor): with the sword at the belt only. */
  act?: Act | null;
  /** The figure's own sword timing (swordClips.ts, timingFor); the shared one when absent. */
  timing?: Timing;
}

/** Faster than this is walking; faster than RUN_SPEED is running (playerModel.ts, clipFor). */
export const WALK_SPEED = 0.4;
export const RUN_SPEED = 7;

/** How long a strike of the combo lasts in all: its cut, its finish held, its way back. */
export function strikeSec(combo: number, fromSheath: boolean, T: Timing = DEFAULT_TIMING): number {
  const n = combo % CUTS.length;
  const cut: SwordClip = fromSheath && n === 0 ? 'SwordDrawCut' : CUTS[n];
  return clipSec(cut, T) + finishHold(T) + clipSec(RECOVERS[n], T);
}

/** A cut's pieces, for a strike `e` seconds in: the cut, its held finish, then its way back. */
function strikeLayer(combo: number, fromSheath: boolean, e: number, T: Timing): Layer {
  const n = combo % CUTS.length;
  const cut: SwordClip = fromSheath && n === 0 ? 'SwordDrawCut' : CUTS[n];
  const d = clipSec(cut, T);
  const hold = finishHold(T);
  if (e < d + hold) return { clip: cut, t: Math.min(e, d) };
  return { clip: RECOVERS[n], t: Math.min(e - d - hold, clipSec(RECOVERS[n], T)) };
}

/** The arts some models have a clip of their own for: played whole, from its start. */
const ART_CLIP: Partial<Record<string, SwordClip>> = { plum: 'SwordPlum', flowing: 'SwordFlowing', myriad: 'SwordMyriad' };

/** The layer for a fighting move `e` seconds in, and whether the legs may walk under it. */
function moveLayer(m: Move, e: number, T: Timing): { layer: Layer; walkable: boolean } {
  const k = m.total > 0 ? Math.min(1, e / m.total) : 1;
  switch (m.kind) {
    case 'strike':
      return { layer: strikeLayer(m.combo, !!m.fromSheath, e, T), walkable: true };
    case 'heavy':
      // The burst is the chop, laid on harder (its own sweep of light, CombatFx.tsx).
      return { layer: strikeLayer(0, !!m.fromSheath, e, T), walkable: true };
    case 'cast': {
      const own = m.form ? ART_CLIP[m.form] : undefined;
      if (own && hasClip(own, T)) return { layer: { clip: own, t: Math.min(e, clipSec(own, T)) }, walkable: true };
      switch (m.form) {
        case 'thrust':
          return { layer: { clip: 'SwordThrust', t: e }, walkable: false };
        case 'crescent': {
          const clip = moonClip(!!m.fromSheath);
          return { layer: { clip, t: e }, walkable: false };
        }
        case 'plum': {
          // Five quick points: the thrust of the combo, five times over in the move's time.
          const d = clipSec('SwordCut4', T);
          return { layer: { clip: 'SwordCut4', t: ((k * 5) % 1) * d }, walkable: true };
        }
        case 'flowing':
          return { layer: { clip: 'SwordCut2', t: k * clipSec('SwordCut2', T) }, walkable: true };
        default:
          return { layer: { clip: 'cast', t: k }, walkable: true };
      }
    }
    case 'parry':
      return { layer: { clip: 'SwordParry', t: e }, walkable: true };
    case 'riposte':
      return { layer: { clip: 'SwordRiposte', t: e }, walkable: true };
    case 'dodge':
      return { layer: { clip: 'dodge', t: k }, walkable: false };
    case 'flinch':
      return { layer: { clip: 'flinch', t: k }, walkable: true };
  }
}

/**
 * How long after a move begins its blade gets where it is going (its clip's `hit`): when its trail
 * or its light is drawn. 0 for a move with no such moment.
 */
export function hitAfter(m: Move | null, T: Timing = DEFAULT_TIMING): number {
  if (!m) return 0;
  const cutOf = (combo: number): SwordClip => (m.fromSheath && combo % CUTS.length === 0 ? 'SwordDrawCut' : CUTS[combo % CUTS.length]);
  switch (m.kind) {
    case 'strike':
      return eventSec(cutOf(m.combo), 'hit', 0, T);
    case 'heavy':
      return eventSec(cutOf(0), 'hit', 0, T);
    case 'riposte':
      return eventSec('SwordRiposte', 'hit', 0, T);
    case 'cast':
      if (m.form === 'thrust') return eventSec('SwordThrust', 'hit', 0, T);
      if (m.form === 'crescent') return eventSec(moonClip(!!m.fromSheath), 'hit', 0, T);
      return 0;
    default:
      return 0;
  }
}

/**
 * A figure indoors (RoomMode.tsx): the sword in its scabbard, no guard, no fighting move. Everything
 * the model reads each frame is here, so a room cannot leave one out: a missing guard once threw on
 * every frame, and nobody could walk in the cave abode or any building (Dammian and Kyrie, 2026-12-06).
 */
export function figureAtRest(): { riding: null; move: null; striking: 0; sword: Sword; guard: Guarding; clock: 0; busy: null; busySince: 0 } {
  return { riding: null, move: null, striking: 0, sword: swordAway(), guard: { up: false, since: -Infinity, endedAt: -Infinity }, clock: 0, busy: null, busySince: 0 };
}

/** What to play now. */
export function swordWant(i: PlayInput): Want {
  const T = i.timing ?? DEFAULT_TIMING;
  const held = inHand(i.sword, T);
  const gait: 'walk' | 'run' | undefined = i.riding || i.speed <= WALK_SPEED ? undefined : i.speed > RUN_SPEED ? 'run' : 'walk';
  if (i.move && !i.riding) {
    const e = i.move.total - i.move.left;
    const { layer, walkable } = moveLayer(i.move, e, T);
    return { body: layer, legs: walkable ? gait : undefined, key: `move${i.move.seq}:${layer.clip}`, fade: layer.t < 0.02 && e < 0.05 ? 0.06 : 0.08, held };
  }
  if (i.guard.up && held) {
    return { body: { clip: 'SwordGuard', t: Math.min(i.clock - i.guard.since, clipSec('SwordGuard', T)) }, legs: gait, key: `guard${i.guard.since}`, fade: 0.06, held };
  }
  const sinceGuard = i.clock - i.guard.endedAt;
  if (held && i.sword.state === 'drawn' && sinceGuard >= 0 && sinceGuard < clipSec('SwordGuardEnd', T)) {
    return { body: { clip: 'SwordGuardEnd', t: sinceGuard }, legs: gait, key: `guardEnd${i.guard.endedAt}`, fade: 0.06, held };
  }
  const s = i.sword;
  if (s.state === 'drawing' && !i.riding) {
    return { body: { clip: 'SwordDraw', t: s.t }, legs: gait, key: 'draw', fade: 0.15, held };
  }
  if (s.state === 'sheathing' && !i.riding) {
    return { body: { clip: 'SwordSheathe', t: s.t }, legs: gait, key: 'sheathe', fade: 0.12, held };
  }
  if (held && !i.riding) {
    const d = clipSec('SwordReady', T);
    return { body: { clip: 'SwordReady', t: i.clock % d }, legs: gait, key: 'ready', fade: 0.18, held };
  }
  if (i.act && !i.riding) {
    return { body: { clip: i.act.clip as ActClip, t: i.act.t, loop: i.act.loop }, key: `act:${i.act.clip}`, fade: i.act.clip === 'JumpLand' ? 0.08 : 0.2, held };
  }
  const loco: OldClip = gait ?? 'idle';
  return { body: { clip: loco, t: 0 }, key: loco, fade: 0.18, held };
}
