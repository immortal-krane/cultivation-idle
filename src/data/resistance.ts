// Pill resistance (抗药性). See docs/SPEC.md (M13) §1.
//
// The genre's rule: leaning on pills stops working. A body that has seen the same medicine a
// hundred times stops answering it, and the only cure is to stop, or to purge.
//
// Mechanically this turns "always take the best pill" into a rotation you have to manage, which is
// the difference between a menu and a decision.

/** Each dose of a given pill adds this much resistance to that pill. */
export const RESISTANCE_PER_DOSE = 6;

/** Resistance fades this fast while you leave the pill alone, per in-game day. */
export const RESISTANCE_DECAY_PER_DAY = 1.2;

/** Above this, the pill is doing nothing worth the toxicity. */
export const RESISTANCE_CAP = 90;

/**
 * How much of a pill's effect still lands. At zero resistance you get all of it; at the cap you
 * get a tenth, which is deliberately not zero: a desperate dose is still a dose.
 */
export function potency(resistance: number): number {
  const r = Math.max(0, Math.min(RESISTANCE_CAP, resistance));
  return Math.max(0.1, 1 - r / 100);
}

export function resistanceLabel(resistance: number): string {
  if (resistance < 15) return 'Your body still answers it';
  if (resistance < 40) return 'Beginning to dull';
  if (resistance < 70) return 'Badly dulled';
  return 'Your body barely notices it';
}

/**
 * A marrow purge empties resistance across the board at a real cost: it strips qi you built
 * alongside it, and muddies your purity. You do not purge casually.
 */
export const PURGE_PURITY_COST = 10;
export const PURGE_CULTIVATION_LOSS_PCT = 8;
export function purgeCost(realm: number): number {
  return Math.round(4_000 * Math.pow(3.2, realm));
}
