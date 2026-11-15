import { HIGH_TIERS } from './highCrafting';
import { realmTitle } from './realms';
import type { ItemDef, SkillActionDef } from './types';

/**
 * Arrows for the bow (roadmap stage 41, from Adorian's idea of paths that fight with what they make).
 *
 * The owner's choice (2026-11-15): a bow's basic shots are free, and its arts spend arrows as they
 * spend qi; with none in the quiver those arts wait. Arrows are made at Artifact Forging, twenty to a
 * craft, from the wood and ore of their realm, and later from the materials of the forged tiers
 * (highCrafting.ts), so a quiver keeps pace with the bow.
 *
 * An arrow made near your own realm bites harder (`ARROW_MIGHT`): the best you hold is loosed first.
 */

export interface ArrowTier {
  id: string;
  name: string;
  icon: string;
  /** The realm it is made for. */
  realm: number;
  /** Artifact Forging level the recipe asks for. */
  level: number;
  secs: number;
  inputs: [string, number][];
  sellPrice: number;
}

/** How many arrows one craft makes. */
export const ARROWS_PER_CRAFT = 20;
/** The most an arrow adds to an art's damage, when made for your realm or above. */
export const ARROW_MIGHT = 0.2;
/** How many realms behind yours an arrow can be made for before it adds nothing. */
export const ARROW_FADE_REALMS = 6;

const EARLY: ArrowTier[] = [
  { id: 'bamboo_arrow', name: 'Bamboo Arrow', icon: '🎋', realm: 0, level: 3, secs: 6, inputs: [['spirit_wood', 2], ['iron_ore', 1]], sellPrice: 1 },
  { id: 'ironwood_arrow', name: 'Ironwood Arrow', icon: '🏹', realm: 1, level: 20, secs: 9, inputs: [['ironwood', 2], ['iron_ore', 3]], sellPrice: 4 },
  { id: 'ember_arrow', name: 'Ember-Fletched Arrow', icon: '🔥', realm: 2, level: 38, secs: 12, inputs: [['ember_wood', 2], ['scorch_iron', 2]], sellPrice: 12 },
  { id: 'thunder_arrow', name: 'Thunder Eagle Arrow', icon: '⚡', realm: 3, level: 52, secs: 15, inputs: [['frost_pine', 2], ['black_iron', 2], ['thunder_eagle_feather', 1]], sellPrice: 40 },
];

/** Then one arrow for every forged tier, from its own rare material and its core. */
const FORGED: ArrowTier[] = HIGH_TIERS.map((t) => ({
  id: `hg_${t.realm}_arrow`,
  name: `${t.epithet} Arrow`,
  icon: '🏹',
  realm: t.realm,
  level: t.level,
  secs: Math.round(t.secs * 0.75),
  inputs: [
    [t.rare, 1],
    [t.core, 1],
  ],
  // A twentieth of a craft's worth of its tier's gear, on the same curve upward.
  sellPrice: Math.max(40, Math.round(100 * Math.pow(3.1, t.realm - 9))),
}));

export const ARROW_TIERS: ArrowTier[] = [...EARLY, ...FORGED];
export const ARROW_BY_ID: Record<string, ArrowTier> = Object.fromEntries(ARROW_TIERS.map((a) => [a.id, a]));

export function arrowItems(): ItemDef[] {
  return ARROW_TIERS.map((a) => ({
    id: a.id,
    name: a.name,
    category: 'material' as const,
    icon: a.icon,
    sellPrice: a.sellPrice,
    description: `Arrows for a bow, made for ${realmTitle(a.realm)}. A bow's arts loose them; made near your own realm, they strike harder.`,
  }));
}

export function arrowRecipes(): SkillActionDef[] {
  return ARROW_TIERS.map((a) => ({
    id: `fletch_${a.id}`,
    skill: 'forging' as const,
    name: `${a.name}s (${ARROWS_PER_CRAFT})`,
    icon: a.icon,
    level: a.level,
    intervalSec: a.secs,
    xp: Math.max(4, Math.round(a.secs * 2.5 * (1 + a.realm / 4))),
    realmReq: a.realm > 0 ? a.realm : undefined,
    inputs: a.inputs.map(([itemId, qty]) => ({ itemId, qty })),
    outputs: [{ itemId: a.id, qty: ARROWS_PER_CRAFT }],
  }));
}

/** What an arrow made for `arrowRealm` adds to an art loosed by a cultivator of `realm`, as a multiplier. */
export function arrowMight(arrowRealm: number, realm: number): number {
  const fresh = Math.max(0, Math.min(1, 1 - (realm - arrowRealm) / ARROW_FADE_REALMS));
  return 1 + ARROW_MIGHT * fresh;
}
