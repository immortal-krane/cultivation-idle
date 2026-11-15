import type { WeaponType } from './types';

// Weapon affinity. See docs/SPEC.md (M17).
//
// The seven martial paths in src/data/combat.ts ARE the weapon styles; this file is only about the
// rule that binds a path to the thing in your hand.

/**
 * What the path gives you while you are holding the wrong thing. The path still knows what it
 * knows, but a spear form performed with a fan is mostly an impression of a spear form.
 *
 * This is the whole penalty for the path's own qi techniques. Its WEAPON ARTS are a separate
 * matter: those are forms for one specific weapon, and they do not come out at all.
 */
export const MISMATCH_POTENCY = 0.35;

/** What to call each weapon type when telling a player what they should be holding. */
export const WEAPON_LABELS: Record<WeaponType, string> = {
  jian: 'a straight sword',
  dao: 'a saber',
  qiang: 'a spear',
  gun: 'a staff',
  bian: 'a whip or chain',
  shan: 'a war fan',
  fist: 'your fists, or gauntlets',
  gong: 'a bow',
  xian: 'puppet threads',
  huabi: 'a painting brush',
  maobi: 'a writing brush',
};

/** Weapon types, re-exported so callers do not have to know it is declared in types.ts. */
export type { WeaponType };
