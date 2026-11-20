import { spendStones } from '../state';
import { METHOD_RANKS_PER_REALM } from '../../data/bodyRoad';
import { abilityValue } from './daoAbilities';
import { BODY_METHOD_BY } from '../../data/bodyMethods';
import { TECHNIQUES } from '../../data/combat';
import { oldGradeStep } from '../../data/grades';
import { realmTitle } from '../../data/realms';
import {
  SOUL_FOCUS,
  SOUL_MENDING,
  SOUL_METHOD_BY,
  SOUL_RANK_BONUS,
  SOUL_RANK_BY,
  SOUL_RANKS,
  SOUL_REALM,
  SOUL_SHAKEN_MS,
  SOUL_STAGES,
  SOUL_TALENT,
  SOUL_TRIAL_TO,
  stageForce,
  type SoulTrialChoice,
} from '../../data/soul';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import type { ModifierSource } from '../modifiers';
import { currentBody } from './ascent';
import { haveForCost, payCost } from './inventory';
import { effectiveLuck, luckyRoll } from './luck';

// Soul cultivation and the body method (data/soul.ts, data/bodyMethods.ts).

export function soulOpen(state: GameState): boolean {
  return state.player.realm >= SOUL_REALM;
}

/** The soul's pace and how high it can climb, from the Nascent Soul's strength. */
export function soulTalent(state: GameState): { pace: number; ceiling: number; strength: string } {
  const strength = state.player.soulStrength ?? 'stable';
  return { ...(SOUL_TALENT[strength] ?? SOUL_TALENT.stable), strength };
}

export function soulRankName(rank: number): string {
  return rank > 0 ? (SOUL_RANK_BY[rank]?.name ?? '') : 'Not yet awakened';
}

export function soulStageName(state: GameState): string {
  const s = state.soul;
  return s.rank > 0 ? `${soulRankName(s.rank)}, ${SOUL_STAGES[s.stage]} Stage` : soulRankName(0);
}

/** How fast soul force gathers while nurturing, a second. */
export function soulRate(state: GameState, now = Date.now()): number {
  const method = state.soul.method ? SOUL_METHOD_BY[state.soul.method] : null;
  const shaken = now < state.soul.shakenUntil ? 0.5 : 1;
  return soulTalent(state).pace * (method?.pace ?? 1) * shaken * (1 + abilityValue(state, 'astral') / 100);
}

/** Why Soul Nurturing cannot go on now, or null. */
export function nurtureBlocker(state: GameState): string | null {
  if (!soulOpen(state)) return `The soul is not yours to cultivate until the Nascent Soul forms (${realmTitle(SOUL_REALM)}).`;
  const s = state.soul;
  if (s.rank >= SOUL_RANKS.length && s.stage === SOUL_STAGES.length - 1 && s.force >= stageForce(s.rank)) return 'The Eternal Soul is complete. There is nothing further to nurture.';
  if (s.stage === SOUL_STAGES.length - 1 && s.force >= stageForce(Math.max(1, s.rank))) return 'Your soul is full at the peak of its rank. Its trial waits.';
  return null;
}

/** Nurture the soul for a while: soul force gathers, and the stages fill. */
export function tickSoul(g: GameContext, dt: number): void {
  const st = g.state;
  const s = st.soul;
  if (nurtureBlocker(st)) {
    st.action = { type: 'meditate' };
    return;
  }
  if (s.rank === 0) {
    s.rank = 1;
    s.stage = 0;
    g.log('👁️ Your soul wakes, and knows itself for the first time: Awakened Soul.', 'realm');
    g.invalidate();
  }
  addSoulForce(g, soulRate(st) * dt);
}

/** Soul force gained, by nurturing or behind a sealed door; a stage fills and the next begins. */
export function addSoulForce(g: GameContext, amount: number): void {
  const s = g.state.soul;
  if (s.rank === 0 || amount <= 0) return;
  s.force += amount;
  while (s.stage < SOUL_STAGES.length - 1 && s.force >= stageForce(s.rank)) {
    s.force -= stageForce(s.rank);
    s.stage++;
    g.log(`👁️ Your soul reaches the ${SOUL_STAGES[s.stage]} Stage of ${soulRankName(s.rank)}.`, 'success');
    g.invalidate();
  }
  if (s.stage === SOUL_STAGES.length - 1) s.force = Math.min(s.force, stageForce(s.rank));
}

