// The Three Thousand, said in the order a player meets it (the Foundations audit, 8 Dec 2026: "The
// Three Thousand, world growth and sanctuaries"). The first lit world is introduced from the Dao that
// lit it; tending and sanctuaries are explained on a world only once it can use them, with when it
// can. Pure readers from systems/worldGrowth.ts and systems/worlds.ts: nothing here changes a rule.

import { ALL_DAO_ORDER, DAO_LEVEL_NAMES, DAOS, type DaoId } from '../../data/daos';
import { realmTitle } from '../../data/realms';
import { SANCTUARY, STEP_REALM, WORLD_STAGES } from '../../data/worldGrowth';
import { WORLD_LIT_LEVEL } from '../../data/worlds';
import type { GameState } from '../state';
import { stepBlocker, worldDev, worldStage, worldWork } from './worldGrowth';
import { mainWorldLit } from './worlds';

const isDao = (key: string): key is DaoId => Object.hasOwn(DAOS, key);

/** "Your Dao of Fire lit this world when it reached Dao Seed." Null for a small Dao's world or one not lit. */
export function worldLitBy(s: GameState, key: string): string | null {
  if (!isDao(key) || !mainWorldLit(s, key)) return null;
  return `Your ${DAOS[key].name} lit this world when it reached ${DAO_LEVEL_NAMES[WORLD_LIT_LEVEL]}.`;
}

/**
 * Before any world has been worked: the worlds your own Daos have lit, named from their Daos, with
 * what to do next. Null once one has been worked, or while none is lit.
 */
export function firstWorldsIntro(s: GameState): { keys: DaoId[]; text: string } | null {
  const keys = ALL_DAO_ORDER.filter((id) => mainWorldLit(s, id));
  if (!keys.length) return null;
  if (Object.keys(s.legacy.worlds ?? {}).some((k) => worldWork(s, k).worked)) return null;
  const names = keys.map((id) => DAOS[id].name);
  const text =
    keys.length === 1
      ? `Your ${names[0]} lit its world, your first of the Three Thousand. Open it to start growing it.`
      : `Your ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} lit their worlds. Open one to start growing it.`;
  return { keys, text };
}

/**
 * Whether this world can be tended now, and if not, when it can. `open` false folds the tending,
 * steward and world-rule controls away under `text`. A world already worked stays open.
 */
export function tendingGate(s: GameState, key: string): { open: boolean; text: string | null } {
  const stage = worldStage(s, key);
  if (stage >= SANCTUARY) return { open: true, text: null };
  const dev = worldDev(s, key);
  if (dev?.paid || dev?.steward !== undefined || worldWork(s, key).worked) return { open: true, text: null };
  if (s.player.realm < STEP_REALM[stage]) return { open: false, text: `Tending it opens at ${realmTitle(STEP_REALM[stage])}` };
  if (stepBlocker(s, key)) return { open: false, text: null };
  return { open: false, text: 'Tending it opens once this step’s offering is made' };
}

/** On a world not yet whole: what a sanctuary is and when this one can be one. Null once it is. */
export function sanctuaryWhen(s: GameState, key: string): string | null {
  const stage = worldStage(s, key);
  if (stage >= SANCTUARY) return null;
  const last = STEP_REALM[SANCTUARY - 1];
  const realm = s.player.realm >= last ? '' : ` That last step needs ${realmTitle(last)}.`;
  return `Grown to ${WORLD_STAGES[SANCTUARY]}, it can be made active for a lasting bonus from its Dao.${realm}`;
}

/** Whether any world of yours has grown whole, so the count of active sanctuaries means something. */
export function anySanctuary(s: GameState): boolean {
  return Object.keys(s.legacy.worlds ?? {}).some((k) => worldStage(s, k) >= SANCTUARY);
}
