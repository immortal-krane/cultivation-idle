import { cameraAt, clampOrbit, inside, startAt, step, type Ground, type Held, type Mover, type Orbit } from './controller';
import { COMBO_WINDOW, DODGE_COOLDOWN, DODGE_DIST, flinchable, FX_SEC, MOVE_SEC, type FxEvent, type Move, type MoveKind } from './moves';
import { WALK_RADIUS } from './terrain';
import { RIDE_PACE, seatHeight, type Ride } from './riding';
import { deckHeight, type Site } from './site';
import { HALF, heightAt, type Shaped } from './terrain';
import type { LandProfile } from './regions';
import { SHEATHED, swordAway, swordFight, swordStep, swordToggle, type Sword } from './sword';
import { FLOWING_SEC, FORM_LOOK, type FormId } from './swordForms';

/**
 * One walk through a region: the figure, the camera's orbit and the keys held, and the only things
 * allowed to change them. The scene calls `tick` each frame and draws what it finds; the keyboard
 * and mouse call `hold`, `turn` and `zoom`. The rules themselves are the pure functions in
 * controller.ts; this only keeps their state between frames.
 */
/** How much room a person takes up. */
export const PERSON_RADIUS = 0.35;
/** How long the figure's arm takes to swing through a strike. */
export const STRIKE_SWING = 0.3;

/** Where the figure stands at (x, z): on the ground, or on a deck above it (a pier over the water). */
export function standHeight(site: Site, x: number, z: number): number {
  let h = heightAt(site.land, x, z);
  for (const d of site.decks) {
    const c = Math.cos(d.rot);
    const s = Math.sin(d.rot);
    const lx = (x - d.x) * c - (z - d.z) * s;
    const lz = (x - d.x) * s + (z - d.z) * c;
    if (Math.abs(lx) <= d.hw && Math.abs(lz) <= d.hd) h = Math.max(h, deckHeight(d, lz));
  }
  return h;
}

/**
 * The ground's height, near enough, for everything but the figure you steer: the people, the
 * beasts and every drop of rain, which ask for it thousands of times a frame. Kept on a one-metre
 * grid, each point worked out the first time something stands near it and then remembered, and
 * blended between the four around. The land is the same all visit, so nothing ever needs redoing.
 * A storm was asking the exact height, rivers, roads and all, 2,600 times a frame.
 */
export function heightField(site: Site): (x: number, z: number) => number {
  const STEP = 1;
  const N = Math.ceil((HALF * 2) / STEP) + 1;
  const grid = new Float32Array(N * N).fill(Number.NaN);
  const at = (i: number, j: number) => {
    const k = j * N + i;
    let v = grid[k];
    if (Number.isNaN(v)) {
      v = standHeight(site, -HALF + i * STEP, -HALF + j * STEP);
      grid[k] = v;
    }
    return v;
  };
  return (x, z) => {
    const fx = (x + HALF) / STEP;
    const fz = (z + HALF) / STEP;
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return standHeight(site, x, z);
    const tx = fx - i;
    const tz = fz - j;
    const a = at(i, j) + (at(i + 1, j) - at(i, j)) * tx;
    const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * tx;
    return a + (b - a) * tz;
  };
}

