import { MONSTERS } from '../data/combat';
import { BURST, HUNTING_GROUND_BY_ID, STRIKE_REACH, STRIKE_SEC } from '../data/hunt';
import type { HandBlow } from '../engine/systems/hunt';
import { calm, foeInReach, newHerd, tickHerd, wound, type Foe, type Herd, type HerdEvent } from './herd';
import type { Site } from './site';

/**
 * A region's hunt, between frames (docs/SPEC.md (M19), M19.6): its herds, what you can hit, how soon
 * you can hit again, and the numbers rising off whoever was hit. No drawing and no engine here:
 * the scene (HuntScene.tsx) draws it, the walk (WalkMode.tsx) asks the engine to roll each blow,
 * and this keeps the score.
 */

/** A number rising off whoever was hit, for a moment. */
export interface Float {
  id: number;
  text: string;
  kind: 'dealt' | 'crit' | 'miss' | 'taken' | 'dodged';
  x: number;
  y: number;
  z: number;
  age: number;
}

/** How long a number hangs in the air. */
export const FLOAT_SEC = 1.1;

/** How tall a monster stands, in metres, and how much room it takes: by its realm, a king larger. */
export function foeSize(monsterId: string, king: boolean): { height: number; radius: number } {
  const realm = MONSTERS[monsterId]?.realm ?? 0;
  const height = Math.min(4.2, 1.7 + realm * 0.5) * (king ? 1.6 : 1);
  return { height, radius: height * 0.26 };
}

function seedOf(s: string): number {
  return [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) | 0;
}

export class HuntField {
  readonly herds: Herd[];
  floats: Float[] = [];
  clock = 0;
  private strikeAt = 0;
  private burstAt = 0;
  private nextFloat = 1;

  constructor(site: Site, blocked?: (x: number, z: number) => boolean) {
    // Each herd numbers its foes from its own million, so no two in the region share a number.
    this.herds = site.grounds.map((g, i) => newHerd(HUNTING_GROUND_BY_ID[g.id], g, seedOf(g.id), blocked, i * 1_000_000 + 1));
  }

  /** Moves the herds and the numbers on. `me` is null while you are not there to be hunted. */
  tick(dt: number, me: { x: number; z: number } | null): HerdEvent[] {
    this.clock += dt;
    for (const f of this.floats) f.age += dt;
    this.floats = this.floats.filter((f) => f.age < FLOAT_SEC);
    return this.herds.flatMap((h) => tickHerd(h, dt, me));
  }

  /** What a strike from `me` would land on: the nearest live foe in reach, allowing for its size. */
  target(me: { x: number; z: number }): Foe | null {
    return foeInReach(this.herds, me, STRIKE_REACH + 0.8);
  }

  foe(uid: number): Foe | undefined {
    for (const h of this.herds) for (const f of h.foes) if (f.uid === uid) return f;
    return undefined;
  }

  /** Seconds until a strike (or a burst) can be struck again: 0 if now. */
  wait(burst = false): number {
    return Math.max(0, (burst ? this.burstAt : this.strikeAt) - this.clock);
  }

  /**
   * Your blow has been rolled (by the engine): wound the foe, show the number, and start the wait
   * for the next. Returns true if that killed it.
   */
  dealt(foe: Foe, blow: HandBlow, burst: boolean): boolean {
    this.strikeAt = this.clock + STRIKE_SEC;
    if (burst) this.burstAt = this.clock + BURST.cooldownSec;
    const { height } = foeSize(foe.monsterId, foe.king);
    this.float(blow.hit ? String(blow.amount) : 'miss', blow.hit ? (blow.crit ? 'crit' : 'dealt') : 'miss', foe.x, height + 0.3, foe.z);
    if (!blow.hit) return false;
    wound(foe, blow.amount);
    return foe.mode === 'dead';
  }

  /** A foe's blow at you: what it did, shown over your head. */
  took(me: { x: number; z: number }, blow: HandBlow | null, dodged: boolean) {
    if (dodged) this.float('dodged', 'dodged', me.x, 2.6, me.z);
    else if (blow) this.float(blow.hit ? `−${blow.amount}` : 'miss', blow.hit ? 'taken' : 'miss', me.x, 2.6, me.z);
  }

  /** Everything goes home: you were driven off, or left. */
  calm() {
    for (const h of this.herds) calm(h);
  }

  /** Where the live foes stand, and how much room each takes, for walking round them. */
  /** Whether anything is coming for you, winding up at you or catching its breath beside you. */
  threatened(): boolean {
    return this.herds.some((h) => h.foes.some((f) => f.mode === 'chase' || f.mode === 'windup' || f.mode === 'recover'));
  }

  bodies(): { x: number; z: number; r: number }[] {
    return this.herds.flatMap((h) => h.foes.filter((f) => f.mode !== 'dead').map((f) => ({ x: f.x, z: f.z, r: foeSize(f.monsterId, f.king).radius })));
  }

  private float(text: string, kind: Float['kind'], x: number, y: number, z: number) {
    // Two numbers at once sit side by side rather than on top of each other.
    const n = this.floats.filter((f) => f.age < 0.3).length;
    this.floats.push({ id: this.nextFloat++, text, kind, x: x + (n % 2 ? 0.5 : -0.5) * Math.min(1, n), y, z, age: 0 });
  }
}
