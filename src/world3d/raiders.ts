import { AGGRO_RADIUS, FOE_REACH, FOE_WINDUP_SEC } from '../data/hunt';
import { LANDS_WITHIN, type Foe, type HerdEvent } from './herd';

/**
 * A raiding party at your sect's gate, moving (Roadmap stage 3; the rules of the raid are
 * engine/systems/raid.ts). Pure, like the herds (herd.ts): the scene draws what this says and the
 * engine rolls the blows it reports.
 *
 * They come up the road from the south in a column, making for the gate. Come near and they turn
 * on you, wind up and swing, and a swing you have stepped out of misses, as a monster's does. The
 * rest reach the gate and fight the guards across it, which is nothing you need to dodge. Cut down,
 * they stay down. When the raid is over they go back down the road and are gone.
 */

/** The human figures a raid is drawn with: the monsters that are people (art/models/monsters/). */
export const RAIDER_LOOKS = ['rogueCultivator', 'bloodMoonDisciple', 'ashenCultivator'] as const;
export const LEADER_LOOK = 'demonicElder';

/** A person's height, and the room they take: raiders are people, whatever their rank. */
export const RAIDER_SIZE = { height: 1.95, radius: 0.5 };
export const LEADER_SIZE = { height: 2.25, radius: 0.55 };

const MARCH_SPEED = 2.6;
const CHASE_SPEED = 3.7;
/** Once they have turned on you, this far behind and they go back to the gate. */
const LOSE_SIGHT = 28;
/** How far from you each raider stands to strike: inside their reach, a place each round you. */
const RING = FOE_REACH - 0.7;
/** How long a blow at the guards takes, and how long between them. */
const GUARD_BLOW_SEC = 0.9;

export interface RaidParty {
  foes: Foe[];
  /** Where they stand to fight the guards, one place each along the front of the gate. */
  slots: { x: number; z: number }[];
  /** Where they came up the road from, and go back down to. */
  road: { x: number; z: number };
  /** The raid is over: they are going. */
  leaving: boolean;
  seed: number;
}

