import { cameraAt, clampOrbit, inside, startAt, step, type Ground, type Held, type Mover, type Orbit, roundTrunks, trunkGrid, type Round, type Solid } from './controller';
import { COMBO_WINDOW, DODGE_COOLDOWN, DODGE_DIST, flinchable, FX_SEC, MOVE_SEC, type FxEvent, type Move, type MoveKind } from './moves';
import { WALK_RADIUS } from './terrain';
import { RIDE_PACE, seatHeight, type Ride } from './riding';
import { deckHeight, type Deck, type Site } from './site';
import { HALF, heightAt, type Shaped } from './terrain';
import type { LandProfile } from './regions';
import { inHand, SHEATHED, swordAway, swordFight, swordInterrupt, swordStep, swordToggle, type Sword } from './sword';
import { clipSec, DEFAULT_TIMING, eventSec, hasClip, moonClip, type SwordClip, type Timing } from './swordClips';
import { hitAfter, strikeSec, type Guarding } from './swordPlay';
import { FLOWING_SEC, FORM_LOOK, type FormId } from './swordForms';
import type { Busy } from './playerActs';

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

/**
 * Returning Mirror, the swordsman's guard (swordPlay.ts plays it). Holding the guard raises it; a
 * blow that lands within PARRY_WINDOW of raising it is parried (it does nothing, as a roll's miss
 * does, and the guard opens a riposte for RIPOSTE_SEC: a Strike then is the riposte). A guard held
 * longer is beaten down by the blow, which lands as usual: the timing is the skill. Raised and let
 * go without parrying, it cannot be raised again for GUARD_COOLDOWN from when it went up, so
 * pressing it over and over is no shield.
 */
export const PARRY_WINDOW = 0.3;
export const RIPOSTE_SEC = 0.9;
export const GUARD_COOLDOWN = 0.7;

/** A blow asked for: a Strike, a burst or an art from the belt (by slot), at what was in reach. */
export interface Blow {
  kind: 'strike' | 'burst' | 'art';
  slot?: number;
  target: unknown;
  /** The move it belongs to (Move.seq), and when it lands on the walk's clock. */
  seq: number;
  due: number;
}

