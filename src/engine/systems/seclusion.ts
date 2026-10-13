import { DAY_REAL_SEC } from '../../data/time';
import { EARLY_EXIT_DAO_HEART, EARLY_EXIT_KEEP, SECLUSION_BY_ID, SECLUSION_REALM_REQ, WALL_TERM, WALL_TERM_ID, wallDays, type SeclusionFocus, type SeclusionTermDef, heartAfter } from '../../data/seclusion';
import { addKarma } from './karma';
import { feedDaos, gainInsight, highestDaoId } from './dao';
import { deathAge } from './legacy';
import type { EmergeReportState, GameContext, GameState } from '../state';

// Closed-Door Seclusion. See docs/SPEC.md (M11) §1.

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function inSeclusion(state: GameState): boolean {
  return state.seclusion.termId !== null;
}

export function currentTerm(state: GameState): SeclusionTermDef | null {
  const id = state.seclusion.termId;
  if (!id) return null;
  // The wall's length was set when you sat down, by the karma you carried then.
  if (id === WALL_TERM_ID) return { ...WALL_TERM, days: state.seclusion.wall?.days ?? WALL_TERM.days };
  return SECLUSION_BY_ID[id] ?? null;
}

/** Facing the Wall, rather than an ordinary term. */
export function facingWall(state: GameState): boolean {
  return state.seclusion.termId === WALL_TERM_ID;
}

/** Why you cannot sit down before the wall, or null when you can. */
export function wallBlocker(state: GameState): string | null {
  if (state.player.karma === 0) return 'Heaven keeps no count against you. There is nothing to face.';
  if (inSeclusion(state)) return 'You are already sealed in.';
  if (state.action && state.action.type !== 'meditate') return 'Finish what you are doing first.';
  return null;
}