export class Walker {
  readonly site: Site;
  readonly land: LandProfile & Shaped;
  readonly ground: Ground;
  mover: Mover;
  // Low and behind, so the far hills and the sky are in the picture, not only the grass.
  orbit: Orbit = { yaw: Math.PI, pitch: 0.16, distance: 8.5 };
  held: Held = { forward: 0, right: 0, sprint: false, jump: false };
  /** Where the people of the region stand this frame (PeopleScene): you walk round them, not through. */
  crowd: { x: number; z: number }[] = [];
  /** Where the monsters stand this frame (M19.6), each with how much room it takes. */
  beasts: { x: number; z: number; r: number }[] = [];
  /** Seconds left of a strike's swing, for the figure to draw (M19.6), and how many there have been. */
  striking = 0;
  swings = 0;
  /** The fighting move under way, if any (moves.ts): what the figure's body is doing. */
  move: Move | null = null;
  /** The last move begun, kept after it has played (for the checks, and anything that asks what you last did). */
  last: Move | null = null;
  private moves = 0;
  /** Seconds since the walk began. */
  clock = 0;
  /** Effects to draw (CombatFx.tsx), the newest last; each is dropped once it has played. */
  fx: FxEvent[] = [];
  private fxId = 0;
  private lastStrikeAt = -Infinity;
  private combo = 0;
  private dodgeReadyAt = 0;
  private dodgeDir = { x: 0, z: 0 };
  /** The beast you are riding (riding.ts), or null on foot. */
  riding: Ride | null = null;
  /** Something in the hunt is coming for you this frame (HuntScene): no time to stay in the saddle. */
  threatened = false;
  /** How many times you have been put down by a fight, for the walk to say so. */
  throws = 0;
  /** The sword you carry (sword.ts): at the hip, in the hand, or on its way between. */
  sword: Sword = SHEATHED;
  /** Until when your cuts trail water (Flowing Water Sword, swordForms.ts), on the walk's clock. */
  flowingUntil = -Infinity;
  /** A sword art's lunge under way: which way, how fast, and for how much longer. */
  private lunge: { x: number; z: number; speed: number; left: number } | null = null;
  /** Effects a form leaves a moment into its move (swordForms.ts, formFx), drawn when their time comes. */
  private later: { due: number; fx: Omit<FxEvent, 'id' | 'born' | 'y'> & { y: number } }[] = [];

  /** The ground's height near enough for the people, beasts and weather (heightField); the figure uses `ground`. */
  readonly rough: (x: number, z: number) => number;

  constructor(site: Site) {
    const land = site.land;
    this.site = site;
    this.land = land;
    this.ground = { height: (x, z) => standHeight(site, x, z), waterLevel: land.waterLevel, lava: land.lava, solids: site.solids };
    this.rough = heightField(site);
    // You arrive outside the town's south gate, facing up its street.
    this.mover = { ...startAt(this.ground, site.spawn.x, site.spawn.z), facing: site.spawn.facing };
    this.orbit = { ...this.orbit, yaw: site.spawn.facing };
  }

  /** Where the people stand this frame. */
  setCrowd(crowd: { x: number; z: number }[]) {
    this.crowd = crowd;
  }

  /** Where the monsters stand this frame. */
  setBeasts(beasts: { x: number; z: number; r: number }[]) {
    this.beasts = beasts;
  }

  /** Whether something in the hunt is coming for you this frame. */
  setThreatened(threatened: boolean) {
    this.threatened = threatened;
  }

  /** Up onto a beast, or down again. */
  mount(ride: Ride) {
    this.riding = ride;
  }

  dismount() {
    this.riding = null;
  }

  /**
   * A strike: turn to face what you are hitting, and swing. You fight on foot. Strikes in quick
   * succession run through the combo's three cuts.
   */
  strike(at: { x: number; z: number } | null) {
    this.combo = this.clock - this.lastStrikeAt <= COMBO_WINDOW ? (this.combo + 1) % 3 : 0;
    this.lastStrikeAt = this.clock;
    this.begin('strike', at);
  }

  /** A burst: the heavy blow. */
  heavy(at: { x: number; z: number } | null) {
    this.begin('heavy', at);
  }

  /**
   * An art from your belt, cast at what is in front of you (or at nothing, for one that needs
   * nothing). A sword art with a form of its own (swordForms.ts) plays it: a lunge, five points, a
   * flourish. `still` (Reduced motion): no lunge.
   */
  cast(at: { x: number; z: number } | null, form?: FormId, still = false) {
    this.begin('cast', at);
    if (!form || !this.move) return;
    this.move = { ...this.move, form };
    this.last = this.move;
    const look = FORM_LOOK[form];
    if (look.lunge > 0 && !still) {
      const f = this.mover.facing;
      this.lunge = { x: Math.sin(f), z: Math.cos(f), speed: look.lunge / 0.25, left: 0.25 };
    }
    if (form === 'flowing') this.flowingUntil = this.clock + FLOWING_SEC;
  }

  /** Your cuts trail water now (Flowing Water Sword). */
  get flowing(): boolean {
    return this.clock < this.flowingUntil;
  }

