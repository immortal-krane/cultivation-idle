import { ALL_DAO_ORDER, DAOS, daoInsightBar, daoOpen, DAO_PERCENT_MAX, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { REALMS, stageRequirement } from '../../data/realms';
import { professionCap, SKILLS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { MAX_LEVEL } from '../xp';
import { addCultivatedQi, addStability, isLastStage } from './circulation';
import { perfectionFound, perfectionName, perfectionReached, PUSH_STEPS, pushNow } from './peak';
import { gainInsight } from './dao';
import { isTravelling } from './place';
import { inSeclusion } from './seclusion';

// Enlightenment (roadmap stage 59, release 3; the owner's choices, 2026-11-30). Now and then, wherever
// you are, an insight comes unbidden: about once in six hours of play, half as often with nothing to
// do. It is held for an hour of real time, offline too, and spent on your qi, on one Dao or on a
// craft's ceiling for this life, before it fades. One at a time.

/** How long an insight is held before it fades, in real milliseconds. */
export const ENLIGHTEN_HOLD_MS = 3600_000;
/** About how often one comes, in seconds of play spent doing something. */
export const ENLIGHTEN_EVERY_SEC = 6 * 3600;
/** With nothing under way, the clock runs at this share. */
export const ENLIGHTEN_IDLE = 0.5;
/** What spending it on qi gives: this share of the stage's qi, or of a full base's stability once the qi is full. */
export const ENLIGHTEN_QI_SHARE = 0.25;
/** What spending it on a Dao gives: this share of the insight its level asks. */
export const ENLIGHTEN_DAO_SHARE = 0.25;
/** What spending it on a craft gives: its ceiling this many levels higher, for this life, to a most of ENLIGHTEN_CAP_MAX. */
export const ENLIGHTEN_CAP_STEP = 2;
export const ENLIGHTEN_CAP_MAX = 6;

/** A fraction from 0 to 1 that depends only on the seed and the count: the next interval, without touching the game's dice. */
function hash01(seed: number, n: number): number {
  const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Seconds of play to the next insight: between half and one and a half of the usual. */
function interval(state: GameState, n: number): number {
  return ENLIGHTEN_EVERY_SEC * (0.5 + hash01(state.rng.seed, n));
}

export function heldInsight(state: GameState, now: number): { until: number; why: string } | null {
  const h = state.player.enlightenment?.held;
  return h && h.until > now ? h : null;
}

/** What brought it, from what you were doing when it came. */
function whyNow(state: GameState): string {
  if (inSeclusion(state)) return 'In the stillness of the sealed room, something you had not been looking for comes clear.';
  if (isTravelling(state)) return 'On the road, between one step and the next, something comes clear.';
  const a = state.action;
  switch (a?.type) {
    case 'meditate': return 'Between one breath and the next, something you had long turned over comes clear.';
    case 'combat':
    case 'dungeon':
    case 'invasion': return 'In the moment a blow lands, you see the shape of something larger than the fight.';
    case 'skill': return 'Watching the work under your hands, you understand something the manuals never said.';
    case 'temper': return 'Through the ache of the tempering, something comes clear.';
    case 'nurtureSoul':
    case 'contemplate':
    case 'comprehendUnique': return 'Turning one thought over, you find another under it.';
    default: return 'Doing nothing at all, you suddenly understand something.';
  }
}

/** Grant an insight now (a sudden one, or one handed over by a test). */
export function grantInsight(g: GameContext, now: number, why = whyNow(g.state)): void {
  const e = g.state.player.enlightenment;
  e.held = { until: now + ENLIGHTEN_HOLD_MS, why };
  g.log(`💡 Sudden enlightenment. ${why} Hold it and spend it on your qi, a Dao or a craft within the hour, before it fades.`, 'realm');
  g.invalidate();
}

/** The clock toward the next sudden insight, and a held one fading at its hour. Not while the game catches up on time away. */
export function tickEnlightenment(g: GameContext, dt: number, offline: boolean, now: number): void {
  const s = g.state;
  const e = s.player.enlightenment;
  if (e.held && e.held.until <= now) {
    e.held = null;
    g.log('The insight you held has faded, unspent.', 'info');
    g.invalidate();
  }
  if (offline || e.held || s.player.realm < 1 || dt <= 0) return;
  if (e.next <= 0) e.next = interval(s, e.count);
  const busy = !!s.action && !('idle' in s.action && s.action.idle);
  e.clock += dt * (busy ? 1 : ENLIGHTEN_IDLE);
  if (e.clock < e.next) return;
  e.clock = 0;
  e.count++;
  e.next = interval(s, e.count);
  grantInsight(g, now);
}

/** Where an insight spent on qi goes now: the stage's qi, its stability, or past a full peak, the step past it and then the push. */
function qiTarget(state: GameState): 'qi' | 'stability' | 'perfection' | 'push' | null {
  const c = state.circulation;
  if (c.phase === 'accumulate') return 'qi';
  if (!(isLastStage(state) && c.phase === 'stabilize' && c.stability >= 100)) return 'stability';
  if (perfectionFound(state) && !perfectionReached(state)) return 'perfection';
  if (pushNow(state).level < PUSH_STEPS.length) return 'push';
  return null;
}

/** What spending it on qi would give now, in words; null when there is nothing left to fill. */
export function qiSpendText(state: GameState): string | null {
  const share = Math.round(ENLIGHTEN_QI_SHARE * 100);
  switch (qiTarget(state)) {
    case 'qi': return `${share}% of this stage's qi at once`;
    case 'stability': return `${share} stability at once`;
    case 'perfection': return `a quarter of the peak's qi, toward ${perfectionName(state.player.realm)}`;
    case 'push': return `${share} stability at once, pressing past the goal`;
    default: return null;
  }
}

function spend(g: GameContext, now: number): boolean {
  const e = g.state.player.enlightenment;
  if (!heldInsight(g.state, now)) return false;
  e.held = null;
  return true;
}

export function spendOnQi(g: GameContext, now: number): boolean {
  const s = g.state;
  if (!heldInsight(s, now)) return false;
  const text = qiSpendText(s);
  const to = qiTarget(s);
  if (!to || !text) return false;
  spend(g, now);
  // Qi: the stage's own, or toward the step past a full peak (addCultivatedQi sends it there itself).
  if (to === 'qi' || to === 'perfection') addCultivatedQi(g, stageRequirement(s.player.realm, s.player.stage) * ENLIGHTEN_QI_SHARE);
  else addStability(g, 100 * ENLIGHTEN_QI_SHARE);
  g.log(`The insight runs into your cultivation: ${text}.`, 'success');
  g.invalidate();
  return true;
}

/** The Daos an insight can go to: open to you and still learning. */
export function daosToEnlighten(state: GameState): DaoId[] {
  return ALL_DAO_ORDER.filter((id) => {
    const d = state.daos[id];
    return !!d && daoOpen(state.player.realm, id) && d.level < MAX_DAO_LEVEL;
  });
}

export function spendOnDao(g: GameContext, id: DaoId, now: number): boolean {
  const s = g.state;
  if (!heldInsight(s, now) || !daosToEnlighten(s).includes(id)) return false;
  spend(g, now);
  const d = s.daos[id];
  const full = d.percent >= DAO_PERCENT_MAX;
  gainInsight(g, id, daoInsightBar(id, d.level) * ENLIGHTEN_DAO_SHARE);
  g.log(`The insight settles into the ${DAOS[id].name}${full ? ', kept for its next level' : ''}.`, 'success');
  g.invalidate();
  return true;
}

/** How high a craft's ceiling stands this life, enlightenment included. */
export function craftCapBonus(state: GameState, skill: SkillId): number {
  return state.player.capBonus?.[skill] ?? 0;
}

/** Why a craft's ceiling cannot be raised by an insight, or null. */
export function craftCapBlocker(state: GameState, skill: SkillId): string | null {
  const bonus = craftCapBonus(state, skill);
  if (bonus >= ENLIGHTEN_CAP_MAX) return `${SKILLS[skill].name}'s ceiling is already ${ENLIGHTEN_CAP_MAX} levels higher this life.`;
  if (professionCap(state.player.realm) + bonus >= MAX_LEVEL) return `${SKILLS[skill].name} is already at the highest ceiling there is.`;
  return null;
}

export function spendOnCraft(g: GameContext, skill: SkillId, now: number): boolean {
  const s = g.state;
  if (!heldInsight(s, now) || !SKILLS[skill] || craftCapBlocker(s, skill)) return false;
  spend(g, now);
  const was = craftCapBonus(s, skill);
  const room = MAX_LEVEL - professionCap(s.player.realm) - was;
  s.player.capBonus = { ...s.player.capBonus, [skill]: was + Math.min(ENLIGHTEN_CAP_STEP, room) };
  g.log(`The insight lifts ${SKILLS[skill].name}'s ceiling to level ${professionCap(s.player.realm) + craftCapBonus(s, skill)} for this life, above what ${REALMS[s.player.realm].name} allows.`, 'success');
  g.invalidate();
  return true;
}
