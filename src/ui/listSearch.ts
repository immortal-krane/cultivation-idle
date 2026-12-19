import { ITEMS } from '../data/items';
import type { MonsterDef } from '../data/types';

/** A beast matches a search by its name or by the name of anything in its drop table. `q` is lower-cased and trimmed. */
export function monsterMatches(m: Pick<MonsterDef, 'name' | 'loot'>, q: string): boolean {
  if (!q) return true;
  return m.name.toLowerCase().includes(q) || m.loot.some((l) => (ITEMS[l.itemId]?.name ?? '').toLowerCase().includes(q));
}

/** Owned beasts by blood purity, highest first. Equal purity keeps the list's own order. */
export function byBloodPurity<T>(list: readonly T[], purityOf: (x: T) => number): T[] {
  return list.map((x, i) => ({ x, i })).sort((a, b) => purityOf(b.x) - purityOf(a.x) || a.i - b.i).map((e) => e.x);
}
