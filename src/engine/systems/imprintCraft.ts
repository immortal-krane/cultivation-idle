// The Crafts branch of the Imprint rework (data/imprints.ts), with its keystone and confluences:
// Apprentice's Notebook (Craftsman's Soul), Gather to Order (Gatherer's Eye), A Maker's Mark
// (Artisan's Hands), A Day at the Kiln (Swift Hands), The Master's Margin's three batches, Lucky
// Hands' first craft, Grandmaster's Legacy's masterwork and Forged Body's bound robe. skills.ts and
// physique.ts call in.

import { QUALITY_THRESHOLDS } from '../../data/crafting';
import { FORGED_DEFENSE_PCT, FORGED_EVERY, FORGED_MAX, KILN_AFTER, KILN_FASTER, MAKERS_MARK_AFTER, NOTEBOOK_MULT, NOTEBOOK_STAMPS, ORDER_EVERY } from '../../data/imprints';
import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import type { ModifierSource } from '../modifiers';

import { impNow, impOf, onceIn, owns, prefsNow, prefsOf } from './imprints';
import { addItem, itemCount } from './inventory';

/** An ordinary good: not money, a key, a road's token or a teaching scroll. */
export const ordinaryGood = (id: string) => {
  const it = ITEMS[id];
  return !!it && it.category !== 'currency' && !it.road && !it.teaches;
};

// ── Apprentice's Notebook (Craftsman's Soul) ────────────────────────────────────────────────────

/** Pin the profession that keeps a notebook in every life (unset: the first you craft). This life's changes only before its first stamp. */
export function chooseNotebook(g: GameContext, skill: SkillId): boolean {
  const s = g.state;
  const n = impNow(s).notebook;
  if (!owns(s, 'craftMemory') || !SKILLS[skill]) return false;
  prefsOf(s).notebook = skill;
  if (!n || n.recipes.length === 0) impOf(s).notebook = { skill, recipes: [] };
  g.invalidate();
  return true;
}

/** The XP a completed recipe is multiplied by: three times for one of the notebook's first five. Stamps it. */
export function notebookMult(state: GameState, def: SkillActionDef): number {
  // Opened by itself: by the profession pinned, else by the first you craft in this life.
  if (owns(state, 'craftMemory') && !impNow(state).notebook && SKILLS[def.skill]?.kind === 'artisan') {
    const pin = prefsNow(state).notebook;
    impOf(state).notebook = { skill: (pin && SKILLS[pin as SkillId] ? pin : def.skill) as SkillId, recipes: [] };
  }
  const n = impNow(state).notebook;
  if (!n || !owns(state, 'craftMemory') || n.skill !== def.skill || n.recipes.length >= NOTEBOOK_STAMPS || n.recipes.includes(def.id)) return 1;
  n.recipes.push(def.id);
  return NOTEBOOK_MULT;
}

// ── Gather to Order (Gatherer's Eye) ────────────────────────────────────────────────────────────

/** Ingredients an order can name: anything a gathering gives as its sure yield. */
export function orderOptions(): string[] {
  const out = new Set<string>();
  for (const d of Object.values(SKILL_ACTIONS)) if (SKILLS[d.skill]?.kind === 'gathering') for (const o of d.outputs) if (o.chance === undefined) out.add(o.itemId);
  return [...out].filter((id) => ITEMS[id]);
}

/** At a life's start: the order kept in your preferences is placed again, its count from nothing. */
export function keepOrder(next: GameState): void {
  const o = prefsNow(next).order;
  if (!o || !owns(next, 'gathererSoul') || !orderOptions().includes(o.itemId)) return;
  impOf(next).order = { itemId: o.itemId, want: o.want, count: 0 };
}

export function setOrder(g: GameContext, itemId: string | null, want = 0): boolean {
  const s = g.state;
  if (!owns(s, 'gathererSoul')) return false;
  // The order stays from life to life (the Legacy rework): kept in your preferences too.
  if (itemId === null) {
    delete impOf(s).order;
    delete prefsOf(s).order;
  } else {
    if (!orderOptions().includes(itemId) || !(want > 0)) return false;
    impOf(s).order = { itemId, want: Math.floor(want), count: 0 };
    prefsOf(s).order = { itemId, want: Math.floor(want) };
  }
  g.invalidate();
  return true;
}

/** A gathering done: every third that yields the ordered ingredient gives one more, until you hold what you asked for. */
export function orderGather(g: GameContext, def: SkillActionDef): void {
  const s = g.state;
  const o = impNow(s).order;
  if (!o || !owns(s, 'gathererSoul') || itemCount(s, o.itemId) >= o.want) return;
  if (!def.outputs.some((x) => x.itemId === o.itemId && x.chance === undefined)) return;
  o.count++;
  if (o.count % ORDER_EVERY) return;
  addItem(s, o.itemId, 1);
  addStat(s, `made_${o.itemId}`, 1);
  g.log(`🌿 Gather to Order: one more ${ITEMS[o.itemId].name} (${Math.min(o.want, itemCount(s, o.itemId))} of ${o.want}).`, 'find');
}

// ── A Maker's Mark (Artisan's Hands) ────────────────────────────────────────────────────────────

/** The grade a recipe is wanted at: the cap you set for its craft, or the top. */
const wanted = (state: GameState, skill: SkillId) => state.crafting.qualityCap?.[skill] ?? QUALITY_THRESHOLDS.length;