  /** An effect `after` seconds from now, at (x, z) and `y` above the ground there. */
  addFxLater(after: number, kind: FxEvent['kind'], x: number, z: number, y: number, facing: number, color: string) {
    if (after <= 0) this.addFx(kind, x, z, y, facing, color);
    else this.later.push({ due: this.clock + after, fx: { kind, x, z, y, facing, color, combo: 0 } });
  }

  /** Struck: a flinch, unless you are in the middle of something a blow does not stop. */
  flinch() {
    if (flinchable(this.move)) this.begin('flinch', null);
  }

  /** An effect at (x, z), `y` above the ground there, facing `facing`, to be drawn now. */
  addFx(kind: FxEvent['kind'], x: number, z: number, y: number, facing: number, color: string, combo = 0) {
    this.fx.push({ id: ++this.fxId, kind, x, y: this.ground.height(x, z) + y, z, facing, color, combo, born: this.clock });
  }

  /** Seconds until you can roll again. */
  dodgeWait(): number {
    return Math.max(0, this.dodgeReadyAt - this.clock);
  }

  /**
   * A roll: a quick dash the way you are pushing (or straight on, if you are not), during which a
   * blow misses you. Not while riding, and not again until it is ready. True if you rolled.
   */
  dodge(): boolean {
    if (this.riding || this.dodgeWait() > 0) return false;
    const pushing = this.held.forward !== 0 || this.held.right !== 0;
    // Pushing: the way the keys point, from the camera, as walking goes; otherwise, the way you face.
    const angle = pushing ? this.orbit.yaw + Math.atan2(-this.held.right, this.held.forward) : this.mover.facing;
    this.dodgeDir = { x: Math.sin(angle), z: Math.cos(angle) };
    this.dodgeReadyAt = this.clock + DODGE_COOLDOWN;
    this.begin('dodge', null);
    this.mover = { ...this.mover, facing: angle };
    return true;
  }

  /** In the middle of a roll: what lands on you now misses. */
  get dodging(): boolean {
    return this.move?.kind === 'dodge';
  }

  private begin(kind: MoveKind, at: { x: number; z: number } | null) {
    if (this.riding) this.dismount();
    this.moves++;
    this.move = { kind, left: MOVE_SEC[kind], total: MOVE_SEC[kind], seq: this.moves, combo: kind === 'strike' ? this.combo : 0 };
    this.last = this.move;
    if (kind === 'strike' || kind === 'heavy' || kind === 'cast') {
      this.striking = STRIKE_SWING;
      this.swings++;
      // A cut drawn from the scabbard is the draw itself: in the hand at once.
      this.sword = swordFight(this.sword);
    }
    if (at) this.mover = { ...this.mover, facing: Math.atan2(at.x - this.mover.x, at.z - this.mover.z) };
  }

  /** Back where you arrived, standing still: driven off by something in the wilds (M19.6). */
  home() {
    this.mover = { ...startAt(this.ground, this.site.spawn.x, this.site.spawn.z), facing: this.site.spawn.facing };
    this.orbit = { ...this.orbit, yaw: this.site.spawn.facing };
  }

  /** The Draw/Sheathe key. */
  toggleSword() {
    this.sword = swordToggle(this.sword);
  }

  /** Into a building: the sword is put away at once. */
  sheatheNow() {
    this.sword = swordAway();
  }

  hold(held: Held) {
    this.held = held;
  }

  turn(dYaw: number, dPitch = 0) {
    this.orbit = clampOrbit({ ...this.orbit, yaw: this.orbit.yaw + dYaw, pitch: this.orbit.pitch + dPitch });
  }

  zoom(factor: number) {
    this.orbit = clampOrbit({ ...this.orbit, distance: this.orbit.distance * factor });
  }

