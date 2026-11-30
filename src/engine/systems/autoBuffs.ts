import { ITEMS } from '../../data/items';
import { seasonToxicityMult } from './weather';
import { potency, RESISTANCE_CAP, RESISTANCE_DECAY_PER_DAY } from '../../data/resistance';
import { toxicityThreshold } from '../stats';
import type { GameContext, GameState } from '../state';
import { abilityValue } from './daoAbilities';
import { isBreakthroughOnly, itemCount, useItem } from './inventory';
import { resistanceOf } from './resistance';

// Pills and talismans kept up while meditating (Durendal, 2026-11-20: "a setting to automatically
// use cultivation pills/cultivation talismans while meditating, so you don't have to micromanage
// them"). Mark up to AUTO_BUFFS_MAX of them; while you meditate, each is taken again as its bonus
// runs out. A pill is taken only while it works at full strength: never past your toxicity limit,
// never into a resistance that has stopped answering it. Nothing is taken for you otherwise.
//
// A pill may also be given a resistance cutoff (state.autoBuffPause): once your body's resistance to
// it reaches the cutoff it is no longer taken, and it stays that way until the body answers it at full
// potency again (resistance back to nothing), so it is not taken again at the first point of decay.
// The pause is saved, so a reload or time away does not lose it. Toxicity is its own limit, as before.

/** How many items can be kept up at once. It was four. */
export const AUTO_BUFFS_MAX = 8;

/** The resistances a pill's Keep up can pause at (percent, as the Resistance panel shows them). */
export const AUTO_BUFF_PAUSE_STEPS = [10, 20, 30, 40, 50, 60, 70, 80] as const;

/** The bonus an item keeps up, if it is one that can be kept up: a pill's or a talisman's timed buff. */
export function autoBuffOf(itemId: string): { id: string; name: string } | null {
  const def = ITEMS[itemId];
  if (!def) return null;
  if (def.pill?.buff && !isBreakthroughOnly(def.pill)) return def.pill.buff;
  if (def.talisman?.buff) return def.talisman.buff;
  return null;
}

/**
 * When a kept-up item is taken again: while meditating, or for one that helps professions (the
 * Treatise on the Crafts), while you work one. It was meditating only, so the Treatise ran out
 * mid-craft and was never taken again (geprochi, 2026-11-22).
 */
export function autoBuffWhen(itemId: string): 'meditate' | 'profession' {
  const def = ITEMS[itemId];
  const mods = def?.pill?.buff?.modifiers ?? def?.talisman?.buff?.modifiers ?? [];
  return mods.length > 0 && mods.every((m) => m.key === 'skillXpPct') ? 'profession' : 'meditate';
}

/** Whether you keep this one up (while meditating, or while working a profession: autoBuffWhen). */
export function keptUp(state: GameState, itemId: string): boolean {
  return state.autoBuffs.includes(itemId);
}

/** Mark or unmark an item to keep up. False if it cannot be (not a timed bonus, or already full). */
export function toggleAutoBuff(ctx: GameContext, itemId: string): boolean {
  const s = ctx.state;
  if (s.autoBuffs.includes(itemId)) {
    s.autoBuffs = s.autoBuffs.filter((x) => x !== itemId);
    delete s.autoBuffPause[itemId];
    ctx.invalidate();
    return true;
  }
  if (!autoBuffOf(itemId) || s.autoBuffs.length >= AUTO_BUFFS_MAX) return false;
  s.autoBuffs = [...s.autoBuffs, itemId];
  ctx.invalidate();
  return true;
}

/** Whether a kept-up item can take a resistance cutoff: a pill your body builds resistance to (not a talisman, not a book). */
export function canPauseAutoBuff(itemId: string): boolean {
  const pill = ITEMS[itemId]?.pill;
  return !!pill && !pill.book && !!autoBuffOf(itemId);
}

/** The resistance this pill's Keep up pauses at, or null when it has none (kept up as before). */
export function autoBuffPauseAt(state: GameState, itemId: string): number | null {
  return state.autoBuffPause[itemId]?.at ?? null;
}

/**
 * Set (or with null, clear) the resistance a kept-up pill pauses at. False if it cannot take one. A
 * cutoff set at or under the resistance you already have pauses at once.
 */
export function setAutoBuffPause(ctx: GameContext, itemId: string, at: number | null): boolean {
  const s = ctx.state;
  if (at === null) {
    if (!(itemId in s.autoBuffPause)) return false;
    delete s.autoBuffPause[itemId];
    ctx.invalidate();
    return true;
  }
  if (!keptUp(s, itemId) || !canPauseAutoBuff(itemId) || !(AUTO_BUFF_PAUSE_STEPS as readonly number[]).includes(at)) return false;
  s.autoBuffPause[itemId] = { at, paused: resistanceOf(s, itemId) >= at };
  ctx.invalidate();
  return true;
}