/** Sit down before the wall. The term is a day for every five points of karma, either way. */
export function faceWall(ctx: GameContext): boolean {
  const s = ctx.state;
  if (wallBlocker(s)) return false;
  const days = wallDays(s.player.karma);
  s.seclusion = {
    termId: WALL_TERM_ID,
    startedDay: dayIndex(s),
    startedAt: s.lastUpdate,
    missed: [],
    lastTickDay: dayIndex(s),
    wall: { days, karma: s.player.karma },
    focus: 'insight',
  };
  // You meditate before the wall as behind any sealed door (enterSeclusion).
  s.action = { type: 'meditate' };
  ctx.log(`🧱 You seal the door and sit down before a bare wall. ${days} ${days === 1 ? 'day' : 'days'}, until heaven stops keeping count.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Days served and days owed, for the page and for the reward. */
export function seclusionProgress(state: GameState): { served: number; total: number; left: number } {
  const term = currentTerm(state);
  if (!term) return { served: 0, total: 0, left: 0 };
  const served = Math.max(0, dayIndex(state) - state.seclusion.startedDay);
  return { served, total: term.days, left: Math.max(0, term.days - served) };
}

/** Why you cannot seal the door on this term, or null when you can. */
export function seclusionBlocker(state: GameState, ctx: GameContext, termId: string): string | null {
  const term = SECLUSION_BY_ID[termId];
  if (!term) return 'No such term.';
  if (inSeclusion(state)) return 'You are already sealed in.';
  if (state.player.realm < SECLUSION_REALM_REQ) {
    return 'A body that has not reached Qi Refining cannot be left alone that long.';
  }
  if (state.action && state.action.type !== 'meditate') return 'Finish what you are doing first.';

  // The game refuses to let you sleepwalk into dying in the cave.
  const years = term.days / 365;
  const remaining = deathAge(state, ctx.mods()) - state.player.ageYears;
  if (years >= remaining) {
    return `You would not live to open the door. You have about ${Math.floor(remaining)} years left.`;
  }
  if (years > remaining * 0.6) {
    return `That is most of the life you have left. You have about ${Math.floor(remaining)} years.`;
  }
  return null;
}

export function enterSeclusion(ctx: GameContext, termId: string, focus: SeclusionFocus = 'insight'): boolean {
  const s = ctx.state;
  if (seclusionBlocker(s, ctx, termId)) return false;
  const term = SECLUSION_BY_ID[termId];

  s.seclusion = {
    termId,
    startedDay: dayIndex(s),
    startedAt: s.lastUpdate,
    missed: [],
    lastTickDay: dayIndex(s),
    focus,
  };
  // Sealed in to meditate: the term's multiplier works on the qi of every lap, and the laps settle a
  // new realm and steady a full level. It used to stop all action instead, so a sealed cultivator
  // had only the idle trickle, a tenth of meditation, which can neither settle nor steady anything
  // (a player in seclusion "can't cultivate").
  s.action = { type: 'meditate' };
  const aim = focus === 'qi' ? 'for qi alone' : focus === 'heart' ? 'to settle your heart' : 'in search of insight';
  ctx.log(`🚪 You seal the door ${aim}. ${term.name}, and nothing outside is your concern until it opens.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Note something the player slept through, so emerging tells them what they missed. */
export function noteMissed(state: GameState, text: string): void {
  if (!inSeclusion(state)) return;
  const list = state.seclusion.missed;
  if (list.length >= 12) return;
  if (!list.includes(text)) list.push(text);
}

export type EmergeReport = EmergeReportState;

export function emerge(ctx: GameContext, force = false): EmergeReport | null {
  const s = ctx.state;
  const term = currentTerm(s);
  if (!term) return null;
  const { served, left } = seclusionProgress(s);
  const early = left > 0;
  if (early && !force) return null;

  // A term carried to its end pays in full. Breaking it early keeps a quarter, and costs the
  // certainty you had in yourself.
  const share = early ? EARLY_EXIT_KEEP * (served / term.days) : 1;
  const insight = Math.round(termInsight(term, s.seclusion.focus, s.player.realm) * share);

  if (insight > 0) gainInsight(ctx, highestDaoId(s), insight);
  if (insight > 0) feedDaos(ctx, ['wisdom'], insight * 0.25);
  if (early) {
    s.player.daoHeart = Math.max(0, s.player.daoHeart - EARLY_EXIT_DAO_HEART);
  }

  const missed = [...s.seclusion.missed];
  const wall = facingWall(s) ? s.seclusion.wall : null;
  s.seclusion = { termId: null, startedDay: -1, startedAt: 0, missed: [], lastTickDay: -1, wall: null, focus: s.seclusion.focus };

  // The wall: the term served clears the ledger; turning away early clears the share you served.
  if (wall) {
    const before = s.player.karma;
    const target = early ? Math.round(wall.karma * (1 - served / term.days)) : 0;
    // Toward nothing, never past it, and never back the way you came if karma moved meanwhile.
    const after = Math.abs(target) < Math.abs(before) ? target : before;
    addKarma(ctx, after - before);
    const text = early
      ? `You turn from the wall after ${served} of ${term.days} days. Heaven has let go of some of it, and you have broken a promise to yourself.`
      : `You turn from the wall after ${term.days} ${term.days === 1 ? 'day' : 'days'}. What you did is still done, but heaven has stopped keeping count.`;
    ctx.log(early ? '🧱 You turn from the wall early.' : '🧱 You turn from the wall. Your karma is clear.', early ? 'warning' : 'realm');
    ctx.invalidate();
    return { early, daysServed: served, daysOwed: left, insight: 0, missed, text, karmaBefore: before, karmaAfter: s.player.karma };
  }

  const heart = s.seclusion.focus === 'heart' ? ` Your Dao Heart stands at ${Math.round(s.player.daoHeart)}.` : '';
  const text = early
    ? `You break the seal after ${served} of ${term.days} days. ${s.seclusion.focus === 'insight' ? 'The insight you were owed is mostly gone, and so is some of your certainty.' : 'Some of your certainty goes with it.'}${heart}`
    : `The door opens. ${term.days} days, and the world has moved without you.${heart}`;
  ctx.log(early ? '🚪 You break seclusion early.' : '🚪 You emerge from seclusion.', early ? 'warning' : 'realm');
  ctx.invalidate();
  return { early, daysServed: served, daysOwed: left, insight, missed, text };
}

/**
 * Runs from the main tick. Seclusion calms the qi a little each day, and ends itself the moment
 * the term is served, so a player who was away still comes out on time.
 */
export function tickSeclusion(ctx: GameContext): void {
  const s = ctx.state;
  const term = currentTerm(s);
  if (!term) return;
  // Behind the door you meditate: a save sealed in before that was so, or stopped by hand, resumes.
  if (s.action?.type !== 'meditate') s.action = { type: 'meditate' };

  const today = dayIndex(s);
  const days = Math.max(0, today - s.seclusion.lastTickDay);
  if (days > 0) {
    s.seclusion.lastTickDay = today;
    s.circulation.turbulence = Math.max(0, s.circulation.turbulence - term.calmPerDay * days);
    // Sealed in to settle the heart: it comes a little nearer whole each day (data/seclusion.ts).
    if (s.seclusion.focus === 'heart' && !facingWall(s)) s.player.daoHeart = Math.min(100, heartAfter(s.player.daoHeart, days));
  }

  const { left } = seclusionProgress(s);
  if (left <= 0) {
    const report = emerge(ctx);
    if (report) s.seclusion.pendingReport = report;
  }
}

/** The cultivation multiplier a term grants for what it is for. */
export function termMultiplier(term: SeclusionTermDef, focus: SeclusionFocus): number {
  return focus === 'qi' ? term.qiMult : focus === 'heart' ? 1 : term.cultivationMult;
}

/** The insight a term served in full grants, at this realm: none, sealed in for qi alone. */
export function termInsight(term: SeclusionTermDef, focus: SeclusionFocus, realm: number): number {
  return focus !== 'insight' ? 0 : Math.round(term.insight * Math.pow(2.2, realm));
}

/** The cultivation multiplier seclusion is currently granting. */
export function seclusionMultiplier(state: GameState): number {
  const term = currentTerm(state);
  return term ? termMultiplier(term, state.seclusion.focus) : 1;
}

/** How much of your life a term will cost, for the page. */
export function termYears(term: SeclusionTermDef): number {
  return term.days / 365;
}
