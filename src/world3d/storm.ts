/**
 * Heaven's lightning in the walk (Roadmap stage 2, docs/SPEC.md "The tribulation, in person"). Pure:
 * when each bolt's mark appears, how wide it is, where it settles and whether you were under it when
 * it struck. The engine (systems/tribulation.ts) decides what a bolt does to you; StormScene draws it.
 *
 * A mark finds you and follows you, then settles a moment before the bolt, a little ahead of where
 * you are going: so running in a straight line is not enough, you have to turn out of it. The storm
 * builds: later marks are wider, settle later and leave less time between bolts, so a perfect storm
 * of grazes gets harder the longer it lasts.
 */

/** The clouds gather before the first bolt. */
export const GATHER_SEC = 4;

/** How long a bolt's mark shows before it strikes. */
export function warnFor(i: number): number {
  return Math.max(1.1, 1.9 - 0.02 * i);
}

/** How long before the strike the mark stops following you and settles. */
export function settleFor(i: number): number {
  return Math.max(0.42, 0.65 - 0.006 * i);
}

/** How wide a bolt's mark is: stand anywhere inside and it is a direct hit. */
export function radiusFor(i: number): number {
  return Math.min(3.8, 2.4 + 0.05 * i);
}

/** The pause after a bolt before the next mark. */
export function restFor(i: number): number {
  return Math.max(0.8, 1.6 - 0.02 * i);
}

/** How far ahead of you a settling mark leads, as a share of where your speed would take you. */
const LEAD = 0.7;

export interface Mark {
  /** Which bolt, from 0. */
  i: number;
  x: number;
  z: number;
  r: number;
  /** Seconds until it strikes. */
  left: number;
  /** It has stopped following you. */
  settled: boolean;
}

export interface StormClock {
  /** Seconds until the next mark appears (the gathering, then the rest between bolts). */
  wait: number;
  /** The next bolt to mark. */
  next: number;
  mark: Mark | null;
}

export function newStormClock(firstBolt: number): StormClock {
  return { wait: firstBolt === 0 ? GATHER_SEC : restFor(firstBolt), next: firstBolt, mark: null };
}

export interface Me {
  x: number;
  z: number;
  vx: number;
  vz: number;
}

/**
 * The storm `dt` seconds on. Returns whether a bolt struck this step, and if so whether you were out
 * from under it (a graze). `total` is how many bolts the storm has; after the last nothing is marked.
 */
export function tickStorm(c: StormClock, dt: number, me: Me, total: number): { struck: boolean; graze: boolean; i: number } {
  const none = { struck: false, graze: false, i: -1 };
  if (!c.mark) {
    if (c.next >= total) return none;
    c.wait -= dt;
    if (c.wait > 0) return none;
    c.mark = { i: c.next, x: me.x, z: me.z, r: radiusFor(c.next), left: warnFor(c.next), settled: false };
    return none;
  }
  const m = c.mark;
  m.left -= dt;
  if (!m.settled) {
    if (m.left <= settleFor(m.i)) {
      // It settles where you are about to be.
      m.settled = true;
      m.x = me.x + me.vx * m.left * LEAD;
      m.z = me.z + me.vz * m.left * LEAD;
    } else {
      m.x = me.x;
      m.z = me.z;
    }
  }
  if (m.left > 0) return none;
  const graze = Math.hypot(me.x - m.x, me.z - m.z) > m.r;
  c.mark = null;
  c.next = m.i + 1;
  c.wait = restFor(c.next);
  return { struck: true, graze, i: m.i };
}
