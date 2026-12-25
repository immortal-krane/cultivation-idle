// The Imprint rework's second pass (the owner's Ascendant_Dao_Imprint_Perk_Rework.md, 2026-12-06).
// Each ranked node keeps the stat its ranks pay; its first rank also opens a mechanic that pays on a
// life lived again. What a mechanic keeps for this life is in carry.life.imp, what it remembers across
// lives in legacy.marks. Only state and data here, like carryRecords.ts, so the systems that do the
// deeds can import it without a circle.

import { CORE_GRADES, FOUNDATION_GRADES } from '../../data/realms';
import { DAOS, type DaoId } from '../../data/daos';
import { SUPREME_BY_ID } from '../../data/supremeArts';
import { GENUINE_INSIGHT_SHARE, STILL_SHARE } from '../../data/imprints';
import type { GameContext, GameState, ImprintActive, ImprintLife, ImprintMarks, LegacyPrefs } from '../state';
import { carryOf } from './carryRecords';

/** Whether this node has a rank: its mechanic is open. */
export const owns = (state: GameState, perk: string): boolean => (state.legacy.perks[perk] ?? 0) > 0;

/** This life's records for the mechanics (made on first need). */
export function impOf(state: GameState): ImprintLife {
  return (carryOf(state).life.imp ??= {});
}
export const impNow = (state: GameState): ImprintLife => state.legacy.carry?.life.imp ?? {};

/** What the life before delivered for the mechanics (made on first need). */
export function impActiveOf(state: GameState): ImprintActive {
  return (carryOf(state).active.imp ??= {});
}

/** What the mechanics remember across lives (made on first need). */
export function marksOf(state: GameState): ImprintMarks {
  return (state.legacy.marks ??= {});
}

/** The standing choices of the passive perks (made on first need). */
export function prefsOf(state: GameState): LegacyPrefs {
  return (marksOf(state).prefs ??= {});
}
export const prefsNow = (state: GameState): LegacyPrefs => state.legacy.marks?.prefs ?? {};

/** Push `value` into a list of realms (or ids) once. */
export function onceIn<T>(list: T[] | undefined, value: T): T[] {
  const l = list ?? [];
  if (!l.includes(value)) l.push(value);
  return l;
}

// ── Grades remembered (Clear as Jade, Foundation Stone) ─────────────────────────────────────────

const rankOf = (list: readonly { id: string }[], id: string | null | undefined) => (id ? list.findIndex((g) => g.id === id) : -1);

/** Note the Foundation and Golden Core this life holds, if finer than any life before held. */
export function noteGrades(state: GameState): void {
  const p = state.player;
  if (p.foundationGrade && rankOf(FOUNDATION_GRADES, p.foundationGrade) > rankOf(FOUNDATION_GRADES, state.legacy.marks?.foundation)) marksOf(state).foundation = p.foundationGrade;
  if (p.coreGrade) {
    // Core grades run from the finest down (data/realms.ts): the lower index is the finer.
    const was = rankOf(CORE_GRADES, state.legacy.marks?.core);
    const now = rankOf(CORE_GRADES, p.coreGrade);
    if (was < 0 || now < was) marksOf(state).core = p.coreGrade;
  }
}

/** Whether a grade is one a life before (or this one) already held, or below it. */
export function gradeHeldBefore(state: GameState, target: 'foundation' | 'core', id: string): boolean {
  const m = state.legacy.marks;
  if (target === 'foundation') return !!m?.foundation && rankOf(FOUNDATION_GRADES, id) <= rankOf(FOUNDATION_GRADES, m.foundation);
  return !!m?.core && rankOf(CORE_GRADES, id) >= rankOf(CORE_GRADES, m.core);
}

/**
 * Foundation Stone (Unshaken Base): a Foundation one grade below the finest any life held is raised
 * that step by a refining trial that cannot fail. The refining's hours and its price are as ever.
 */
export function foundationStone(state: GameState, to: string): boolean {
  const best = state.legacy.marks?.foundation;
  if (!owns(state, 'unshakenBase') || !best || to !== best) return false;
  return rankOf(FOUNDATION_GRADES, state.player.foundationGrade) === rankOf(FOUNDATION_GRADES, best) - 1;
}

