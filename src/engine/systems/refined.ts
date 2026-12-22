import { forgeBandRange, forgedId, FAMILY_BY_ID, parseForged } from '../../data/gearAffixes';
import { isGraded, ITEMS } from '../../data/items';
import { elixirId, INVENTION_LEVEL, inventionKey, PROPERTIES, REFINED_BY_ID, REFINED_CRAFTS, type RefinedDef } from '../../data/refined';
import { YEAR_REAL_SEC } from '../../data/time';
import type { SkillActionDef, SkillId } from '../../data/types';
import { randInt } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { addItem, itemCount, removeItem } from './inventory';
import { gainSkillXp, skillLevel } from './skills';

/**
 * Working a refined material into a craft (roadmap stage 58, Release 2, data/refined.ts). Each graded
 * craft that takes one has a "Work in" choice in its setup. While you hold the chosen material, every
 * batch with grades spends one and is finer for it; at the anvil, a piece whose slot takes the
 * material's property comes out already forged with that stat. With none held, the batch is as it
 * always was.
 */

/** The refined materials that can be worked into a craft. */
export function refinedFor(skill: SkillId) {
  return Object.values(REFINED_BY_ID).filter((r) => r.usedIn === skill && r.quality > 0);
}

/** Chooses the material worked into a craft, or none. */
export function setWorkedIn(g: GameContext, skill: SkillId, itemId: string | null): void {
  if (!REFINED_CRAFTS.includes(skill)) return;
  const r = itemId ? REFINED_BY_ID[itemId] : undefined;
  if (itemId && (!r || r.usedIn !== skill)) return;
  const c = (g.state.crafting.refined ??= {});
  if (itemId) c[skill] = itemId;
  else delete c[skill];
  g.invalidate();
}

/** The material that will be worked into this batch: chosen, held, and a batch with grades to raise. */
export function workedIn(state: GameState, def: SkillActionDef): RefinedDef | null {
  const id = state.crafting.refined?.[def.skill];
  const r = id ? REFINED_BY_ID[id] : undefined;
  if (!r || r.usedIn !== def.skill || itemCount(state, r.id) <= 0) return null;
  // Only a batch with something graded in it: an ingot is never worked into the making of an ingot.
  if (!def.outputs.some((o) => o.chance === undefined && isGraded(o.itemId))) return null;
  return r;
}

/** Spends the material worked into a batch as it comes out. */
export function spendWorkedIn(state: GameState, r: RefinedDef): void {
  removeItem(state, r.id, 1);
}

/**
 * The piece a forged batch comes out as, with the material's stat forged into it when its slot takes
 * the property: the same stat, at a band from your Forging level, that the forge's own step gives.
 * A piece already forged, or one whose slot does not take it, comes out as it was.
 */
export function forgeInto(g: GameContext, r: RefinedDef, itemId: string, forgingLevel: number): string {
  const slot = ITEMS[itemId]?.equip?.slot;
  const family = slot ? PROPERTIES[r.property].forges[slot] : undefined;
  if (!family || !FAMILY_BY_ID[family] || parseForged(itemId)) return itemId;
  const [lo, hi] = forgeBandRange(forgingLevel);
  return forgedId({ base: itemId, family, band: randInt(g.state.rng, lo, hi), matRealm: r.realm, merge: 0 });
}

// ── Inventions ───────────────────────────────────────────────────────────────────────────────────

/** The inventions you know, kept for every life (legacy). */
export const inventions = (state: GameState): string[] => state.legacy.inventions ?? [];

/** Seconds of world time until you can invent something new again: one invention a game year. */
export function inventionWait(state: GameState): number {
  const at = state.crafting.inventedAt;
  return at === undefined || at === null ? 0 : Math.max(0, at + YEAR_REAL_SEC - state.time.worldSec);
}

/** The key three refined materials make, or null when they are not three refined materials. */
export function keyOf(ids: string[]): string | null {
  const defs = ids.map((id) => REFINED_BY_ID[id]);
  return defs.length === 3 && defs.every(Boolean) ? inventionKey(defs.map((r) => r.property)) : null;
}

/** Alchemy XP for a new invention. */
const INVENTION_XP = 2000;

/** Why these three cannot be brewed into an elixir now, or null. */
export function brewBlocker(state: GameState, ids: string[]): string | null {
  const key = keyOf(ids);
  if (!key) return 'Choose three refined materials.';
  // A known invention is brewed at any level, in any life; only a new one asks for a grand master.
  const known = inventions(state).includes(key);
  if (!known && skillLevel(state, 'alchemy') < INVENTION_LEVEL) return `Inventing takes Alchemy level ${INVENTION_LEVEL}.`;
  const need = new Map<string, number>();
  for (const id of ids) need.set(id, (need.get(id) ?? 0) + 1);
  for (const [id, n] of need) if (itemCount(state, id) < n) return `You need ${n} ${ITEMS[id].name}.`;
  if (!known && inventionWait(state) > 0) return 'You have invented something this year already. A new invention waits for the next.';
  return null;
}

/**
 * Brews an elixir from three refined materials. The first time a combination is brewed it is an
 * invention, kept for every life after; once a game year. Returns the elixir's id, or null.
 */
export function brewInvention(g: GameContext, ids: string[]): string | null {
  const s = g.state;
  if (brewBlocker(s, ids)) return null;
  const key = keyOf(ids)!;
  for (const id of ids) removeItem(s, id, 1);
  const elixir = elixirId(key);
  addItem(s, elixir, 1);
  if (!inventions(s).includes(key)) {
    gainSkillXp(g, 'alchemy', INVENTION_XP);
    (s.legacy.inventions ??= []).push(key);
    s.crafting.inventedAt = s.time.worldSec;
    addStat(s, 'inventions');
    g.log(`💡 An invention of your own: the ${ITEMS[elixir].name}. Its recipe is yours in every life after this one.`, 'craft');
  } else {
    // Brewed again, it teaches what its materials do, no more: at a new invention's worth each, a
    // known recipe and cheap paper took Alchemy to 99 in minutes (security audit, 2026-12-22).
    gainSkillXp(g, 'alchemy', ids.reduce((xp, id) => xp + REFINED_BY_ID[id].xp, 0));
    g.log(`You brew the ${ITEMS[elixir].name} from your own recipe.`, 'craft');
  }
  g.invalidate();
  return elixir;
}
