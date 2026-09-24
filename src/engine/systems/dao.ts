import {
  CONTEMPLATION_BASE_PER_SEC,
  DAO_BARRIER_LEVELS,
  DAO_BREAKTHROUGH_CHANCE,
  DAO_CONFUSION_SEC,
  DAO_FAIL_INSIGHT_LOSS,
  DAO_LEVEL_NAMES,
  DAO_LEVEL_REALM_REQ,
  DAO_ORDER,
  DAO_PERCENT_MAX,
  DAO_TENTH,
  daoEffectiveLevel,
  DAOS,
  EPIPHANY_BASE_CHANCE_PER_SEC,
  insightToNext,
  MAX_DAO_LEVEL,
  type DaoId,
} from '../../data/daos';
import { ITEMS } from '../../data/items';
import { REALMS } from '../../data/realms';
import type { BaseElement, Modifier } from '../../data/types';
import { chance, nextFloat } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';

export function daoLevel(state: GameState, id: DaoId): number {
  return state.daos[id]?.level ?? 0;
}

export function highestDaoLevel(state: GameState): number {
  return Math.max(...DAO_ORDER.map((id) => daoLevel(state, id)));
}

/** The Dao the cultivator understands best, ties broken by comprehension within the level. */
export function highestDaoId(state: GameState): DaoId {
  return [...DAO_ORDER].sort((a, b) => daoLevel(state, b) - daoLevel(state, a) || state.daos[b].percent - state.daos[a].percent)[0];
}

export function daoForElement(element: BaseElement | null | undefined): DaoId | null {
  return element ? (DAO_ORDER.find((id) => DAOS[id].element === element) ?? null) : null;
}

/** Level plus completed tenths, so progress inside a level is worth something immediately. */
export function daoPower(state: GameState, id: DaoId): number {
  const d = state.daos[id];
  return d ? daoEffectiveLevel(d.level, d.percent) : 0;
}

export function daoModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const id of DAO_ORDER) {
    const power = daoPower(state, id);
    if (power > 0) {
      const d = state.daos[id];
      const label = d.percent >= DAO_TENTH ? `${DAOS[id].name} ${d.level} (${Math.floor(d.percent / 10) * 10}%)` : `${DAOS[id].name} ${d.level}`;
      out.push({
        source: label,
        modifiers: DAOS[id].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * power * 100) / 100 })),
      });
    }
  }
  return out;
}

/** Why this Dao cannot break through yet, or null when it can. */
export function daoRealmBlocker(state: GameState, id: DaoId): string | null {
  const d = state.daos[id];
  if (!d || d.level >= MAX_DAO_LEVEL) return null;
  const need = DAO_LEVEL_REALM_REQ[d.level + 1] ?? 0;
  if (state.player.realm >= need) return null;
  return `${DAO_LEVEL_NAMES[d.level + 1]} is not open to you until ${REALMS[need].name}.`;
}

export function isDaoAtBottleneck(state: GameState, id: DaoId): boolean {
  const d = state.daos[id];
  return d.level < MAX_DAO_LEVEL && d.percent >= DAO_PERCENT_MAX;
}

/**
 * Insight raises comprehension toward 100%. Callers still pass absolute insight; the conversion to
 * a percentage lives here so the rest of the game did not have to change.
 */
export function gainInsight(g: GameContext, id: DaoId, amount: number): void {
  if (amount <= 0) return;
  const s = g.state;
  const d = s.daos[id];
  if (!d || d.level >= MAX_DAO_LEVEL || d.percent >= DAO_PERCENT_MAX) return;

  const bar = insightToNext(d.level);
  const gained = amount * (1 + g.mods().insightPct / 100);
  const before = d.percent;
  d.percent = Math.min(DAO_PERCENT_MAX, d.percent + (gained / bar) * DAO_PERCENT_MAX);
  addStat(s, 'insightGained', gained);

  // Every tenth is worth telling the player about, because every tenth pays.
  const crossed = Math.floor(d.percent / DAO_TENTH) > Math.floor(before / DAO_TENTH);
  if (d.percent >= DAO_PERCENT_MAX) {
    g.log(`Your comprehension of the ${DAOS[id].name} is complete at this level. Break through on the Dao page.`, 'info');
    g.invalidate();
  } else if (crossed) {
    g.log(`${DAOS[id].name}: ${Math.floor(d.percent / 10) * 10}% comprehended.`, 'success');
    g.invalidate();
  }
}

export function grantEpiphany(g: GameContext, id: DaoId): void {
  const d = g.state.daos[id];
  if (d.level >= MAX_DAO_LEVEL) return;
  d.epiphany = true;
  // An epiphany carries you at least halfway, and assures the breakthrough itself.
  d.percent = Math.max(d.percent, DAO_PERCENT_MAX * 0.5);
  addStat(g.state, 'epiphanies');
  g.log(`Epiphany! Your next breakthrough in the ${DAOS[id].name} is assured.`, 'success');
}