/** How many grades this batch is lifted: one, after three in a row of the recipe came out below the grade wanted. */
export function makersLift(state: GameState, def: SkillActionDef): number {
  return owns(state, 'artisanHands') && (impNow(state).marks?.[def.id] ?? 0) >= MAKERS_MARK_AFTER ? 1 : 0;
}

/** A graded batch out: count it toward the mark, or clear the count when it met the grade wanted (or was lifted). */
export function noteMade(state: GameState, def: SkillActionDef, tier: number, lifted: boolean): void {
  if (!owns(state, 'artisanHands')) return;
  const marks = (impOf(state).marks ??= {});
  if (lifted || tier >= wanted(state, def.skill)) delete marks[def.id];
  else marks[def.id] = (marks[def.id] ?? 0) + 1;
}

// ── A Day at the Kiln (Swift Hands) ─────────────────────────────────────────────────────────────

/** A completion: the run of this recipe goes on, or a new one begins. */
export function kilnDone(state: GameState, def: SkillActionDef): void {
  if (!owns(state, 'swiftHands') || SKILLS[def.skill]?.kind !== 'artisan') return;
  const k = impNow(state).kiln;
  impOf(state).kiln = k && k.recipe === def.id ? { recipe: def.id, run: k.run + 1 } : { recipe: def.id, run: 1 };
}

/** The pace of this recipe: a quarter faster after five in a row. */
export function kilnPace(state: GameState, def: SkillActionDef): number {
  const k = impNow(state).kiln;
  return owns(state, 'swiftHands') && k?.recipe === def.id && k.run >= KILN_AFTER ? 1 + KILN_FASTER : 1;
}

// ── The Master's Margin ─────────────────────────────────────────────────────────────────────────

/** The dearest ordinary ingredient of a recipe: what its margin gives back. Catalysts and uniques are not. */
export function marginIngredient(def: SkillActionDef): { itemId: string; qty: number } | null {
  const ordinary = def.inputs.filter((i) => ordinaryGood(i.itemId) && !ITEMS[i.itemId].daoCatalyst);
  return [...ordinary].sort((a, b) => ITEMS[b.itemId].sellPrice - ITEMS[a.itemId].sellPrice)[0] ?? null;
}

/**
 * The Master's Margin (Imprint Tree): a lost recipe costs one less of its dearest ordinary ingredient,
 * every batch, never below one. What a batch of this recipe takes of this ingredient.
 */
export function marginQty(state: GameState, def: SkillActionDef, input: { itemId: string; qty: number }): number {
  if (!def.lost || !owns(state, 'mastersMargin') || input.qty <= 1) return input.qty;
  return marginIngredient(def)?.itemId === input.itemId ? input.qty - 1 : input.qty;
}

// ── Lucky Hands (confluence) ────────────────────────────────────────────────────────────────────

/** The first whole craft of a recipe this life makes one more of its ordinary output. */
export function luckyFirst(g: GameContext, def: SkillActionDef): void {
  const s = g.state;
  if (!owns(s, 'luckyHands') || SKILLS[def.skill]?.kind !== 'artisan' || impNow(s).lucky?.includes(def.id)) return;
  const imp = impOf(s);
  imp.lucky = onceIn(imp.lucky, def.id);
  const out = def.outputs.find((o) => o.chance === undefined && ordinaryGood(o.itemId));
  if (!out) return;
  addItem(s, out.itemId, 1);
  addStat(s, `made_${out.itemId}`, 1);
  g.log(`🤲 Lucky Hands: your first ${def.name} of this life makes one more ${ITEMS[out.itemId].name}.`, 'craft');
}

// ── Grandmaster's Legacy ────────────────────────────────────────────────────────────────────────

// ── Forged Body (confluence) ────────────────────────────────────────────────────────────────────

/** A tempering session paid for: every fifth in the bound robe strengthens it, three times at most. */
export function forgedSession(g: GameContext): void {
  const s = g.state;
  // The robe you wear is bound by itself; a new robe starts again.
  const robe = s.equipment.robe;
  if (owns(s, 'forgedBody') && robe && impNow(s).forged?.item !== robe) impOf(s).forged = { item: robe, sessions: 0, gains: 0 };
  const f = impNow(s).forged;
  if (!f || !owns(s, 'forgedBody') || s.equipment.robe !== f.item || f.gains >= FORGED_MAX) return;
  f.sessions++;
  if (f.sessions % FORGED_EVERY) return;
  f.gains++;
  g.log(`🛡️ Forged Body: your ${ITEMS[f.item]?.name ?? 'robe'} takes the tempering with you: +${FORGED_DEFENSE_PCT}% physique (${f.gains} of ${FORGED_MAX}).`, 'success');
  g.invalidate();
}

/** The bound robe's strength, while you wear it. */
export function forgedSources(state: GameState): ModifierSource[] {
  const f = impNow(state).forged;
  if (!f || !f.gains || !owns(state, 'forgedBody') || state.equipment.robe !== f.item) return [];
  return [{ source: `Forged Body (${ITEMS[f.item]?.name ?? 'your robe'})`, modifiers: [{ key: 'physiquePct', value: FORGED_DEFENSE_PCT * f.gains }] }];
}
