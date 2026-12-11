import { TECHNIQUES } from '../../data/combat';
import { FORM_TIER, FORM_USES, formable, formId, FORMS, formUseKey, type FormKind } from '../../data/artForms';
import type { TechniqueDef } from '../../data/types';
import { MASTERY_TIERS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { SLIP_COST, SLIP_TIER, slipId } from '../../data/jadeSlips';
import { addItem, itemCount, removeItem } from './inventory';
import { addStat, type GameContext, type GameState } from '../state';
import { masteryTier } from './combat';

// Changed forms (roadmap stage 61; data/artForms.ts): offered once an art is Perfected and has landed
// enough blows on bosses or foes above you. Learning one keeps the original.

/** How far an art is toward a changed form: landed blows that count, and whether its mastery is there. */
export function formProgress(s: GameState, t: TechniqueDef): { uses: number; perfected: boolean } {
  return { uses: s.stats[formUseKey(t.id)] ?? 0, perfected: masteryTier(s, t.id) >= FORM_TIER };
}

/** The changed forms this art offers now (none it has already given). */
export function formsOffered(s: GameState, t: TechniqueDef): FormKind[] {
  if (!formable(t) || !s.player.learnedTechniques.includes(t.id)) return [];
  const { uses, perfected } = formProgress(s, t);
  if (!perfected || uses < FORM_USES) return [];
  return (Object.keys(FORMS) as FormKind[]).filter((k) => !s.player.learnedTechniques.includes(formId(k, t.id)));
}

export function learnForm(g: GameContext, baseId: string, kind: FormKind): boolean {
  const s = g.state;
  const t = TECHNIQUES[baseId];
  if (!t || !formsOffered(s, t).includes(kind)) return false;
  const id = formId(kind, baseId);
  s.player.learnedTechniques.push(id);
  // Kept in the stats, so it outlives the life (achievement A Form of Your Own).
  addStat(s, 'formsLearned');
  g.log(`🌀 ${t.name} changes in your hands: ${TECHNIQUES[id]?.name}. The original is kept.`, 'realm');
  g.invalidate();
  return true;
}

/** Arts learned that the catalogue does not list: arts of your own making and changed forms. */
export function ownArts(s: GameState): TechniqueDef[] {
  return s.player.learnedTechniques.filter((id) => id.startsWith('dao:') || id.startsWith('form:')).flatMap((id) => (TECHNIQUES[id] ? [TECHNIQUES[id]] : []));
}

// ── Jade slips (roadmap stage 61; data/jadeSlips.ts) ──

/** Why this art cannot be written into a slip now, or null. */
export function slipBlocker(s: GameState, t: TechniqueDef): string | null {
  if (!s.player.learnedTechniques.includes(t.id) || t.innate || t.id.startsWith('form:')) return 'Only an art you know, of its own.';
  if (masteryTier(s, t.id) < SLIP_TIER) return `Write it once it reaches ${MASTERY_TIERS[SLIP_TIER].name}.`;
  const short = SLIP_COST.filter((c) => itemCount(s, c.itemId) < c.qty);
  if (short.length) return `Needs ${short.map((c) => `${c.qty} ${ITEMS[c.itemId]?.name ?? c.itemId}`).join(' and ')}.`;
  return null;
}

/** Write an art into a jade slip that carries your name. */
export function writeSlip(g: GameContext, artId: string): string | null {
  const s = g.state;
  const t = TECHNIQUES[artId];
  if (!t || slipBlocker(s, t)) return null;
  for (const c of SLIP_COST) removeItem(s, c.itemId, c.qty);
  const id = slipId(artId, s.player.name);
  addItem(s, id, 1);
  g.log(`🀄 You write ${t.name} into a jade slip, under your own name.`, 'success');
  return id;
}
