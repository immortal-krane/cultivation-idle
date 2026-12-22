import { moldFree, noteTrial } from './imprintBody';
import { bodyRemembered } from './imprintExtras';
import { impNow, impOf } from './imprints';
import { forgedSession } from './imprintCraft';
import { ITEMS } from '../../data/items';
import { feedDaos } from './dao';
import { atUnity } from './daoAbilities';
import {
  ACQUIRED_BY_ID,
  bodySlots,
  FUSE_GRADE,
  FUSED_BY_ID,
  gradeProgress,
  gradeRealm,
  gradeTrialCost,
  PHYSIQUE_TOP,
  PHYSIQUE_STAGE_NAMES,
  sessionMaterials,
  STAGE_BONUS_FRACTION,
  TEMPER_HP_DRAIN_PCT,
  TEMPER_MIN_HP_PCT,
  TEMPER_SESSION_SEC,
  TRIAL_CHANCE,
  TRIAL_FAIL_PROGRESS_KEPT,
  HIGH_TRIAL_FAIL_KEPT,
  TRIAL_STEADY_PER_FAIL,
  TRIAL_STEADY_MAX,
  SPEC_MAX,
  SPEC_STEP,
  SPEC_CHANCE,
  LAID_DOWN_START,
  specCost,
  VARIANT_VIA_BASE,
  type AcquiredPhysiqueDef,
} from '../../data/physiques';
import { rankDef } from '../../data/physiqueRanks';
import { ascentBlocker, ascentProgressTarget, ascentTarget, CORE_BODY } from './ascent';
import {
  completeRoadStage,
  nextRoadRealm,
  roadCanTemper,
  roadDrainMult,
  heldBackWords,
  roadSessionCost,
  roadSessionsCovered,
  roadStageTarget,
  roadTemperingMult,
  ROAD_BODY,
  gainRoad,
} from './bodyRoad';
import { realmTitle } from '../../data/realms';
import { ELEMENT_INFO, VARIANT_BASE } from '../../data/roots';
import type { Element, Modifier } from '../../data/types';
import { pathLevel } from '../modifiers';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { playerStats } from '../stats';
import { consumeFood, haveForCost, payCost } from './inventory';
import { setAside } from './quietRealms';
import { effectiveLuck } from './luck';
import { BONES_FORGIVE, BONES_QUICK, BONES_QUICK_UNTIL } from '../../data/carry';

// Acquired physiques. See docs/SPEC.md (M1.5) §4.2, and data/physiques.ts for the two kinds.
//
// A cultivator carries several bodies at once, a slot for every major realm (`bodySlots`). Each is
// forged on its own: tempering works on one at a time (the `focus`), and each has its own trials.

type Body = GameState['physique']['bodies'][number];

// ── What you can forge ──────────────────────────────────────────────────────────────────────────

/**
 * How well your root takes to a body, as a share of its full strength: 1 for a found method (anyone
 * may forge those) or an element your root holds, `VARIANT_VIA_BASE` for a Lightning, Ice or Wind
 * body forged through its base element, and 0 when your root has nothing to give it.
 */
export function affinity(state: GameState, def: AcquiredPhysiqueDef): number {
  const el = def.element;
  if (!el) return 1;
  const held = state.player.root.elements.map((e) => e.element);
  if (held.includes(el)) return 1;
  const base = VARIANT_BASE[el as keyof typeof VARIANT_BASE];
  if (base && held.includes(base)) return VARIANT_VIA_BASE;
  // The other way too: a Thunder, Ice or Wind root forges its base element's body at the same share, so
  // a pure Ice root can reach Frost Soul (Ice and Water) and a pure Wind root Cloud-Treading (Drysh, 2026-12-05).
  if (variantsOf(el).some((v) => held.includes(v))) return VARIANT_VIA_BASE;
  return 0;
}

/** Whether you know how to forge a body: a scroll for a found method, your root for an element body. */
/** The variant elements (Thunder, Ice, Wind) whose base is this element. */
function variantsOf(el: string): Element[] {
  return (Object.keys(VARIANT_BASE) as (keyof typeof VARIANT_BASE)[]).filter((v) => VARIANT_BASE[v] === el);
}

export function knowsMethod(state: GameState, def: AcquiredPhysiqueDef): boolean {
  return def.element ? affinity(state, def) > 0 : state.physique.learned.includes(def.id);
}

/** Why an element body is closed to you, or through what it is open. For the page. */
export function affinityNote(state: GameState, def: AcquiredPhysiqueDef): string | null {
  const el = def.element;
  if (!el) return null;
  const a = affinity(state, def);
  const name = ELEMENT_INFO[el].name;
  if (a === 1) return `Your root holds ${name}.`;
  const base = VARIANT_BASE[el as keyof typeof VARIANT_BASE];
  const held = state.player.root.elements.map((e) => e.element);
  const through = base ?? variantsOf(el).find((v) => held.includes(v));
  if (a > 0 && through) return `Through your ${ELEMENT_INFO[through].name}: ${Math.round(a * 100)}% of its strength.`;
  const others = base ? [base] : variantsOf(el);
  return others.length ? `Needs ${name} or ${others.map((o) => ELEMENT_INFO[o].name).join(' or ')} in your root.` : `Needs ${name} in your root.`;
}