// ── The trial ───────────────────────────────────────────────────────

/** Why the next rank's trial cannot be taken now, or null. */
export function soulTrialBlocker(state: GameState, now = Date.now()): string | null {
  const s = state.soul;
  if (s.rank === 0) return 'Your soul has not yet woken.';
  const next = SOUL_RANK_BY[s.rank + 1];
  if (!next) return 'There is no rank beyond the Eternal Soul.';
  if (s.stage < SOUL_STAGES.length - 1 || s.force < stageForce(s.rank)) return `Nurture it to the peak of ${soulRankName(s.rank)} first.`;
  if (state.player.realm < next.realmReq) return `${next.name} asks for ${realmTitle(next.realmReq)}.`;
  const talent = soulTalent(state);
  if (next.rank > talent.ceiling) return `A ${talent.strength} soul goes no higher than ${soulRankName(talent.ceiling)}. Mend it first.`;
  if (now < s.shakenUntil) return 'Your soul is still shaken from the last trial.';
  return null;
}

function trialPasses(g: GameContext, c: SoulTrialChoice): boolean {
  const s = g.state;
  switch (c.check.kind) {
    case 'heart':
      return s.player.daoHeart >= c.check.min;
    case 'karma':
      return (c.check.min === undefined || s.player.karma >= c.check.min) && (c.check.max === undefined || s.player.karma <= c.check.max);
    case 'luck':
      return luckyRoll(s.rng, effectiveLuck(s, g.mods())) >= c.check.difficulty;
  }
}

/** What a choice in a trial asks, said plainly, and whether you meet it (null for luck). */
export function trialCheckLine(g: GameContext, c: SoulTrialChoice): { text: string; met: boolean | null } {
  const s = g.state;
  switch (c.check.kind) {
    case 'heart':
      return { text: `Dao Heart ${c.check.min}`, met: s.player.daoHeart >= c.check.min };
    case 'karma': {
      const { min, max } = c.check;
      const text = min !== undefined && max !== undefined ? `Karma between ${min} and ${max}` : min !== undefined ? `Karma ${min} or more` : `Karma ${max} or less`;
      return { text, met: (min === undefined || s.player.karma >= min) && (max === undefined || s.player.karma <= max) };
    }
    case 'luck':
      return { text: 'Luck', met: null };
  }
}

/** Answer the trial at the peak of your rank with one of its choices. */
export function attemptSoulTrial(g: GameContext, choiceIndex: number, now = Date.now()): { ok: boolean; text: string } {
  const st = g.state;
  const blocked = soulTrialBlocker(st, now);
  const trial = SOUL_TRIAL_TO[st.soul.rank + 1];
  const choice = trial?.choices[choiceIndex];
  if (blocked || !trial || !choice) return { ok: false, text: blocked ?? 'No such answer.' };
  if (trialPasses(g, choice)) {
    st.soul.rank++;
    st.soul.stage = 0;
    st.soul.force = 0;
    g.log(`👁️ ${choice.pass} Your soul becomes ${soulRankName(st.soul.rank)}.`, 'realm');
    g.invalidate();
    return { ok: true, text: `${choice.pass} Your soul becomes ${soulRankName(st.soul.rank)}.` };
  }
  st.soul.shakenUntil = now + SOUL_SHAKEN_MS;
  g.log(`👁️ ${choice.fail} Your soul is shaken.`, 'warning');
  return { ok: false, text: `${choice.fail} Your soul is shaken for an hour: it nurtures at half its pace, and the trial waits.` };
}

// ── Mending ─────────────────────────────────────────────────────────

export function mendingCost(state: GameState): { to: string; realmReq: number; items: { itemId: string; qty: number }[]; stones: number } | null {
  const m = SOUL_MENDING[soulTalent(state).strength];
  return m ? { ...m, stones: Math.round(m.stones * Math.pow(4, m.realmReq)) } : null;
}

