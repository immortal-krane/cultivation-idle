import { insightToNext, DAOS } from '../../data/daos';
import { LANDMARK_BY_ID, SECRET_BY_ID, SPOT_REGROW_DAYS, SPOT_WORTH_SEC, spotAction } from '../../data/explore';
import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import { DAY_REAL_SEC } from '../../data/time';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { gainInsight } from './dao';
import { addItem } from './inventory';
import { currentRegionId, isTravelling } from './place';
import { canPerform, completeAction } from './skills';
import { amount } from '../numText';

/**
 * What you find walking a region yourself (docs/SPEC.md (M19), M19.5; the finds are in
 * data/explore.ts). The 3D world says where things stand; this says what they are worth, and
 * whether you may have them, so nothing found by walking is paid any differently from idle play.
 *
 * Every find is checked against where you are: a spot, a landmark or a secret belongs to one
 * region, and you must be standing in it, not on the road.
 */

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

function here(state: GameState, regionId: string): boolean {
  return !isTravelling(state) && currentRegionId(state) === regionId;
}

export function spotKey(regionId: string, i: number): string {
  return `${regionId}:${i}`;
}

/** Days until a spot grows back: 0 when it is ready to pick. */
export function spotRegrowsIn(state: GameState, regionId: string, i: number): number {
  const at = state.walk.picked[spotKey(regionId, i)];
  if (at === undefined) return 0;
  return Math.max(0, at + SPOT_REGROW_DAYS - today(state));
}

/** Why a spot cannot be picked now, or null if it can. */
export function spotBlocker(state: GameState, regionId: string, i: number): string | null {
  // A whole number: '00' and '000' were each a spot never picked before (security audit, 2026-12-22).
  const def = Number.isInteger(i) ? SKILL_ACTIONS[spotAction(regionId, i) ?? ''] : undefined;
  if (!def) return 'Nothing grows there.';
  if (!here(state, regionId)) return 'You are not there.';
  const days = spotRegrowsIn(state, regionId, i);
  if (days > 0) return days === 1 ? 'Picked. It grows back tomorrow.' : `Picked. It grows back in ${days} days.`;
  const can = canPerform(state, def);
  return can.ok ? null : `${can.reason}.`;
}

/** How many times over a spot pays its action: SPOT_WORTH_SEC of doing it idle. */
export function spotYield(actionId: string): number {
  const def = SKILL_ACTIONS[actionId];
  if (!def) return 0;
  // At least twice over, unless twice would be more than half a minute's work: the slowest plants
  // of the upper levels pay once.
  return Math.max(def.intervalSec * 2 <= 30 ? 2 : 1, Math.round(SPOT_WORTH_SEC / def.intervalSec));
}

/**
 * Pick a spot by hand. Each of its completions is the idle action's own (experience, comprehension,
 * the chance of a double or a rare find), so walking to it pays the same way standing still does;
 * what walking adds is that it is extra. Returns what you got, or null if you could not.
 */
export function gatherSpot(g: GameContext, regionId: string, i: number): { itemId: string; qty: number }[] | null {
  const s = g.state;
  if (spotBlocker(s, regionId, i)) return null;
  const def = SKILL_ACTIONS[spotAction(regionId, i)!];
  const before = { ...s.bank };
  for (let n = 0; n < spotYield(def.id); n++) if (!completeAction(g, def)) break;
  s.walk.picked[spotKey(regionId, i)] = today(s);
  // A spot long grown back needs no remembering.
  for (const [key, day] of Object.entries(s.walk.picked)) if (day + SPOT_REGROW_DAYS <= today(s)) delete s.walk.picked[key];
  addStat(s, 'spotsGathered');
  const got = Object.keys(s.bank)
    .map((itemId) => ({ itemId, qty: (s.bank[itemId] ?? 0) - (before[itemId] ?? 0) }))
    .filter((x) => x.qty > 0);
  g.log(`🌿 You gather by hand: ${got.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`).join(', ') || 'nothing worth keeping'}.`, 'loot');
  g.invalidate();
  return got;
}

export function hasFoundLandmark(state: GameState, id: string): boolean {
  return state.walk.landmarks.includes(id);
}

/**
 * Reach a landmark. The first time, standing there teaches you something: a tenth of a level of
 * its Dao, which pays out at once like every tenth does. Returns true only the first time.
 */
export function reachLandmark(g: GameContext, id: string): boolean {
  const s = g.state;
  const def = typeof id === 'string' && Object.hasOwn(LANDMARK_BY_ID, id) ? LANDMARK_BY_ID[id] : undefined;
  if (!def || !here(s, def.regionId) || hasFoundLandmark(s, id)) return false;
  s.walk.landmarks.push(id);
  addStat(s, 'landmarksFound');
  g.log(`🗿 You find ${def.name}.`, 'realm');
  const dao = s.daos[def.dao];
  if (dao) {
    gainInsight(g, def.dao, insightToNext(dao.level) / 10);
    g.log(`Standing there, your understanding of the ${DAOS[def.dao].name} deepens.`, 'info');
  }
  g.invalidate();
  return true;
}

export function hasFoundSecret(state: GameState, id: string): boolean {
  return state.walk.secrets.includes(id);
}

/** Find a secret: what is in it, once in a lifetime. Returns true only the first time. */
export function claimSecret(g: GameContext, id: string): boolean {
  const s = g.state;
  // Asked for as a name: ['azureCairn'] looked the secret up and was never found already claimed.
  const def = typeof id === 'string' && Object.hasOwn(SECRET_BY_ID, id) ? SECRET_BY_ID[id] : undefined;
  if (!def || !here(s, def.regionId) || hasFoundSecret(s, id)) return false;
  s.walk.secrets.push(id);
  earnStones(s, def.spiritStones, 'Exploring');
  for (const it of def.items) addItem(s, it.itemId, it.qty);
  addStat(s, 'secretsFound');
  g.log(`🔍 ${def.name}: ${amount(def.spiritStones)} spirit stones, ${def.items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`).join(', ')}.`, 'loot');
  g.invalidate();
  return true;
}
