// The Body branch of the Imprint rework (data/imprints.ts) and the fight-side keystone and confluence:
// Iron Before Flesh (Body Remembered), Read the Opening (Warrior's Echo), Walk Beside My Shadow (The
// Path Remembered), Tempering Mold (Tempered Soul), Scars into Scripture's lasting memory, Indomitable
// Frame's stand and Mind over Flesh's barrier. combat.ts, physique.ts and aroundFights.ts call in.

import { SCRIPTURE_WOUNDS } from '../../data/carry';
import { FRAME_SHIELD, IRON_FIGHTS, IRON_SHARE, MIND_AT, MIND_HITS, MIND_QI, MOLD_FAILS, OPENING_MULT, SCARS_SHARE, SHADOW_MULT, SHADOW_SHARE } from '../../data/imprints';
import type { MonsterDef } from '../../data/types';
import type { CombatState, GameContext, GameState } from '../state';
import { impNow, impOf, marksOf, onceIn, owns } from './imprints';

const fight = (c: CombatState) => (c.imp ??= {});

// ── Iron Before Flesh (Body Remembered) ─────────────────────────────────────────────────────────

/** A major breakthrough: the next three ordinary fights each open behind a shield. */
export function ironAfterBreakthrough(state: GameState): void {
  if (owns(state, 'bodyMemory')) impOf(state).iron = IRON_FIGHTS;
}

/** A foe steps up: an ordinary one, with fights of the shield left, meets it. */
export function ironAtSpawn(g: GameContext, c: CombatState, m: MonsterDef, maxHp: number): void {
  const s = g.state;
  const left = impNow(s).iron ?? 0;
  if (m.boss || left <= 0 || !owns(s, 'bodyMemory')) return;
  impOf(s).iron = left - 1;
  fight(c).shield = (fight(c).shield ?? 0) + maxHp * IRON_SHARE;
}

export const ironLeft = (state: GameState) => (owns(state, 'bodyMemory') ? (impNow(state).iron ?? 0) : 0);

// ── Read the Opening (Warrior's Echo) ───────────────────────────────────────────────────────────

/** Your first blow of a fight against a beast you have already beaten this life lands twice as hard. */
export function openingMult(state: GameState, c: CombatState): number {
  if (!owns(state, 'warriorMemory') || c.imp?.opened) return 1;
  fight(c).opened = true;
  return (state.stats[`kill_${c.monsterId}`] ?? 0) > 0 ? OPENING_MULT : 1;
}

// ── Shields and barriers in a fight ─────────────────────────────────────────────────────────────

/** What the imprint shields take from a blow: Mind over Flesh's barrier halves it, the shield pool soaks the rest. */
export function imprintGuard(c: CombatState, amount: number): number {
  const f = c.imp;
  if (!f) return amount;
  let taken = amount;
  if ((f.barrier ?? 0) > 0) {
    f.barrier!--;
    taken *= 0.5;
  }
  if ((f.shield ?? 0) > 0) {
    const soak = Math.min(f.shield!, taken);
    f.shield! -= soak;
    taken -= soak;
  }
  return taken;
}

/** Mind over Flesh: once a fight, below 30% vitality, a fifth of your Qi raises a barrier that halves the next two blows. */
/** Mind over Flesh: let the barrier rise by itself, or keep it from rising. */
export function setMindAuto(g: GameContext, on: boolean): boolean {
  if (!owns(g.state, 'mindOverFlesh')) return false;
  impOf(g.state).mindAuto = on;
  g.invalidate();
  return true;
}

export function mindOverFlesh(g: GameContext, c: CombatState, maxHp: number): void {
  const s = g.state;
  const p = s.player;
  if (!owns(s, 'mindOverFlesh') || impNow(s).mindAuto === false || c.imp?.mindUsed || p.hp <= 0 || p.hp >= maxHp * MIND_AT || p.qi <= 0) return;
  const spent = p.qi * MIND_QI;
  p.qi -= spent;
  fight(c).mindUsed = true;
  fight(c).barrier = MIND_HITS;
  g.log(`🧠 Mind over Flesh: ${Math.round(spent)} Qi hardens into a barrier against the next ${MIND_HITS} blows.`, 'info');
}

/** Indomitable Frame: once a boss fight, a blow that would end you leaves you on 1, behind a shield. */
export function frameStands(g: GameContext, c: CombatState, m: MonsterDef, maxHp: number): boolean {
  const s = g.state;
  if (!m.boss || !owns(s, 'indomitableFrame') || c.imp?.frame) return false;
  fight(c).frame = true;
  fight(c).shield = (fight(c).shield ?? 0) + maxHp * FRAME_SHIELD;
  s.player.hp = 1;
  g.log('🏯 Indomitable Frame: the blow that should have ended you does not. You stand on 1, braced behind what is left.', 'success');
  return true;
}

// ── Walk Beside My Shadow (The Path Remembered) ─────────────────────────────────────────────────

/** Path XP is doubled until the path is halfway back to the best any life brought it to. */
export function shadowMult(state: GameState, path: string, level: number): number {
  if (!owns(state, 'pathMemory')) return 1;
  const best = state.legacy.marks?.paths?.[path] ?? 0;
  return level < Math.floor(best * SHADOW_SHARE) ? SHADOW_MULT : 1;
}

export function shadowGoal(state: GameState, path: string): number {
  return Math.floor((state.legacy.marks?.paths?.[path] ?? 0) * SHADOW_SHARE);
}

/** Note a path's level, for the lives after. */
export function notePathLevel(state: GameState, path: string, level: number): void {
  const m = marksOf(state);
  if ((m.paths?.[path] ?? 0) < level) (m.paths ??= {})[path] = level;
}

// ── Tempering Mold (Tempered Soul) ──────────────────────────────────────────────────────────────

const moldKey = (body: string, stage: number) => `${body}:${stage}`;

export const moldFree = (state: GameState, body: string, stage: number) => (owns(state, 'temperedSoul') ? (impNow(state).mold?.[moldKey(body, stage)]?.free ?? 0) > 0 : false);

/** A trial faced: a waived one spends its free retry; a paid failure counts toward the next. True when one is earned. */
export function noteTrial(state: GameState, body: string, stage: number, paid: boolean, waived: boolean, failed: boolean): boolean {
  if (!owns(state, 'temperedSoul')) return false;
  const rec = ((impOf(state).mold ??= {})[moldKey(body, stage)] ??= { fails: 0, free: 0 });
  if (waived) rec.free = Math.max(0, rec.free - 1);
  if (!failed || waived || !paid) return false;
  rec.fails++;
  if (rec.fails < MOLD_FAILS) return false;
  rec.fails = 0;
  rec.free++;
  return true;
}

// ── Scars into Scripture ────────────────────────────────────────────────────────────────────────

/** A wound ran its course: the body remembers how it healed, in every life after. */
export function noteHealed(state: GameState, wound: string): void {
  if ((SCRIPTURE_WOUNDS as readonly string[]).includes(wound)) {
    const m = marksOf(state);
    m.healed = onceIn(m.healed, wound);
  }
}

export const scarKnown = (state: GameState, wound: string) => owns(state, 'scarsIntoScripture') && !!state.legacy.marks?.healed?.includes(wound);

/** How long a listed wound or setback lasts, halved once at the moment it lands if the body healed from it before. */
export const scarSec = (state: GameState, wound: string, sec: number): number => (scarKnown(state, wound) ? sec * SCARS_SHARE : sec);
