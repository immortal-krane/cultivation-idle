import { ITEMS } from '../../data/items';
import { feedDaos } from './dao';
import {
  ACQUIRED_BY_ID,
  ALL_PHYSIQUES,
  bodySlots,
  FUSED_BY_ID,
  PHYSIQUE_TOP,
  PHYSIQUE_STAGE_NAMES,
  STAGE_BONUS_FRACTION,
  TEMPER_HP_DRAIN_PCT,
  TEMPER_MIN_HP_PCT,
  TEMPER_SESSION_SEC,
  TRIAL_CHANCE,
  TRIAL_FAIL_PROGRESS_KEPT,
  VARIANT_VIA_BASE,
  type AcquiredPhysiqueDef,
} from '../../data/physiques';
import { realmTitle } from '../../data/realms';
import { ELEMENT_INFO, VARIANT_BASE } from '../../data/roots';
import type { Modifier } from '../../data/types';
import { pathLevel } from '../modifiers';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { playerStats } from '../stats';
import { haveForCost, payCost } from './inventory';
import { effectiveLuck } from './luck';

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
  return 0;
}

/** Whether you know how to forge a body: a scroll for a found method, your root for an element body. */
export function knowsMethod(state: GameState, def: AcquiredPhysiqueDef): boolean {
  return def.element ? affinity(state, def) > 0 : state.physique.learned.includes(def.id);
}

/** Every body you could begin, in the order the page lists them. */
export function knownBodies(state: GameState): AcquiredPhysiqueDef[] {
  return ALL_PHYSIQUES.filter((d) => knowsMethod(state, d));
}

/** Why an element body is closed to you, or through what it is open. For the page. */
export function affinityNote(state: GameState, def: AcquiredPhysiqueDef): string | null {
  const el = def.element;
  if (!el) return null;
  const a = affinity(state, def);
  const name = ELEMENT_INFO[el].name;
  if (a === 1) return `Your root holds ${name}.`;
  const base = VARIANT_BASE[el as keyof typeof VARIANT_BASE];
  if (a > 0 && base) return `Through your ${ELEMENT_INFO[base].name}: ${Math.round(a * 100)}% of its strength.`;
  return base ? `Needs ${name} or ${ELEMENT_INFO[base].name} in your root.` : `Needs ${name} in your root.`;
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
  const short = def.parents.filter((p) => (bodyOf(state, p)?.stage ?? 0) < PHYSIQUE_TOP);
  if (short.length) return `Needs ${short.map((p) => ACQUIRED_BY_ID[p].name).join(' and ')} at ${PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}.`;
  return null;
}

/** Fuse two bodies at Grade 3 into one rare body. The two are gone; the fused body takes one slot. */
export function fuseBodies(g: GameContext, id: string): boolean {
  const s = g.state;
  if (fuseBlocker(s, id)) return false;
  const def = FUSED_BY_ID[id];
  s.physique.bodies = s.physique.bodies.filter((b) => !def.parents.includes(b.id));
  if (s.physique.focus && def.parents.includes(s.physique.focus)) {
    s.physique.focus = null;
    if (s.action?.type === 'temper') s.action = null;
  }
  s.physique.fused = id;
  g.log(`The ${ACQUIRED_BY_ID[def.parents[0]].name} and the ${ACQUIRED_BY_ID[def.parents[1]].name} become one: the ${def.name}.`, 'realm');
  g.invalidate();
  return true;
}

/** The fused body's bonuses, at the lower of its halves' affinity to your root. */
export function fusedModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const def = state.physique.fused ? FUSED_BY_ID[state.physique.fused] : null;
  if (!def) return null;
  const f = Math.min(...def.parents.map((p) => affinity(state, ACQUIRED_BY_ID[p])));
  if (f <= 0) return null;
  return { source: def.name, modifiers: def.modifiers.map((m) => ({ key: m.key, value: m.value * f })) };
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
    const f = STAGE_BONUS_FRACTION[b.stage] * affinity(state, def);
    if (f <= 0) continue;
    out.push({
      source: `${def.name} (${PHYSIQUE_STAGE_NAMES[b.stage]})`,
      modifiers: def.fullModifiers.map((m) => ({ key: m.key, value: m.value * f })),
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
    return `Every body slot is taken (${slots} at your realm). Abandon one, or reach the next realm.`;
  }
  return null;
}

