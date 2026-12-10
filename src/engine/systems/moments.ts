import { MONSTERS, PATHS, TECHNIQUES } from '../../data/combat';
import { MANUALS } from '../../data/manuals';
import {
  BREAK_WINDOW_SEC,
  COMBO_KEPT_TIER,
  COMBO_TIER,
  COMBO_WINDOW_SEC,
  comboId,
  comboName,
  jobOf,
  MARK_SEC,
  MARK_SEC_MINOR,
  MARKS,
  OPENED_SEC,
  PAYOFF_ROLES,
  reactionOf,
  REACTIONS,
  SETUP_ROLES,
  SURGE_COOLDOWN_SEC,
  SURGES,
  type MarkElement,
  type ReactionDef,
  type SurgeDef,
} from '../../data/moments';
import { roleOf } from '../../data/techniqueRole';
import { fightOf } from './combat';
import type { TechniqueDef } from '../../data/types';
import { addStat, freshFights, type CombatState, type FightRead, type GameContext, type GameState } from '../state';

// Fights that read the moment (roadmap stage 61, Release 1; data/moments.ts). The pieces combat.ts
// calls as an art is cast and lands: marks and their reactions, combos, surges, breakers and waiters.
// Nothing here draws from the game's random stream.

/** How long a reaction, combo, surge or broken blow stays named on the fight screen. */
const SHOWN_SEC = 2;

export function fightRead(c: CombatState): FightRead {
  const r = (c.read ??= { clock: 0, mark: null, held: null, setup: null, opened: 0, turn: false, shown: null });
  r.held ??= null;
  return r;
}

export function tickRead(c: CombatState, dt: number): void {
  const r = fightRead(c);
  r.clock += dt;
  if (r.held && (r.held.sec -= dt) <= 0) r.held = null;
  if (r.mark && (r.mark.sec -= dt) <= 0) {
    r.mark = r.held;
    r.held = null;
  }
  r.opened = Math.max(0, r.opened - dt);
  if (r.shown && (r.shown.sec -= dt) <= 0) r.shown = null;
  if (r.pressed) r.pressed = Math.max(0, r.pressed - dt);
}

export function show(c: CombatState, text: string): void {
  fightRead(c).shown = { text, sec: SHOWN_SEC };
}

function fights(s: GameState) {
  return (s.fights ??= freshFights());
}

export const markSec = (tier: number) => (tier >= 1 ? MARK_SEC_MINOR : MARK_SEC);

/**
 * An element lands on the foe. On a mark it reacts with, the reaction happens and the mark is spent;
 * otherwise it leaves its own mark. A Dao's touch (a burn, a fork of lightning, a chill) never
 * replaces a mark an art left, so a fire Dao does not wash out your arts. Returns what the reaction
 * adds to the blow, to be dealt by the caller.
 */
export function touchElement(g: GameContext, el: MarkElement | null | undefined, blow: number, from: 'art' | 'dao', sec = MARK_SEC, by?: string): { reaction: ReactionDef | null; burst: number } {
  // The Binding Current Sutra (roadmap stage 64): the marks your arts leave last longer.
  if (from === 'art') sec *= MANUALS[g.state.player.manual]?.own?.markSecMult ?? 1;
  const none = { reaction: null, burst: 0 };
  const s = g.state;
  const c = s.combat;
  if (!el || !c) return none;
  const r = fightRead(c);
  const mark = r.mark;
  // The newest mark first, then the one held over beneath it.
  for (const which of ['mark', 'held'] as const) {
    const m = r[which];
    const reaction = m && m.el !== el ? reactionOf(el, m.el) : undefined;
    if (reaction) {
      r[which] = null;
      if (which === 'mark') {
        r.mark = r.held ?? null;
        r.held = null;
      }
      const burst = react(g, c, reaction, blow);
      showInOrder(c, MARKS[reaction.by].icon, m?.by, by, reaction.name);
      return { reaction, burst };
    }
  }
  if (from === 'dao' && (mark || r.held)) return none;
  if (mark && mark.el === el) {
    mark.sec = Math.max(mark.sec, sec);
    if (by) mark.by = by;
  } else {
    // A new element pushes the last one down to be held over; the one held before that is gone.
    if (r.held?.el === el) r.held = null;
    if (mark) r.held = mark;
    r.mark = { el, sec, by };
  }
  return none;
}