/** Where the figure stands at (x, z): on the ground, or on a deck above it (a pier over the water). */
export function standHeight(site: Site, x: number, z: number, more: Deck[] = []): number {
  let h = heightAt(site.land, x, z);
  for (const d of more.length ? [...site.decks, ...more] : site.decks) {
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

/**
 * What a drawn player reads from its walker each frame (WalkScene's Cultivator, ModelFigure). A room
 * builds one of these by hand (RoomMode.tsx); typing it, not casting a Walker, means a field an
 * outdoor animation starts to read fails the build there instead of throwing on every frame indoors
 * (the guard did, twice: 2026-12-04 and 2026-12-06).
 */
export type FigureWalker = Pick<Walker, 'mover' | 'riding' | 'striking' | 'ground' | 'sword' | 'move' | 'guard' | 'clock' | 'busy' | 'busySince'> & Partial<Pick<Walker, 'timing'>>;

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
  /** What you are busy with (playerActs.ts): kneeling to gather, picking up, talking; and since when, on the walk's clock. */
  busy: Busy | null = null;
  busySince = 0;
  /** Sets what you are busy with; the same thing again keeps its start. */
  setBusy(b: Busy | null) {
    if (b === this.busy && b !== 'lift') return;
    this.busy = b;
    this.busySince = this.clock;
  }
  /** The sword you carry (sword.ts): at the hip, in the hand, or on its way between. */
  sword: Sword = SHEATHED;
  /** Carries a jian on the sword path: the four cuts of Four Currents Sword, the guard, the sword clips' timing. */
  swordsman = false;
  /** The sword timing of the figure's own model (swordClips.ts, timingFor). */
  timing: Timing = DEFAULT_TIMING;
  /** Returning Mirror: the guard held, since when, and when it was last let go. */
  guard: Guarding = { up: false, since: -Infinity, endedAt: -Infinity };
  /**
   * A swordsman's blow on its way: asked for, its move begun, landing when the blade gets there in
   * the clip (swordPlay.ts, hitAfter), never while the sword is still at the belt. One a move, and
   * none at all if the move is cut short (a roll, a flinch, the guard, the sword put away).
   */
  pending: Blow | null = null;
  /** Lands a blow when it comes due (WalkMode.tsx rolls it). */
  landBlow: ((b: Blow) => void) | null = null;
  private guardWanted = false;
  private guardReadyAt = 0;
  private riposteUntil = -Infinity;
  /** Until when your cuts trail water (Flowing Water Sword, swordForms.ts), on the walk's clock. */
  flowingUntil = -Infinity;
  /** A sword art's lunge under way: which way, how fast, and for how much longer. */
  private lunge: { x: number; z: number; speed: number; left: number; wait: number } | null = null;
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

  /** The trunks and big stones that stop you (forest.ts), as the scene has drawn them. */
  setTrunks(rounds: Round[]) {
    this.ground.trunks = rounds.length ? trunkGrid(rounds) : undefined;
  }

  /** The hidden places a map has marked (site.ts, hiddenLayout): once they are drawn, they stand there. */
  setHidden(spots: { solids: Solid[]; decks: Deck[] }[]) {
    const decks = spots.flatMap((h) => h.decks);
    this.ground.solids = spots.length ? [...this.site.solids, ...spots.flatMap((h) => h.solids)] : this.site.solids;
    this.ground.height = (x, z) => standHeight(this.site, x, z, decks);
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
    // A Strike in the opening a parry leaves is the riposte.
    if (this.swordsman && this.clock < this.riposteUntil) {
      this.riposteUntil = -Infinity;
      this.lowerGuard(false);
      this.combo = 0;
      this.lastStrikeAt = -Infinity;
      this.begin('riposte', at);
      return;
    }
    this.lowerGuard(false);
    // Four Currents Sword has four cuts; a fist's combo three.
    const cuts = this.swordsman ? 4 : 3;
    this.combo = this.clock - this.lastStrikeAt <= COMBO_WINDOW ? (this.combo + 1) % cuts : 0;
    this.lastStrikeAt = this.clock;
    this.begin('strike', at);
  }

  /** A burst: the heavy blow. */
  heavy(at: { x: number; z: number } | null) {
    this.lowerGuard(false);
    this.begin('heavy', at);
  }

  /**
   * An art from your belt, cast at what is in front of you (or at nothing, for one that needs
   * nothing). A sword art with a form of its own (swordForms.ts) plays it: a lunge, five points, a
   * flourish. `still` (Reduced motion): no lunge.
   */
  cast(at: { x: number; z: number } | null, form?: FormId, still = false) {
    this.lowerGuard(false);
    this.begin('cast', at, form);
    if (!form || !this.move) return;
    const look = FORM_LOOK[form];
    if (look.lunge > 0 && !still) {
      const f = this.mover.facing;
      // A swordsman's thrust gathers first and travels only in its lunge (swordClips.ts): the
      // same distance as ever, once.
      const from = this.swordsman ? eventSec('SwordThrust', 'lunge_from', 0, this.timing) : 0;
      const span = this.swordsman ? Math.max(0.05, eventSec('SwordThrust', 'lunge_to', 0.25, this.timing) - from) : 0.25;
      this.lunge = { x: Math.sin(f), z: Math.cos(f), speed: look.lunge / span, left: span, wait: from };
    }
    if (form === 'flowing') this.flowingUntil = this.clock + FLOWING_SEC;
  }

  /** Your cuts trail water now (Flowing Water Sword). */
  get flowing(): boolean {
    return this.clock < this.flowingUntil;
  }

  /** An effect `after` seconds from now, at (x, z) and `y` above the ground there. */
  addFxLater(after: number, kind: FxEvent['kind'], x: number, z: number, y: number, facing: number, color: string, combo = 0) {
    if (after <= 0) this.addFx(kind, x, z, y, facing, color, combo);
    else this.later.push({ due: this.clock + after, fx: { kind, x, z, y, facing, color, combo } });
  }

  /** Struck: a flinch, unless you are in the middle of something a blow does not stop. */
  flinch() {
    if (!flinchable(this.move)) return;
    this.pending = null;
    this.sword = swordInterrupt(this.sword, this.timing);
    this.lowerGuard(false);
    this.begin('flinch', null);
  }

  /**
   * The guard key pressed: the guard goes up, if the sword is in the hand and the guard is ready.
   * With the sword at the belt it is drawn first, and the guard rises as soon as the hand has it.
   */
  guardDown() {
    if (!this.swordsman || this.riding) return;
    this.guardWanted = true;
    if (!inHand(this.sword, this.timing) && this.sword.state !== 'drawing') this.sword = swordToggle(this.sword, this.timing);
    this.raiseIfReady();
  }

  /** The guard key let go. */
  guardUp() {
    this.guardWanted = false;
    this.lowerGuard(true);
  }

  private raiseIfReady() {
    if (!this.guardWanted || this.guard.up || this.riding || !inHand(this.sword, this.timing) || this.clock < this.guardReadyAt) return;
    if (this.move && this.move.kind !== 'strike' && this.move.kind !== 'heavy') return;
    this.sword = { state: 'drawn', t: 0, quiet: 0 };
    this.move = null;
    this.pending = null;
    this.guard = { up: true, since: this.clock, endedAt: this.guard.endedAt };
  }

  /** Lowers the guard if it is up. `shown`: let go by the key, so the way down is played. */
  private lowerGuard(shown: boolean) {
    if (!this.guard.up) return;
    this.guard = { up: false, since: this.guard.since, endedAt: shown ? this.clock : -Infinity };
    this.guardReadyAt = Math.max(this.guardReadyAt, this.guard.since + GUARD_COOLDOWN);
  }

  /**
   * A blow is coming down on you now. 'parried': it does nothing (a riposte is open); 'beaten':
   * the guard was up too long before it and is beaten down, the blow lands; 'open': no guard.
   */
  meetBlow(): 'parried' | 'beaten' | 'open' {
    if (!this.guard.up) return 'open';
    if (this.clock - this.guard.since <= PARRY_WINDOW) {
      this.riposteUntil = this.clock + RIPOSTE_SEC;
      this.guardReadyAt = this.clock;
      this.begin('parry', null);
      // Still guarding; the window for the next blow opens again from the parry.
      this.guard = { up: true, since: this.clock, endedAt: this.guard.endedAt };
      return 'parried';
    }
    this.guard = { up: false, since: this.guard.since, endedAt: -Infinity };
    this.guardWanted = false;
    this.guardReadyAt = this.clock + GUARD_COOLDOWN;
    return 'beaten';
  }

  /**
   * The blow of the move just begun lands when its blade gets there. Returns how long that is.
   */
  schedule(kind: Blow['kind'], target: unknown, slot?: number): number {
    if (!this.move) return 0;
    const after = hitAfter(this.move, this.timing);
    this.pending = { kind, slot, target, seq: this.move.seq, due: this.clock + after };
    return after;
  }

  /** A riposte may be struck now. */
  get riposteOpen(): boolean {
    return this.clock < this.riposteUntil;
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
    this.sword = swordInterrupt(this.sword, this.timing);
    this.lowerGuard(false);
    this.pending = null;
    this.begin('dodge', null);
    this.mover = { ...this.mover, facing: angle };
    return true;
  }

  /** In the middle of a roll: what lands on you now misses. */
  get dodging(): boolean {
    return this.move?.kind === 'dodge';
  }

  private begin(kind: MoveKind, at: { x: number; z: number } | null, form?: FormId) {
    if (this.riding) this.dismount();
    this.moves++;
    let fromSheath = false;
    if (kind === 'strike' || kind === 'heavy' || kind === 'cast' || kind === 'parry' || kind === 'riposte') {
      if (kind !== 'parry') {
        this.striking = STRIKE_SWING;
        this.swings++;
      }
      // From the belt, the move's own clip draws it (the draw-cut, Drawing Moon): the hand takes
      // the hilt on its way to the cut, and the sword is in the hand from that frame.
      const fought = swordFight(this.sword, kind === 'cast' && form === 'crescent' ? 'moon' : 'cut');
      this.sword = fought.sword;
      fromSheath = fought.fromSheath;
    }
    const combo = kind === 'strike' ? this.combo : 0;
    const total = this.swordsman ? swordMoveSec(kind, combo, fromSheath, form, this.timing) : MOVE_SEC[kind];
    this.move = { kind, left: total, total, seq: this.moves, combo, form, fromSheath };
    this.last = this.move;
    if (at) this.mover = { ...this.mover, facing: Math.atan2(at.x - this.mover.x, at.z - this.mover.z) };
  }

  /** Back where you arrived, standing still: driven off by something in the wilds (M19.6). */
  home() {
    this.mover = { ...startAt(this.ground, this.site.spawn.x, this.site.spawn.z), facing: this.site.spawn.facing };
    this.orbit = { ...this.orbit, yaw: this.site.spawn.facing };
  }

  /** The Draw/Sheathe key. */
  toggleSword() {
    this.guardWanted = false;
    this.lowerGuard(false);
    // A cut still going back to ready is let go: the sheathe starts from where the body is.
    if (this.move && (this.move.kind === 'strike' || this.move.kind === 'heavy')) this.move = null;
    this.pending = null;
    this.sword = swordToggle(this.sword, this.timing);
  }

  /** Into a building: the sword is put away at once. */
  sheatheNow() {
    this.guardWanted = false;
    this.guard = { up: false, since: -Infinity, endedAt: -Infinity };
    this.pending = null;
    this.move = null;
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
    const g = this.ground;
    // Round a trunk, not into it.
    const { x, z } = roundTrunks(this.mover.x + this.dodgeDir.x * speed * h, this.mover.z + this.dodgeDir.z * speed * h, g.trunks);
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
    const g = this.ground;
    const { x, z } = roundTrunks(this.mover.x + l.x * l.speed * h, this.mover.z + l.z * l.speed * h, g.trunks);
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
    // Guarding is fighting: the sword does not go back by itself while the guard is up.
    this.sword = swordStep(this.sword, Math.min(dt, 0.25), this.threatened || this.guard.up, this.timing);
    this.raiseIfReady();
    // A blow comes due: it lands if its move is still the one under way.
    if (this.pending && this.clock >= this.pending.due) {
      const b = this.pending;
      this.pending = null;
      if (this.move?.seq === b.seq) this.landBlow?.(b);
    }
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
    // A mount goes faster and does not jump; behind a raised guard you walk, you do not run.
    const held = this.riding ? { ...this.held, pace: RIDE_PACE, jump: false } : this.guard.up ? { ...this.held, sprint: false, jump: false } : this.held;
    let left = Math.min(dt, 0.25);
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 30);
      if (rolling > 0) {
        this.roll(Math.min(h, rolling));
        rolling -= h;
      } else if (this.lunge && this.lunge.wait > 0) {
        // The thrust's gather: standing, before the lunge.
        this.lunge.wait -= h;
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

/** How long a swordsman's move lasts: its clip (and for a cut, its finish held and its way back). */
export function swordMoveSec(kind: MoveKind, combo: number, fromSheath: boolean, form?: FormId, T: Timing = DEFAULT_TIMING): number {
  switch (kind) {
    case 'strike':
      return strikeSec(combo, fromSheath, T);
    case 'heavy':
      return strikeSec(0, fromSheath, T);
    case 'parry':
      return clipSec('SwordParry', T);
    case 'riposte':
      return clipSec('SwordRiposte', T);
    case 'cast': {
      if (form === 'thrust') return clipSec('SwordThrust', T);
      if (form === 'crescent') return clipSec(moonClip(fromSheath), T);
      // An art the model has a clip of its own for lasts as long as that clip (swordPlay.ts).
      const own: SwordClip | undefined = form === 'plum' ? 'SwordPlum' : form === 'flowing' ? 'SwordFlowing' : form === 'myriad' ? 'SwordMyriad' : undefined;
      if (own && hasClip(own, T)) return clipSec(own, T);
      return MOVE_SEC.cast;
    }
    default:
      return MOVE_SEC[kind];
  }
}