export function slotCount(state: GameState): number {
  return bodySlots(state.player.realm);
}

/** Slots taken: every body being forged or forged, and the fused body if there is one. */
export function slotsUsed(state: GameState): number {
  return state.physique.bodies.length + (state.physique.fused ? 1 : 0);
}

// ── Fused bodies ────────────────────────────────────────────────────────────────────────────────

/** Why these two bodies cannot fuse, or null when they can. */
export function fuseBlocker(state: GameState, id: string): string | null {
  const def = FUSED_BY_ID[id];
  if (!def) return 'No such body.';
  if (state.physique.fused) return 'You have fused your one body for this life.';
  const short = def.parents.filter((p) => (bodyOf(state, p)?.stage ?? 0) < FUSE_GRADE);
  if (short.length) return `Needs ${short.map((p) => ACQUIRED_BY_ID[p].name).join(' and ')} at ${PHYSIQUE_STAGE_NAMES[FUSE_GRADE]} or above.`;
  return null;
}

/**
 * What a fusion would give and take, said before it is made (review F18): the grade it starts at (it
 * tempers on from there), and what of the two parents does not carry into it.
 */
export function fusePreview(state: GameState, id: string): { grade: number; lost: string[] } {
  const def = FUSED_BY_ID[id];
  const grades = def.parents.map((x) => bodyOf(state, x)?.stage ?? FUSE_GRADE);
  const grade = Math.max(FUSE_GRADE, Math.min(...grades));
  const lost: string[] = [];
  for (const p of def.parents) {
    const b = bodyOf(state, p);
    if (!b) continue;
    const name = ACQUIRED_BY_ID[p].name;
    if (b.stage > grade) lost.push(`the ${name}'s grades above ${PHYSIQUE_STAGE_NAMES[grade]}`);
    if (b.progress > 0) lost.push(`the tempering under way on the ${name}`);
  }
  return { grade, lost };
}

/**
 * What a fusion changes, said on the card before it is made (the Foundations audit, 8 Dec 2026):
 * the slots used before and after (two bodies become one, so one slot frees), the bonuses the two
 * halves give now (they end), and the share of its full bonuses the fused body starts at.
 */
export function fuseChanges(state: GameState, id: string): {
  slotsBefore: number;
  slotsAfter: number;
  slots: number;
  ends: { name: string; pct: number }[];
  startsPct: number;
} {
  const def = FUSED_BY_ID[id];
  const { grade } = fusePreview(state, id);
  const carried = def.parents.filter((p) => bodyOf(state, p));
  const ends = carried.map((p) => {
    const parent = ACQUIRED_BY_ID[p];
    return { name: parent.name, pct: Math.round(STAGE_BONUS_FRACTION[bodyOf(state, p)!.stage] * affinity(state, parent) * 100) };
  });
  const startsPct = Math.round(Math.min(...def.parents.map((p) => affinity(state, ACQUIRED_BY_ID[p]))) * STAGE_BONUS_FRACTION[grade] * 100);
  const slotsBefore = slotsUsed(state);
  return { slotsBefore, slotsAfter: slotsBefore - carried.length + 1, slots: slotCount(state), ends, startsPct };
}

/** Fuse two bodies at Grade 3 into one rare body. The two are gone; the fused body takes one slot. */
export function fuseBodies(g: GameContext, id: string): boolean {
  const s = g.state;
  if (fuseBlocker(s, id)) return false;
  const def = FUSED_BY_ID[id];
  // As strong as the lesser of its halves was graded: two Grade 6 bodies make a Grade 6 fusion.
  const { grade } = fusePreview(s, id);
  s.physique.bodies = s.physique.bodies.filter((b) => !def.parents.includes(b.id));
  if (s.physique.next && def.parents.includes(s.physique.next)) s.physique.next = null;
  if (s.physique.focus && def.parents.includes(s.physique.focus)) {
    s.physique.focus = null;
    if (s.action?.type === 'temper') s.action = null;
  }
  s.physique.fused = id;
  s.physique.fusedGrade = grade;
  delete s.physique.fusedProgress;
  delete s.physique.fusedFails;
  g.log(`The ${ACQUIRED_BY_ID[def.parents[0]].name} and the ${ACQUIRED_BY_ID[def.parents[1]].name} become one: the ${def.name}.`, 'realm');
  g.invalidate();
  return true;
}

/** The fused body's bonuses, at the lower of its halves' affinity to your root. */
export function fusedModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const def = state.physique.fused ? FUSED_BY_ID[state.physique.fused] : null;
  if (!def) return null;
  const f = Math.min(...def.parents.map((p) => affinity(state, ACQUIRED_BY_ID[p]))) * STAGE_BONUS_FRACTION[state.physique.fusedGrade ?? FUSE_GRADE];
  if (f <= 0) return null;
  return { source: def.name, modifiers: def.modifiers.map((m) => ({ key: m.key, value: m.value * f })) };
}

