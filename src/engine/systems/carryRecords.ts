// The facts a life records, and the claims made against what the last one carried (data/carry.ts).
// Only state and data here, so the systems that do the deeds can import it without a circle; what
// needs more than that is in systems/carry.ts.
//
// Deeds are recorded whether or not the perk that reads them is engraved: it can be engraved at the
// wheel, after the deed. The field itself is made only by the first record, so an older save, and a
// new one, carry nothing until something happens.

import { BOSSES_REMEMBERED, DISCIPLE_TASKS, KIND_DEEDS, MARGIN_EXTRA, WALL_REFUND_SHARE, type CarryPerk } from '../../data/carry';
import { MONSTERS } from '../../data/combat';
import { ALL_DAO_ORDER, type DaoId } from '../../data/daos';
import { LOST_RECIPES } from '../../data/roads';
import type { CarryState, GameState } from '../state';

export const newCarry = (): CarryState => ({ life: {}, picks: {}, active: {} });

export function carryOf(state: GameState): CarryState {
  return (state.legacy.carry ??= newCarry());
}

export const carries = (state: GameState, perk: CarryPerk): boolean => (state.legacy.perks[perk] ?? 0) > 0;

/** Latest last, each once, and never more than `cap`. */
function remember<T>(list: T[], value: T, cap: number, same: (a: T, b: T) => boolean = (a, b) => a === b): T[] {
  return [...list.filter((x) => !same(x, value)), value].slice(-cap);
}

// ── The Wall Remembers ──────────────────────────────────────────────────────────────────────────

/**
 * The Qi a failed breakthrough gives back: half of what it took, once for each realm an earlier life
 * broke into. Nothing taken gives nothing back, and leaves the realm's once unused.
 */
export function wallRefund(state: GameState, target: number, lost: number): number {
  if (!carries(state, 'wallRemembers') || lost <= 0 || target > state.legacy.highestRealm) return 0;
  if (state.legacy.carry?.active.wall?.realms.includes(target)) return 0;
  const back = lost * WALL_REFUND_SHARE;
  const wall = (carryOf(state).active.wall ??= { realms: [], refunded: 0 });
  wall.realms.push(target);
  wall.refunded += back;
  wall.last = { realm: target, qi: back };
  return back;
}

// ── The Unfinished Verse ────────────────────────────────────────────────────────────────────────

/** Comprehension this life earned by its own work, in points of 100 a level. */
export function noteDaoEarned(state: GameState, id: DaoId, points: number): void {
  if (points <= 0) return;
  const earned = (carryOf(state).life.daoEarned ??= {});
  earned[id] = (earned[id] ?? 0) + points;
}

/** The verse waiting on this Dao, spent by the call. 0 when there is none. */
export function claimVerse(state: GameState, id: DaoId): number {
  const verse = state.legacy.carry?.active.verse;
  if (!verse || verse.used || verse.dao !== id || !carries(state, 'unfinishedVerse')) return 0;
  verse.used = true;
  return verse.points;
}

// ── A Familiar Opponent ─────────────────────────────────────────────────────────────────────────

export function noteBoss(state: GameState, monsterId: string): void {
  const life = carryOf(state).life;
  life.bosses = remember(life.bosses ?? [], monsterId, BOSSES_REMEMBERED);
}

/** Whether this foe's habit is still to be undone, once, the first time it would show. */
export function familiarWaiting(state: GameState, monsterId: string): boolean {
  const f = state.legacy.carry?.active.familiar;
  return !!f && !f.used && f.monsterId === monsterId && carries(state, 'familiarOpponent');
}

/** Spend it: the habit is showing now. False when there is nothing to spend. */
export function claimFamiliar(state: GameState, monsterId: string): boolean {
  if (!familiarWaiting(state, monsterId)) return false;
  state.legacy.carry!.active.familiar!.used = true;
  return true;
}

// ── The Master's Margin ─────────────────────────────────────────────────────────────────────────

export function noteLostRecipe(state: GameState, recipeId: string): void {
  const life = carryOf(state).life;
  life.recipes = remember(life.recipes ?? [], recipeId, LOST_RECIPES.length);
}

/** Pieces more from this batch of the recipe, spent by the call. 0 when there is no note for it. */
export function claimMargin(state: GameState, recipeId: string): number {
  const margin = state.legacy.carry?.active.margin;
  if (!margin || margin.used || margin.recipe !== recipeId || !carries(state, 'mastersMargin')) return 0;
  margin.used = true;
  return MARGIN_EXTRA;
}

// ── Loading ─────────────────────────────────────────────────────────────────────────────────────

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strings = (v: unknown, known: (id: string) => boolean): string[] | undefined =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && known(x)) : undefined;

/**
 * Make a loaded carry safe to read: a part of the wrong shape, or naming what the game no longer has,
 * is dropped. The save's other repairs are in save.ts.
 */
export function repairCarry(state: GameState): void {
  const raw = state.legacy.carry as unknown;
  if (raw === undefined) return;
  if (!isRecord(raw)) {
    delete state.legacy.carry;
    return;
  }
  const c = raw as unknown as CarryState;
  if (!isRecord(c.life)) c.life = {};
  if (!isRecord(c.picks)) c.picks = {};
  if (!isRecord(c.active)) c.active = {};
  const boss = (id: string) => !!MONSTERS[id];
  const recipe = (id: string) => LOST_RECIPES.some((r) => r.id === id);
  const dao = (id: unknown) => ALL_DAO_ORDER.includes(id as DaoId);
  const kind = (k: unknown) => isRecord(k) && typeof k.key === 'string' && typeof k.deed === 'string' && k.deed in KIND_DEEDS;
  const task = (t: unknown) => DISCIPLE_TASKS.some((x) => x.id === t);

  const life = c.life;
  life.bosses = strings(life.bosses, boss);
  life.recipes = strings(life.recipes, recipe);
  life.deeds = Array.isArray(life.deeds) ? life.deeds.filter(kind) : undefined;
  if (life.daoEarned !== undefined) {
    life.daoEarned = isRecord(life.daoEarned) ? Object.fromEntries(Object.entries(life.daoEarned).filter(([id, n]) => dao(id) && Number.isFinite(n))) : undefined;
  }

  const a = c.active;
  if (a.wall && !(Array.isArray(a.wall.realms) && Number.isFinite(a.wall.refunded))) delete a.wall;
  if (a.verse && !(dao(a.verse.dao) && Number.isFinite(a.verse.points))) delete a.verse;
  if (a.familiar && !boss(a.familiar.monsterId)) delete a.familiar;
  if (a.margin && !recipe(a.margin.recipe)) delete a.margin;
  if (a.kindness && !kind(a.kindness.deed)) delete a.kindness;
  if (a.disciple && !(isRecord(a.disciple.who) && task(a.disciple.who.task) && Number.isFinite(a.disciple.who.startedSec))) delete a.disciple;
  if (c.picks.disciple && !(task(c.picks.disciple.task) && Number.isFinite(c.picks.disciple.startedSec))) delete c.picks.disciple;
}