export function daoCatalysts(state: GameState, id: DaoId): string[] {
  return Object.keys(state.bank).filter((itemId) => {
    const cat = ITEMS[itemId]?.daoCatalyst;
    return cat && (!cat.dao || cat.dao === id) && itemCount(state, itemId) > 0;
  });
}

export interface DaoBreakthroughPreview {
  targetLevel: number;
  chance: number;
  parts: { label: string; value: number }[];
  barrier: boolean;
  guaranteed: boolean;
  ready: boolean;
  reason: string | null;
}

export function daoBreakthroughPreview(g: GameContext, id: DaoId, catalystIds: string[]): DaoBreakthroughPreview {
  const s = g.state;
  const d = s.daos[id];
  const target = d.level + 1;
  const barrier = DAO_BARRIER_LEVELS.includes(target);
  const allowed = daoCatalysts(s, id);
  const chosen = [...new Set(catalystIds)].filter((c) => allowed.includes(c));

  const parts = [{ label: 'Base', value: DAO_BREAKTHROUGH_CHANCE[target] ?? 0 }];
  const luck = effectiveLuck(s, g.mods());
  parts.push({ label: `Luck (${Math.round(luck)})`, value: (luck - 50) * 0.002 });
  parts.push({ label: `Dao Heart (${Math.round(s.player.daoHeart)})`, value: (s.player.daoHeart - 50) * 0.002 });
  for (const c of chosen) parts.push({ label: ITEMS[c].name, value: ITEMS[c].daoCatalyst!.bonus });

  const raw = parts.reduce((sum, p) => sum + p.value, 0);
  const guaranteed = d.epiphany;
  let reason: string | null = null;
  const realmBlock = daoRealmBlocker(s, id);
  if (d.level >= MAX_DAO_LEVEL) reason = 'Fully comprehended';
  else if (!isDaoAtBottleneck(s, id)) reason = 'Comprehension is not yet complete at this level';
  else if (realmBlock) reason = realmBlock;
  else if (d.confusionSec > 0) reason = `Dao Confusion, ${Math.ceil(d.confusionSec)}s`;
  else if (barrier && !guaranteed && chosen.length === 0) reason = 'Dao Barrier: a catalyst is required';

  return {
    targetLevel: target,
    chance: guaranteed ? 1 : Math.max(0.01, Math.min(0.95, raw)),
    parts,
    barrier,
    guaranteed,
    ready: reason === null,
    reason,
  };
}

export function attemptDaoBreakthrough(g: GameContext, id: DaoId, catalystIds: string[]): boolean | null {
  const s = g.state;
  const preview = daoBreakthroughPreview(g, id, catalystIds);
  if (!preview.ready) return null;
  const d = s.daos[id];
  for (const c of new Set(catalystIds)) {
    if (daoCatalysts(s, id).includes(c)) removeItem(s, c, 1);
  }
  addStat(s, 'daoAttempts');

  if (preview.guaranteed || nextFloat(s.rng) < preview.chance) {
    d.level++;
    d.percent = 0;
    d.epiphany = false;
    g.log(`You break through! The ${DAOS[id].name} reaches ${DAO_LEVEL_NAMES[d.level]} (${d.level}).`, 'realm');
    addStat(s, 'daoBreakthroughs');
    g.invalidate();
    return true;
  }
  // A failure costs comprehension, not the whole level.
  d.percent = Math.max(0, d.percent - DAO_PERCENT_MAX * DAO_FAIL_INSIGHT_LOSS);
  d.confusionSec = DAO_CONFUSION_SEC;
  g.log(`The ${DAOS[id].name} slips through your fingers. Dao Confusion clouds your mind.`, 'danger');
  return false;
}

export function contemplationRate(g: GameContext): number {
  const s = g.state;
  return CONTEMPLATION_BASE_PER_SEC * (1 + s.player.realm) * (0.5 + effectiveLuck(s, g.mods()) / 100);
}

export function tickDaos(g: GameContext, dt: number): void {
  for (const id of DAO_ORDER) {
    const d = g.state.daos[id];
    if (d.confusionSec > 0) d.confusionSec = Math.max(0, d.confusionSec - dt);
  }
}

export function tickContemplation(g: GameContext, dt: number): void {
  const s = g.state;
  if (s.action?.type !== 'contemplate') return;
  const id = s.action.daoId;
  const d = s.daos[id];
  if (d.confusionSec > 0 || d.level >= MAX_DAO_LEVEL) return;
  gainInsight(g, id, contemplationRate(g) * dt);

  const luck = effectiveLuck(s, g.mods());
  if (!d.epiphany && chance(s.rng, EPIPHANY_BASE_CHANCE_PER_SEC * (luck / 50) * dt)) grantEpiphany(g, id);
}
