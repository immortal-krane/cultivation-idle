import { uniqueDaoDef } from './dao';
// The Dao branch of the Imprint rework (data/imprints.ts): Dao Memory's and Qi and Truth's doubled
// insights (to your Dao priority), Enlightened Soul's ability from birth, Know Your Demon (Heart of the Dao)
// and A Gate Worn Thin (Acupoint Echo). Only state and data here: dao.ts, heartDemon.ts and gates.ts
// call in.

import { ALL_DAO_ORDER, DAO_CATEGORIES, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { ABILITY_LEVEL } from '../../data/daoAbilities';
import { DEMONS, type DemonSource } from '../../data/heartDemon';
import { GATE_FAILS_FOR_FREE, KNOW_DEMON_SHARE, QUESTION_CHARGES, TRUTH_CHARGES } from '../../data/imprints';
import type { GameContext, GameState } from '../state';
import { impNow, impOf, owns, prefsNow, prefsOf } from './imprints';
import { stepStamp } from '../stepMemo';

/** The Daos awake in this life (open and not yet at Unity), that a choice can name. */
export function awakeDaos(state: GameState): DaoId[] {
  return (Object.keys(state.daos) as DaoId[]).filter((id) => DAOS[id] && (state.daos[id].level > 0 || state.daos[id].percent > 0) && state.daos[id].level < MAX_DAO_LEVEL);
}

// ── Dao Memory and Qi and Truth: the Dao priority ───────────────────────────────────────────────

/**
 * The Dao the doubled insights go to: the first awake, unmastered Dao of your Dao priority (set on the
 * Dao page, kept across lives), else the highest awake unmastered Dao. Null when none is awake.
 */
export function priorityDao(state: GameState): DaoId | null {
  const awake = awakeDaos(state);
  if (!awake.length) return null;
  for (const id of prefsNow(state).daoPriority ?? []) if (awake.includes(id)) return id;
  return awake.reduce((best, id) => (daoRank(state, id) > daoRank(state, best) ? id : best), awake[0]);
}
const daoRank = (state: GameState, id: DaoId) => state.daos[id].level * 1000 + state.daos[id].percent;

/** Put a Dao first in your Dao priority (it stays from life to life). */
export function setDaoPriority(g: GameContext, order: DaoId[]): boolean {
  const list = order.filter((id, i) => DAOS[id] && order.indexOf(id) === i);
  prefsOf(g.state).daoPriority = list;
  g.invalidate();
  return true;
}

/** Where the doubled insights go: your Dao priority, else, with every awake Dao mastered, your own Dao. */
export type InsightTarget = DaoId | 'own';

export function insightTarget(state: GameState): InsightTarget | null {
  const dao = priorityDao(state);
  if (dao) return dao;
  const u = state.uniqueDao;
  return uniqueDaoDef(state) && u.level < MAX_DAO_LEVEL ? 'own' : null;
}

export const targetName = (state: GameState, t: InsightTarget) => (t === 'own' ? (state.uniqueDao.name ?? uniqueDaoDef(state)?.name ?? 'your own Dao') : DAOS[t].name);

/** Dao Memory's doubled insights left in this realm, and the Dao they go to. */
export function questionNow(state: GameState): { dao: InsightTarget; left: number } | null {
  if (!owns(state, 'daoMemory')) return null;
  const dao = insightTarget(state);
  if (!dao) return null;
  const q = impNow(state).question;
  const used = q && q.realm === state.player.realm ? q.used : 0;
  return { dao, left: Math.max(0, QUESTION_CHARGES - used) };
}

/** Qi and Truth's doubled insights left in this realm (only after the realm's first breakthrough). */
export function truthNow(state: GameState): { dao: InsightTarget; left: number } | null {
  if (!owns(state, 'qiAndTruth') || state.player.realm === 0) return null;
  const dao = insightTarget(state);
  if (!dao) return null;
  const t = impNow(state).truth;
  return { dao, left: t && t.realm === state.player.realm ? t.left : TRUTH_CHARGES };
}

/**
 * How much a genuine insight into this Dao (or your own, 'own') is multiplied by the Imprint nodes,
 * spending the charge that gives it: Dao Memory first, then Qi and Truth. The two never double the
 * same gain.
 */
export function insightDoubling(g: GameContext, id: InsightTarget): number {
  const s = g.state;
  const realm = s.player.realm;
  const q = questionNow(s);
  if (q && q.dao === id && q.left > 0) {
    const imp = impOf(s);
    if (!imp.question || imp.question.realm !== realm) imp.question = { dao: id, from: realm, realm, used: 0 };
    imp.question.used++;
    g.log(`☯️ Dao Memory: the ${targetName(s, id)} answers twice over (${q.left - 1} left in this realm).`, 'success');
    return 2;
  }
  const t = truthNow(s);
  if (t && t.dao === id && t.left > 0) {
    impOf(s).truth = { dao: id, realm, left: t.left - 1 };
    g.log(`🌀 Qi and Truth: the ${targetName(s, id)} answers twice over (${t.left - 1} left in this realm).`, 'success');
    return 2;
  }
  return 1;
}

// ── One Breath, Two Truths ──────────────────────────────────────────────────────────────────────

/** The Daos a past life brought to Unity, that One Breath can name. */
export function masteredDaos(state: GameState): DaoId[] {
  return (Object.entries(state.legacy.remembered.daos) as [DaoId, number][]).filter(([id, lv]) => DAOS[id] && lv >= MAX_DAO_LEVEL).map(([id]) => id);
}

/**
 * The two Daos One Breath lends their stats from: the pair named, else the two mastered Daos of the
 * latest-opening categories (the Cosmological first). Empty without the perk or two mastered Daos.
 */
export function breathPair(state: GameState): DaoId[] {
  if (!owns(state, 'oneBreathTwoTruths')) return [];
  const mastered = masteredDaos(state);
  if (mastered.length < 2) return mastered.slice(0, 1);
  const pin = prefsNow(state).breath;
  if (pin && pin[0] !== pin[1] && pin.every((d) => mastered.includes(d))) return pin;
  const opens = (id: DaoId) => DAO_CATEGORIES.find((c) => c.id === DAOS[id].category)?.opensAt ?? 0;
  return [...mastered].sort((a, b) => opens(b) - opens(a) || ALL_DAO_ORDER.indexOf(a) - ALL_DAO_ORDER.indexOf(b)).slice(0, 2);
}

export function chooseBreath(g: GameContext, first: DaoId, second: DaoId): boolean {
  const m = masteredDaos(g.state);
  if (!owns(g.state, 'oneBreathTwoTruths') || first === second || !m.includes(first) || !m.includes(second)) return false;
  prefsOf(g.state).breath = [first, second];
  g.invalidate();
  return true;
}

// ── Enlightened Soul ────────────────────────────────────────────────────────────────────────────

/** The Daos whose ability a past life earned (brought to Dao Seed), that Enlightened Soul can hold. */
export function enlightenedOptions(state: GameState): DaoId[] {
  return (Object.entries(state.legacy.remembered.daos) as [DaoId, number][]).filter(([id, lv]) => DAOS[id] && lv >= ABILITY_LEVEL).map(([id]) => id);
}

/** The ability Enlightened Soul holds from birth, outside the slots: the one pinned, else the highest earned. */
export function enlightenedDao(state: GameState): DaoId | null {
  if (!owns(state, 'enlightenedSoul')) return null;
  // Counted without building a list: this is asked many times a tick (abilityTier, abilityAwake),
  // and the lists alone put a season's replay past the server's CPU limit (2026-12-12).
  const daos = state.legacy.remembered.daos as Partial<Record<DaoId, number>>;
  const pin = prefsNow(state).enlightened;
  if (pin && DAOS[pin] && (daos[pin] ?? 0) >= ABILITY_LEVEL) return pin;
  // The highest earned, remembered for the step (engine/stepMemo.ts): the walk below was most of a
  // late cultivator's catch-up. The record is only replaced (at rebirth, on loading), never edited.
  const stamp = stepStamp();
  if (stamp >= 0 && highest.stamp === stamp && highest.daos === daos) return highest.best;
  let best: DaoId | null = null;
  let top = 0;
  for (const key in daos) {
    const id = key as DaoId;
    const lv = daos[id] ?? 0;
    if (lv >= ABILITY_LEVEL && lv > top && DAOS[id]) {
      best = id;
      top = lv;
    }
  }
  if (stamp >= 0) Object.assign(highest, { stamp, daos, best });
  return best;
}

const highest: { stamp: number; daos: object | null; best: DaoId | null } = { stamp: -1, daos: null, best: null };

export function chooseEnlightened(g: GameContext, dao: DaoId): boolean {
  if (!owns(g.state, 'enlightenedSoul') || !enlightenedOptions(g.state).includes(dao)) return false;
  prefsOf(g.state).enlightened = dao;
  g.invalidate();
  return true;
}

// ── Know Your Demon (Heart of the Dao) ──────────────────────────────────────────────────────────

/** After a lost trial: the strongest demon in it is known, for an answer to be prepared. */
export function knowDemon(state: GameState, demons: { id: string; weight: number }[]): string | null {
  if (!owns(state, 'heartOfDao') || !demons.length) return null;
  const worst = [...demons].sort((a, b) => b.weight - a.weight)[0];
  const imp = impOf(state);
  (imp.demons ??= {})[worst.id] ??= false;
  return worst.id;
}

/** The demons known and not yet answered. */
export function demonsToAnswer(state: GameState): string[] {
  if (!owns(state, 'heartOfDao')) return [];
  return Object.entries(impNow(state).demons ?? {})
    .filter(([id, ready]) => !ready && id in DEMONS)
    .map(([id]) => id);
}

export function prepareAnswer(g: GameContext, demon: string): boolean {
  const s = g.state;
  if (!demonsToAnswer(s).includes(demon)) return false;
  impOf(s).demons![demon] = true;
  g.log(`🪷 Know Your Demon: you have an answer ready for ${DEMONS[demon as DemonSource].name}. It will weigh a quarter less.`, 'info');
  g.invalidate();
  return true;
}

/** How much less a demon weighs at this trial for the answer prepared. */
export function demonEased(state: GameState, id: string, weight: number): number {
  return owns(state, 'heartOfDao') && impNow(state).demons?.[id] === true ? weight * KNOW_DEMON_SHARE : 0;
}

/** A trial faced: the prepared answers are spent on the demons that came. */
export function spendAnswers(state: GameState, came: string[]): void {
  const d = impNow(state).demons;
  if (!d) return;
  for (const id of came) if (d[id] === true) delete d[id];
}

// ── A Gate Worn Thin (Acupoint Echo) ────────────────────────────────────────────────────────────

export const freeBreaches = (state: GameState, gate: string): number => (owns(state, 'acupointEcho') ? (impNow(state).gates?.[gate]?.free ?? 0) : 0);

/** A failed breach: two paid in full earn one without the pressure; a free one earns nothing. */
export function noteBreachFailed(state: GameState, gate: string, free: boolean): boolean {
  if (!owns(state, 'acupointEcho') || free) return false;
  const rec = ((impOf(state).gates ??= {})[gate] ??= { fails: 0, free: 0 });
  rec.fails++;
  if (rec.fails < GATE_FAILS_FOR_FREE) return false;
  rec.fails = 0;
  rec.free++;
  return true;
}

export function spendFreeBreach(state: GameState, gate: string): void {
  const rec = impOf(state).gates?.[gate];
  if (rec && rec.free > 0) rec.free--;
}
