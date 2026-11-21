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

/** Whether you keep this one up while meditating. */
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

/** While meditating, take again each marked item whose bonus has run out. */
export function tickAutoBuffs(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.autoBuffs.length || s.action?.type !== 'meditate') return;
  for (const id of s.autoBuffs) {
    const buff = autoBuffOf(id);
    if (!buff || s.buffs.some((b) => b.id === buff.id && b.remainingSec > 1)) continue;
    if (autoBuffWaiting(ctx, id)) continue;
    useItem(ctx, id, true);
  }
}
