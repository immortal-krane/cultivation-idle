import { MAX_REFINEMENT, REFINE_BONUS_PER_LEVEL, REFINE_CHANCE, REFINE_DROP_FROM, REFINING_STONE, refineCost } from '../../data/crafting';
import type { EquipSlot } from '../../data/types';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState, spendStones } from '../state';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';
import { skillLevel } from './skills';

// Refinement runes on equipment slots. See docs/SPEC.md (M2) §3.

export function refinementMult(state: GameState, slot: EquipSlot): number {
  return 1 + (state.refinement[slot] ?? 0) * REFINE_BONUS_PER_LEVEL;
}

export function refineChance(g: GameContext, slot: EquipSlot): number {
  const s = g.state;
  const level = s.refinement[slot];
  if (level >= MAX_REFINEMENT) return 0;
  const raw = REFINE_CHANCE[level] + skillLevel(s, 'forging') / 400 + (effectiveLuck(s, g.mods()) - 50) * 0.001;
  return Math.max(0.01, Math.min(0.99, raw));
}

export function canRefine(g: GameContext, slot: EquipSlot): { ok: boolean; reason?: string } {
  const s = g.state;
  const level = s.refinement[slot];
  if (level >= MAX_REFINEMENT) return { ok: false, reason: 'Fully refined' };
  const cost = refineCost(level);
  if (itemCount(s, REFINING_STONE) < cost.refiningStones) return { ok: false, reason: `Needs ${cost.refiningStones} Refining Stones` };
  if (s.spiritStones < cost.stones) return { ok: false, reason: `Needs ${cost.stones} spirit stones` };
  return { ok: true };
}

export function attemptRefine(g: GameContext, slot: EquipSlot): boolean | null {
  const s = g.state;
  if (!canRefine(g, slot).ok) return null;
  const level = s.refinement[slot];
  const cost = refineCost(level);
  const successChance = refineChance(g, slot);
  removeItem(s, REFINING_STONE, cost.refiningStones);
  spendStones(s, cost.stones, 'Refining gear');
  addStat(s, 'refineAttempts');

  if (nextFloat(s.rng) < successChance) {
    s.refinement[slot] = level + 1;
    g.log(`The runes take hold. Your ${slot} slot is refined to +${level + 1}.`, 'success');
    g.invalidate();
    return true;
  }
  if (level >= REFINE_DROP_FROM) {
    s.refinement[slot] = level - 1;
    g.log(`The runes crack! Your ${slot} slot falls back to +${level - 1}.`, 'danger');
    g.invalidate();
  } else {
    g.log(`The refinement fails, but the existing runes hold.`, 'warning');
  }
  return false;
}
