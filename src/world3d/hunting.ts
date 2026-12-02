import { MONSTERS } from '../data/combat';
import { BURST, HUNTING_GROUND_BY_ID, STRIKE_REACH, STRIKE_SEC } from '../data/hunt';
import type { HandArt, HandBlow } from '../engine/systems/hunt';
import { calm, foeInReach, newHerd, tickHerd, wound, type Foe, type Herd, type HerdEvent } from './herd';
import { sendHome, tickRaid, type RaidParty } from './raiders';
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
  kind: 'dealt' | 'crit' | 'miss' | 'taken' | 'dodged' | 'parried';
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

/** A foe's height and room: its own if it has them (a raider), else its kind's. */
export function sizeOf(f: Foe): { height: number; radius: number } {
  return f.size ?? foeSize(f.monsterId, f.king);
}

function seedOf(s: string): number {
  return [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) | 0;
}

export class HuntField {
  readonly herds: Herd[];
  /** A raiding party at your sect's gate (raiders.ts), while there is one. */
  party: RaidParty | null = null;
  /** Asked every step while a party is here: is the raid over (in the engine)? Then they go. */
  raidOver: () => boolean = () => false;
  private readonly blocked?: (x: number, z: number) => boolean;
  floats: Float[] = [];
  clock = 0;
  private strikeAt = 0;
  private artReadyAt: Record<string, number> = {};
  private burstAt = 0;
  private nextFloat = 1;

  constructor(site: Site, blocked?: (x: number, z: number) => boolean) {
    // Each herd numbers its foes from its own million, so no two in the region share a number.
    this.herds = site.grounds.map((g, i) => newHerd(HUNTING_GROUND_BY_ID[g.id], g, seedOf(g.id), blocked, i * 1_000_000 + 1));
    this.blocked = blocked;
  }

  /** A raiding party comes up the road, to stay until `over` says the raid is done. */
  bringRaid(party: RaidParty, over: () => boolean): void {
    this.party = party;
    this.raidOver = over;
  }

  /** Everything that can be fought here: the herds' and the raiders'. */
  get foes(): Foe[] {
    return [...this.herds.flatMap((h) => h.foes), ...(this.party?.foes ?? [])];
  }

  private get bands(): { foes: Foe[] }[] {
    return this.party ? [...this.herds, this.party] : this.herds;
  }

  /** Moves the herds and the numbers on. `me` is null while you are not there to be hunted. */
  tick(dt: number, me: { x: number; z: number } | null): HerdEvent[] {
    this.clock += dt;
    for (const f of this.floats) f.age += dt;
    this.floats = this.floats.filter((f) => f.age < FLOAT_SEC);
    const events = this.herds.flatMap((h) => tickHerd(h, dt, me));
    if (this.party) {
      if (!this.party.leaving && this.raidOver()) sendHome(this.party);
      events.push(...tickRaid(this.party, dt, me, this.blocked));
    }
    return events;
  }

  /** What a strike from `me` would land on: the nearest live foe in reach, allowing for its size. */
  target(me: { x: number; z: number }): Foe | null {
    return foeInReach(this.bands, me, STRIKE_REACH + 0.8);
  }

  foe(uid: number): Foe | undefined {
    return this.foes.find((f) => f.uid === uid);
  }

  /**
   * A swordsman's blow asked for now and landing `after` seconds later (walker.ts, schedule): the
   * wait for the next starts now, as it would have for a blow landed at once, so the fight keeps its
   * pace; and no sooner than this one lands, so one blow is never overtaken by the next.
   */
  hold(burst: boolean, after: number) {
    this.strikeAt = this.clock + Math.max(STRIKE_SEC, after + 0.02);
    if (burst) this.burstAt = this.clock + BURST.cooldownSec;
  }

  /** Seconds until a strike (or a burst) can be struck again: 0 if now. */
  wait(burst = false): number {
    return Math.max(0, (burst ? this.burstAt : this.strikeAt) - this.clock);
  }

