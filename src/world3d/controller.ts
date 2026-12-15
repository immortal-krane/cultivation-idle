import { WALK_RADIUS } from './terrain';

/**
 * How the cultivator moves, and where the camera sits (docs/SPEC.md (M19)).
 *
 * Pure functions of the last state, the keys held and the time passed, so the rules are tested
 * without a screen and the scene only has to draw what they say. Movement is relative to the
 * camera, as in most third-person games: W walks away from the camera, whichever way that is.
 */

export interface Mover {
  x: number;
  y: number;
  z: number;
  /** Horizontal velocity, m/s. */
  vx: number;
  vz: number;
  /** Vertical velocity, m/s. */
  vy: number;
  /** Which way the figure faces, in radians (0 faces +z). */
  facing: number;
  grounded: boolean;
}

export interface Held {
  /** -1 back .. 1 forward. */
  forward: number;
  /** -1 left .. 1 right. */
  right: number;
  sprint: boolean;
  jump: boolean;
  /** How much faster than your own feet: a mount (riding.ts). Unset is 1. */
  pace?: number;
}

export const WALK = 5;
export const RUN = 10;
/** In water, half speed: wading. */
const WADE = 0.5;
const ACCEL = 30;
const GRAVITY = 28;
export const JUMP = 9;
/** How fast the figure turns to face where it is going, per second. */
const TURN = 12;

export interface Ground {
  height: (x: number, z: number) => number;
  waterLevel: number;
  lava?: boolean;
  /** Walls, buildings and anything else the figure cannot walk through. */
  solids?: Solid[];
  /** Tree trunks and big stones (forest.ts): hundreds of them, so only those beside you are looked at. */
  trunks?: Trunks;
}

/** A solid footprint on the ground: a rectangle, centred at (x, z), turned by `rot` radians. */
export interface Solid {
  x: number;
  z: number;
  /** Half its width (along its own x) and half its depth (along its own z). */
  hw: number;
  hd: number;
  rot: number;
  /** Too thin or too low to hide the figure (a post, a row of jars): it stops you, but the camera does not come in for it. */
  slim?: boolean;
}

/** How wide the figure is, for bumping into things. */
export const BODY_RADIUS = 0.4;

/**
 * Pushes a point of the figure's size out of every solid it has walked into, to the nearest face,
 * so walking into a wall at an angle slides along it rather than stopping dead.
 */
export function pushOut(x: number, z: number, solids: Solid[], radius = BODY_RADIUS): { x: number; z: number } {
  for (let pass = 0; pass < 2; pass++) {
    for (const s of solids) {
      const dx = x - s.x;
      const dz = z - s.z;
      const reach = Math.max(s.hw, s.hd) + radius;
      if (dx * dx + dz * dz > reach * reach * 2) continue;
      const c = Math.cos(s.rot);
      const sn = Math.sin(s.rot);
      // Into the solid's own frame.
      const lx = dx * c - dz * sn;
      const lz = dx * sn + dz * c;
      const ex = s.hw + radius;
      const ez = s.hd + radius;
      if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) continue;
      // Out through the nearer face.
      let ox = lx;
      let oz = lz;
      if (ex - Math.abs(lx) < ez - Math.abs(lz)) ox = Math.sign(lx || 1) * ex;
      else oz = Math.sign(lz || 1) * ez;
      x = s.x + ox * c + oz * sn;
      z = s.z - ox * sn + oz * c;
    }
  }
  return { x, z };
}

/** Whether a point of the figure's size stands inside any solid. */
export function inside(x: number, z: number, solids: Solid[], radius = BODY_RADIUS): boolean {
  const p = pushOut(x, z, solids, radius);
  return Math.abs(p.x - x) > 1e-9 || Math.abs(p.z - z) > 1e-9;
}

/** Something round on the ground: a trunk, a stone. */
export interface Round {
  x: number;
  z: number;
  r: number;
}

/** Rounds sorted into squares of ground, so a step looks at the two or three beside it and not at a whole forest. */
export interface Trunks {
  cells: Map<number, Round[]>;
}

const CELL = 4;
const cellOf = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);

/** Each round is put in every square where the figure could touch it, so one square is all a step looks in. */
export function trunkGrid(rounds: Round[]): Trunks {
  const cells = new Map<number, Round[]>();
  for (const t of rounds) {
    const reach = t.r + BODY_RADIUS;
    for (let i = Math.floor((t.x - reach) / CELL); i <= Math.floor((t.x + reach) / CELL); i++)
      for (let j = Math.floor((t.z - reach) / CELL); j <= Math.floor((t.z + reach) / CELL); j++) {
        const key = i * 4096 + j;
        const held = cells.get(key);
        if (held) held.push(t);
        else cells.set(key, [t]);
      }
  }
  return { cells };
}