// the Foundations audit, 8 Dec 2026: the last combo or reaction names both arts in the order they
// landed ("Frost Lance, then Ember Palm: Steam"). Only what just happened is named, so nothing
// undiscovered is given away. A Dao's touch has no art, so it keeps the short name alone.
export function inOrderText(icon: string, firstId: string | undefined, secondId: string | undefined, name: string): string {
  const first = firstId ? TECHNIQUES[firstId]?.name : undefined;
  const second = secondId ? TECHNIQUES[secondId]?.name : undefined;
  return first && second && firstId !== secondId ? `${icon} ${first}, then ${second}: ${name}` : `${icon} ${name}`;
}

function showInOrder(c: CombatState, icon: string, firstId: string | undefined, secondId: string | undefined, name: string): void {
  show(c, inOrderText(icon, firstId, secondId, name));
}

/** The marks on the foe now, newest first. */
export function marksOn(c: CombatState): { el: MarkElement; sec: number; by?: string }[] {
  const r = c.read;
  return r ? [r.mark, r.held].filter((m): m is NonNullable<typeof m> => !!m) : [];
}

function react(g: GameContext, c: CombatState, x: ReactionDef, blow: number): number {
  const s = g.state;
  const m = MONSTERS[c.monsterId];
  const e = c.effects;
  let burst = 0;
  switch (x.kind) {
    case 'weaken':
      e.suppressPct = Math.max(e.suppressSec > 0 ? e.suppressPct : 0, x.value);
      e.suppressSec = Math.max(e.suppressSec, x.sec ?? 4);
      break;
    case 'shred':
      e.shredPct = Math.min(75, Math.max(e.shredSec > 0 ? e.shredPct : 0, x.value));
      e.shredSec = Math.max(e.shredSec, x.sec ?? 5);
      break;
    case 'burst':
      burst = blow * x.value;
      break;
    case 'delay':
      c.enemyAttackTimer += (m?.attackIntervalSec ?? 2) * x.value;
      break;
    case 'stun':
      c.enemyStunSec = Math.max(c.enemyStunSec, x.value);
      break;
  }
  addStat(s, 'reactions');
  // Steam made in this fight: toward a Steam Veil Root (systems/namedRoots.ts).
  if (x.id === 'steam') fightOf(c).steamMade = true;
  const f = fights(s);
  if (!f.reactions.includes(x.id)) {
    f.reactions.push(x.id);
    g.log(`${MARKS[x.on].icon} A reaction found: ${x.name}. ${x.line}`, 'success');
  }
  show(c, `${MARKS[x.by].icon} ${x.name}`);
  return burst;
}

// ── Combos ───────────────────────────────────────────────────────

/** Whether an art sets a foe up, so the next art through it can make a combo. */
export function isSetup(t: TechniqueDef): boolean {
  return SETUP_ROLES.includes(roleOf(t));
}

/** A setup art landed: the next payoff within the window may make a combo with it. */
export function noteSetup(c: CombatState, t: TechniqueDef): void {
  const r = fightRead(c);
  r.setup = { id: t.id, at: r.clock };
}

/** A reaction makes the art that left the mark a setup too, whatever its role. */
export function noteMarker(c: CombatState, id: string): void {
  const r = fightRead(c);
  if (!r.setup || r.setup.id !== id) r.setup = { id, at: r.clock };
}

/**
 * The combo this art makes with the last setup, if any: same path, inside the window, both at Major
 * Success (or Minor Success, for a combo found in this or an earlier life). Found once, it is named in
 * the Chronicle and kept.
 */