export function mendBlocker(state: GameState): string | null {
  const m = mendingCost(state);
  if (!m) return 'A Divine Nascent Soul has nothing to mend.';
  if (state.player.realm < m.realmReq) return `Mending it asks for ${realmTitle(m.realmReq)}.`;
  if (state.spiritStones < m.stones) return `It asks for ${m.stones.toLocaleString('en')} spirit stones.`;
  for (const i of m.items) if (haveForCost(state, i.itemId) < i.qty) return 'You lack what it asks for.';
  return null;
}

/** Mend the soul one step stronger: a faster pace, and a higher rank it may reach. */
export function mendSoul(g: GameContext): boolean {
  const s = g.state;
  const m = mendingCost(s);
  if (!m || mendBlocker(s)) return false;
  spendStones(s, m.stones, 'Soul cultivation');
  for (const i of m.items) payCost(s, i.itemId, i.qty);
  s.player.soulStrength = m.to;
  g.log(`👁️ Your Nascent Soul is mended: it is ${m.to} now.`, 'realm');
  g.invalidate();
  return true;
}

// ── Methods ─────────────────────────────────────────────────────────

/** The Soul Arts you have learned, and so may hold as your method. */
export function knownSoulMethods(state: GameState): string[] {
  return state.player.learnedTechniques.filter((id) => SOUL_METHOD_BY[id]);
}

export function knownBodyMethods(state: GameState): string[] {
  return state.player.learnedTechniques.filter((id) => BODY_METHOD_BY[id]);
}

export function setSoulMethod(g: GameContext, id: string | null): void {
  if (id && !knownSoulMethods(g.state).includes(id)) return;
  g.state.soul.method = id;
  g.invalidate();
}

export function setBodyMethod(g: GameContext, id: string | null): void {
  if (id && !knownBodyMethods(g.state).includes(id)) return;
  g.state.bodyMethod = id;
  g.invalidate();
}

/**
 * How strong a method of this art is: ×0.7 for a Body Tempering art up to ×1.33 for an Immortal
 * Emperor one, by the old twelve-step grade of its realm, so the numbers did not move when the grades
 * became bands (2026-11-11).
 */
function methodPower(techniqueId: string): number {
  const t = TECHNIQUES[techniqueId];
  return t ? 0.7 + 0.07 * oldGradeStep(t.realm ?? 0) : 1;
}

/** What the soul gives: its rank, and its method's focus at that rank. */
export function soulModifiers(state: GameState): Modifier[] {
  const s = state.soul;
  if (s.rank === 0) return [];
  const depth = s.rank + s.stage / SOUL_STAGES.length;
  const out = new Map<Modifier['key'], number>();
  for (const [key, v] of SOUL_RANK_BONUS) out.set(key, v * depth);
  const method = s.method ? SOUL_METHOD_BY[s.method] : null;
  if (method) for (const [key, v] of SOUL_FOCUS[method.focus].perRank) out.set(key, (out.get(key) ?? 0) + v * depth * methodPower(method.techniqueId));
  return [...out].map(([key, value]) => ({ key, value: Math.round(value * 10) / 10 }));
}

/** What the body method gives, at the body's rank. */
export function bodyMethodModifiers(state: GameState): Modifier[] {
  const def = state.bodyMethod ? BODY_METHOD_BY[state.bodyMethod] : null;
  if (!def) return [];
  // It grows with the body's rank, and with each body realm on the Body Road (data/bodyRoad.ts).
  const rank = currentBody(state).rank + (state.bodyRoad?.realm ?? 0) * METHOD_RANKS_PER_REALM;
  return def.perRank.map(([key, v]) => ({ key, value: Math.round(v * rank * methodPower(def.techniqueId) * 10) / 10 }));
}

export function soulModifierSources(state: GameState): ModifierSource[] {
  const out: ModifierSource[] = [];
  const soul = soulModifiers(state);
  if (soul.length) out.push({ source: soulStageName(state), modifiers: soul });
  const body = bodyMethodModifiers(state);
  if (body.length && state.bodyMethod) out.push({ source: `${TECHNIQUES[state.bodyMethod]?.name ?? 'Body method'} (body method)`, modifiers: body });
  return out;
}
