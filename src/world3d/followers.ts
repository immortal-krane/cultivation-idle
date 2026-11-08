import { BEAST_BY_ID } from '../data/beasts';
import { COMPANION_BY_ID } from '../data/companions';
import type { GameState } from '../engine/state';
import { activeCompanions } from '../engine/systems/beasts';
import { discipleAtSide } from '../engine/systems/lineage';
import { angleDelta } from './controller';
import { castLook, type Look } from './people';

/**
 * Who walks with you (Roadmap stage 1, docs/SPEC.md (M19)): your Dao companion, the disciple at your
 * side, and the beasts you have out. They are with you in every fight already (systems/allies.ts);
 * in the walk they are with you too, a loose group a few steps behind, catching up when you run and
 * looking where you look when you stop.
 *
 * Pure: who they are, where each one's place is, and a step towards it. FollowersScene draws them.
 */

export interface Follower {
  key: string;
  /** Townsfolk only ever stay where they are, in a town's buildings (InteriorMode.tsx). */
  kind: 'partner' | 'disciple' | 'beast' | 'townsfolk' | 'master' | 'child';
  name: string;
  /** A person: how they are drawn without a model, and the cast id of the one with a model. */
  look?: Look;
  castId?: string;
  /** A townsperson: which of the townsfolk models draws them (people.ts). */
  model?: string;
  /** A beast: its species (whose model, art/models/beasts/<species>.glb, it is drawn from), its
   * icon (drawn on a card while it has no model), and the monster it hatched from, for its size. */
  species?: string;
  icon?: string;
  monsterId?: string;
}

export interface FollowState {
  x: number;
  z: number;
  facing: number;
  moving: boolean;
}

const DISCIPLE_ROBE: Record<'male' | 'female', [string, string]> = {
  male: ['#4a5a6a', '#c9a24a'],
  female: ['#5a4a6a', '#c9a24a'],
};

export function followersOf(state: GameState): Follower[] {
  const out: Follower[] = [];
  const partner = state.companions.partner;
  if (partner && COMPANION_BY_ID[partner]) {
    out.push({ key: `partner:${partner}`, kind: 'partner', name: COMPANION_BY_ID[partner].name, castId: partner, look: castLook(partner) });
  }
  const d = discipleAtSide(state);
  if (d) {
    const [robe, trim] = DISCIPLE_ROBE[d.gender];
    out.push({ key: `disciple:${d.uid}`, kind: 'disciple', name: d.name, look: { robe, trim, hair: '#17181b', gender: d.gender, height: 0.95 } });
  }
  for (const b of activeCompanions(state)) {
    const def = BEAST_BY_ID[b.species];
    out.push({ key: `beast:${b.uid}`, kind: 'beast', name: def.name, species: b.species, icon: def.icon, monsterId: def.eggSource?.monsterId });
  }
  return out;
}

/** Each one's place, behind and to the side, in the walker's own frame (right, forward). */
const SLOTS: [number, number][] = [
  [-1.9, -0.6],
  [1.9, -0.6],
  [-3.2, -1.2],
  [3.2, -1.2],
  [-2.3, 1.4],
  [2.3, 1.4],
];

/**
 * How large somebody is drawn by how far they are from the camera: nothing right against the lens,
 * whole from a few steps on. Close to a phone's camera a boar was a third of the screen (the owner's).
 */
export function nearCameraScale(metres: number): number {
  return Math.max(0, Math.min(1, (metres - 1.6) / 1.8));
}

/** Where follower `i` would stand, behind somebody at `me` facing `facing`. */
export function followSlot(i: number, me: { x: number; z: number }, facing: number): { x: number; z: number } {
  const [right, forward] = SLOTS[i % SLOTS.length];
  const back = Math.floor(i / SLOTS.length) * 2;
  // Facing is a heading from +z towards +x (atan2(dx, dz)), so forward is (sin, cos) and right is (cos, -sin).
  const fx = Math.sin(facing);
  const fz = Math.cos(facing);
  const ahead = forward - back;
  return { x: me.x + fz * right + fx * ahead, z: me.z - fx * right + fz * ahead };
}

/** Further than this and they are simply there: a ferry crossing, a jump down a cliff. */
export const FOLLOW_LEASH = 26;
const WALK = 1.4;

/**
 * One step towards their place. Slow when nearly there, as fast as you are going (and a little
 * more, to catch up) when you are going somewhere, and never through a long chase.
 */
export function followStep(f: FollowState, slot: { x: number; z: number }, me: { speed: number; facing: number }, dt: number): FollowState {
  const dx = slot.x - f.x;
  const dz = slot.z - f.z;
  const d = Math.hypot(dx, dz);
  if (d > FOLLOW_LEASH) return { x: slot.x, z: slot.z, facing: me.facing, moving: false };
  if (d < 0.25) return { ...f, facing: f.facing + angleDelta(f.facing, me.facing) * Math.min(1, dt * 3), moving: false };
  const speed = Math.min(d * 2.5, Math.max(WALK, me.speed * 1.15));
  const step = Math.min(d, speed * dt);
  return { x: f.x + (dx / d) * step, z: f.z + (dz / d) * step, facing: f.facing + angleDelta(f.facing, Math.atan2(dx, dz)) * Math.min(1, dt * 8), moving: speed * dt > 0.002 };
}
