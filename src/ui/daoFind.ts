import { DAO_CATEGORIES, daoOpen, DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import type { GameState } from '../engine/state';

/** The Dao finder's filters (pages/DaoFinder.tsx); null shows nothing until one is chosen or searched. */
export type DaoFilter = 'equipped' | 'progress' | 'all' | null;

export function equippedDaos(s: GameState): Set<DaoId> {
  const out = new Set<DaoId>();
  for (const id of [...s.legacy.daoBuild.combat, ...s.legacy.daoBuild.utility]) if (id) out.add(id);
  if (s.action?.type === 'contemplate') out.add(s.action.daoId);
  return out;
}

const begun = (s: GameState, id: DaoId) => s.daos[id].level > 0 || s.daos[id].percent > 0;

/** The Daos a filter and a search pick out, in category order. */
export function findDaos(s: GameState, filter: DaoFilter, query: string): DaoId[] {
  const q = query.trim().toLowerCase();
  const equipped = equippedDaos(s);
  return DAO_CATEGORIES.flatMap((c) => (Object.keys(DAOS) as DaoId[]).filter((id) => DAOS[id].category === c.id)).filter((id) => {
    if (!daoOpen(s.player.realm, id)) return false;
    if (q && !DAOS[id].name.toLowerCase().includes(q)) return false;
    if (filter === 'equipped') return equipped.has(id);
    if (filter === 'progress') return begun(s, id) && s.daos[id].level < MAX_DAO_LEVEL;
    return true;
  });
}

