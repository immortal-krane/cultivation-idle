import { ITEMS } from '../../data/items';
import { RESISTANCE_CAP } from '../../data/resistance';
import { toxicityThreshold } from '../stats';
import type { GameContext, GameState } from '../state';
import { abilityValue } from './daoAbilities';
import { isBreakthroughOnly, itemCount, useItem } from './inventory';

// Pills and talismans kept up while meditating (Durendal, 2026-11-20: "a setting to automatically
// use cultivation pills/cultivation talismans while meditating, so you don't have to micromanage
// them"). Mark up to AUTO_BUFFS_MAX of them; while you meditate, each is taken again as its bonus
// runs out. A pill is taken only while it works at full strength: never past your toxicity limit,
// never into a resistance that has stopped answering it. Nothing is taken for you otherwise.

export const AUTO_BUFFS_MAX = 4;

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

/** Mark or unmark an item to keep up. False if it cannot be (not a timed bonus, or already four). */
export function toggleAutoBuff(ctx: GameContext, itemId: string): boolean {
  const s = ctx.state;
  if (s.autoBuffs.includes(itemId)) {
    s.autoBuffs = s.autoBuffs.filter((x) => x !== itemId);
    ctx.invalidate();
    return true;
  }
  if (!autoBuffOf(itemId) || s.autoBuffs.length >= AUTO_BUFFS_MAX) return false;
  s.autoBuffs = [...s.autoBuffs, itemId];
  ctx.invalidate();
  return true;
}

/** Why a marked item is not being taken now, or null when it would be (for the page to say). */
export function autoBuffWaiting(ctx: GameContext, itemId: string): string | null {
  const s = ctx.state;
  const buff = autoBuffOf(itemId);
  if (!buff) return 'It gives no bonus to keep up.';
  if (itemCount(s, itemId) <= 0) return 'None left.';
  const pill = ITEMS[itemId].pill;
  if (pill) {
    const toxicity = s.player.toxicity + pill.toxicity * (1 - abilityValue(s, 'medicine') / 100);
    if (toxicity > toxicityThreshold(ctx.mods())) return 'Waiting for your toxicity to fall: another now would weaken every pill.';
    if ((s.resistance.byPill[itemId] ?? 0) >= RESISTANCE_CAP) return 'Your body has stopped answering it for now.';
  }
  return null;
}

/** While meditating (or working a profession, for a profession's bonus), take again each marked item whose bonus has run out. */
export function tickAutoBuffs(ctx: GameContext): void {
  const s = ctx.state;
  const doing = s.action?.type === 'meditate' ? 'meditate' : s.action?.type === 'skill' ? 'profession' : null;
  if (!s.autoBuffs.length || !doing) return;
  for (const id of s.autoBuffs) {
    if (autoBuffWhen(id) !== doing) continue;
    const buff = autoBuffOf(id);
    if (!buff || s.buffs.some((b) => b.id === buff.id && b.remainingSec > 1)) continue;
    if (autoBuffWaiting(ctx, id)) continue;
    useItem(ctx, id, true);
  }
}