/**
 * Whether a pill's Keep up is paused now, read from the saved flag and the engine's resistance and
 * potency: it pauses once resistance reaches the cutoff, and resumes only at full potency.
 */
export function autoBuffPaused(state: GameState, itemId: string): boolean {
  const rule = state.autoBuffPause[itemId];
  if (!rule) return false;
  const r = resistanceOf(state, itemId);
  return rule.paused ? potency(r) < 1 : r >= rule.at;
}

/** Carry each cutoff's pause forward into the save (paused on reaching it, resumed at full potency). */
function settlePauses(state: GameState): boolean {
  let changed = false;
  for (const [id, rule] of Object.entries(state.autoBuffPause)) {
    const paused = autoBuffPaused(state, id);
    if (paused !== rule.paused) {
      rule.paused = paused;
      changed = true;
    }
  }
  return changed;
}

export type AutoBuffStatusKind = 'active' | 'ready' | 'stock' | 'paused' | 'toxicity' | 'resisted' | 'idle' | 'none';

/** What a kept-up item is doing now, in a few words, with a longer line for its tooltip. */
export interface AutoBuffStatus {
  kind: AutoBuffStatusKind;
  label: string;
  detail: string;
}

/** Why a kept-up item is or is not being taken now (for the page to say, one row each). */
export function autoBuffStatus(ctx: GameContext, itemId: string): AutoBuffStatus {
  const s = ctx.state;
  const buff = autoBuffOf(itemId);
  if (!buff) return { kind: 'none', label: 'No bonus to keep up', detail: 'It gives no timed bonus.' };
  if (itemCount(s, itemId) <= 0) return { kind: 'stock', label: 'Out of stock', detail: 'None left in your Storage Ring.' };
  const pill = ITEMS[itemId].pill;
  if (pill && autoBuffPaused(s, itemId)) {
    const r = resistanceOf(s, itemId);
    const days = Math.ceil(r / RESISTANCE_DECAY_PER_DAY);
    return {
      kind: 'paused',
      label: 'Recovering potency',
      detail: `Paused at ${autoBuffPauseAt(s, itemId)}% resistance. It is at ${Math.round(r)}% and resumes at full potency, in about ${days} ${days === 1 ? 'day' : 'days'}.`,
    };
  }
  const active = s.buffs.find((b) => b.id === buff.id && b.remainingSec > 1);
  if (active) {
    return { kind: 'active', label: 'Buff active', detail: `${buff.name} is up. It is taken again when it runs out.` };
  }
  if (pill) {
    if ((s.resistance.byPill[itemId] ?? 0) >= RESISTANCE_CAP) {
      return { kind: 'resisted', label: 'Resistance at its limit', detail: 'Your body has stopped answering it for now.' };
    }
    const toxicity = s.player.toxicity + pill.toxicity * (1 - abilityValue(s, 'medicine') / 100) * seasonToxicityMult(s);
    if (toxicity > toxicityThreshold(ctx.mods())) {
      return { kind: 'toxicity', label: 'Toxicity too high', detail: 'Waiting for your toxicity to fall: another now would weaken every pill.' };
    }
  }
  const when = autoBuffWhen(itemId);
  const doing = s.action?.type === 'meditate' ? 'meditate' : s.action?.type === 'skill' ? 'profession' : null;
  if (doing !== when) {
    return when === 'profession'
      ? { kind: 'idle', label: 'Waits for a profession', detail: 'Taken while you work a profession.' }
      : { kind: 'idle', label: 'Waits for meditation', detail: 'Taken while you meditate.' };
  }
  return { kind: 'ready', label: 'Taken now', detail: 'Taken as its bonus runs out.' };
}

/** Why a marked item is not being taken now, or null when it would be (or its bonus is still up). */
export function autoBuffWaiting(ctx: GameContext, itemId: string): string | null {
  const st = autoBuffStatus(ctx, itemId);
  return st.kind === 'active' || st.kind === 'ready' || st.kind === 'idle' ? null : st.label;
}

/** While meditating (or working a profession, for a profession's bonus), take again each marked item whose bonus has run out. */
export function tickAutoBuffs(ctx: GameContext): void {
  const s = ctx.state;
  if (settlePauses(s)) ctx.invalidate();
  const doing = s.action?.type === 'meditate' ? 'meditate' : s.action?.type === 'skill' ? 'profession' : null;
  if (!s.autoBuffs.length || !doing) return;
  for (const id of s.autoBuffs) {
    if (autoBuffWhen(id) !== doing) continue;
    const buff = autoBuffOf(id);
    if (!buff || s.buffs.some((b) => b.id === buff.id && b.remainingSec > 1)) continue;
    if (autoBuffStatus(ctx, id).kind !== 'ready') continue;
    if (useItem(ctx, id, true)) settlePauses(s);
  }
}
