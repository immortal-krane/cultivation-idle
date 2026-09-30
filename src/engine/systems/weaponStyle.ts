import { PATHS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import type { MartialPathId, PathId, WeaponType } from '../../data/types';
import { MARTIAL_PATHS } from '../../data/types';
import { MISMATCH_POTENCY, WEAPON_LABELS } from '../../data/weapons';
import type { GameState } from '../state';

// Weapon affinity. See docs/SPEC.md (M17).
//
// The seven martial paths ARE the weapon styles: what your qi does and what your hands do are one
// choice, made at creation and kept for the life. What remains here is the rule that binds the path
// to the thing you are actually holding.

export function isMartial(path: PathId): path is MartialPathId {
  return (MARTIAL_PATHS as readonly string[]).includes(path);
}

/** What the player is actually holding, or null for an empty hand. */
export function equippedWeaponType(state: GameState): WeaponType | null {
  const id = state.equipment.weapon;
  if (!id) return null;
  return ITEMS[id]?.equip?.weaponType ?? null;
}

/**
 * Whether the weapon in your hand is one your path knows.
 *
 * An empty hand counts as a fist, which is why Quán is the one path that can never be caught
 * holding the wrong thing — and why it gives the least raw damage of the seven.
 *
 * The four paths that are not about weapons are always at home: a soul cultivator is not doing
 * anything with their hands that a fan would interfere with.
 */
export function weaponMatches(state: GameState): boolean {
  const path = PATHS[state.player.activePath];
  if (!path.weapons) return true;
  const held = equippedWeaponType(state) ?? 'fist';
  return path.weapons.includes(held);
}

/** How much of the path actually reaches your hands. */
export function pathPotency(state: GameState): number {
  return weaponMatches(state) ? 1 : MISMATCH_POTENCY;
}

export interface WeaponMismatch {
  /** What is in your hand, by name. */
  held: string;
  /** The path that cannot use it. */
  pathName: string;
  /** What it wants instead, already phrased for a sentence. */
  wants: string;
}

/**
 * Why the weapon arts are not firing, or null when nothing is wrong.
 *
 * This exists because the penalty used to be completely invisible. A cultivator could hold the
 * wrong weapon for a hundred hours while the combat screen reported every technique as "Ready" and
 * nothing ever came out. A rule the player cannot see is not a rule, it is a bug.
 */
export function weaponMismatch(state: GameState): WeaponMismatch | null {
  const path = PATHS[state.player.activePath];
  if (!path.weapons || weaponMatches(state)) return null;
  const id = state.equipment.weapon;
  return {
    held: (id && ITEMS[id]?.name) || 'nothing',
    pathName: path.name,
    wants: path.weapons.map((w) => WEAPON_LABELS[w]).join(' or '),
  };
}