// ── Still Waters (Calm Qi) ──────────────────────────────────────────────────────────────────────

/** The first seclusion of each realm clears half the turbulence. Returns what it cleared. */
export function stillWaters(g: GameContext): number {
  const s = g.state;
  if (!owns(s, 'calmQi') || impNow(s).still?.includes(s.player.realm)) return 0;
  const cleared = s.circulation.turbulence * STILL_SHARE;
  const imp = impOf(s);
  imp.still = onceIn(imp.still, s.player.realm);
  if (cleared <= 0) return 0;
  s.circulation.turbulence -= cleared;
  g.log(`🍃 Still Waters: as the door closes, half your turbulence settles (${Math.round(cleared)}).`, 'success');
  return cleared;
}

/** Whether Still Waters waits for this realm's first seclusion. */
export const stillReady = (state: GameState) => owns(state, 'calmQi') && !impNow(state).still?.includes(state.player.realm);

// ── Genuine insight (A Question Worth Asking, Qi and Truth, Enlightened Soul) ───────────────────

/** A gain big enough to be an insight, not the trickle of contemplation. */
export const genuine = (amount: number, bar: number) => bar > 0 && amount >= bar * GENUINE_INSIGHT_SHARE;

export const daoName = (id: DaoId) => DAOS[id]?.name ?? id;

// ── Loading ─────────────────────────────────────────────────────────────────────────────────────

type Shape = 'n' | 'b' | 's' | 'nums' | 'strs' | 'rec' | 'list';
const LIFE_SHAPE: Record<string, Shape> = {
  bank: 'n', bankCap: 'n', furnaceArmed: 'b', ashes: 'nums', still: 'nums', jade: 'b', question: 'rec', truth: 'rec', mirrorHour: 'b',
  demons: 'rec', gates: 'rec', rod: 'b', iron: 'n', mold: 'rec', notebook: 'rec', order: 'rec', marks: 'rec', kiln: 'rec', margin: 'n',
  forks: 'nums', fate: 'rec', meridians: 'rec', manual: 's', bound: 'strs', signature: 'rec', furnace: 'nums', mindAuto: 'b', forged: 'rec',
  lucky: 'strs', rescue: 'b', replant: 'b', rest: 'nums', privilege: 's', recalled: 'b', reserve: 'rec', forkOffer: 'rec', ancestral: 's',
  credit: 'n', retreatAt: 'n', retreatTaken: 'b', replanted: 'nums', dawn: 's', dawnPrep: 'n', spareArmed: 'b', spare: 'nums',
  thirdAnswer: 'nums', workshop: 'rec', shape: 'rec', sparring: 'rec', salvaged: 'nums', apprentice: 'rec', customer: 'rec', guarded: 'nums', ashesFor: 'n', riddleDay: 's', forgiven: 'rec', familiarUsed: 'strs',
};
const PICKS_SHAPE: Record<string, Shape> = { manual: 's', layout: 's', heirloom: 's' };
const ACTIVE_SHAPE: Record<string, Shape> = { belts: 'rec', offBelt: 'rec', heirloom: 'rec', manual: 's', layout: 's', keptBody: 'rec', keptTreasure: 'rec', chest: 'rec', sectLine: 'rec' };
const MARKS_SHAPE: Record<string, Shape> = {
  foundation: 's', core: 's', healed: 'strs', paths: 'rec', physiques: 'strs', retreatLife: 'n', finished: 'strs',
  prefs: 'rec', faced: 'strs', beaten: 'strs', landmarks: 'strs', secrets: 'strs', regions: 'strs', comprehension: 'rec', roster: 'list', keptArts: 'rec',
};

const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const fits: Record<Shape, (v: unknown) => boolean> = {
  n: (v) => typeof v === 'number' && Number.isFinite(v),
  b: (v) => typeof v === 'boolean',
  s: (v) => typeof v === 'string',
  nums: (v) => Array.isArray(v) && v.every((x) => typeof x === 'number'),
  strs: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  rec: isRec,
  list: (v) => Array.isArray(v) && v.every(isRec),
};

/** Keep only the fields of a known shape; the whole is dropped if it is not an object. */
function trim(v: unknown, shape: Record<string, Shape>): Record<string, unknown> | undefined {
  if (!isRec(v)) return undefined;
  for (const k of Object.keys(v)) if (!shape[k] || !fits[shape[k]](v[k])) delete v[k];
  return v;
}

