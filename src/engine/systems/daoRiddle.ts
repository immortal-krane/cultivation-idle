import { COMPANION_BY_ID } from '../../data/companions';
import { DAO_IDEAS } from '../../data/daoIdeas';
import { ALL_DAO_ORDER, DAOS, daoInsightBar, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { nextFloat, type RngState } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { PATH_DAOS } from './combat';
import { changeAffinity } from './companions';
import { daoForElement, focusDao, gainInsight } from './dao';
import { localDateKey } from './time';
import { wallClock } from '../clock';
import { owns, prefsNow, prefsOf } from './imprints';
import { THIRD_ANSWER_SHARE } from '../../data/imprints';

// A Riddle of the Dao (roadmap stage 54, Release 4): contemplation as a short puzzle, optional, beside
// contemplation that runs by itself. Twelve tiles, five of them the Dao's own ideas (data/daoIdeas.ts):
// set the five in their hidden order. Each guess marks every place: the right idea there, an idea of
// this Dao in the wrong place, or not of this Dao at all. Six guesses. Once a day for yourself, and once
// a day against each companion or rival who shares the Dao: a debate.

export const RIDDLE_TILES = 12;
export const RIDDLE_PLACES = 5;
export const RIDDLE_GUESSES = 6;
/** The share of the Dao's next level the riddle gives, by the guess it was solved on; the last, a failed one. */
export const RIDDLE_INSIGHT = [0.5, 0.4, 0.3, 0.25, 0.2, 0.15];
export const RIDDLE_FAILED_INSIGHT = 0.05;
/** A debate: what a win, a draw and a loss give, as a share of the next level, and in regard. */
export const DEBATE_REWARD = { win: { insight: 0.25, regard: 5 }, draw: { insight: 0.1, regard: 2 }, loss: { insight: 0.05, regard: 0 } };

export type RiddleMark = 'right' | 'dao' | 'not';

export interface RiddleTile {
  dao: DaoId;
  idea: number;
}

export interface RiddleState {
  dao: DaoId;
  /** A companion or rival debated, or null for your own contemplation. */
  against: string | null;
  tiles: RiddleTile[];
  /** The hidden order: for each place, the index of the Dao's idea that belongs there. */
  secret: number[];
  guesses: { picks: number[]; marks: RiddleMark[] }[];
  done: 'solved' | 'failed' | null;
}

/** A seed from words, so a day's riddle for a Dao is the same however often the page is opened. */
function seedOf(text: string): RngState {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return { seed: h | 0 };
}

function shuffle<T>(rng: RngState, list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(nextFloat(rng) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The companions and rivals you have met who share this Dao, by their element or their path. */
export function sharesDao(id: string, dao: DaoId): boolean {
  const def = COMPANION_BY_ID[id];
  if (!def) return false;
  return daoForElement(def.element) === dao || (PATH_DAOS[def.path] ?? []).includes(dao);
}

export function debatePartners(state: GameState, dao: DaoId): string[] {
  return state.companions.met.filter((id) => sharesDao(id, dao));
}

/** How many guesses a debater needs: the more talented, the fewer (5 for an ordinary talent, 3 at the most). */
export function debaterGuesses(id: string): number {
  const talent = COMPANION_BY_ID[id]?.talent ?? 1;
  return Math.max(3, Math.min(5, Math.round(5 - (talent - 1) * 8)));
}

/** Why this riddle cannot be begun now, or null. */
export function riddleBlocker(state: GameState, dao: DaoId, against: string | null, now = wallClock()): string | null {
  const r = state.daoRiddle;
  if (r && !r.done) return 'A riddle is already under way';
  if ((state.daos[dao]?.level ?? 0) < 1) return 'The Dao must be glimpsed first';
  const today = localDateKey(now);
  if (against) {
    if (!sharesDao(against, dao) || !state.companions.met.includes(against)) return 'They do not walk this Dao';
    if (state.debated?.[against] === today) return 'You have debated them today';
    return null;
  }
  if (state.daoRiddleDate === today) return 'Today’s riddle is answered. Another comes tomorrow';
  return null;
}

/** Begin a riddle: for yourself, or a debate against someone who shares the Dao. */
export function beginRiddle(g: GameContext, dao: DaoId, against: string | null = null, now = wallClock()): boolean {
  const s = g.state;
  if (riddleBlocker(s, dao, against, now)) return false;
  const today = localDateKey(now);
  const rng = seedOf(`${today}:${dao}:${against ?? 'self'}:${s.player.name}`);
  const own: RiddleTile[] = DAO_IDEAS[dao].map((_, idea) => ({ dao, idea }));
  // The other tiles are ideas of other Daos of the same kind, so a tile is never plainly out of place.
  const kin = ALL_DAO_ORDER.filter((id) => id !== dao && DAOS[id].category === DAOS[dao].category);
  const decoys: RiddleTile[] = [];
  const names = new Set(own.map((t) => DAO_IDEAS[dao][t.idea].name));
  for (const id of shuffle(rng, kin)) {
    if (decoys.length >= RIDDLE_TILES - RIDDLE_PLACES) break;
    const idea = Math.floor(nextFloat(rng) * DAO_IDEAS[id].length);
    const name = DAO_IDEAS[id][idea].name;
    if (names.has(name)) continue;
    names.add(name);
    decoys.push({ dao: id, idea });
  }
  s.daoRiddle = { dao, against, tiles: shuffle(rng, [...own, ...decoys]), secret: shuffle(rng, [0, 1, 2, 3, 4]), guesses: [], done: null };
  if (against) s.debated = { ...(s.debated ?? {}), [against]: today };
  else s.daoRiddleDate = today;
  g.invalidate();
  return true;
}

/** The Dao A Third Answer answers for: the one set, else the Dao you work on, else your lowest awake Dao. */
export function thirdAnswerDao(state: GameState): DaoId | null {
  const glimpsed = (id: DaoId | null | undefined): id is DaoId => !!id && (state.daos[id]?.level ?? 0) >= 1 && state.daos[id].level < MAX_DAO_LEVEL;
  const pin = prefsNow(state).riddleDao;
  if (glimpsed(pin)) return pin;
  const focus = focusDao(state);
  if (glimpsed(focus)) return focus;
  const awake = ALL_DAO_ORDER.filter(glimpsed);
  return awake.length ? awake.reduce((low, id) => (state.daos[id].level < state.daos[low].level ? id : low), awake[0]) : null;
}

/**
 * A Third Answer (Imprint Tree): turned on, the day's own riddle answers itself at your first moment of
 * the day, online or in the first step of time away that reaches it, for THIRD_ANSWER_SHARE of a level.
 * Only today's; days missed are not paid. A riddle begun by hand is never touched.
 */
export function autoRiddle(g: GameContext, now = wallClock()): boolean {
  const s = g.state;
  if (!owns(s, 'thirdAnswer') || !prefsNow(s).riddleAuto) return false;
  const today = localDateKey(now);
  if (s.daoRiddleDate === today || (s.daoRiddle && !s.daoRiddle.done)) return false;
  const dao = thirdAnswerDao(s);
  if (!dao) return false;
  s.daoRiddleDate = today;
  gainInsight(g, dao, daoInsightBar(dao, s.daos[dao].level) * THIRD_ANSWER_SHARE);
  g.log(`❔ A Third Answer: today's riddle of the ${DAOS[dao].name} answers itself, ${Math.round(THIRD_ANSWER_SHARE * 100)}% of a level’s insight.`, 'success');
  return true;
}

/** Turn A Third Answer on or off, and set the Dao it answers for. */
export function setRiddleAuto(g: GameContext, on: boolean, dao?: DaoId): boolean {
  if (!owns(g.state, 'thirdAnswer')) return false;
  const p = prefsOf(g.state);
  p.riddleAuto = on;
  if (dao && DAOS[dao]) p.riddleDao = dao;
  g.invalidate();
  return true;
}

/** How a guess is marked, place by place. */
export function markGuess(r: RiddleState, picks: number[]): RiddleMark[] {
  return picks.map((t, place) => {
    const tile = r.tiles[t];
    if (!tile || tile.dao !== r.dao) return 'not';
    return r.secret[place] === tile.idea ? 'right' : 'dao';
  });
}

/** Set five tiles, one to each place. Returns the marks, or null if the guess cannot be made. */
export function guessRiddle(g: GameContext, picks: number[]): RiddleMark[] | null {
  const s = g.state;
  const r = s.daoRiddle;
  if (!r || r.done || picks.length !== RIDDLE_PLACES || new Set(picks).size !== RIDDLE_PLACES || picks.some((t) => !r.tiles[t])) return null;
  const marks = markGuess(r, picks);
  r.guesses.push({ picks, marks });
  if (marks.every((m) => m === 'right')) finish(g, 'solved');
  else if (r.guesses.length >= RIDDLE_GUESSES) finish(g, 'failed');
  g.invalidate();
  return marks;
}

/** Give up a riddle under way: it counts as failed. */
export function leaveRiddle(g: GameContext): void {
  const r = g.state.daoRiddle;
  if (r && !r.done) finish(g, 'failed');
}

function finish(g: GameContext, how: 'solved' | 'failed'): void {
  const s = g.state;
  const r = s.daoRiddle!;
  r.done = how;
  const dao = DAOS[r.dao];
  const bar = daoInsightBar(r.dao, s.daos[r.dao]?.level ?? 0);
  const used = r.guesses.length;
  if (!r.against) {
    const share = how === 'solved' ? RIDDLE_INSIGHT[Math.min(used, RIDDLE_INSIGHT.length) - 1] : RIDDLE_FAILED_INSIGHT;
    gainInsight(g, r.dao, bar * share);
    g.log(
      how === 'solved'
        ? `☯️ You see the ${dao.name} whole in ${used} ${used === 1 ? 'try' : 'tries'}: ${Math.round(share * 100)}% of a level’s insight.`
        : `☯️ The ${dao.name} keeps its order today. A little insight stays with you.`,
      how === 'solved' ? 'success' : 'info',
    );
    return;
  }
  const them = debaterGuesses(r.against);
  const name = COMPANION_BY_ID[r.against]?.name ?? 'Your rival';
  const result = how === 'solved' && used < them ? 'win' : how === 'solved' && used === them ? 'draw' : 'loss';
  const reward = DEBATE_REWARD[result];
  gainInsight(g, r.dao, bar * reward.insight);
  if (reward.regard) changeAffinity(g, r.against, reward.regard);
  if (result === 'win') addStat(s, 'debatesWon');
  g.log(
    result === 'win'
      ? `🗣️ You out-reason ${name} on the ${dao.name} (${used} tries to their ${them}). They think better of you for it.`
      : result === 'draw'
        ? `🗣️ You and ${name} reach the ${dao.name}’s order together, ${them} tries each.`
        : `🗣️ ${name} sees the ${dao.name}’s order first, in ${them} tries.`,
    result === 'loss' ? 'info' : 'success',
  );
}
