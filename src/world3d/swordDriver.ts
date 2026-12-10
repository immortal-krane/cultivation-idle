import * as THREE from 'three';
import type { Loaded } from './riggedModel';
import { NEEDED } from './swordClips';
import type { OldClip, Want } from './swordPlay';
import type { Gear } from './swordGear';

/**
 * Plays a swordsman's clips (swordPlay.ts says which) and puts the jian on the belt or in the hand.
 *
 * Every clip is set by hand each frame, at the time swordPlay asks for: the draw is where the
 * sword's state says it is, a cut where its move is. A change crossfades over the time the Want
 * gives. Walking under a sword clip plays the clip on the upper body and the walk on the legs.
 *
 * The sword is placed on the SwordHand socket while it is held and on SwordHip otherwise, the same
 * frames the model's clips were made with, so it is never in two places. Where a sheathe lets go a
 * little short of the seat (about 10 cm on the male player's), the blade slides the rest of the way
 * home over SEAT_SEC instead of hopping there (2026-12-09).
 * While an old clip that knows nothing of swords plays (a roll, a flinch) and the sword is held, the
 * fingers are closed round it as the ready stance closes them.
 */

const LOWER = /^(Hips|(Left|Right)(UpLeg|Leg|Foot|ToeBase))\./;
/** How long the blade takes to slide from where the hand let it go to its seat in the scabbard. */
export const SEAT_SEC = 0.15;
const FINGERS = /^(Right|Left)((Index|Middle|Ring|Pinky)[123]|Thumb[12])\.quaternion$/;

type Part = 'full' | 'upper' | 'lower';
interface Active {
  action: THREE.AnimationAction;
  t: number;
  w: number;
}

export class SwordRig {
  private readonly actions = new Map<string, THREE.AnimationAction>();
  private readonly mixer: THREE.AnimationMixer;
  private cur: { key: string; layers: { name: string; part: Part; t: number }[] } | null = null;
  private prev: { key: string; layers: { name: string; part: Part; t: number }[] } | null = null;
  private fade = { t: 1, total: 0.1 };
  private phase = 0;
  private gait: string | null = null;
  private dt = 0;
  private wasHeld = false;
  /** The blade's last place in the hand, and how much of its slide home is left (seconds). */
  private readonly seat = { left: 0, pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
  private readonly grip: { bone: THREE.Object3D; q: THREE.Quaternion }[] = [];
  private readonly hand: THREE.Object3D;
  private readonly hip: THREE.Object3D;
  private readonly jian: THREE.Object3D | null;
  private readonly scabbard: THREE.Object3D | null;
  readonly gear: THREE.Group = new THREE.Group();

  /** Whether a loaded model is a swordsman: both sockets and every sword clip. */
  static fits(loaded: Loaded): boolean {
    return !!loaded.root.getObjectByName('SwordHand') && !!loaded.root.getObjectByName('SwordHip') && NEEDED.every((c) => loaded.actions[c]);
  }

  private readonly loaded: Loaded;

  constructor(loaded: Loaded, gear: Gear | null) {
    this.loaded = loaded;
    this.mixer = loaded.mixer;
    this.hand = loaded.root.getObjectByName('SwordHand')!;
    this.hip = loaded.root.getObjectByName('SwordHip')!;
    for (const [name, action] of Object.entries(loaded.actions)) {
      const clip = action.getClip();
      this.actions.set(`${name}|full`, action);
      this.actions.set(`${name}|upper`, this.mixer.clipAction(new THREE.AnimationClip(`${name}|upper`, clip.duration, clip.tracks.filter((t) => !LOWER.test(t.name)))));
      this.actions.set(`${name}|lower`, this.mixer.clipAction(new THREE.AnimationClip(`${name}|lower`, clip.duration, clip.tracks.filter((t) => LOWER.test(t.name)))));
    }
    for (const a of this.actions.values()) {
      a.setLoop(THREE.LoopRepeat, Infinity);
      a.stop();
    }
    // The ready stance's fingers: how a hand holds the grip.
    const ready = loaded.actions.SwordReady?.getClip();
    for (const tr of ready?.tracks ?? []) {
      if (!FINGERS.test(tr.name) || !tr.name.startsWith('Right')) continue;
      const bone = loaded.root.getObjectByName(tr.name.split('.')[0]);
      if (bone) this.grip.push({ bone, q: new THREE.Quaternion().fromArray(tr.values as unknown as number[], 0) });
    }
    this.jian = gear ? gear.jian.clone(true) : null;
    this.scabbard = gear ? gear.scabbard.clone(true) : null;
    if (this.jian) this.gear.add(this.jian);
    if (this.scabbard) this.gear.add(this.scabbard);
    // Development and test builds: lets a test page read which clip the figure is playing.
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') {
      const w = window as unknown as { __swordRigs?: SwordRig[] };
      (w.__swordRigs ??= []).push(this);
    }
  }

  /** The clips posing the body now (for development checks). */
  get handAt(): THREE.Vector3 {
    return this.hand.getWorldPosition(new THREE.Vector3());
  }

  get playing(): string[] {
    return this.cur ? this.cur.layers.map((l) => `${l.name}:${l.part}`) : [];
  }

  private oldName(role: OldClip): string | null {
    const c = this.loaded.clips;
    return { idle: c.idle, walk: c.walk, run: c.run, dodge: c.dodge, flinch: c.flinch, cast: c.cast ?? c.strike }[role] ?? null;
  }