// A fused body keeps growing (Harimi, 2026-12-10). Before, it was fixed at the grade it was fused at,
// so the only right play was to wait for Grade 6 halves. Now it tempers on toward Grade 6 by exactly
// the tempering its two halves would each have needed unfused: the first half's tempering and
// materials, then the second's, and one trial that spends both halves' trial materials. Its bonus
// follows `fusedGrade` alone, so a body fused at Grade 3 and raised to 5 is the one fused at Grade 5.

/** True when this id names the fused body you carry, as a tempering focus. */
export function isFusedFocus(state: GameState, id: string | null): boolean {
  return !!id && id === state.physique.fused && !!FUSED_BY_ID[id];
}

/** The fused body's grade. */
export function fusedGradeOf(state: GameState): number {
  return state.physique.fusedGrade ?? FUSE_GRADE;
}

/** Each half's tempering toward the next grade, as it would have been unfused. Empty at the top. */
function fusedHalves(state: GameState): { def: AcquiredPhysiqueDef; need: number }[] {
  const def = state.physique.fused ? FUSED_BY_ID[state.physique.fused] : null;
  const grade = fusedGradeOf(state);
  if (!def || grade >= PHYSIQUE_TOP) return [];
  return def.parents.map((p) => ACQUIRED_BY_ID[p]).map((d) => ({ def: d, need: gradeProgress(d, grade) }));
}

/** Tempering the fused body needs before its next trial: both halves' together. */
export function fusedProgressTarget(state: GameState): number {
  return fusedHalves(state).reduce((n, h) => n + h.need, 0);
}

/** A session on the fused body spends the materials of the half being tempered: the first, then the second. */
function fusedSessionMaterials(state: GameState): { itemId: string; qty: number }[] {
  const halves = fusedHalves(state);
  if (!halves.length) return [];
  const half = (state.physique.fusedProgress ?? 0) < halves[0].need ? halves[0] : halves[1];
  return sessionMaterials(half.def, fusedGradeOf(state));
}

/** The fused body's trial spends what both halves' trials would have, together. */
function fusedTrialCost(grade: number): { itemId: string; qty: number }[] {
  return gradeTrialCost(grade).map((c) => ({ itemId: c.itemId, qty: c.qty * 2 }));
}

// ── The bodies you carry ────────────────────────────────────────────────────────────────────────

export function bodyOf(state: GameState, id: string | null): Body | null {
  return id ? (state.physique.bodies.find((b) => b.id === id) ?? null) : null;
}

/** The body tempering works on. */
export function focusBody(state: GameState): Body | null {
  return bodyOf(state, state.physique.focus);
}

/** One source per body past Unformed, scaled by its stage and by how well your root takes to it. */
export function acquiredModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const fused = fusedModifierSource(state);
  if (fused) out.push(fused);
  for (const b of state.physique.bodies) {
    const def = ACQUIRED_BY_ID[b.id];
    if (!def || b.stage <= 0) continue;
    const aff = affinity(state, def);
    const f = STAGE_BONUS_FRACTION[b.stage] * aff;
    if (f <= 0) continue;
    const spec = b.spec;
    out.push({
      source: `${def.name} (${PHYSIQUE_STAGE_NAMES[b.stage]}${spec ? `, specialised ${spec.steps}` : ''})`,
      modifiers: def.fullModifiers.map((m) => ({
        key: m.key,
        value: m.value * STAGE_BONUS_FRACTION[b.stage] * aff + (spec && spec.key === m.key ? m.value * aff * SPEC_STEP * spec.steps : 0),
      })),
    });
  }
  return out;
}

/** Why you cannot begin this body, or null when you can. */
export function beginBlocker(state: GameState, id: string): string | null {
  const def = ACQUIRED_BY_ID[id];
  if (!def) return 'No such body.';
  if (!knowsMethod(state, def)) return def.element ? affinityNote(state, def) : 'You have not found its method.';
  if (bodyOf(state, id)) return null;
  const slots = slotCount(state);
  if (slotsUsed(state) >= slots) {
    const more = bodySlots(state.player.realm + 1) > slots;
    return `Every body slot is taken (${slots} at your realm). Abandon one${more ? ', or reach the next realm' : ''}.`;
  }
  return null;
}

/** Begin forging a body in a free slot, or turn to one already begun. It becomes the one tempered. */
export function beginForging(g: GameContext, id: string): boolean {
  const s = g.state;
  if (isFusedFocus(s, id)) {
    if (s.physique.focus !== id && s.action?.type === 'temper') s.action = null;
    s.physique.focus = id;
    g.invalidate();
    return true;
  }
  if (beginBlocker(s, id)) return false;
  const def = ACQUIRED_BY_ID[id];
  if (!bodyOf(s, id)) {
    const start = s.physique.laidDown ?? 0;
    s.physique.bodies.push({ id, stage: start, progress: 0 });
    delete s.physique.laidDown;
    g.log(`You begin forging the ${def.name} with the ${def.methodName}${start ? `, at ${PHYSIQUE_STAGE_NAMES[start]}: the body you laid down taught yours the way` : ''}.`, 'info');
  }
  if (s.physique.focus !== id && s.action?.type === 'temper') s.action = null;
  s.physique.focus = id;
  g.invalidate();
  return true;
}

