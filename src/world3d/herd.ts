import { MONSTERS } from '../data/combat';
import { AGGRO_RADIUS, FOE_REACH, FOE_WINDUP_SEC, GROUND_HERD, GROUND_RADIUS, HERD_RETURN_SEC, KING_RETURN_SEC, SKITTISH, type HuntingGroundDef } from '../data/hunt';

/**
 * The monsters of one hunting ground, moving (docs/SPEC.md (M19), M19.6). Pure, like the rest of the
 * walking rules: the scene draws what this says, the engine rolls the blows it reports, and the
 * tests run it without a screen.
 *
 * A creature roams its ground, pausing. Something that hunts comes for you when you come near;
 * something skittish runs, until you hit it. In reach, it winds up and then swings: if you are out
 * of reach by the time the swing lands, it misses, which is the whole of dodging. Led too far from
 * its ground, or left behind, it gives up, goes home and heals. Killed, it is gone for a while, and
 * then something else wanders in; a king is gone for longer, and returns to the heart of its ground.
 */

export type FoeMode = 'roam' | 'chase' | 'windup' | 'recover' | 'flee' | 'home' | 'dead';

export interface Foe {
  uid: number;
  monsterId: string;
  king: boolean;
  x: number;
  z: number;
  facing: number;
  hp: number;
  maxHp: number;
  mode: FoeMode;
  /** Seconds left in this mode (a pause, a wind-up, a recovery, lying dead). */
  timer: number;
  /** Where it is roaming to. */
  goal: { x: number; z: number };
  /** Struck by you: it fights back, whatever it is. */
  provoked: boolean;
  /** One of a raiding party at your sect's gate (raiders.ts): its place in the party. */
  raider?: number;
  /** Its own name, where it has one rather than its kind's. */
  name?: string;
  /** Its own size, where it is not its kind's (a raider is a person, not a beast of their rank). */
  size?: { height: number; radius: number };
}

export interface Herd {
  ground: HuntingGroundDef;
  x: number;
  z: number;
  foes: Foe[];
  seed: number;
  nextUid: number;
  /** Ground nothing `r` metres round walks onto: lava, a wall, a tree. Set by whoever knows the land; nothing, if unset. */
  blocked?: (x: number, z: number, r?: number) => boolean;
}

/** How tall a monster stands, in metres, and how much room it takes: by its realm, a king larger. */
export function foeSize(monsterId: string, king: boolean): { height: number; radius: number } {
  const realm = MONSTERS[monsterId]?.realm ?? 0;
  const height = Math.min(4.2, 1.7 + realm * 0.5) * (king ? 1.6 : 1);
  return { height, radius: height * 0.26 };
}

/** What happened this step that somebody else must act on. */
export type HerdEvent = { kind: 'swing'; uid: number; monsterId: string; lands: boolean; raider?: number };

/**
 * How long a creature that has just seen you stands its ground, facing you, before it comes: a roar
 * (HuntScene), and a moment to see it coming. One you strike first comes at once.
 */
export const ALERT_SEC = 0.8;

const ROAM_SPEED = 1.4;
const CHASE_SPEED = 3.9;
const FLEE_SPEED = 4.6;
/** Past this from its ground's centre, or this far behind you, it gives up. */
const LEASH = GROUND_RADIUS + 18;
const LOSE_SIGHT = 26;
/** Longer than any walk across its ground: past this it is caught on something, and goes elsewhere. */
const GIVE_UP_SEC = 25;
/** A swing lands on anybody still this near when it comes down. */
export const LANDS_WITHIN = FOE_REACH + 0.4;