  private layersFor(want: Want, speed: number, dt: number) {
    const out: { name: string; part: Part; t: number }[] = [];
    const named = (clip: string, t: number, part: Part, loop = false) => {
      const old = ['idle', 'walk', 'run', 'dodge', 'flinch', 'cast'].includes(clip);
      const name = old ? this.oldName(clip as OldClip) : clip;
      if (!name || !this.actions.has(`${name}|full`)) return;
      const d = this.actions.get(`${name}|full`)!.getClip().duration;
      let time = t;
      if (clip === 'idle' || clip === 'walk' || clip === 'run') time = this.locoTime(name, clip, speed, dt) % d;
      else if (clip === 'dodge' || clip === 'flinch' || clip === 'cast') time = t * d;
      else if (loop) time = t % d;
      out.push({ name, part, t: Math.max(0, Math.min(time, d - 1e-4)) });
    };
    if (want.legs) {
      named(want.body.clip, want.body.t, 'upper', want.body.loop);
      named(want.legs, 0, 'lower');
    } else named(want.body.clip, want.body.t, 'full', want.body.loop);
    return out;
  }

  /** The walk's and run's own phase, kept going across changes so the steps do not restart. */
  private locoTime(name: string, role: string, speed: number, dt: number): number {
    if (this.gait !== name) this.gait = name;
    const rate = role === 'run' ? Math.min(1.4, speed / 10) : role === 'walk' ? Math.max(0.6, Math.min(1.5, speed / 5)) : 1;
    this.phase += dt * rate;
    return this.phase;
  }

  /** Poses the body for `want`, `dt` seconds on (0 holds still). */
  play(want: Want, speed: number, dt: number) {
    this.dt = dt;
    const layers = this.layersFor(want, speed, dt);
    if (!this.cur || this.cur.key !== want.key) {
      this.prev = this.cur;
      this.fade = { t: 0, total: Math.max(0.01, want.fade) };
    }
    this.cur = { key: want.key, layers };
    this.fade.t = Math.min(this.fade.total, this.fade.t + dt);
    const k = this.prev ? this.fade.t / this.fade.total : 1;
    if (k >= 1) this.prev = null;
    const on = new Map<THREE.AnimationAction, Active>();
    const add = (set: typeof layers, w: number) => {
      for (const l of set) {
        const a = this.actions.get(`${l.name}|${l.part}`)!;
        const was = on.get(a);
        on.set(a, { action: a, t: l.t, w: (was?.w ?? 0) + w });
      }
    };
    if (this.prev) add(this.prev.layers, 1 - k);
    add(layers, k);
    for (const a of this.actions.values()) {
      const it = on.get(a);
      if (!it) {
        if (a.isRunning() || a.enabled) a.stop();
        continue;
      }
      if (!a.isRunning()) a.play();
      a.enabled = true;
      a.paused = true;
      a.time = it.t;
      a.setEffectiveTimeScale(1);
      a.setEffectiveWeight(it.w);
    }
    this.mixer.update(0);
    // An old clip with the sword in the hand: the fingers hold it.
    if (want.held && !want.body.clip.startsWith('Sword')) for (const g of this.grip) g.bone.quaternion.copy(g.q);
  }

  /** The jian on the hand or the belt, the scabbard on the belt; hidden together when `shown` is false. */
  place(held: boolean, shown: boolean) {
    if (!this.jian || !this.scabbard) return;
    this.jian.visible = shown;
    this.scabbard.visible = shown;
    if (!shown) return;
    this.loaded.root.updateMatrixWorld(true);
    // The sockets' frames, without the armature's 0.01 scale: the gear is in the figure's metres,
    // drawn at the figure's own scale.
    this.loaded.root.getWorldScale(scale);
    // Let go: the slide home starts from where the hand last held it.
    if (this.wasHeld && !held) {
      this.seat.left = SEAT_SEC;
      this.seat.pos.copy(this.jian.position);
      this.seat.quat.copy(this.jian.quaternion);
    } else if (held) this.seat.left = 0;
    this.wasHeld = held;
    // Placed in the world, whatever the gear group hangs from.
    this.gear.updateWorldMatrix(true, false);
    inv.copy(this.gear.matrixWorld).invert();
    for (const [obj, bone] of [[this.jian, held ? this.hand : this.hip], [this.scabbard, this.hip]] as const) {
      bone.matrixWorld.decompose(pos, quat, tmp);
      quat.multiply(UPRIGHT);
      m.compose(pos, quat, scale).premultiply(inv);
      m.decompose(obj.position, obj.quaternion, obj.scale);
    }
    if (this.seat.left > 0) {
      const k = 1 - this.seat.left / SEAT_SEC;
      const e = k * k * (3 - 2 * k);
      this.jian.position.lerpVectors(this.seat.pos, this.jian.position, e);
      // The seat's turn copied out first: slerpQuaternions writes its target before reading its second.
      this.jian.quaternion.copy(seatQuat.copy(this.seat.quat).slerp(this.jian.quaternion, e));
      this.seat.left = Math.max(0, this.seat.left - this.dt);
    }
  }
}

/**
 * The sockets keep Blender's bone axes (the blade along +Y), but the gear's own files were turned
 * to glTF's Y-up on export, which lays the blade along -Z: a quarter turn about X puts it back.
 */
const UPRIGHT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
const pos = new THREE.Vector3();
const quat = new THREE.Quaternion();
const seatQuat = new THREE.Quaternion();
const tmp = new THREE.Vector3();
const scale = new THREE.Vector3();
const inv = new THREE.Matrix4();
const m = new THREE.Matrix4();