/** Give a body up. Its tempering fades, and its slot is free. */
export function abandonBody(g: GameContext, id: string): boolean {
  const s = g.state;
  const body = bodyOf(s, id);
  if (!body) return false;
  s.physique.bodies = s.physique.bodies.filter((b) => b.id !== id);
  if (s.physique.next === id) s.physique.next = null;
  if (s.physique.focus === id) {
    s.physique.focus = null;
    if (s.action?.type === 'temper') s.action = null;
  }
  g.log(`You abandon the ${ACQUIRED_BY_ID[id]?.name ?? 'body'}. Its tempering fades from your body.`, 'warning');
  g.invalidate();
  return true;
}

// ── Tempering the body in focus ─────────────────────────────────────────────────────────────────

export function progressTarget(state: GameState, id: string | null = state.physique.focus): number {
  if (id === CORE_BODY) return ascentProgressTarget(state);
  if (id === ROAD_BODY) return roadStageTarget(state);
  if (isFusedFocus(state, id)) return fusedProgressTarget(state);
  const b = bodyOf(state, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!b || !def || b.stage >= PHYSIQUE_TOP) return 0;
  return gradeProgress(def, b.stage);
}

/** Tempering done toward the next trial: a forged body's, or your own body's toward its next rank. */
export function progressOf(state: GameState, id: string | null): number {
  if (id === CORE_BODY) return state.physique.ascent.progress;
  if (id === ROAD_BODY) return state.bodyRoad.progress;
  if (isFusedFocus(state, id)) return state.physique.fusedProgress ?? 0;
  return bodyOf(state, id)?.progress ?? 0;
}