/** Begin forging a body in a free slot, or turn to one already begun. It becomes the one tempered. */
export function beginForging(g: GameContext, id: string): boolean {
  const s = g.state;
  if (beginBlocker(s, id)) return false;
  const def = ACQUIRED_BY_ID[id];
  if (!bodyOf(s, id)) {
    s.physique.bodies.push({ id, stage: 0, progress: 0 });
    g.log(`You begin forging the ${def.name} with the ${def.methodName}.`, 'info');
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
  const b = bodyOf(state, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!b || !def || b.stage >= 3) return 0;
  return def.progressNeeded[b.stage];
}

export function progressPerSession(g: GameContext): number {
  const s = g.state;
  return (1 + s.player.realm * 0.5) * (1 + pathLevel(s, 'quan') / 50);
}

export function canTemper(g: GameContext, id: string | null = g.state.physique.focus): { ok: boolean; reason?: string } {
  const s = g.state;
  const b = bodyOf(s, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!b || !def) return { ok: false, reason: 'No body being forged' };
  if (b.stage >= 3) return { ok: false, reason: 'Already at Grade 3, wholly reforged' };
  if (b.progress >= progressTarget(s, b.id)) return { ok: false, reason: 'Ready for the Tempering Trial' };
  for (const m of def.materials) {
    if (haveForCost(s, m.itemId) < m.qty) return { ok: false, reason: `Missing ${ITEMS[m.itemId].name}` };
  }
  const maxHp = playerStats(s, g.mods()).maxHp;
  if (s.player.hp < (maxHp * TEMPER_MIN_HP_PCT) / 100) return { ok: false, reason: 'Too weak to endure tempering' };
  return { ok: true };
}

export function tickTempering(g: GameContext, dt: number): void {
  const s = g.state;
  const action = s.action;
  if (action?.type !== 'temper') return;
  action.progressSec += dt;
  while (action.progressSec >= TEMPER_SESSION_SEC) {
    action.progressSec -= TEMPER_SESSION_SEC;
    const check = canTemper(g);
    if (!check.ok) {
      g.log(`Tempering stopped: ${check.reason}.`, check.reason?.startsWith('Ready') ? 'success' : 'warning');
      s.action = null;
      return;
    }
    const b = focusBody(s)!;
    const def = ACQUIRED_BY_ID[b.id];
    for (const m of def.materials) payCost(s, m.itemId, m.qty);
    s.player.hp -= (playerStats(s, g.mods()).maxHp * TEMPER_HP_DRAIN_PCT) / 100;
    b.progress = Math.min(progressTarget(s, b.id), b.progress + progressPerSession(g));
    addStat(s, 'temperingSessions');
    feedDaos(g, ['strength', 'blood'], 15 * (1 + s.player.realm));
    if (b.progress >= progressTarget(s, b.id)) {
      g.log(`Your ${def.name} has absorbed all it can. The Tempering Trial for ${PHYSIQUE_STAGE_NAMES[b.stage + 1]} awaits.`, 'success');
      s.action = null;
      return;
    }
  }
}

// ── Trials, one body at a time ──────────────────────────────────────────────────────────────────

export interface TrialPreview {
  chance: number;
  realmReq: number;
  ready: boolean;
  reason: string | null;
}

export function trialPreview(g: GameContext, id: string | null = g.state.physique.focus): TrialPreview {
  const s = g.state;
  const b = bodyOf(s, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!b || !def || b.stage >= 3) return { chance: 0, realmReq: 0, ready: false, reason: 'Nothing to trial' };
  const luck = effectiveLuck(s, g.mods());
  const raw = TRIAL_CHANCE[b.stage] + (luck - 50) * 0.002 + (s.player.daoHeart - 50) * 0.002;
  const realmReq = def.stageRealms[b.stage];
  let reason: string | null = null;
  if (b.progress < def.progressNeeded[b.stage]) reason = 'Temper your body fully first';
  else if (s.player.realm < realmReq) reason = `Requires ${realmTitle(realmReq)}`;
  return { chance: Math.max(0.01, Math.min(0.95, raw)), realmReq, ready: reason === null, reason };
}

export function attemptTrial(g: GameContext, id: string | null = g.state.physique.focus): boolean | null {
  const s = g.state;
  const preview = trialPreview(g, id);
  const b = bodyOf(s, id);
  const def = b ? ACQUIRED_BY_ID[b.id] : null;
  if (!preview.ready || !b || !def) return null;
  addStat(s, 'temperingTrials');
  if (nextFloat(s.rng) < preview.chance) {
    b.stage++;
    b.progress = 0;
    g.log(`Your body is reforged: ${def.name}, ${PHYSIQUE_STAGE_NAMES[b.stage]}!`, 'realm');
    g.invalidate();
    return true;
  }
  b.progress *= TRIAL_FAIL_PROGRESS_KEPT;
  s.buffs = s.buffs.filter((x) => x.id !== 'temperingBacklash');
  s.buffs.push({
    id: 'temperingBacklash', name: 'Tempering Backlash', kind: 'injury', remainingSec: 1800,
    modifiers: [{ key: 'maxHpPct', value: -25 }, { key: 'attackPct', value: -20 }],
  });
  g.log(`The trial breaks you. Your ${def.name} tempering partially unravels.`, 'danger');
  g.invalidate();
  return false;
}
