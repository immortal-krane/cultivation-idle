import { spendStones } from '../state';
import { ITEMS } from '../../data/items';
import {
  PURGE_CULTIVATION_LOSS_PCT,
  PURGE_PURITY_COST,
  purgeCost,
  RESISTANCE_DECAY_PER_DAY,
  resistanceLabel,
} from '../../data/resistance';
import { DAY_REAL_SEC } from '../../data/time';
import type { GameContext, GameState } from '../state';
import { amount } from '../numText';

// Pill resistance. See docs/SPEC.md (M13) §1.

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function resistanceOf(state: GameState, itemId: string): number {
  // A Moon Hare's dose answers to its whole pill's resistance (systems/inventory.ts, resistanceKey).
  return state.resistance.byPill[ITEMS[itemId]?.doseOf ?? itemId] ?? 0;
}

/** Every pill your body currently has an opinion about, worst first. */
export function resistedPills(state: GameState): { itemId: string; name: string; resistance: number; label: string }[] {
  return Object.entries(state.resistance.byPill)
    .filter(([, r]) => r > 0)
    .map(([itemId, resistance]) => ({
      itemId,
      name: ITEMS[itemId]?.name ?? itemId,
      resistance,
      label: resistanceLabel(resistance),
    }))
    .sort((a, b) => b.resistance - a.resistance);
}

/** Resistance fades while you leave a pill alone. Runs on the calendar, so time away counts. */
export function tickResistance(ctx: GameContext): void {
  const s = ctx.state;
  const today = dayIndex(s);
  if (s.resistance.lastDecayDay < 0) {
    s.resistance.lastDecayDay = today;
    return;
  }
  const days = today - s.resistance.lastDecayDay;
  if (days <= 0) return;
  s.resistance.lastDecayDay = today;

  let changed = false;
  for (const [id, value] of Object.entries(s.resistance.byPill)) {
    const next = Math.max(0, value - RESISTANCE_DECAY_PER_DAY * days);
    if (next === value) continue;
    changed = true;
    if (next <= 0) delete s.resistance.byPill[id];
    else s.resistance.byPill[id] = next;
  }
  if (changed) ctx.invalidate();
}

export function purgeBlocker(state: GameState): string | null {
  if (!resistedPills(state).length) return 'Your body answers every medicine you own. Nothing to purge.';
  if (state.spiritStones < purgeCost(state.player.realm)) {
    return `Needs ${amount(purgeCost(state.player.realm))} spirit stones of reagents.`;
  }
  return null;
}

/**
 * Drive the residue out. It clears every resistance at once and costs real progress, so it is a
 * decision rather than a maintenance chore.
 */
export function purge(ctx: GameContext): string | null {
  const s = ctx.state;
  if (purgeBlocker(s)) return null;
  const count = resistedPills(s).length;

  spendStones(s, purgeCost(s.player.realm), 'Purging pills');
  s.resistance.byPill = {};
  s.resistance.purges++;
  s.player.toxicity = 0;
  s.circulation.purity = Math.max(0, s.circulation.purity - PURGE_PURITY_COST);
  s.player.cultivation = Math.max(0, s.player.cultivation * (1 - PURGE_CULTIVATION_LOSS_PCT / 100));

  ctx.log('🩸 The purge runs its course. Your body is clean, and poorer for it.', 'warning');
  ctx.invalidate();
  return `Resistance to ${count} ${count === 1 ? 'medicine' : 'medicines'} is gone. You lost ${PURGE_CULTIVATION_LOSS_PCT}% of the qi in your current stage and ${PURGE_PURITY_COST} purity.`;
}

export { purgeCost };
