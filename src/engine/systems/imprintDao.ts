// The Dao branch of the Imprint rework (data/imprints.ts): A Question Worth Asking (Dao Memory),
// Qi and Truth's three insights, Enlightened Soul's bound pair, Know Your Demon (Heart of the Dao)
// and A Gate Worn Thin (Acupoint Echo). Only state and data here: dao.ts, heartDemon.ts and gates.ts
// call in.

import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { DEMONS, type DemonSource } from '../../data/heartDemon';
import { GATE_FAILS_FOR_FREE, KNOW_DEMON_SHARE, QUESTION_CHARGES, TRUTH_CHARGES } from '../../data/imprints';
import type { GameContext, GameState } from '../state';
import { impNow, impOf, owns } from './imprints';

/** The Daos awake in this life (open and not yet at Unity), that a choice can name. */
export function awakeDaos(state: GameState): DaoId[] {
  return (Object.keys(state.daos) as DaoId[]).filter((id) => DAOS[id] && (state.daos[id].level > 0 || state.daos[id].percent > 0) && state.daos[id].level < MAX_DAO_LEVEL);
}

// ── A Question Worth Asking (Dao Memory) ────────────────────────────────────────────────────────

/** The Dao asked of in this realm, and how many of its doubled insights are left here. */
export function questionNow(state: GameState): { dao: DaoId; left: number; next?: DaoId } | null {
  const q = impNow(state).question;
  if (!q || !owns(state, 'daoMemory')) return null;
  const realm = state.player.realm;
  const dao = q.from <= realm ? q.dao : (q.was ?? null);
  if (!dao) return { dao: q.dao, left: 0, next: q.dao };
  const used = q.realm === realm ? q.used : 0;
  return { dao, left: Math.max(0, QUESTION_CHARGES - used), next: q.from > realm ? q.dao : undefined };
}

/** Ask of a Dao: the first time at once, a change from the next realm on. */
export function askQuestion(g: GameContext, dao: DaoId): boolean {
  const s = g.state;
  if (!owns(s, 'daoMemory') || !awakeDaos(s).includes(dao)) return false;
  const imp = impOf(s);
  const realm = s.player.realm;
  const q = imp.question;
  if (!q) imp.question = { dao, from: realm, realm, used: 0 };
  else {
    if (q.dao === dao && q.from <= realm) return false;
    // The Dao asked of until the change takes hold stays the one asked of in this realm.
    const was = q.from <= realm ? q.dao : q.was;
    imp.question = { dao, from: realm + 1, realm: q.realm, used: q.used, ...(was ? { was } : {}) };
  }
  g.invalidate();
  return true;
}

// ── Qi and Truth (confluence) ───────────────────────────────────────────────────────────────────

/** Whether this realm's three insights wait for a Dao to be named. */
export function truthToChoose(state: GameState): boolean {
  return owns(state, 'qiAndTruth') && state.player.realm > 0 && impNow(state).truth?.realm !== state.player.realm;
}

export function chooseTruth(g: GameContext, dao: DaoId): boolean {
  const s = g.state;
  if (!truthToChoose(s) || !awakeDaos(s).includes(dao)) return false;
  impOf(s).truth = { dao, realm: s.player.realm, left: TRUTH_CHARGES };
  g.invalidate();
  return true;
}

/**
 * How much a genuine insight into this Dao is multiplied by the Imprint nodes, spending the charge
 * that gives it: A Question Worth Asking first, then Qi and Truth. Two never stack.
 */
export function insightDoubling(g: GameContext, id: DaoId): number {
  const s = g.state;
  const q = questionNow(s);
  if (q && q.dao === id && q.left > 0) {
    const imp = impOf(s);
    const realm = s.player.realm;
    if (imp.question!.realm !== realm) {
      imp.question!.realm = realm;
      imp.question!.used = 0;
    }
    imp.question!.used++;
    g.log(`☯️ A Question Worth Asking: the ${DAOS[id].name} answers twice over (${q.left - 1} left in this realm).`, 'success');
    return 2;
  }
  const t = impNow(s).truth;
  if (t && owns(s, 'qiAndTruth') && t.dao === id && t.realm === s.player.realm && t.left > 0) {
    t.left--;
    g.log(`🌀 Qi and Truth: the ${DAOS[id].name} answers twice over (${t.left} left).`, 'success');
    return 2;
  }
  return 1;
}

// ── Enlightened Soul ────────────────────────────────────────────────────────────────────────────

/** The second of the bound pair, when `id` is the first. */
export function boundPartner(state: GameState, id: DaoId): DaoId | null {
  const b = impNow(state).bound;
  return b && owns(state, 'enlightenedSoul') && b[0] === id && state.daos[b[1]] ? b[1] : null;
}

/** Bind two awake Daos for this life (once; a new life binds anew). */
export function bindDaos(g: GameContext, first: DaoId, second: DaoId): boolean {
  const s = g.state;
  const awake = awakeDaos(s);
  if (!owns(s, 'enlightenedSoul') || impNow(s).bound || first === second || !awake.includes(first) || !awake.includes(second)) return false;
  impOf(s).bound = [first, second];
  g.log(`🕉️ Enlightened Soul: the ${DAOS[first].name} and the ${DAOS[second].name} are bound for this life.`, 'info');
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