/** What a session spends: a forged body's materials. Your own body pays at its trial instead. */
export function sessionCost(state: GameState, id: string | null): { itemId: string; qty: number }[] {
  if (id === CORE_BODY) return [];
  if (id === ROAD_BODY) return roadSessionCost(state);
  if (isFusedFocus(state, id)) return fusedSessionMaterials(state);
  const b = bodyOf(state, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  return b && def ? sessionMaterials(def, b.stage) : [];
}

/** Sessions your materials cover for this body, or Infinity when it spends none. */
export function sessionsCovered(state: GameState, id: string | null): number {
  // The road keeps a reserve of each material that no session spends.
  if (id === ROAD_BODY) return roadSessionsCovered(state);
  const cost = sessionCost(state, id);
  if (!cost.length) return Infinity;
  const aside = setAside(state);
  return Math.min(...cost.map((m) => Math.floor(Math.max(0, haveForCost(state, m.itemId) - (aside[m.itemId] ?? 0)) / m.qty)));
}

/**
 * What a tempering session's progress is made of, part by part, so a page can say why one
 * cultivator tempers faster than another: the qi realm, the Body (Fist) path's level, every
 * tempering bonus together (The Vessel, the abode's Tempering Pool, pills, gear), and the road's
 * own Marrow Washing and injury.
 */
export function temperingPace(g: GameContext): { realm: number; path: number; bonusPct: number; road: number; perSession: number } {
  const s = g.state;
  const realm = 1 + s.player.realm * 0.5;
  const path = 1 + pathLevel(s, 'quan') / 50;
  const bonusPct = g.mods().temperingPct;
  // Marrow Washing quickens every tempering; a trial's injury slows it (data/bodyRoad.ts).
  const road = roadTemperingMult(s);
  return { realm, path, bonusPct, road, perSession: realm * path * (1 + bonusPct / 100) * road };
}

export function progressPerSession(g: GameContext): number {
  return temperingPace(g).perSession;
}

export function canTemper(g: GameContext, id: string | null = g.state.physique.focus): { ok: boolean; reason?: string } {
  const s = g.state;
  if (id === CORE_BODY) {
    const blocked = ascentBlocker(s);
    return blocked ? { ok: false, reason: blocked } : { ok: true };
  }
  if (id === ROAD_BODY) return roadCanTemper(s);
  const fusedOn = isFusedFocus(s, id);
  const b = bodyOf(s, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!fusedOn && (!b || !def)) return { ok: false, reason: 'No body being forged' };
  const stage = fusedOn ? fusedGradeOf(s) : b!.stage;
  if (stage >= PHYSIQUE_TOP) return { ok: false, reason: `Already at ${PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}, wholly reforged` };
  if (progressOf(s, id) >= progressTarget(s, id)) return { ok: false, reason: 'Ready for the Tempering Trial' };
  // What a queued craft still needs is not a session's to spend (as the road's spendable).
  const aside = setAside(s);
  for (const m of sessionCost(s, id)) {
    if (haveForCost(s, m.itemId) - (aside[m.itemId] ?? 0) < m.qty) return { ok: false, reason: `Missing ${ITEMS[m.itemId].name}${heldBackWords(s, m.itemId)}` };
  }
  return { ok: true };
}

/** The name of what is being tempered, for the chronicle. */
function temperedName(s: GameState, id: string | null): string {
  if (id === CORE_BODY) return 'your own body';
  if (id === ROAD_BODY) return `the Body Road (${nextRoadRealm(s)?.name ?? 'the road'})`;
  if (isFusedFocus(s, id)) return `your ${FUSED_BY_ID[id!].name}`;
  return `your ${ACQUIRED_BY_ID[bodyOf(s, id)?.id ?? '']?.name ?? 'body'}`;
}

/** Resting recovers vitality to this share before tempering goes on. */
export const TEMPER_RESUME_HP_PCT = 95;

/**
 * Tempering wears the body down for real: no resting while it goes on, and `TEMPER_HP_DRAIN_PCT` of
 * vitality a session. Below `TEMPER_MIN_HP_PCT` it pauses, rests back to
 * `TEMPER_RESUME_HP_PCT` (tickCultivation's resting rate) and carries on by itself. Before this,
 * resting outpaced the drain and the warning on the page could never come true.
 */
export function tickTempering(g: GameContext, dt: number): void {
  const s = g.state;
  const action = s.action;
  if (action?.type !== 'temper') return;
  const maxHp = playerStats(s, g.mods()).maxHp;
  if (action.resting) {
    if (s.player.hp < (maxHp * TEMPER_RESUME_HP_PCT) / 100) return;
    action.resting = false;
  }
  action.progressSec += dt;
  while (action.progressSec >= TEMPER_SESSION_SEC) {
    action.progressSec -= TEMPER_SESSION_SEC;
    // Whether this session can run at all comes first: food eaten for a session that then stops for
    // want of a tusk or a bath was food thrown away (a review, 2026-11-19). A body chosen to follow is
    // turned to here, before anything is eaten for it.
    const check = canTemper(g);
    if (!check.ok) {
      if (moveOnToNext(g)) continue;
      g.log(`Tempering stopped: ${check.reason}.`, check.reason?.startsWith('Ready') ? 'success' : 'warning');
      s.action = null;
      return;
    }
    // Food chosen to keep tempering: one at the start of a session at most, below the chosen share
    // (XjoeCZ ate by hand every fifty seconds rather than wait out the rest). Food only: a pill a
    // session would bury a long tempering in toxicity. Food too weak to keep up still ends in a rest.
    const eat = s.physique.autoEat;
    if (eat?.itemId && ITEMS[eat.itemId]?.food && s.player.hp < (maxHp * eat.thresholdPct) / 100) consumeFood(g, eat.itemId, true);
    if (s.player.hp < (maxHp * TEMPER_MIN_HP_PCT) / 100) {
      action.resting = true;
      action.progressSec = 0;
      return;
    }
    const focus = s.physique.focus;
    const cost = sessionCost(s, focus);
    for (const m of cost) payCost(s, m.itemId, m.qty);
    // Forged Body (Imprint Tree): a session paid for in the bound robe strengthens it.
    if (cost.length) forgedSession(g);
    // Tempered organs feel the drain less (Organ Tempering, data/bodyRoad.ts).
    s.player.hp -= ((maxHp * TEMPER_HP_DRAIN_PCT) / 100) * roadDrainMult(s);
    const gain = progressPerSession(g);
    if (focus === ROAD_BODY) {
      gainRoad(g, gain);
    } else if (focus === CORE_BODY) {
      s.physique.ascent.progress = Math.min(ascentProgressTarget(s), s.physique.ascent.progress + gain);
    } else if (isFusedFocus(s, focus)) {
      // The first half's tempering stops at its own need, as it would unfused: none spills into the second.
      const was = s.physique.fusedProgress ?? 0;
      const first = fusedHalves(s)[0]?.need ?? 0;
      s.physique.fusedProgress = Math.min(was < first ? first : fusedProgressTarget(s), was + gain);
    } else {
      const b = focusBody(s)!;
      // The Body Remembers Its Shape (Imprint Tree): a body a life before finished comes back faster, to Grade 3.
      const quick = bodyRemembered(s, b.id) && b.stage < BONES_QUICK_UNTIL ? 1 + BONES_QUICK : 1;
      b.progress = Math.min(progressTarget(s, b.id), b.progress + gain * quick);
    }
    addStat(s, 'temperingSessions');
    feedDaos(g, ['strength', 'blood'], 15 * (1 + s.player.realm));
    if (focus === ROAD_BODY && progressOf(s, focus) >= progressTarget(s, focus)) {
      // A stage done: the next goes on by itself when it can (Skin Tempering needs no bath); a new
      // bath, or the trial, waits for you.
      completeRoadStage(g);
      if (canTemper(g).ok) continue;
      if (moveOnToNext(g)) continue;
      s.action = null;
      return;
    }
    if (progressOf(s, focus) >= progressTarget(s, focus)) {
      if (focus === CORE_BODY) {
        const t = ascentTarget(s);
        g.log(`Your body has taken all the tempering it can. The trial into the ${rankDef(t?.rank ?? 1).name} rank awaits.`, 'success');
      } else if (isFusedFocus(s, focus)) {
        g.log(`Your ${FUSED_BY_ID[focus!].name} has absorbed all it can. The Tempering Trial for ${PHYSIQUE_STAGE_NAMES[fusedGradeOf(s) + 1]} awaits.`, 'success');
      } else {
        const b = focusBody(s)!;
        g.log(`Your ${ACQUIRED_BY_ID[b.id].name} has absorbed all it can. The Tempering Trial for ${PHYSIQUE_STAGE_NAMES[b.stage + 1]} awaits.`, 'success');
      }
      if (moveOnToNext(g)) continue;
      s.action = null;
      return;
    }
  }
}

/**
 * When the body in focus can go no further (its trial waits, or its materials ran out), tempering
 * moves on to the body chosen to follow it, if that one can be tempered. True if it did.
 */
function moveOnToNext(g: GameContext): boolean {
  const s = g.state;
  const next = s.physique.next === NEXT_IN_ORDER ? nextInOrder(g) : s.physique.next;
  if (!next || next === s.physique.focus) return false;
  if (next !== CORE_BODY && next !== ROAD_BODY && !isFusedFocus(s, next) && !bodyOf(s, next)) return false;
  if (!canTemper(g, next).ok) return false;
  s.physique.focus = next;
  g.log(`Tempering moves on to ${temperedName(s, next)}.`, 'info');
  return true;
}

/** `next` set to this: tempering goes on through your bodies in turn, as the meridians do. */
export const NEXT_IN_ORDER = 'inOrder';

/**
 * The first body after the one in focus that can be tempered, in the order the "Then temper" list
 * shows them (your own, the fused one, the forged ones), coming round to the top. Null for none.
 */
function nextInOrder(g: GameContext): string | null {
  const p = g.state.physique;
  const all = [CORE_BODY, ...(p.fused ? [p.fused] : []), ...p.bodies.map((b) => b.id)];
  const at = p.focus ? all.indexOf(p.focus) : -1;
  return [...all.slice(at + 1), ...all.slice(0, at + 1)].find((id) => id !== p.focus && canTemper(g, id).ok) ?? null;
}

/** Choose the body tempering moves on to (`CORE_BODY` for your own, `NEXT_IN_ORDER` for each in turn), or none. */
export function setNextBody(g: GameContext, id: string | null): void {
  const s = g.state;
  if (id !== null && id !== NEXT_IN_ORDER && id !== CORE_BODY && id !== ROAD_BODY && !isFusedFocus(s, id) && !bodyOf(s, id)) return;
  s.physique.next = id;
}

/** Make the Body Road the one tempered. */
export function focusRoad(g: GameContext): void {
  const s = g.state;
  if (s.physique.focus !== ROAD_BODY && s.action?.type === 'temper') s.action = null;
  s.physique.focus = ROAD_BODY;
}

/** Make your own body the one tempered. */
export function focusOwnBody(g: GameContext): void {
  const s = g.state;
  if (s.physique.focus !== CORE_BODY && s.action?.type === 'temper') s.action = null;
  s.physique.focus = CORE_BODY;
}

// ── Past Grade 6: specialise, or lay it down (players, 2026-11-21) ─────────────────────────────

export interface SpecPreview {
  key: string;
  step: number;
  chance: number;
  cost: { itemId: string; qty: number; have: number }[];
  /** The bonus now and if the step holds, at your affinity. */
  now: number;
  next: number;
  blocked: string | null;
}

/** What deepening this bonus of this body one step would take and give. Only the materials are lost if it fails. */
export function specPreview(state: GameState, id: string, key: string): SpecPreview | null {
  const b = bodyOf(state, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  const mod = def?.fullModifiers.find((m) => m.key === key);
  if (!b || !def || !mod) return null;
  const steps = b.spec?.key === key ? b.spec.steps : 0;
  const per = mod.value * affinity(state, def);
  const now = per * STAGE_BONUS_FRACTION[b.stage] + per * SPEC_STEP * steps;
  const cost = specCost(steps).map((c) => ({ ...c, have: haveForCost(state, c.itemId) }));
  let blocked: string | null = null;
  if (b.stage < PHYSIQUE_TOP) blocked = `Reach ${PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]} first.`;
  else if (b.spec && b.spec.key !== key) blocked = 'This body is specialised in another bonus already: one per body.';
  else if (steps >= SPEC_MAX) blocked = `Specialised as far as it goes (${SPEC_MAX} steps).`;
  else {
    const short = cost.find((c) => c.have < c.qty);
    if (short) blocked = `Needs ${short.qty} ${ITEMS[short.itemId].name} (you have ${short.have})`;
  }
  return { key, step: steps + 1, chance: SPEC_CHANCE[Math.min(steps, SPEC_MAX - 1)], cost, now, next: now + per * SPEC_STEP, blocked };
}

/** Try one step of specialisation: the materials are spent either way; on success the bonus deepens. */
export function specialiseBody(g: GameContext, id: string, key: string): boolean | null {
  const s = g.state;
  const p = specPreview(s, id, key);
  const b = bodyOf(s, id);
  if (!p || p.blocked || !b) return null;
  for (const c of p.cost) payCost(s, c.itemId, c.qty);
  if (nextFloat(s.rng) < p.chance) {
    b.spec = { key, steps: p.step };
    g.log(`Your ${ACQUIRED_BY_ID[id].name} deepens: specialised ${p.step} of ${SPEC_MAX}.`, 'realm');
    g.invalidate();
    return true;
  }
  g.log('The specialisation does not take. The materials are spent; nothing else is lost.', 'warning');
  g.invalidate();
  return false;
}

/** Lay a Grade 6 body down: its slot is free, and the next body begun starts at LAID_DOWN_START. */
export function layDownBody(g: GameContext, id: string): boolean {
  const b = bodyOf(g.state, id);
  if (!b || b.stage < PHYSIQUE_TOP) return false;
  abandonBody(g, id);
  g.state.physique.laidDown = LAID_DOWN_START;
  g.log(`What it taught you stays: the next body you begin starts at ${PHYSIQUE_STAGE_NAMES[LAID_DOWN_START]}.`, 'info');
  return true;
}

/** About how many tries a trial takes from its chance now, each failure past Grade 3 steadying the next. */
export function expectedTries(chance: number, stage: number): number {
  let left = 1;
  let tries = 0;
  for (let i = 0; i < 80 && left > 1e-5; i++) {
    const steady = stage >= 3 ? Math.min(TRIAL_STEADY_MAX, i * TRIAL_STEADY_PER_FAIL) : 0;
    tries += left;
    left *= 1 - Math.min(0.95, chance + steady);
  }
  return tries;
}

// ── Trials, one body at a time ──────────────────────────────────────────────────────────────────

export interface TrialPreview {
  chance: number;
  realmReq: number;
  ready: boolean;
  reason: string | null;
  /** Past Grade 3, the materials the attempt spends. */
  cost: { itemId: string; qty: number; have: number }[];
  /** Tempering Mold (Imprint Tree): this try's materials are waived. */
  waived?: boolean;
}

export function trialPreview(g: GameContext, id: string | null = g.state.physique.focus): TrialPreview {
  const s = g.state;
  if (isFusedFocus(s, id)) return fusedTrialPreview(g);
  const b = bodyOf(s, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!b || !def || b.stage >= PHYSIQUE_TOP) return { chance: 0, realmReq: 0, ready: false, reason: 'Nothing to trial', cost: [] };
  const luck = effectiveLuck(s, g.mods());
  const steady = b.stage >= 3 ? Math.min(TRIAL_STEADY_MAX, (b.fails ?? 0) * TRIAL_STEADY_PER_FAIL) : 0;
  const raw = TRIAL_CHANCE[b.stage] + (luck - 50) * 0.002 + (s.player.daoHeart - 50) * 0.002 + steady;
  const realmReq = gradeRealm(def, b.stage);
  // Tempering Mold (Imprint Tree): after two failures paid in full, one retry with its materials waived.
  const waived = moldFree(s, b.id, b.stage) && gradeTrialCost(b.stage).length > 0;
  const cost = waived ? [] : gradeTrialCost(b.stage).map((c) => ({ ...c, have: haveForCost(s, c.itemId) }));
  let reason: string | null = null;
  if (b.progress < gradeProgress(def, b.stage)) reason = 'Temper your body fully first';
  else if (s.player.realm < realmReq) reason = `Requires ${realmTitle(realmReq)}`;
  else {
    const short = cost.find((c) => c.have < c.qty);
    if (short) reason = `Needs ${short.qty} ${ITEMS[short.itemId].name} (you have ${short.have})`;
  }
  return { chance: Math.max(0.01, Math.min(0.95, raw)), realmReq, ready: reason === null, reason, cost, ...(waived && { waived }) };
}

export function attemptTrial(g: GameContext, id: string | null = g.state.physique.focus): boolean | null {
  const s = g.state;
  if (isFusedFocus(s, id)) return attemptFusedTrial(g);
  const preview = trialPreview(g, id);
  const b = bodyOf(s, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!preview.ready || !b || !def) return null;
  for (const c of preview.cost) payCost(s, c.itemId, c.qty);
  addStat(s, 'temperingTrials');
  const stage = b.stage;
  const passed = nextFloat(s.rng) < preview.chance;
  if (noteTrial(s, b.id, stage, preview.cost.length > 0, !!preview.waived, !passed)) g.log(`🔥 Tempering Mold: two trials paid in full. Your next try at ${PHYSIQUE_STAGE_NAMES[stage + 1] ?? 'this grade'} asks no materials.`, 'info');
  if (passed) {
    b.stage++;
    b.progress = 0;
    delete b.fails;
    g.log(`Your body is reforged: ${def.name}, ${PHYSIQUE_STAGE_NAMES[b.stage]}!`, 'realm');
    g.invalidate();
    return true;
  }
  // The Body Remembers Its Shape (Imprint Tree): the first failures on a body a life before finished are forgiven.
  if (bodyRemembered(s, b.id) && (impNow(s).forgiven?.[b.id] ?? 0) < BONES_FORGIVE) {
    const forgiven = ((impOf(s).forgiven ??= {})[b.id] = (impNow(s).forgiven?.[b.id] ?? 0) + 1);
    g.log(`The trial fails, but your bones remember being this ${def.name} before: nothing unravels (${forgiven} of ${BONES_FORGIVE} forgiven).`, 'warning');
    g.invalidate();
    return false;
  }
  b.progress *= b.stage >= 3 ? HIGH_TRIAL_FAIL_KEPT : TRIAL_FAIL_PROGRESS_KEPT;
  if (b.stage >= 3) b.fails = (b.fails ?? 0) + 1;
  s.buffs = s.buffs.filter((x) => x.id !== 'temperingBacklash');
  // The Unbroken Vessel: it was honoured only on a rank's ascent, never on a grade's trial
  // (DavidWWolf and Inirlan, 2026-11-12).
  if (!atUnity(s, 'strength')) {
    s.buffs.push({
      id: 'temperingBacklash', name: 'Tempering Backlash', kind: 'injury', remainingSec: 1800,
      modifiers: [{ key: 'maxHpPct', value: -25 }, { key: 'attackPct', value: -20 }],
    });
  }
  g.log(`The trial breaks you. Your ${def.name} tempering partially unravels.`, 'danger');
  g.invalidate();
  return false;
}

// ── The fused body's trial ──────────────────────────────────────────────────────────────────────

/** The fused body's trial into its next grade: a forged body's odds and realm, both halves' materials. */
function fusedTrialPreview(g: GameContext): TrialPreview {
  const s = g.state;
  const def = s.physique.fused ? FUSED_BY_ID[s.physique.fused] : null;
  const grade = fusedGradeOf(s);
  if (!def || grade >= PHYSIQUE_TOP) return { chance: 0, realmReq: 0, ready: false, reason: 'Nothing to trial', cost: [] };
  const luck = effectiveLuck(s, g.mods());
  const steady = Math.min(TRIAL_STEADY_MAX, (s.physique.fusedFails ?? 0) * TRIAL_STEADY_PER_FAIL);
  const raw = TRIAL_CHANCE[grade] + (luck - 50) * 0.002 + (s.player.daoHeart - 50) * 0.002 + steady;
  const realmReq = Math.max(...def.parents.map((p) => gradeRealm(ACQUIRED_BY_ID[p], grade)));
  const cost = fusedTrialCost(grade).map((c) => ({ ...c, have: haveForCost(s, c.itemId) }));
  let reason: string | null = null;
  if ((s.physique.fusedProgress ?? 0) < fusedProgressTarget(s)) reason = 'Temper your body fully first';
  else if (s.player.realm < realmReq) reason = `Requires ${realmTitle(realmReq)}`;
  else {
    const short = cost.find((c) => c.have < c.qty);
    if (short) reason = `Needs ${short.qty} ${ITEMS[short.itemId].name} (you have ${short.have})`;
  }
  return { chance: Math.max(0.01, Math.min(0.95, raw)), realmReq, ready: reason === null, reason, cost };
}

/** Try the fused body's trial. Passing raises `fusedGrade`, which is all its bonus follows. */
function attemptFusedTrial(g: GameContext): boolean | null {
  const s = g.state;
  const preview = fusedTrialPreview(g);
  const def = s.physique.fused ? FUSED_BY_ID[s.physique.fused] : null;
  if (!preview.ready || !def) return null;
  for (const c of preview.cost) payCost(s, c.itemId, c.qty);
  addStat(s, 'temperingTrials');
  if (nextFloat(s.rng) < preview.chance) {
    s.physique.fusedGrade = fusedGradeOf(s) + 1;
    s.physique.fusedProgress = 0;
    delete s.physique.fusedFails;
    g.log(`Your body is reforged: ${def.name}, ${PHYSIQUE_STAGE_NAMES[s.physique.fusedGrade]}!`, 'realm');
    g.invalidate();
    return true;
  }
  // Fused bodies are always past Grade 3: a failure keeps three quarters and steadies the next try.
  s.physique.fusedProgress = (s.physique.fusedProgress ?? 0) * HIGH_TRIAL_FAIL_KEPT;
  s.physique.fusedFails = (s.physique.fusedFails ?? 0) + 1;
  s.buffs = s.buffs.filter((x) => x.id !== 'temperingBacklash');
  if (!atUnity(s, 'strength')) {
    s.buffs.push({
      id: 'temperingBacklash', name: 'Tempering Backlash', kind: 'injury', remainingSec: 1800,
      modifiers: [{ key: 'maxHpPct', value: -25 }, { key: 'attackPct', value: -20 }],
    });
  }
  g.log(`The trial breaks you. Your ${def.name} tempering partially unravels.`, 'danger');
  g.invalidate();
  return false;
}
