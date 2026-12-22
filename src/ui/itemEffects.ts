import { ITEMS } from '../data/items';
import type { Modifier } from '../data/types';
import { modifierLabel } from './format';

// What an item does, in the few words a player would look for it by (the owner's list, 2026-12-22):
// "tribulation resistance" finds every pill, talisman, robe and charm that gives it. The flat and the
// percent form of one bonus are one effect here.

const cache = new Map<string, string[]>();

/** A bonus as an effect to look for: its label without what sets its forms apart. */
function effectOf(m: Modifier): string {
  if (m.key === 'hpRegenPct') return 'Vitality regen';
  return modifierLabel(m.key).split(',')[0].replace(/\/s$/, '');
}

/** Every effect an item has, by name. Only what helps: a drawback is not something to look for. */
export function itemEffects(id: string): string[] {
  const known = cache.get(id);
  if (known) return known;
  const def = ITEMS[id];
  const out = new Set<string>();
  const add = (list?: Modifier[]) => list?.forEach((m) => m.value > 0 && out.add(effectOf(m)));
  if (def) {
    add(def.equip?.modifiers);
    add(def.glyph?.modifiers);
    add(def.food?.buff?.modifiers);
    add(def.talisman?.buff?.modifiers);
    const pill = def.pill;
    if (pill) {
      add(pill.buff?.modifiers);
      if (pill.cultivation) out.add('Qi at once');
      if (pill.breakthroughBonus) out.add('Breakthrough chance');
      if (pill.breachBonus) out.add('Gate breach chance');
      if (pill.lifespan) out.add('Years of lifespan');
      if (pill.purity) out.add('Qi purity');
      if (pill.rootPurity) out.add('Spirit root purity');
      if (pill.stability) out.add('Stability gain');
      if ((pill.turbulence ?? 0) < 0) out.add('Calms turbulence');
      if (pill.cleanse?.length) out.add('Cures injuries');
    }
    if (pill?.heal || def.food?.heal) out.add('Healing');
  }
  const list = [...out];
  cache.set(id, list);
  return list;
}

/** The effects among these items, by name, each with how many have it. */
export function effectsAmong(ids: Iterable<string>): { effect: string; count: number }[] {
  const n = new Map<string, number>();
  for (const id of ids) for (const e of itemEffects(id)) n.set(e, (n.get(e) ?? 0) + 1);
  return [...n].map(([effect, count]) => ({ effect, count })).sort((a, b) => a.effect.localeCompare(b.effect));
}