export function comboFor(g: GameContext, t: TechniqueDef, tierOf: (id: string) => number): { id: string; name: string } | null {
  const s = g.state;
  const c = s.combat;
  if (!c || !PAYOFF_ROLES.includes(roleOf(t))) return null;
  const r = fightRead(c);
  const setup = r.setup;
  if (!setup || setup.id === t.id || r.clock - setup.at > COMBO_WINDOW_SEC) return null;
  const first = TECHNIQUES[setup.id];
  if (!first || first.path !== t.path) return null;
  const id = comboId(setup.id, t.id);
  const f = fights(s);
  const known = f.combos.includes(id);
  const need = known ? COMBO_KEPT_TIER : COMBO_TIER;
  if (tierOf(setup.id) < need || tierOf(t.id) < need) return null;
  r.setup = null;
  const name = comboName(setup.id, t.id);
  addStat(s, 'combos');
  if (!known) {
    f.combos.push(id);
    g.log(`🎴 A combo found: ${name}, ${first.name} then ${t.name}. Kept for every life to come.`, 'success');
  }
  showInOrder(c, '🎴', setup.id, t.id, name);
  return { id, name };
}

/** The combos found that use this art, by name and partner, for its card. */
export function combosWith(s: GameState, techniqueId: string): { name: string; first: string; second: string }[] {
  return (s.fights?.combos ?? [])
    .map((id) => id.split('>'))
    .filter(([a, b]) => a === techniqueId || b === techniqueId)
    .map(([a, b]) => ({ name: comboName(a, b), first: TECHNIQUES[a]?.name ?? a, second: TECHNIQUES[b]?.name ?? b }));
}

export function reactionsFound(s: GameState): ReactionDef[] {
  const found = s.fights?.reactions ?? [];
  return REACTIONS.filter((x) => found.includes(x.id));
}

// ── Surges ───────────────────────────────────────────────────────

/** The surge a path's full resource gives a damaging art. */
export function surgeOf(pathId: string): SurgeDef | null {
  const path = PATHS[pathId as keyof typeof PATHS];
  return path ? (SURGES[path.resource] ?? null) : null;
}

/** Whether this cast surges: a damaging art, with the resource full and the last surge long enough ago. */
export function takeSurge(c: CombatState, t: TechniqueDef, full: boolean): SurgeDef | null {
  if (!t.damageMult || !full || (c.cooldowns.surge ?? 0) > 0) return null;
  const surge = surgeOf(t.path);
  if (!surge) return null;
  c.cooldowns.surge = SURGE_COOLDOWN_SEC;
  show(c, `✴️ ${PATHS[t.path].resourceName} surges`);
  return surge;
}

// ── Breakers and waiters ─────────────────────────────────────────

/** Whether the foe is gathering for its blow, close enough for a breaker to break it. */
export function inWindup(c: CombatState): boolean {
  return c.enemyStunSec <= 0 && c.enemyHp > 0 && c.enemyAttackTimer <= BREAK_WINDOW_SEC;
}

/** A breaker landed in the wind-up: the blow is lost, and the foe begins again. */
export function breakBlow(g: GameContext, t: TechniqueDef): boolean {
  const c = g.state.combat;
  if (!c || jobOf(roleOf(t)) !== 'breaker' || !inWindup(c)) return false;
  const m = MONSTERS[c.monsterId];
  c.enemyAttackTimer = m?.attackIntervalSec ?? c.enemyAttackTimer;
  addStat(g.state, 'blowsBroken');
  show(c, `🛑 ${t.name} breaks the blow`);
  return true;
}

/** A waiter landed: the guard stays open for the next finisher. */
export function openGuard(c: CombatState, t: TechniqueDef): void {
  if (jobOf(roleOf(t)) === 'waiter') fightRead(c).opened = OPENED_SEC;
}

/** A finisher through an open guard: true once, and the guard closes. */
export function throughOpenGuard(c: CombatState, t: TechniqueDef): boolean {
  const r = fightRead(c);
  if (r.opened <= 0 || roleOf(t) !== 'finisher') return false;
  r.opened = 0;
  return true;
}

/** Whether a finisher on the belt is ready, or nearly: a waiter held for it waits for this. */
export function finisherNear(s: GameState, c: CombatState, t: TechniqueDef): boolean {
  return s.player.loadout.some((id) => {
    const f = id ? TECHNIQUES[id] : undefined;
    return !!f && f.id !== t.id && f.path === t.path && roleOf(f) === 'finisher' && (c.cooldowns[f.id] ?? 0) <= 1;
  });
}
