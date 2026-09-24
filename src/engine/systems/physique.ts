import { ITEMS } from '../../data/items';
import {
  ACQUIRED_BY_ID,
  PHYSIQUE_STAGE_NAMES,
  STAGE_BONUS_FRACTION,
  TEMPER_HP_DRAIN_PCT,
  TEMPER_MIN_HP_PCT,
  TEMPER_SESSION_SEC,
  TRIAL_CHANCE,
  TRIAL_FAIL_PROGRESS_KEPT,
  type AcquiredPhysiqueDef,
} from '../../data/physiques';
import { REALMS } from '../../data/realms';
import type { Modifier } from '../../data/types';
import { pathLevel } from '../modifiers';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { playerStats } from '../stats';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';

// Acquired physiques. See docs/M1_5_SPEC.md §4.2.

export function acquiredDef(state: GameState): AcquiredPhysiqueDef | null {
  const a = state.physique.acquired;
  return a ? (ACQUIRED_BY_ID[a.id] ?? null) : null;
}

export function acquiredModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const a = state.physique.acquired;
  const def = acquiredDef(state);
  if (!a || !def || a.stage <= 0) return null;
  const f = STAGE_BONUS_FRACTION[a.stage];
  return {
    source: `${def.name} (${PHYSIQUE_STAGE_NAMES[a.stage]})`,
    modifiers: def.fullModifiers.map((m) => ({ key: m.key, value: m.value * f })),
  };
}

export function beginForging(g: GameContext, id: string): boolean {
  const s = g.state;
  const def = ACQUIRED_BY_ID[id];
  if (!def || !s.physique.learned.includes(id)) return false;
  const current = s.physique.acquired;
  if (current?.id === id) return true;
  if (current) {
    g.log(`You abandon the ${ACQUIRED_BY_ID[current.id]?.name}. Its tempering fades from your body.`, 'warning');
    if (s.action?.type === 'temper') s.action = null;
  }
  s.physique.acquired = { id, stage: 0, progress: 0 };
  g.log(`You begin forging the ${def.name} with the ${def.methodName}.`, 'info');
  g.invalidate();
  return true;
}

export function progressTarget(state: GameState): number {
  const a = state.physique.acquired;
  const def = acquiredDef(state);
  if (!a || !def || a.stage >= 3) return 0;
  return def.progressNeeded[a.stage];
}

export function progressPerSession(g: GameContext): number {
  const s = g.state;
  return (1 + s.player.realm * 0.5) * (1 + pathLevel(s, 'quan') / 50);
}

export function canTemper(g: GameContext): { ok: boolean; reason?: string } {
  const s = g.state;
  const a = s.physique.acquired;
  const def = acquiredDef(s);
  if (!a || !def) return { ok: false, reason: 'No physique being forged' };
  if (a.stage >= 3) return { ok: false, reason: 'Great Completion reached' };
  if (a.progress >= progressTarget(s)) return { ok: false, reason: 'Ready for the Tempering Trial' };
  for (const m of def.materials) {
    if (itemCount(s, m.itemId) < m.qty) return { ok: false, reason: `Missing ${ITEMS[m.itemId].name}` };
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
    const def = acquiredDef(s)!;
    const a = s.physique.acquired!;
    for (const m of def.materials) removeItem(s, m.itemId, m.qty);
    s.player.hp -= (playerStats(s, g.mods()).maxHp * TEMPER_HP_DRAIN_PCT) / 100;
    a.progress = Math.min(progressTarget(s), a.progress + progressPerSession(g));
    addStat(s, 'temperingSessions');
    if (a.progress >= progressTarget(s)) {
      g.log(`Your body has absorbed all it can. The Tempering Trial for ${PHYSIQUE_STAGE_NAMES[a.stage + 1]} awaits.`, 'success');
      s.action = null;
      return;
    }
  }
}

export interface TrialPreview {
  chance: number;
  realmReq: number;
  ready: boolean;
  reason: string | null;
}

export function trialPreview(g: GameContext): TrialPreview {
  const s = g.state;
  const a = s.physique.acquired;
  const def = acquiredDef(s);
  if (!a || !def || a.stage >= 3) return { chance: 0, realmReq: 0, ready: false, reason: 'Nothing to trial' };
  const luck = effectiveLuck(s, g.mods());
  const raw = TRIAL_CHANCE[a.stage] + (luck - 50) * 0.002 + (s.player.daoHeart - 50) * 0.002;
  const realmReq = def.stageRealms[a.stage];
  let reason: string | null = null;
  if (a.progress < def.progressNeeded[a.stage]) reason = 'Temper your body fully first';
  else if (s.player.realm < realmReq) reason = `Requires ${REALMS[realmReq].name}`;
  return { chance: Math.max(0.01, Math.min(0.95, raw)), realmReq, ready: reason === null, reason };
}

export function attemptTrial(g: GameContext): boolean | null {
  const s = g.state;
  const preview = trialPreview(g);
  const a = s.physique.acquired;
  const def = acquiredDef(s);
  if (!preview.ready || !a || !def) return null;
  addStat(s, 'temperingTrials');
  if (nextFloat(s.rng) < preview.chance) {
    a.stage++;
    a.progress = 0;
    g.log(`Your body is reforged: ${def.name}, ${PHYSIQUE_STAGE_NAMES[a.stage]}!`, 'realm');
    g.invalidate();
    return true;
  }
  a.progress *= TRIAL_FAIL_PROGRESS_KEPT;
  s.buffs = s.buffs.filter((b) => b.id !== 'temperingBacklash');
  s.buffs.push({
    id: 'temperingBacklash', name: 'Tempering Backlash', kind: 'injury', remainingSec: 1800,
    modifiers: [{ key: 'maxHpPct', value: -25 }, { key: 'attackPct', value: -20 }],
  });
  g.log(`The trial breaks you. Your ${def.name} tempering partially unravels.`, 'danger');
  g.invalidate();
  return false;
}