function rand(h: Herd): number {
  // Mulberry32: small, seeded, and the same on every machine.
  h.seed = (h.seed + 0x6d2b79f5) | 0;
  let t = h.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** A point inside the ground with room for a body this wide: further out if there is none near (the centre, failing that). */
function pointIn(h: Herd, r: number, body: number): { x: number; z: number } {
  for (let i = 0; i < 60; i++) {
    const a = rand(h) * Math.PI * 2;
    const d = Math.sqrt(rand(h)) * (i < 30 ? r : GROUND_RADIUS);
    const p = { x: h.x + Math.sin(a) * d, z: h.z + Math.cos(a) * d };
    if (!h.blocked?.(p.x, p.z, body)) return p;
  }
  return { x: h.x, z: h.z };
}

function spawn(h: Herd, king: boolean): Foe {
  const list = h.ground.monsters;
  // The first of a ground's creatures are the commonest: weights 3, 2, 1...
  let monsterId = h.ground.king ?? list[0];
  if (!king) {
    const weights = list.map((_, i) => list.length - i);
    let pick = rand(h) * weights.reduce((a, b) => a + b, 0);
    monsterId = list.find((_, i) => (pick -= weights[i]) < 0) ?? list[0];
  }
  const body = foeSize(monsterId, king).radius;
  // A king keeps to the heart of its ground, unless something stands there.
  const at = king && !h.blocked?.(h.x, h.z, body) ? { x: h.x, z: h.z } : pointIn(h, king ? 4 : GROUND_RADIUS * 0.8, body);
  const maxHp = MONSTERS[monsterId]?.hp ?? 1;
  return { uid: h.nextUid++, monsterId, king, ...at, facing: rand(h) * Math.PI * 2, hp: maxHp, maxHp, mode: 'roam', timer: rand(h) * 2, goal: at, provoked: false };
}

/**
 * A ground's herd, its foes numbered from `firstUid`: a region's herds are given numbers far apart,
 * so no two foes in it share one (a strike finds its foe by number, and two of the same number had
 * a blow aimed at one land on the other, in another herd).
 */
export function newHerd(ground: HuntingGroundDef, at: { x: number; z: number }, seed: number, blocked?: Herd['blocked'], firstUid = 1): Herd {
  const h: Herd = { ground, x: at.x, z: at.z, foes: [], seed, nextUid: firstUid, blocked };
  if (ground.king) h.foes.push(spawn(h, true));
  while (h.foes.filter((f) => !f.king).length < GROUND_HERD) h.foes.push(spawn(h, false));
  return h;
}

/** Turns a creature tries, either way, to get round what it has walked into. */
const ROUND = [0, 0.6, -0.6, 1.2, -1.2];

/**
 * A step towards (x, z), round a wall or a tree in the way; returns how far there is still to go, or
 * 0 if there is no way on. One already standing in something (it was drawn in after it) walks out.
 */
function moveTo(h: Herd, f: Foe, x: number, z: number, speed: number, dt: number): number {
  const dx = x - f.x;
  const dz = z - f.z;
  const d = Math.hypot(dx, dz);
  if (d < 1e-6) return 0;
  const step = Math.min(d, speed * dt);
  const facing = Math.atan2(dx, dz);
  f.facing = facing;
  const r = h.blocked && foeSize(f.monsterId, f.king).radius;
  const caught = h.blocked?.(f.x, f.z, r);
  for (const turn of ROUND) {
    const nx = f.x + Math.sin(facing + turn) * step;
    const nz = f.z + Math.cos(facing + turn) * step;
    if (!caught && h.blocked?.(nx, nz, r)) continue;
    f.x = nx;
    f.z = nz;
    f.facing = facing + turn;
    return Math.hypot(x - nx, z - nz);
  }
  return 0;
}

/** Wounded by you: it knows where you are now. */
export function wound(f: Foe, amount: number): void {
  f.hp = Math.max(0, f.hp - amount);
  f.provoked = true;
  if (f.hp <= 0) {
    f.mode = 'dead';
    f.timer = f.king ? KING_RETURN_SEC : HERD_RETURN_SEC;
  } else if (f.mode === 'roam' || f.mode === 'flee' || f.mode === 'home') {
    f.mode = 'chase';
    f.timer = 0;
  } else if (f.mode === 'chase') {
    // Struck while it stood roaring: it comes now.
    f.timer = Math.min(f.timer, 0);
  }
}

/** Everything goes home and heals: what happens when you are driven off, or leave. */
export function calm(h: Herd): void {
  for (const f of h.foes) {
    if (f.mode === 'dead') continue;
    f.mode = 'home';
    f.timer = 0;
    f.provoked = false;
  }
}

/**
 * One step of the herd. `me` is where you stand, or null if you are not there to be hunted (in a
 * sheet, say, or driven off). Returns the swings that came down this step.
 */
export function tickHerd(h: Herd, dt: number, me: { x: number; z: number } | null): HerdEvent[] {
  const events: HerdEvent[] = [];
  const reach = GROUND_RADIUS;
  for (const f of h.foes) {
    const m = MONSTERS[f.monsterId];
    const speedK = f.king ? 0.85 : 1;
    const toMe = me ? Math.hypot(me.x - f.x, me.z - f.z) : Infinity;
    const fromHome = Math.hypot(f.x - h.x, f.z - h.z);
    const hunts = !SKITTISH.has(f.monsterId) || f.provoked;
    f.timer -= dt;

    switch (f.mode) {
      case 'dead': {
        // Something new: a new creature, with a name of its own.
        if (f.timer <= 0) Object.assign(f, spawn(h, f.king));
        break;
      }
      case 'roam': {
        if (me && hunts && toMe < AGGRO_RADIUS && Math.hypot(me.x - h.x, me.z - h.z) < reach + 12) {
          f.mode = 'chase';
          f.timer = ALERT_SEC;
          f.facing = Math.atan2(me.x - f.x, me.z - f.z);
          break;
        }
        if (me && !hunts && toMe < 7) {
          f.mode = 'flee';
          break;
        }
        if (f.timer > 0) break;
        // There, or going round and round something on the way.
        if (moveTo(h, f, f.goal.x, f.goal.z, ROAM_SPEED * speedK, dt) < 0.2 || f.timer < -GIVE_UP_SEC) {
          f.goal = pointIn(h, f.king ? 4 : reach * 0.85, foeSize(f.monsterId, f.king).radius);
          f.timer = 1 + rand(h) * 3;
        }
        break;
      }
      case 'flee': {
        if (!me || toMe > 12 || f.provoked) {
          f.mode = f.provoked ? 'chase' : 'roam';
          f.timer = 0;
          break;
        }
        // Away from you, but not out of its ground.
        const ax = f.x + ((f.x - me.x) / (toMe || 1)) * 3;
        const az = f.z + ((f.z - me.z) / (toMe || 1)) * 3;
        const k = Math.min(1, (reach + 6) / Math.max(1e-6, Math.hypot(ax - h.x, az - h.z)));
        moveTo(h, f, h.x + (ax - h.x) * k, h.z + (az - h.z) * k, FLEE_SPEED, dt);
        break;
      }
      case 'chase': {
        if (!me || toMe > LOSE_SIGHT || fromHome > LEASH) {
          f.mode = 'home';
          f.timer = 0;
          break;
        }
        // Standing its ground a moment, roaring, having just seen you.
        if (f.timer > 0) {
          f.facing = Math.atan2(me.x - f.x, me.z - f.z);
          break;
        }
        if (toMe <= FOE_REACH - 0.3) {
          f.mode = 'windup';
          f.timer = FOE_WINDUP_SEC;
          f.facing = Math.atan2(me.x - f.x, me.z - f.z);
          break;
        }
        moveTo(h, f, me.x, me.z, CHASE_SPEED * speedK, dt);
        break;
      }
      case 'windup': {
        if (f.timer > 0) break;
        events.push({ kind: 'swing', uid: f.uid, monsterId: f.monsterId, lands: toMe <= LANDS_WITHIN });
        f.mode = 'recover';
        f.timer = Math.max(0.3, (m?.attackIntervalSec ?? 2.4) - FOE_WINDUP_SEC);
        break;
      }
      case 'recover': {
        if (f.timer <= 0) f.mode = 'chase';
        break;
      }
      case 'home': {
        // Going home, it heals, and forgets you.
        f.hp = f.maxHp;
        f.provoked = false;
        if (moveTo(h, f, h.x, h.z, CHASE_SPEED * speedK, dt) < 3 || f.timer < -GIVE_UP_SEC) {
          f.mode = 'roam';
          f.goal = { x: f.x, z: f.z };
          f.timer = 1;
        }
        break;
      }
    }
  }
  return events;
}

/** The live foe nearest you within `reach`, if any: the one a strike would land on. */
export function foeInReach(h: { foes: Foe[] }[] | { foes: Foe[] }, me: { x: number; z: number }, reach: number): Foe | null {
  let best: Foe | null = null;
  let bestD = reach;
  for (const herd of Array.isArray(h) ? h : [h]) {
    for (const f of herd.foes) {
      if (f.mode === 'dead') continue;
      const d = Math.hypot(f.x - me.x, f.z - me.z);
      if (d <= bestD) {
        bestD = d;
        best = f;
      }
    }
  }
  return best;
}
