import { ALL_DAO_ORDER, daoLevelRealmReq, daoOpen, DAO_PERCENT_MAX, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { REALMS } from '../../data/realms';
import type { SkillId } from '../../data/types';
import type { GameState } from '../state';
import { carries } from './carryRecords';
import { levelFromXp, MAX_LEVEL, xpForLevel } from '../xp';

// Muscle Memory (data/legacy.ts): a new life learns what an old one knew again quickly, up to where the
// old one stopped, and at the ordinary pace past it. It was a share of the old XP kept, and a player saw
// a level-80 craft to grind again every life (mrityunjay's report): coming back is quick now.
//
// A Dao is not relearned at all (the owner, 2026-11-06): the body dies and the understanding does not.
// What a past life comprehended wakes as soon as the realm can hold it (awakenDaos).

/** How much faster per rank, on top of the ordinary pace: ×13 at Muscle Memory's 6. */
export const CATCH_UP_PER_RANK = 2;

function catchUp(rank: number, behind: boolean): number {
  return rank > 0 && behind ? 1 + CATCH_UP_PER_RANK * rank : 1;
}

/** What a skill's XP is multiplied by: more while it is short of the most a past life gave it. */
export function skillCatchUp(state: GameState, skill: SkillId): number {
  const most = state.legacy.remembered?.skills[skill] ?? 0;
  return catchUp(state.legacy.perks.skillRetention ?? 0, state.skills[skill].xp < most);
}

/** Muscle Memory at work on a skill: how much faster it learns, and the level a past life brought it to. Null when it does not apply. */
export function muscleMemory(state: GameState, skill: SkillId): { mult: number; until: number } | null {
  const mult = skillCatchUp(state, skill);
  if (mult <= 1) return null;
  return { mult, until: levelFromXp(state.legacy.remembered?.skills[skill] ?? 0) };
}

/** The furthest each skill and Dao has been, this life's included: what the next life will remember. */
export function rememberLife(state: GameState): GameState['legacy']['remembered'] {
  const old = state.legacy.remembered ?? { skills: {}, daos: {} };
  const skills = { ...old.skills };
  for (const [id, s] of Object.entries(state.skills) as [SkillId, { xp: number }][]) skills[id] = Math.max(skills[id] ?? 0, s.xp);
  const daos = { ...old.daos };
  const daoProgress = { ...old.daoProgress };
  for (const [id, d] of Object.entries(state.daos) as [DaoId, { level: number; percent: number; banked?: number }][]) {
    // Comprehension inside the level kept counts only at the furthest level: a Dao still waking has none of its own.
    if (d.level >= (daos[id] ?? 0)) daoProgress[id] = { percent: d.percent, banked: d.banked ?? 0 };
    daos[id] = Math.max(daos[id] ?? 0, d.level);
  }
  return { skills, daos, daoProgress };
}

/**
 * What is remembered wakes a realm later than it could first be learned (the owner, 2026-11-06). The
 * second-life report had a long-time player at Core Formation six times sooner, so that everything comes
 * back and the early realms are still a climb.
 */
export const DAO_WAKE_DELAY = 1;

/** The realm a remembered level of this Dao wakes at. */
export function daoWakeRealm(id: DaoId, level: number): number {
  // Never later than the last realm before one that asks for this level: a kept Dao must not stand
  // between you and the next realm, unable to wake until you are past the gate it is needed for.
  const gate = REALMS.find((r) => (r.daoRequirement ?? 0) >= level)?.index ?? Infinity;
  return Math.min(daoLevelRealmReq(id, level) + DAO_WAKE_DELAY, gate - 1);
}

/** The level of what you remember of a Dao that this realm can hold. */
export function daoAwakeLevel(realm: number, id: DaoId, most: number): number {
  if (!daoOpen(realm, id)) return 0;
  let level = Math.min(MAX_DAO_LEVEL, most);
  while (level > 0 && daoWakeRealm(id, level) > realm) level--;
  return level;
}

/** Whether a Dao has more in it from a past life than has woken yet. */
export function daoStillWaking(state: GameState, id: DaoId): boolean {
  return (state.daos[id]?.level ?? 0) < (state.legacy.remembered?.daos[id] ?? 0);
}

/**
 * Wake every Dao up to what you remember and your realm can hold, at a new life and at each new realm.
 * Until it has woken all of it, a Dao stands full and realm-locked, so insight goes where it can teach
 * you something new. Returns how many rose.
 */
export function awakenDaos(state: GameState): number {
  const remembered = state.legacy.remembered;
  let woke = 0;
  for (const id of ALL_DAO_ORDER) {
    const most = remembered?.daos[id] ?? 0;
    const d = state.daos[id];
    if (!most || !d || d.level >= most || !daoOpen(state.player.realm, id)) continue;
    const level = daoAwakeLevel(state.player.realm, id, most);
    if (level > d.level) {
      d.level = level;
      woke++;
    }
    const kept = d.level >= most ? remembered.daoProgress?.[id] : null;
    d.percent = d.level >= most ? (kept?.percent ?? 0) : DAO_PERCENT_MAX;
    d.banked = kept?.banked ?? 0;
  }
  woke += wakeTwin(state);
  return woke;
}

/**
 * Twin Reflections (Imprint Tree): once, the first of two Daos a life before mastered to wake brings
 * the other up beside it, to the same level, though its own realm has not come yet. Returns 1 if it did.
 */
function wakeTwin(state: GameState): number {
  const t = state.legacy.carry?.active.twins;
  if (!t || t.used || !carries(state, 'twinReflections')) return 0;
  const [a, b] = t.daos;
  const first = (state.daos[a]?.level ?? 0) > 0 ? a : (state.daos[b]?.level ?? 0) > 0 ? b : null;
  if (!first) return 0;
  const other = first === a ? b : a;
  const d = state.daos[other];
  const most = state.legacy.remembered?.daos[other] ?? 0;
  const level = Math.min(most, state.daos[first].level);
  t.used = true;
  t.woke = first;
  if (!d || level <= d.level) return 0;
  d.level = level;
  const kept = level >= most ? state.legacy.remembered?.daoProgress?.[other] : null;
  d.percent = level >= most ? (kept?.percent ?? 0) : DAO_PERCENT_MAX;
  d.banked = kept?.banked ?? 0;
  return 1;
}

// ── Hands that remember (El, 2026-12-01; the owner said yes) ──
// Up to two crafts chosen before the wheel begin the next life at half the best level any life took
// them to. On the XP curve half the level is a small share of the work, so it spares the first stretch
// and no more; the realm still caps what can be used, and Muscle Memory still speeds the rest.

/** How many crafts may be kept in hand. */
export const HANDS_KEPT = 2;

/** The level a kept craft begins the next life at: half the best it has ever reached, this life included. */
export function handsKeptLevel(state: GameState, skill: SkillId): number {
  const best = Math.max(state.legacy.remembered?.skills[skill] ?? 0, state.skills[skill]?.xp ?? 0);
  return Math.floor(levelFromXp(best, MAX_LEVEL) / 2);
}

/** Choose a craft to keep in hand, or let it go. False when it cannot be chosen (two already, or nothing to keep). */
export function keepHands(state: GameState, skill: SkillId, on: boolean): boolean {
  const list = (state.legacy.handsKept ??= []);
  if (!on) {
    state.legacy.handsKept = list.filter((id) => id !== skill);
    return true;
  }
  if (list.includes(skill) || list.length >= HANDS_KEPT || handsKeptLevel(state, skill) < 2) return false;
  list.push(skill);
  return true;
}

/** At rebirth: each kept craft starts at its level. The choice stands for the lives after, until changed. */
export function applyHandsKept(old: GameState, next: GameState): void {
  for (const id of (old.legacy.handsKept ?? []).slice(0, HANDS_KEPT)) {
    const s = next.skills[id];
    if (s) s.xp = Math.max(s.xp, xpForLevel(handsKeptLevel(old, id)));
  }
}
