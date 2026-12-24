// Every definition of the second layer that is in the game, by its id: what shipped of the places and of the ordinary houses
// (shipped.ts). The drafts are not here (spots/list.ts). A test puts its own in with `addDefs`.
import { SHIPPED_DEFS } from './shipped';
import { DEF_LISTS, type DefList, type Defs, type More } from './types';

export const emptyDefs = (): Defs => Object.fromEntries(DEF_LISTS.map((k) => [k, []])) as unknown as Defs;
type Maps = { [K in DefList]: Map<string, Defs[K][number]> };
export const DEF: Maps = Object.fromEntries(DEF_LISTS.map((k) => [k, new Map((SHIPPED_DEFS[k] as { id: string }[]).map((d) => [d.id, d]))])) as unknown as Maps;

/** For the tests: these are there too, until what it returns is called. */
export function addDefs(more: Partial<Defs>): () => void {
  const undo: (() => void)[] = [];
  for (const k of DEF_LISTS) for (const d of (more[k] ?? []) as { id: string }[]) {
    const map = DEF[k] as unknown as Map<string, { id: string }>, had = map.get(d.id);
    map.set(d.id, d);
    undo.push(() => { if (had) map.set(d.id, had); else map.delete(d.id); });
  }
  return () => { for (const f of undo.reverse()) f(); };
}
/** All definitions of these places. */
export function defsOf(all: More[]): Defs {
  const out = emptyDefs();
  for (const m of all) for (const k of DEF_LISTS) (out[k] as unknown[]).push(...(m[k] ?? []));
  return out;
}