function rand(p: RaidParty): number {
  p.seed = (p.seed + 0x6d2b79f5) | 0;
  let t = p.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * The party: `party` of them, the last leading, `cut` already down (a raid met, left and come back
 * to is not one that is, but the engine is the authority on who stands). `gate` is the middle of
 * the gate's front; they come from `road`, south of it.
 */
export function newRaidParty(o: {
  party: number;
  cut: number[];
  names: (i: number) => string;
  hp: (i: number) => number;
  gate: { x: number; z: number };
  road: { x: number; z: number };
  firstUid: number;
  seed: number;
}): RaidParty {
  const p: RaidParty = { foes: [], slots: [], road: o.road, leaving: false, seed: o.seed };
  for (let i = 0; i < o.party; i++) {
    const lead = i === o.party - 1;
    // Two abreast up the road, the one leading at the back.
    const row = Math.floor(i / 2);
    const x = o.road.x + (i % 2 ? 1.3 : -1.3) + (rand(p) - 0.5) * 0.6;
    const z = o.road.z + row * 2.6 + rand(p) * 0.8;
    const hp = o.hp(i);
    const down = o.cut.includes(i);
    p.foes.push({
      uid: o.firstUid + i,
      monsterId: lead ? LEADER_LOOK : RAIDER_LOOKS[i % RAIDER_LOOKS.length],
      king: false,
      x,
      z,
      facing: Math.atan2(o.gate.x - x, o.gate.z - z),
      hp: down ? 0 : hp,
      maxHp: hp,
      mode: down ? 'dead' : 'roam',
      timer: down ? 0 : rand(p) * 0.6,
      goal: { x, z },
      provoked: false,
      raider: i,
      name: o.names(i),
      size: lead ? LEADER_SIZE : RAIDER_SIZE,
    });
    p.slots.push({ x: o.gate.x + (i - (o.party - 1) / 2) * 1.8, z: o.gate.z + (i % 2) * 0.6 });
  }
  return p;
}

function moveTo(f: Foe, x: number, z: number, speed: number, dt: number, blocked?: (x: number, z: number) => boolean): number {
  const dx = x - f.x;
  const dz = z - f.z;
  const d = Math.hypot(dx, dz);
  if (d < 1e-6) return 0;
  const step = Math.min(d, speed * dt);
  const nx = f.x + (dx / d) * step;
  const nz = f.z + (dz / d) * step;
  f.facing = Math.atan2(dx, dz);
  if (blocked?.(nx, nz)) return 0;
  f.x = nx;
  f.z = nz;
  return d - step;
}

/** The raid is over: those still standing turn and go back down the road. */
export function sendHome(p: RaidParty): void {
  p.leaving = true;
  for (const f of p.foes) {
    if (f.mode === 'dead') continue;
    f.mode = 'home';
    f.provoked = false;
  }
}

/**
 * One step of the party. `me` is where you stand, or null if you are not there to be fought (a
 * sheet open, or driven off). Returns the swings at you that came down this step.
 */
export function tickRaid(p: RaidParty, dt: number, me: { x: number; z: number } | null, blocked?: (x: number, z: number) => boolean): HerdEvent[] {
  const events: HerdEvent[] = [];
  for (const f of p.foes) {
    f.timer -= dt;
    if (f.mode === 'dead') continue;
    const i = f.raider ?? 0;
    const slot = p.slots[i] ?? p.slots[0];
    const toMe = me ? Math.hypot(me.x - f.x, me.z - f.z) : Infinity;
    const interval = i === p.foes.length - 1 ? 2.8 : 2.4;

    if (p.leaving) {
      // Gone down the road: out of sight at once (a dead foe with no time left is not drawn).
      if (moveTo(f, p.road.x, p.road.z + 20, CHASE_SPEED, dt) < 2) {
        f.mode = 'dead';
        f.timer = 0;
      }
      continue;
    }

    switch (f.mode) {
      case 'roam': {
        if (me && toMe < AGGRO_RADIUS) {
          f.mode = 'chase';
          f.provoked = true;
          break;
        }
        // Up the road to the gate; there, blows at the guards across it, a breath between each.
        if (moveTo(f, slot.x, slot.z, MARCH_SPEED, dt, blocked) > 0.3) break;
        f.facing = Math.PI;
        if (f.timer <= 0) {
          f.mode = 'recover';
          f.provoked = false;
          f.timer = GUARD_BLOW_SEC;
        }
        break;
      }
      case 'chase': {
        if (!me || toMe > LOSE_SIGHT) {
          f.mode = 'roam';
          f.provoked = false;
          break;
        }
        if (toMe <= FOE_REACH - 0.3) {
          f.mode = 'windup';
          f.timer = FOE_WINDUP_SEC;
          f.facing = Math.atan2(me.x - f.x, me.z - f.z);
          break;
        }
        // Each to their own side of you, so a party surrounds you rather than piling into one heap.
        const a = (i / p.foes.length) * Math.PI * 2;
        moveTo(f, me.x + Math.sin(a) * RING, me.z + Math.cos(a) * RING, CHASE_SPEED, dt, blocked);
        break;
      }
      case 'windup': {
        if (f.timer > 0) break;
        events.push({ kind: 'swing', uid: f.uid, monsterId: f.monsterId, lands: toMe <= LANDS_WITHIN, raider: i });
        f.mode = 'recover';
        f.provoked = true;
        f.timer = Math.max(0.3, interval - FOE_WINDUP_SEC);
        break;
      }
      case 'recover': {
        if (f.timer > 0) break;
        if (f.provoked) f.mode = 'chase';
        else {
          // A blow at the guards struck: a breath, then the next.
          f.mode = 'roam';
          f.timer = 0.6 + rand(p) * 1.2;
        }
        break;
      }
      default: {
        // Anything else (sent home by a calm that is not theirs): back to the gate.
        f.mode = 'roam';
        f.provoked = false;
      }
    }
  }
  return events;
}
