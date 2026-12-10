import { ITEMS } from '../../data/items';
import { seasonToxicityMult } from './weather';
import { potency, RESISTANCE_CAP, RESISTANCE_DECAY_PER_DAY } from '../../data/resistance';
import { toxicityThreshold } from '../stats';
import type { GameContext, GameState } from '../state';
import { abilityValue } from './daoAbilities';
import { isBreakthroughOnly, itemCount, useItem } from './inventory';
import { resistanceOf } from './resistance';
import { INCENSE_ID } from '../../data/soul';
import { WALL_TERM_ID } from '../../data/seclusion';
import { atPeak, lightIncense } from './soul';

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

// Incense (Juria, 2026-12-03): Soul-Calming Incense burns for one stage of the soul, not for a time.
// Kept up, it is lit again as each new stage begins, while you nurture the soul, from your own stock.
// It is not lit at the peak of a rank, where the soul does not grow and the stick would burn for nothing.

/** The bonus a kept-up incense stands for (it is a flag on the soul, not a timed buff). */
const INCENSE_BONUS = { id: 'soul_incense', name: 'Incense for the stage' };

/** Whether this item is incense: lit for a stage, not taken for a time. */
export function isIncense(itemId: string): boolean {
  return itemId === INCENSE_ID;
}

/** The bonus an item keeps up, if it is one that can be kept up: a pill's or a talisman's timed buff, or incense for the stage. */
export function autoBuffOf(itemId: string): { id: string; name: string } | null {
  const def = ITEMS[itemId];
  if (!def) return null;
  if (isIncense(itemId)) return INCENSE_BONUS;
  if (def.pill?.buff && !isBreakthroughOnly(def.pill)) return def.pill.buff;
  if (def.talisman?.buff) return def.talisman.buff;
  return null;
}

/** What you must be doing for a kept-up item to be taken again. */
export type AutoBuffWhen = 'meditate' | 'profession' | 'nurtureSoul' | 'temper';

/** The modifier that ties a bonus to one activity, and that activity. */
const ONLY_HELPS: [string, AutoBuffWhen][] = [
  ['skillXpPct', 'profession'],
  ['soulPacePct', 'nurtureSoul'],
  ['temperingPct', 'temper'],
];

/**
 * When a kept-up item is taken again: while meditating, or for one that only helps one other thing,
 * while you do that thing. A profession's bonus (the Treatise on the Crafts) while you work one
 * (geprochi, 2026-11-22); a soul pill while you nurture the soul (Atyi, 2026-11-30: the Still Soul
 * Pill waited for meditation, where it does nothing); a tempering pill while you temper (Summer Leon,
 * 2026-11-28: the Iron Marrow Pill).
 */
export function autoBuffWhen(itemId: string): AutoBuffWhen {
  if (isIncense(itemId)) return 'nurtureSoul';
  const def = ITEMS[itemId];
  const mods = def?.pill?.buff?.modifiers ?? def?.talisman?.buff?.modifiers ?? [];
  for (const [key, when] of ONLY_HELPS) {
    if (mods.length > 0 && mods.every((m) => m.key === key)) return when;
  }
  return 'meditate';
}

/** What you are doing now, as autoBuffWhen names it, or null when it is none of them. */
function doingNow(state: GameState): AutoBuffWhen | null {
  // Sealed in for the soul: the door nurtures it ("A sealed door can nurture it too"), though the action is meditation.
  const sealed = state.seclusion;
  if (sealed.termId !== null && sealed.termId !== WALL_TERM_ID && sealed.focus === 'soul') return 'nurtureSoul';
  switch (state.action?.type) {
    case 'meditate':
      return 'meditate';
    case 'skill':
      return 'profession';
    case 'nurtureSoul':
      return 'nurtureSoul';
    case 'temper':
      return 'temper';
    default:
      return null;
  }
}

/** The words for an activity: "Keep up while {…}", "Waits for {…}". */
export const AUTO_BUFF_WHEN_WORDS: Record<AutoBuffWhen, { while: string; waits: string }> = {
  meditate: { while: 'meditating', waits: 'meditation' },
  profession: { while: 'working a profession', waits: 'a profession' },
  nurtureSoul: { while: 'nurturing the soul', waits: 'soul nurturing' },
  temper: { while: 'tempering', waits: 'tempering' },
};

/** Whether you keep this one up (while meditating, or while doing what it helps: autoBuffWhen). */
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
  if (isIncense(itemId)) return incenseStatus(s);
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
  if (doingNow(s) !== when) {
    const w = AUTO_BUFF_WHEN_WORDS[when];
    return { kind: 'idle', label: `Waits for ${w.waits}`, detail: `Taken while ${w.while}.` };
  }
  return { kind: 'ready', label: 'Taken now', detail: 'Taken as its bonus runs out.' };
}

/** A kept-up incense, held in stock: burning, waiting, or lit now. */
function incenseStatus(s: GameState): AutoBuffStatus {
  if (s.soul.incense) {
    return { kind: 'active', label: 'Burning', detail: 'It burns through this stage, and is lit again when the next stage begins.' };
  }
  if (s.soul.rank > 0 && atPeak(s)) {
    return { kind: 'idle', label: 'Waits for the next rank', detail: 'Your soul is full at the peak of its rank and does not grow, so no stick is spent. It is lit again once the next rank begins.' };
  }
  if (doingNow(s) !== 'nurtureSoul') {
    const w = AUTO_BUFF_WHEN_WORDS.nurtureSoul;
    return { kind: 'idle', label: `Waits for ${w.waits}`, detail: `Lit while ${w.while}, one stick for each stage.` };
  }
  return { kind: 'ready', label: 'Lit now', detail: 'Lit as each stage begins.' };
}

/** Why a marked item is not being taken now, or null when it would be (or its bonus is still up). */
export function autoBuffWaiting(ctx: GameContext, itemId: string): string | null {
  const st = autoBuffStatus(ctx, itemId);
  return st.kind === 'active' || st.kind === 'ready' || st.kind === 'idle' ? null : st.label;
}

/** While meditating (or doing the one thing a bonus helps: autoBuffWhen), take again each marked item whose bonus has run out. */
export function tickAutoBuffs(ctx: GameContext): void {
  const s = ctx.state;
  if (settlePauses(s)) ctx.invalidate();
  const doing = doingNow(s);
  if (!s.autoBuffs.length || !doing) return;
  for (const id of s.autoBuffs) {
    if (autoBuffWhen(id) !== doing) continue;
    if (isIncense(id)) {
      if (s.soul.rank > 0 && autoBuffStatus(ctx, id).kind === 'ready') lightIncense(ctx);
      continue;
    }
    const buff = autoBuffOf(id);
    if (!buff || s.buffs.some((b) => b.id === buff.id && b.remainingSec > 1)) continue;
    if (autoBuffStatus(ctx, id).kind !== 'ready') continue;
    if (useItem(ctx, id, true)) settlePauses(s);
  }
}