/** A save's rework records, each field kept only if this build can use it (save.ts, on load). */
export function repairImprints(state: GameState): void {
  const c = state.legacy.carry;
  if (c) {
    const life = trim(c.life.imp, LIFE_SHAPE) as ImprintLife | undefined;
    if (life) {
      const dao = (d: unknown): d is DaoId => typeof d === 'string' && !!DAOS[d as DaoId];
      if (life.question && life.question.dao !== 'own' && !dao(life.question.dao)) delete life.question;
      if (life.truth && life.truth.dao !== 'own' && !dao(life.truth.dao)) delete life.truth;
      if (life.workshop && !dao(life.workshop.dao)) delete life.workshop;
      if (life.bound && !(life.bound.length === 2 && life.bound.every(dao))) delete life.bound;
      // Lists read with `includes` must be lists.
      for (const k of ['fate', 'meridians', 'signature', 'sparring'] as const) {
        const o = life[k] as { realms?: unknown } | undefined;
        if (o && !Array.isArray(o.realms)) o.realms = [];
      }
      if (life.notebook && !Array.isArray(life.notebook.recipes)) delete life.notebook;
      if (life.forkOffer && !Array.isArray(life.forkOffer.offers)) delete life.forkOffer;
      c.life.imp = life;
    } else delete c.life.imp;
    const picks = trim(c.picks.imp, PICKS_SHAPE);
    if (picks) c.picks.imp = picks;
    else delete c.picks.imp;
    const active = trim(c.active.imp, ACTIVE_SHAPE) as ImprintActive | undefined;
    if (active?.heirloom && typeof active.heirloom.item !== 'string') delete active.heirloom;
    if (active) c.active.imp = active;
    else delete c.active.imp;
  }
  const marks = trim(state.legacy.marks, MARKS_SHAPE) as ImprintMarks | undefined;
  if (marks?.roster) marks.roster = marks.roster.filter((d) => typeof d.uid === 'number' && typeof d.name === 'string' && Array.isArray(d.lives));
  if (marks?.prefs) repairPrefs(marks.prefs);
  if (marks?.keptArts) marks.keptArts = Object.fromEntries(Object.entries(marks.keptArts).filter(([id, k]) => Object.hasOwn(SUPREME_BY_ID, id) && isRec(k) && fits.n(k.stage) && fits.n(k.mastery)));
  if (marks) state.legacy.marks = marks;
  else delete state.legacy.marks;
}

/** Standing choices: each kept only if it is still a thing this build knows. */
function repairPrefs(p: LegacyPrefs): void {
  const dao = (d: unknown): d is DaoId => typeof d === 'string' && !!DAOS[d as DaoId];
  if (p.breath && !(Array.isArray(p.breath) && p.breath.length === 2 && p.breath.every(dao))) delete p.breath;
  if (p.enlightened !== undefined && !dao(p.enlightened)) delete p.enlightened;
  if (p.riddleDao !== undefined && !dao(p.riddleDao)) delete p.riddleDao;
  if (p.riddleAuto !== undefined && typeof p.riddleAuto !== 'boolean') delete p.riddleAuto;
  if (p.workshop && !(isRec(p.workshop) && typeof p.workshop.skill === 'string' && dao(p.workshop.dao))) delete p.workshop;
  if (p.daoPriority) {
    if (Array.isArray(p.daoPriority)) p.daoPriority = p.daoPriority.filter(dao);
    else delete p.daoPriority;
  }
  if (p.dawn !== undefined && p.dawn !== 'progress' && p.dawn !== 'stability') delete p.dawn;
  if (p.keepBank !== undefined && typeof p.keepBank !== 'boolean') delete p.keepBank;
  for (const k of ['notebook', 'familiarPill', 'bones', 'seed', 'apprentice', 'spar'] as const) if (p[k] !== undefined && typeof p[k] !== 'string') delete p[k];
  if (p.chair !== undefined && typeof p.chair !== 'number') delete p.chair;
  if (p.order && !(isRec(p.order) && typeof p.order.itemId === 'string' && typeof p.order.want === 'number' && p.order.want > 0)) delete p.order;
}