/** Pushes the figure out of any trunk it has walked into, straight away from its middle, so it slides round. */
export function roundTrunks(x: number, z: number, trunks: Trunks | undefined): { x: number; z: number } {
  for (const t of trunks?.cells.get(cellOf(x, z)) ?? []) {
    const dx = x - t.x;
    const dz = z - t.z;
    const reach = t.r + BODY_RADIUS;
    const d = Math.hypot(dx, dz);
    if (d >= reach) continue;
    x = d < 1e-6 ? t.x + reach : t.x + (dx / d) * reach;
    z = d < 1e-6 ? t.z : t.z + (dz / d) * reach;
  }
  return { x, z };
}

/** Whether somebody stands in a trunk or a stone. A beast of any size brushes between two trees as you do. */
export function inTrunk(x: number, z: number, trunks: Trunks | undefined): boolean {
  const p = roundTrunks(x, z, trunks);
  return p.x !== x || p.z !== z;
}

export function startAt(ground: Ground, x = 0, z = 6): Mover {
  return { x, y: ground.height(x, z), z, vx: 0, vz: 0, vy: 0, facing: Math.PI, grounded: true };
}

/** The shortest turn from one angle to another, in (-PI, PI]. */
export function angleDelta(from: number, to: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * One step of movement. `cameraYaw` is the direction the camera looks along the ground: pressing
 * forward moves that way.
 */
export function step(m: Mover, held: Held, cameraYaw: number, dt: number, ground: Ground): Mover {
  const next = { ...m };
  // The wanted direction, turned by the camera.
  let fx = Math.sin(cameraYaw) * held.forward + Math.cos(cameraYaw) * -held.right;
  let fz = Math.cos(cameraYaw) * held.forward - Math.sin(cameraYaw) * -held.right;
  const len = Math.hypot(fx, fz);
  if (len > 1) {
    fx /= len;
    fz /= len;
  }
  const floor = ground.height(m.x, m.z);
  // Only water, never lava, is waded: the scene stops you at lava's edge instead (below).
  const wading = !ground.lava && floor < ground.waterLevel - 0.3;
  const top = (held.sprint ? RUN : WALK) * (held.pace ?? 1) * (wading ? WADE : 1);
  const wantX = fx * top;
  const wantZ = fz * top;
  // Ease towards the wanted velocity, so starting and stopping have weight.
  const k = Math.min(1, ACCEL * dt / Math.max(top, 1));
  next.vx += (wantX - next.vx) * k;
  next.vz += (wantZ - next.vz) * k;
  if (len < 0.01) {
    next.vx *= Math.max(0, 1 - 10 * dt);
    next.vz *= Math.max(0, 1 - 10 * dt);
  }

  let nx = m.x + next.vx * dt;
  let nz = m.z + next.vz * dt;
  // Lava is a wall, not a floor.
  if (ground.lava && ground.height(nx, nz) < ground.waterLevel + 0.1) {
    nx = m.x;
    nz = m.z;
    next.vx = 0;
    next.vz = 0;
  }
  // Trunks and stones first, so a wall beside one has the last word.
  const past = roundTrunks(nx, nz, ground.trunks);
  nx = past.x;
  nz = past.z;
  // Buildings and walls: slide along them rather than through them.
  if (ground.solids?.length) {
    const p = pushOut(nx, nz, ground.solids);
    nx = p.x;
    nz = p.z;
  }
  // The edge of the world: slide along it rather than through it.
  const r = Math.hypot(nx, nz);
  if (r > WALK_RADIUS) {
    nx *= WALK_RADIUS / r;
    nz *= WALK_RADIUS / r;
  }
  next.x = nx;
  next.z = nz;

  // Up and down: jump from the ground, fall under gravity, land on it.
  const below = ground.height(nx, nz);
  if (m.grounded && held.jump && !wading) {
    next.vy = JUMP;
    next.grounded = false;
  }
  next.vy -= GRAVITY * dt;
  next.y = m.y + next.vy * dt;
  // Walking down a slope keeps you on it, rather than leaping off every hill.
  if (m.grounded && next.vy <= 0 && next.y - below < 0.6) next.y = below;
  if (next.y <= below) {
    next.y = below;
    next.vy = 0;
    next.grounded = true;
  } else if (next.y - below > 0.6) {
    next.grounded = false;
  }

  // Turn to face the way you are going.
  const speed = Math.hypot(next.vx, next.vz);
  if (speed > 0.3) {
    const want = Math.atan2(next.vx, next.vz);
    next.facing = m.facing + angleDelta(m.facing, want) * Math.min(1, TURN * dt);
  }
  return next;
}

export interface Orbit {
  /** Around the figure, radians. The camera looks along this direction. */
  yaw: number;
  /** Above the horizon, radians. */
  pitch: number;
  /** From the figure, metres. */
  distance: number;
}

/** Below zero the camera drops under the shoulders and looks up, towards the sky. */
export const PITCH_MIN = -0.75;
export const PITCH_MAX = 1.25;
export const DIST_MIN = 3;
export const DIST_MAX = 16;
/** As near as a wall behind you can bring the camera; nearer than DIST_SEEN, the figure is not drawn. */
export const DIST_WALL = 0.2;
export const DIST_SEEN = 1.2;
/**
 * How far above the shoulders the camera aims, as a share of its distance: the figure stands in the
 * lower part of the picture, with the land ahead and the sky above, at every zoom. 0.17 of the
 * distance puts the shoulders about a third of the way from the middle to the bottom (the walk's
 * 55 degree view: tan 27.5 degrees / 3).
 */
export const AIM_ABOVE = 0.17;
/** Looking all the way up, the camera comes in to this share of its distance, as a shoulder camera does. */
const LOOK_UP_CLOSER = 0.6;

export function clampOrbit(o: Orbit): Orbit {
  return {
    yaw: o.yaw,
    pitch: Math.min(PITCH_MAX, Math.max(PITCH_MIN, o.pitch)),
    distance: Math.min(DIST_MAX, Math.max(DIST_MIN, o.distance)),
  };
}

/**
 * Where the camera stands: it turns about the figure's shoulders and aims a little above them, so the
 * figure stands low in the picture. It never goes into a hill: if the ground between would hide the
 * figure, it rises over it. Looking up (pitch below zero), it comes in closer and keeps above the
 * ground, so the sky opens over the figure without the figure leaving the picture.
 */
export function cameraAt(target: { x: number; y: number; z: number }, o: Orbit, height: (x: number, z: number) => number, solids: Solid[] = []) {
  const lookY = target.y + 1.5;
  let distance = o.pitch < 0 ? o.distance * (1 - LOOK_UP_CLOSER * Math.min(1, -o.pitch / -PITCH_MIN)) : o.distance;
  // A wall or a building between the figure and the camera: the camera comes in in front of it,
  // rather than showing the inside of a pillar.
  const walls = solids.filter((s) => !s.slim);
  if (walls.length) {
    const fx = -Math.sin(o.yaw) * Math.cos(o.pitch);
    const fz = -Math.cos(o.yaw) * Math.cos(o.pitch);
    for (let d = 0.2; d <= distance; d += 0.2) {
      if (inside(target.x + fx * d, target.z + fz * d, walls, 0.25)) {
        // However near the wall is: your back against it, the camera looks from over your eyes (and
        // you are not drawn, WalkScene's PlayerFigure) rather than from inside the building.
        distance = Math.max(DIST_WALL, d - 0.4);
        break;
      }
    }
  }
  o = { ...o, distance };
  const flat = Math.cos(o.pitch) * o.distance;
  const x = target.x - Math.sin(o.yaw) * flat;
  const z = target.z - Math.cos(o.yaw) * flat;
  let y = lookY + Math.sin(o.pitch) * o.distance;
  // Clear the ground at the camera and along the way to it. Looking up, the camera may stand lower
  // than the shoulders, so only its own spot is kept clear: it skims the ground and looks up.
  if (o.pitch < 0) y = Math.max(y, height(x, z) + 0.5);
  else
    for (let t = 0.25; t <= 1.001; t += 0.25) {
      const px = target.x + (x - target.x) * t;
      const pz = target.z + (z - target.z) * t;
      const need = height(px, pz) + 0.8;
      const along = lookY + (y - lookY) * t;
      if (along < need) y += (need - along) / t;
    }
  // The aim: above the shoulders along the camera's own up, so the figure keeps its place low in the
  // picture whether the camera looks down on it or up past it.
  const lift = AIM_ABOVE * o.distance;
  const look = {
    x: target.x + Math.sin(o.yaw) * Math.sin(o.pitch) * lift,
    y: lookY + Math.cos(o.pitch) * lift,
    z: target.z + Math.cos(o.yaw) * Math.sin(o.pitch) * lift,
  };
  return { x, y, z, look };
}
