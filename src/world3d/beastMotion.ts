import { ALERT_SEC, type FoeMode } from './herd';

/**
 * How a beast's model moves in the hunt (docs/SPEC.md (M19), M19.6; Roadmap stage 1).
 *
 * The beasts' models are made standing still: Mixamo only rigs people, so a wolf or a spider has no
 * bones (art/OTHER-ART-PROMPTS.txt). The game moves them itself, the way a puppeteer moves a carved
 * figure: it breathes, its stride bobs and rocks it, it rears back as it winds up, lunges as the
 * blow comes down, and topples when it dies. A rigged model (a cultivator, a revenant) plays its
 * own clips instead and takes only the lunge and the fall from here.
 *
 * Everything is in the beast's own frame, scaled to its height, so a rabbit and a god's corpse move
 * alike at their own sizes.
 */

export interface BeastPose {
  /** Up from the ground, in metres. */
  bob: number;
  /** Forward along its facing, in metres: back as it rears, forward as it lunges. */
  lean: number;
  /** Nose up (negative) or down (positive), in radians. */
  pitch: number;
  /** Side to side, in radians: the rock of a stride. */
  roll: number;
  /** Height over width: above 1 it draws itself up, below 1 it settles. */
  squash: number;
  /** Over onto its side as it dies, in radians. */
  tip: number;
}

/**
 * Creatures that float or fly, and how high above the ground they hang, as a share of their height.
 * A model stands on its lowest point; a ghost standing on the hem of its robe looks wrong.
 */
export const HOVER: Record<string, number> = {
  flameWisp: 0.5,
  fenLight: 0.5,
  highlandVulture: 0.45,
  soulMoth: 0.6,
  thunderEagle: 0.45,
  iceWraith: 0.3,
  wailingGhost: 0.3,
  ghostKing: 0.25,
  godbloodWraith: 0.3,
};

/** Up from the ground for a creature that hovers: its height there, drifting slowly up and down. */
export function hoverLift(monsterId: string, height: number, t: number): number {
  const share = HOVER[monsterId];
  return share ? height * (share + 0.06 * Math.sin(t * 1.6)) : 0;
}

/** How long the lunge after a wind-up lasts. */
export const LUNGE_SEC = 0.35;

const MOVING: FoeMode[] = ['roam', 'chase', 'flee', 'home'];

/**
 * The pose for this moment. `age` is how long it has been in this mode, `speed` how fast it is going
 * (metres a second), `windup` how far through a wind-up it is (0 to 1), `falling` how far through
 * dying it still has to go (1 alive, 0 gone), and `t` a clock for breathing and stride.
 */
export function beastPose(o: { mode: FoeMode; age: number; speed: number; windup: number; falling: number; t: number; height: number; alert?: boolean }): BeastPose {
  const h = o.height;
  const pose: BeastPose = { bob: 0, lean: 0, pitch: 0, roll: 0, squash: 1 + 0.025 * Math.sin(o.t * 2.2), tip: 0 };

  if (o.mode === 'dead') {
    pose.tip = (1 - o.falling) * (Math.PI / 2);
    pose.squash = 1;
    return pose;
  }

  if (MOVING.includes(o.mode) && o.speed > 0.3) {
    // Faster feet take more strides a second; a big beast's stride is slower and longer.
    const stride = (4 + o.speed * 1.2) / Math.max(1, h / 2);
    const s = Math.sin(o.t * stride);
    pose.bob = Math.abs(s) * 0.05 * h;
    pose.roll = s * 0.05;
    pose.pitch = o.mode === 'chase' ? 0.06 : 0;
  }

  // Having just seen you: it draws itself up, head back, and roars, then drops to come on.
  if (o.alert) {
    const k = Math.sin(Math.min(1, o.age / ALERT_SEC) * Math.PI);
    pose.pitch = -0.28 * k;
    pose.bob = 0.06 * h * k;
    pose.squash = 1 + 0.1 * k;
  }

  if (o.mode === 'windup') {
    const w = Math.max(0, Math.min(1, o.windup));
    pose.pitch = -0.22 * w;
    pose.lean = -0.12 * h * w;
    pose.squash = 1 + 0.08 * w;
  }

  if (o.mode === 'recover' && o.age < LUNGE_SEC) {
    const k = Math.sin((o.age / LUNGE_SEC) * Math.PI);
    pose.lean = 0.3 * h * k;
    pose.pitch = 0.18 * k;
    pose.squash = 1 - 0.05 * k;
  }

  return pose;
}

/** How long a rigged monster takes to fall, its flinch, and which of them strike with an art. */
export const DIE_SEC = 1.7;
export const FLINCH_SEC = 0.45;
const CASTERS = new Set(['jungleShaman', 'demonicElder', 'ashenCultivator', 'counterfeitImmortal', 'failedAscendant']);

/**
 * What a rigged monster plays now beyond walking and standing (its clips, art/models/monsters):
 * its fall, its blow (a heavy one for a king, an art for a caster), its roar on first seeing you,
 * or a flinch when struck. Null: just its walk.
 */
export function rigAct(o: { mode: FoeMode; age: number; alert: boolean; struckAgo: number }): 'die' | 'strike' | 'roar' | 'flinch' | null {
  if (o.mode === 'dead') return 'die';
  if (o.mode === 'windup' || (o.mode === 'recover' && o.age < LUNGE_SEC)) return 'strike';
  if (o.alert) return 'roar';
  if (o.struckAgo < FLINCH_SEC) return 'flinch';
  return null;
}

/** Which of its clips a rigged monster strikes with. */
export function strikeClip(clips: { strike: string | null; heavy: string | null; cast: string | null }, monsterId: string, king: boolean): string | null {
  if (CASTERS.has(monsterId)) return clips.cast ?? clips.strike;
  if (king) return clips.heavy ?? clips.strike;
  return clips.strike;
}

/** Whether it is standing its ground roaring, having just seen you (herd.ts, ALERT_SEC). */
export function alerted(mode: FoeMode, from: FoeMode | null, age: number): boolean {
  return mode === 'chase' && from === 'roam' && age < ALERT_SEC;
}
