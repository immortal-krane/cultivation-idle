import type { DuelStats } from '../engine/systems/rivals';

// Helpers for src/ui/Power.tsx, kept apart so that file holds only components.

export type Side = Pick<DuelStats, 'maxHp' | 'attack' | 'accuracy' | 'evasion' | 'attackIntervalSec' | 'critChance'> & { defense: number };

/** How a fighter's power reads against yours: much weaker, even, much stronger. */
export function powerTone(theirs: number, mine: number): { className: string; word: string } {
  const r = theirs / Math.max(1, mine);
  if (r >= 1.5) return { className: 'danger-text', word: 'far stronger than you' };
  if (r >= 1.1) return { className: 'warning-text', word: 'stronger than you' };
  if (r > 0.9) return { className: 'gold', word: 'about your equal' };
  if (r > 0.6) return { className: 'jade', word: 'weaker than you' };
  return { className: 'jade', word: 'far weaker than you' };
}

/** A duel fighter as a side of the comparison. */
export const duelSide = (d: DuelStats): Side => ({ ...d, defense: d.defense.physical });
