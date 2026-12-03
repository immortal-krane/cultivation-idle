import { BEAST_SPECIES } from './beasts';
import type { ItemDef } from './types';

// Cores of a beast's own line (roadmap stage 56). The wild kind a beast's egg comes from now and then
// leaves a core of its line. Fed to a beast of that kind it raises blood purity three times as much as
// the strongest plain core (beast_core_4, 0.5); fed to any other beast it is only a meal.

export const LINE_CORE_PREFIX = 'line_core_';
export const LINE_CORE_PURITY = 1.5;
export const LINE_CORE_CHANCE = 0.05;
/** As a meal it is worth a third-tier core. */
export const LINE_CORE_FEED_XP = 1000;

export const lineCoreId = (species: string) => `${LINE_CORE_PREFIX}${species}`;

/** The kind a line core belongs to, or null. */
export function lineCoreSpecies(itemId: string): string | null {
  return itemId.startsWith(LINE_CORE_PREFIX) ? itemId.slice(LINE_CORE_PREFIX.length) : null;
}

export const LINE_CORE_ITEMS: ItemDef[] = BEAST_SPECIES.filter((b) => b.eggSource).map((b) => ({
  id: lineCoreId(b.id),
  name: `${b.name} Line Core`,
  category: 'material',
  icon: '🔮',
  sellPrice: Math.max(40, Math.round(b.eggPrice / 4)),
  description: `A core from the ${b.name}'s own wild line. Fed to one of its kind, it purifies the blood three times as fast as any plain core; to any other beast it is only a meal.`,
}));

/** Who drops each line core: the monster its egg comes from. */
export const LINE_CORE_SOURCES: { monsterId: string; itemId: string }[] = BEAST_SPECIES.filter((b) => b.eggSource).map((b) => ({ monsterId: b.eggSource!.monsterId, itemId: lineCoreId(b.id) }));
