import { MAX_REFINEMENT, REFINE_BONUS_PER_LEVEL, REFINE_CHANCE, REFINE_DROP_FROM, REFINING_STONE, refineCost } from '../../data/crafting';
import { abilityExtra, abilityValue, atUnity } from './daoAbilities';
import { localDateKey } from './time';
import type { EquipSlot } from '../../data/types';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState, spendStones } from '../state';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';
import { skillLevel } from './skills';
import { amount } from '../numText';
import { wallClock } from '../clock';

// Refinement runes on equipment slots. See docs/SPEC.md (M2) §3.

export function refinementMult(state: GameState, slot: EquipSlot): number {
  return 1 + (state.refinement[slot] ?? 0) * REFINE_BONUS_PER_LEVEL;
}

export function refineChance(g: GameContext, slot: EquipSlot): number {
  const s = g.state;
  const level = s.refinement[slot];
  if (level >= MAX_REFINEMENT) return 0;
  const raw = REFINE_CHANCE[level] + skillLevel(s, 'forging') / 400 + (effectiveLuck(s, g.mods()) - 50) * 0.001 + abilityValue(s, 'forging') / 100;
  return Math.max(0.01, Math.min(0.99, raw));
}

/** What a rune asks, with The Earth's Blood. */
export function daoRefineCost(state: GameState, level: number): ReturnType<typeof refineCost> {
  const cost = refineCost(level);
  // The Earth's Heart: the first of the day is free.
  if (atUnity(state, 'magma') && state.daoPowers.magmaDay !== localDateKey(wallClock())) return { ...cost, stones: 0 };
  return { ...cost, stones: Math.round(cost.stones * (1 - abilityValue(state, 'magma') / 100)) };
}

export function canRefine(g: GameContext, slot: EquipSlot): { ok: boolean; reason?: string } {
  const s = g.state;
  if (!Object.hasOwn(s.refinement, slot)) return { ok: false, reason: 'No such slot' };
  const level = s.refinement[slot];
  if (level >= MAX_REFINEMENT) return { ok: false, reason: 'Fully refined' };
  const cost = daoRefineCost(s, level);
  if (itemCount(s, REFINING_STONE) < cost.refiningStones) return { ok: false, reason: `Needs ${cost.refiningStones} Refining Stones` };
  if (s.spiritStones < cost.stones) return { ok: false, reason: `Needs ${amount(cost.stones)} spirit stones` };
  return { ok: true };
}

export function attemptRefine(g: GameContext, slot: EquipSlot): boolean | null {
  const s = g.state;
  if (!canRefine(g, slot).ok) return null;
  const level = s.refinement[slot];
  const cost = daoRefineCost(s, level);
  const successChance = refineChance(g, slot);
  removeItem(s, REFINING_STONE, cost.refiningStones);
  spendStones(s, cost.stones, 'Refining gear');
  if (atUnity(s, 'magma')) s.daoPowers.magmaDay = localDateKey(wallClock());
  addStat(s, 'refineAttempts');

  if (nextFloat(s.rng) < successChance) {
    s.refinement[slot] = level + 1;
    g.log(`The runes take hold. Your ${slot} slot is refined to +${level + 1}.`, 'success');
    g.invalidate();
    return true;
  }
  // Beaten Into One: a failure may hold where it was.
  if (level >= REFINE_DROP_FROM && !atUnity(s, 'forging') && !(abilityExtra(s, 'forging') > 0 && nextFloat(s.rng) < abilityExtra(s, 'forging') / 100)) {
    s.refinement[slot] = level - 1;
    g.log(`The runes crack! Your ${slot} slot falls back to +${level - 1}.`, 'danger');
    g.invalidate();
  } else {
    g.log(`The refinement fails, but the existing runes hold.`, 'warning');
  }
  return false;
}