  /** One step of a roll: along its line, stopping at a wall, the region's edge or lava. */
  private roll(h: number) {
    const speed = DODGE_DIST / MOVE_SEC.dodge;
    const x = this.mover.x + this.dodgeDir.x * speed * h;
    const z = this.mover.z + this.dodgeDir.z * speed * h;
    const g = this.ground;
    const blocked = Math.hypot(x, z) > WALK_RADIUS || (g.solids && inside(x, z, g.solids, 0.4)) || (!!g.lava && g.height(x, z) < g.waterLevel);
    if (blocked) {
      this.mover = { ...this.mover, vx: 0, vz: 0 };
      return;
    }
    this.mover = { ...this.mover, x, z, y: g.height(x, z), vx: this.dodgeDir.x * speed, vz: this.dodgeDir.z * speed, grounded: true };
  }

  /** One step of a sword art's lunge: forward, stopping at a wall, the region's edge, water or lava. */
  private lungeStep(h: number) {
    const l = this.lunge!;
    l.left -= h;
    if (l.left <= 1e-6) this.lunge = null;
    const x = this.mover.x + l.x * l.speed * h;
    const z = this.mover.z + l.z * l.speed * h;
    const g = this.ground;
    const blocked = Math.hypot(x, z) > WALK_RADIUS || (g.solids && inside(x, z, g.solids, 0.4)) || g.height(x, z) < g.waterLevel;
    if (blocked) {
      this.lunge = null;
      return;
    }
    this.mover = { ...this.mover, x, z, y: g.height(x, z), vx: 0, vz: 0, grounded: true };
  }

  /** Out of anybody the figure has walked into, to the edge of the space they stand in. */
  private stepAround() {
    const others = [...this.crowd.map((c) => ({ ...c, r: PERSON_RADIUS })), ...this.beasts];
    for (const c of others) {
      const reach = c.r + 0.4;
      const dx = this.mover.x - c.x;
      const dz = this.mover.z - c.z;
      const d = Math.hypot(dx, dz);
      if (d >= reach || d < 1e-6) continue;
      this.mover = { ...this.mover, x: c.x + (dx / d) * reach, z: c.z + (dz / d) * reach };
    }
  }

  /**
   * Moves the figure `dt` seconds on, and says where the camera should be.
   *
   * A slow frame is walked in several short steps, so the figure covers the same ground at 15
   * frames a second as at 60 (clamping the step instead made it walk in slow motion on a slow
   * machine), and a very long one (a tab switched back to) counts as a quarter second at most.
   */
  tick(dt: number) {
    this.striking = Math.max(0, this.striking - dt);
    this.clock += dt;
    this.sword = swordStep(this.sword, Math.min(dt, 0.25), this.threatened);
    if (this.later.length) {
      const due = this.later.filter((l) => l.due <= this.clock);
      this.later = this.later.filter((l) => l.due > this.clock);
      for (const { fx } of due) this.addFx(fx.kind, fx.x, fx.z, fx.y, fx.facing, fx.color, fx.combo);
    }
    if (this.fx.length) this.fx = this.fx.filter((f) => this.clock - f.born < FX_SEC[f.kind]);
    // What is left of a roll is rolled before the move's time is counted down, so one long frame
    // (a slow machine) does not use up a roll that never moved you.
    let rolling = this.dodging ? this.move!.left : 0;
    // Something coming for you: down off the beast to meet it.
    if (this.riding && this.threatened) {
      this.dismount();
      this.throws++;
    }
    // A mount goes faster and does not jump.
    const held = this.riding ? { ...this.held, pace: RIDE_PACE, jump: false } : this.held;
    let left = Math.min(dt, 0.25);
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 30);
      if (rolling > 0) {
        this.roll(Math.min(h, rolling));
        rolling -= h;
      } else if (this.lunge) {
        this.lungeStep(Math.min(h, this.lunge.left));
      } else this.mover = step(this.mover, held, this.orbit.yaw, h, this.ground);
      this.stepAround();
      left -= h;
    }
    // Counted down by the time the figure moved (a very long frame counts as a quarter second, as
    // for walking), so a roll on a slow machine still goes its whole way.
    if (this.move) {
      this.move = { ...this.move, left: this.move.left - Math.min(dt, 0.25) };
      if (this.move.left <= 0) this.move = null;
    }
    // In the saddle the camera rises with you.
    const lift = this.riding ? seatHeight(this.riding) * 0.8 : 0;
    return cameraAt({ ...this.mover, y: this.mover.y + lift }, this.orbit, this.ground.height, this.ground.solids);
  }
}