  /**
   * Your blow has been rolled (by the engine): wound the foe, show the number, and start the wait
   * for the next. Returns true if that killed it.
   */
  dealt(foe: Foe, blow: HandBlow, burst: boolean, gated = true): boolean {
    if (gated) this.strikeAt = this.clock + STRIKE_SEC;
    if (burst && gated) this.burstAt = this.clock + BURST.cooldownSec;
    const { height } = sizeOf(foe);
    this.float(blow.hit ? String(blow.amount) : 'miss', blow.hit ? (blow.crit ? 'crit' : 'dealt') : 'miss', foe.x, height + 0.3, foe.z);
    if (!blow.hit) return false;
    wound(foe, blow.amount);
    return foe.mode === 'dead';
  }

  /**
   * An art's blows have been rolled (by the engine): each one wounds the foe and shows its number,
   * one above the other; one that stuns leaves it dazed. The art waits `cooldown` seconds before it
   * can be cast again. Returns true if that killed it.
   */
  artHit(foe: Foe | null, art: HandArt, cooldown: number): boolean {
    this.artReadyAt[art.technique.id] = this.clock + cooldown;
    if (!foe) return false;
    const { height } = sizeOf(foe);
    art.blows.forEach((b, i) => {
      this.float(b.hit ? String(b.amount) : 'miss', b.hit ? (b.crit ? 'crit' : 'dealt') : 'miss', foe.x, height + 0.3 + i * 0.45, foe.z);
      if (b.hit && foe.mode !== 'dead') wound(foe, b.amount);
    });
    if (foe.mode !== 'dead' && art.stunSec > 0) {
      foe.mode = 'recover';
      foe.timer = art.stunSec;
      foe.provoked = true;
    }
    return foe.mode === 'dead';
  }

  /** Seconds until this art can be cast again: 0 if now. */
  artWait(techniqueId: string): number {
    return Math.max(0, (this.artReadyAt[techniqueId] ?? 0) - this.clock);
  }

  /** A foe's blow at you: what it did, shown over your head. */
  /** A blow turned aside by Returning Mirror's guard (walker.ts, meetBlow): it does nothing. */
  parried(me: { x: number; z: number }) {
    this.float('parried', 'parried', me.x, 2.6, me.z);
  }

  took(me: { x: number; z: number }, blow: HandBlow | null, dodged: boolean) {
    if (dodged) this.float('dodged', 'dodged', me.x, 2.6, me.z);
    else if (blow) this.float(blow.hit ? `−${blow.amount}` : 'miss', blow.hit ? 'taken' : 'miss', me.x, 2.6, me.z);
    // Skin Tempering's payoff, where you can see it (data/bodyRoad.ts).
    if (blow?.absorbed) this.float(`tempered skin absorbed ${blow.absorbed}`, 'dodged', me.x, 3.1, me.z);
  }

  /** Everything goes home: you were driven off, or left. */
  calm() {
    for (const h of this.herds) calm(h);
  }

  /** Where the live foes stand, and how much room each takes, for walking round them. */
  /** Whether anything is coming for you, winding up at you or catching its breath beside you. */
  threatened(): boolean {
    // A raider catching their breath between blows at the guards is not coming for you.
    return this.foes.some((f) => f.mode === 'chase' || f.mode === 'windup' || (f.mode === 'recover' && (f.raider === undefined || f.provoked)));
  }

  bodies(): { x: number; z: number; r: number }[] {
    return this.foes.filter((f) => f.mode !== 'dead').map((f) => ({ x: f.x, z: f.z, r: sizeOf(f).radius }));
  }

  private float(text: string, kind: Float['kind'], x: number, y: number, z: number) {
    // Two numbers at once sit side by side rather than on top of each other.
    const n = this.floats.filter((f) => f.age < 0.3).length;
    this.floats.push({ id: this.nextFloat++, text, kind, x: x + (n % 2 ? 0.5 : -0.5) * Math.min(1, n), y, z, age: 0 });
  }
}
