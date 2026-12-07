// The Crafts branch of the Imprint rework (data/imprints.ts), with its keystone and confluences:
// Apprentice's Notebook (Craftsman's Soul), Gather to Order (Gatherer's Eye), A Maker's Mark
// (Artisan's Hands), A Day at the Kiln (Swift Hands), The Master's Margin's three batches, Lucky
// Hands' first craft, Grandmaster's Legacy's masterwork and Forged Body's bound robe. skills.ts and
// physique.ts call in.

import { QUALITY_THRESHOLDS } from '../../data/crafting';
import { FORGED_DEFENSE_PCT, FORGED_EVERY, FORGED_MAX, KILN_AFTER, KILN_FASTER, MAKERS_MARK_AFTER, MARGIN_BATCHES, NOTEBOOK_MULT, NOTEBOOK_STAMPS, ORDER_EVERY } from '../../data/imprints';
import { gradedItemId, ITEMS } from '../../data/items';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import type { SkillActionDef, SkillId } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import type { ModifierSource } from '../modifiers';
import { carries } from './carryRecords';
import { impNow, impOf, onceIn, owns } from './imprints';
import { addItem, haveForCost, itemCount, payCost } from './inventory';

/** An ordinary good: not money, a key, a road's token or a teaching scroll. */
export const ordinaryGood = (id: string) => {
  const it = ITEMS[id];
  return !!it && it.category !== 'currency' && !it.road && !it.teaches;
};

// ── Apprentice's Notebook (Craftsman's Soul) ────────────────────────────────────────────────────

/** Choose the profession whose first five recipes this life learn three times over; only before the first stamp. */
export function chooseNotebook(g: GameContext, skill: SkillId): boolean {
  const s = g.state;
  const n = impNow(s).notebook;
  if (!owns(s, 'craftMemory') || !SKILLS[skill] || (n && n.recipes.length > 0)) return false;
  impOf(s).notebook = { skill, recipes: [] };
  g.invalidate();
  return true;
}

/** The XP a completed recipe is multiplied by: three times for one of the notebook's first five. Stamps it. */
export function notebookMult(state: GameState, def: SkillActionDef): number {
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

export function setOrder(g: GameContext, itemId: string | null, want = 0): boolean {
  const s = g.state;
  if (!owns(s, 'gathererSoul')) return false;
  if (itemId === null) delete impOf(s).order;
  else {
    if (!orderOptions().includes(itemId) || !(want > 0)) return false;
    impOf(s).order = { itemId, want: Math.floor(want), count: 0 };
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

/** The first three batches a life of the noted recipe give back its dearest ingredient, for one piece made. */
export function claimMarginBatch(g: GameContext, def: SkillActionDef): void {
  const s = g.state;
  const m = s.legacy.carry?.active.margin;
  if (!m || m.recipe !== def.id || !carries(s, 'mastersMargin')) return;
  const done = impNow(s).margin ?? 0;
  if (done >= MARGIN_BATCHES) return;
  const back = marginIngredient(def);
  impOf(s).margin = done + 1;
  if (done + 1 >= MARGIN_BATCHES) m.used = true;
  if (!back) return;
  addItem(s, back.itemId, back.qty);
  g.log(`📝 The Master's Margin: ${back.qty}× ${ITEMS[back.itemId].name} back from the batch (${done + 1} of ${MARGIN_BATCHES}).`, 'success');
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

/** Recipes a signature can be: graded crafts you know and have made. */
export function signatureOptions(state: GameState): SkillActionDef[] {
  return Object.values(SKILL_ACTIONS).filter(
    (d) => SKILLS[d.skill]?.kind === 'artisan' && d.outputs.some((o) => o.chance === undefined && gradedItemId(o.itemId, 0) !== o.itemId) && (state.skills[d.skill]?.comprehension[d.id] ?? 0) > 0,
  );
}

export function chooseSignature(g: GameContext, recipe: string): boolean {
  const s = g.state;
  const was = impNow(s).signature;
  if (!owns(s, 'grandmasterLegacy') || !signatureOptions(s).some((d) => d.id === recipe)) return false;
  impOf(s).signature = { recipe, realms: was?.realms ?? [] };
  g.invalidate();
  return true;
}

/** Why the masterwork cannot be made now, or null. */
export function masterworkBlocker(state: GameState): string | null {
  if (!owns(state, 'grandmasterLegacy')) return 'Engrave Grandmaster’s Legacy on the Imprint Tree.';
  const sig = impNow(state).signature;
  const def = sig && SKILL_ACTIONS[sig.recipe];
  if (!sig || !def) return 'Name a signature recipe first.';
  if (sig.realms.includes(state.player.realm)) return 'Your masterwork of this realm is made. The next realm gives another.';
  const short = def.inputs.find((i) => haveForCost(state, i.itemId) < i.qty * 2);
  if (short) return `Needs ${short.qty * 2} ${ITEMS[short.itemId]?.name ?? short.itemId} (twice the recipe).`;
  return null;
}

/** What the masterwork would be: the recipe's first output at the top ordinary grade. */
export function masterworkOutput(state: GameState): string | null {
  const def = SKILL_ACTIONS[impNow(state).signature?.recipe ?? ''];
  const out = def?.outputs.find((o) => o.chance === undefined);
  return out ? gradedItemId(out.itemId, QUALITY_THRESHOLDS.length) : null;
}

/** Once a realm: two batches' ingredients for one piece at the top ordinary grade, sure. */
export function makeMasterwork(g: GameContext): boolean {
  const s = g.state;
  if (masterworkBlocker(s)) return false;
  const sig = impNow(s).signature!;
  const def = SKILL_ACTIONS[sig.recipe];
  for (const i of def.inputs) payCost(s, i.itemId, i.qty * 2);
  const item = masterworkOutput(s)!;
  addItem(s, item, 1);
  addStat(s, `made_${item}`, 1);
  sig.realms = onceIn(sig.realms, s.player.realm);
  g.log(`🎖️ Grandmaster’s Legacy: ${ITEMS[item].name}, made as only a grandmaster makes it.`, 'craft');
  g.invalidate();
  return true;
}

// ── Forged Body (confluence) ────────────────────────────────────────────────────────────────────

/** Bind the robe you wear: tempering in it strengthens it. A new robe starts again. */
export function bindRobe(g: GameContext): boolean {
  const s = g.state;
  const robe = s.equipment.robe;
  if (!owns(s, 'forgedBody') || !robe || impNow(s).forged?.item === robe) return false;
  impOf(s).forged = { item: robe, sessions: 0, gains: 0 };
  g.invalidate();
  return true;
}

/** A tempering session paid for: every fifth in the bound robe strengthens it, three times at most. */
export function forgedSession(g: GameContext): void {
  const s = g.state;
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
