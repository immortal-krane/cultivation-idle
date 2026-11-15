import { ALL_DAO_ORDER, type DaoId } from '../../data/daos';
import { WORLD_LIT_LEVEL } from '../../data/worlds';
import { SMALL_DAOS_TOTAL } from '../../data/universe';
import type { GameState } from '../state';
import { smallDaos } from './universe';

/**
 * Which of the Three Thousand worlds are lit (roadmap stage 42, data/worlds.ts). Both rules only ever
 * grow: a Dao's best level is remembered across lives (legacy.remembered.daos), and the small Daos
 * come from the epochs formed, the furthest realm reached and the Daos at Unity, none of which falls.
 */

/** The best level a Dao has reached in any life. */
export function bestDaoLevel(state: GameState, id: DaoId): number {
  return Math.max(state.daos[id]?.level ?? 0, state.legacy.remembered?.daos?.[id] ?? 0);
}

/** One of the game's own Daos: its world is lit once it has stood at Dao Seed. */
export function mainWorldLit(state: GameState, id: DaoId): boolean {
  return bestDaoLevel(state, id) >= WORLD_LIT_LEVEL;
}

/** The nth small Dao (in the order they arrive): lit once it has arrived. */
export function smallWorldLit(state: GameState, n: number): boolean {
  return n < smallDaos(state);
}

/** How many worlds are lit, of the game's own and of the small. */
export function worldsLit(state: GameState): { main: number; small: number; total: number } {
  const main = ALL_DAO_ORDER.filter((id) => mainWorldLit(state, id)).length;
  const small = Math.min(SMALL_DAOS_TOTAL, smallDaos(state));
  return { main, small, total: main + small };
}
