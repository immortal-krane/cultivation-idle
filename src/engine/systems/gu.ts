import {
  apertureCapacity,
  apertureUsed,
  GU_BY_ID,
  GU_UNLOCK_TAMING_LEVEL,
  STARVE_DAYS,
  STARVING_POTENCY,
  type GuDef,
} from '../../data/gu';
import { ITEMS } from '../../data/items';
import { feedDaos } from './dao';
import { DAY_REAL_SEC } from '../../data/time';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState, GuInstance } from '../state';
import { haveForCost, payCost } from './inventory';
import { skillLevel } from './skills';

// Gu cultivation. See docs/SPEC.md (M15) §2.

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function guUnlocked(state: GameState): boolean {
  return skillLevel(state, 'beastTaming') >= GU_UNLOCK_TAMING_LEVEL;
}

export function guDef(inst: GuInstance): GuDef | undefined {
  return GU_BY_ID[inst.defId];
}

export function capacity(state: GameState): number {
  return apertureCapacity(state.player.realm, state.sense.tempered);
}

export function used(state: GameState): number {
  return apertureUsed(state.gu.held);
}

/** A starving Gu still works, badly. A dead one does nothing at all. */
export function potencyOf(inst: GuInstance): number {
  return inst.hungryDays > 0 ? STARVING_POTENCY : 1;
}

/** What the things living in your aperture are doing for you. */
export function guSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  return state.gu.held.map((inst) => {
    const def = guDef(inst)!;
    const p = potencyOf(inst);
    return {
      source: inst.hungryDays > 0 ? `${def.name} (starving)` : def.name,
      modifiers: def.modifiers.map((m) => ({ key: m.key, value: Math.round(m.value * p * 10) / 10 })),
    };
  });
}

export function refineBlocker(state: GameState, defId: string): string | null {
  const def = GU_BY_ID[defId];
  if (!def) return 'No such Gu.';
  if (!guUnlocked(state)) return `Gu refinement wants Beast Taming ${GU_UNLOCK_TAMING_LEVEL}.`;
  if (state.gu.held.some((g) => g.defId === defId)) return 'You already hold one. A second would only eat more.';
  if (skillLevel(state, 'beastTaming') < def.tamingLevel) {
    return `Beast Taming ${def.tamingLevel} required, or it eats you instead.`;
  }
  if (used(state) + def.rank > capacity(state)) {
    return `Your aperture has no room. It needs ${def.rank}, and ${capacity(state) - used(state)} is free.`;
  }
  if (state.spiritStones < def.refineCost) return `Needs ${def.refineCost.toLocaleString()} spirit stones.`;
  for (const i of def.refineInputs) {
    if (haveForCost(state, i.itemId) < i.qty) return `Needs ${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}.`;
  }
  return null;
}

export function refineGu(ctx: GameContext, defId: string): boolean {
  const s = ctx.state;
  if (refineBlocker(s, defId)) return false;
  const def = GU_BY_ID[defId];

  s.spiritStones -= def.refineCost;
  for (const i of def.refineInputs) payCost(s, i.itemId, i.qty);
  s.gu.held.push({ uid: s.gu.nextUid++, defId, hungryDays: 0, fedTotal: 0, refinedAt: s.lastUpdate });
  s.gu.refined++;
  ctx.log(`${def.icon} You refine a ${def.name}. It is alive, and it is already hungry.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Let one go. It does not survive being released, and that is the honest framing. */
export function releaseGu(ctx: GameContext, uid: number): void {
  const s = ctx.state;
  const inst = s.gu.held.find((g) => g.uid === uid);
  if (!inst) return;
  const def = guDef(inst);
  s.gu.held = s.gu.held.filter((g) => g.uid !== uid);
  ctx.log(`You let the ${def?.name ?? 'Gu'} go. It does not last long outside you.`, 'warning');
  ctx.invalidate();
}

export interface FeedReport {
  fed: string[];
  starving: string[];
  died: string[];
}

/**
 * Feed every Gu you hold, once per in-game day. Anything you cannot feed starves, weakens, and
 * eventually dies. This is the bill the whole system exists to send you.
 */
export function tickGu(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.gu.held.length) {
    s.gu.lastFedDay = dayIndex(s);
    return;
  }
  const today = dayIndex(s);
  if (s.gu.lastFedDay < 0) {
    s.gu.lastFedDay = today;
    return;
  }
  const days = Math.min(30, today - s.gu.lastFedDay);
  if (days <= 0) return;
  s.gu.lastFedDay = today;

  const report: FeedReport = { fed: [], starving: [], died: [] };

  for (let day = 0; day < days; day++) {
    for (const inst of [...s.gu.held]) {
      const def = guDef(inst);
      if (!def) continue;
      const need = def.upkeep;
      if (haveForCost(s, need.itemId) >= need.qty) {
        payCost(s, need.itemId, need.qty);
        inst.fedTotal += need.qty;
        feedDaos(ctx, ['gu'], 20 * (1 + s.player.realm));
        if (inst.hungryDays > 0) report.fed.push(def.name);
        inst.hungryDays = 0;
      } else {
        inst.hungryDays++;
        if (inst.hungryDays >= STARVE_DAYS) {
          s.gu.held = s.gu.held.filter((g) => g.uid !== inst.uid);
          s.gu.starved++;
          report.died.push(def.name);
        } else if (!report.starving.includes(def.name)) {
          report.starving.push(def.name);
        }
      }
    }
  }

  for (const name of new Set(report.died)) ctx.log(`💀 Your ${name} starved to death.`, 'danger');
  for (const name of new Set(report.starving)) {
    if (!report.died.includes(name)) ctx.log(`${name} is starving. Feed it or lose it.`, 'warning');
  }
  if (report.died.length || report.starving.length) ctx.invalidate();
}

/** How many days of food you actually have for each Gu, so the bill is visible in advance. */
export function daysOfFood(state: GameState, inst: GuInstance): number {
  const def = guDef(inst);
  if (!def) return 0;
  return Math.floor(haveForCost(state, def.upkeep.itemId) / def.upkeep.qty);
}

/** The whole daily bill, across everything you hold. */
export function dailyUpkeep(state: GameState): { itemId: string; qty: number; have: number }[] {
  const totals = new Map<string, number>();
  for (const inst of state.gu.held) {
    const def = guDef(inst);
    if (!def) continue;
    totals.set(def.upkeep.itemId, (totals.get(def.upkeep.itemId) ?? 0) + def.upkeep.qty);
  }
  return [...totals].map(([itemId, qty]) => ({ itemId, qty, have: haveForCost(state, itemId) }));
}
