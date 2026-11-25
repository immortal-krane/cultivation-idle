import { TRIBULATION_RUNS } from '../engine/systems/tribulation';
import { pct } from './format';

/**
 * How the raw total becomes the final chance: nothing when they match, else the cap or floor that
 * moved it ("108% before cap · 95% final chance").
 */
export function capLine(preview: { chance: number; raw: number; cap: number }): string | null {
  const r = Math.round(preview.raw * 1000) / 1000;
  const c = Math.round(preview.chance * 1000) / 1000;
  if (r === c) return null;
  const word = r > c ? 'cap' : 'floor';
  return `${pct(preview.raw)} before ${word} · ${pct(preview.chance)} final chance`;
}

/** What a ticked pill adds to the final chance now, in whole points; null when it adds what it says. */
export function pillCapNote(nominal: number, withPill: number, without: number, cap: number): string | null {
  const gained = Math.round((withPill - without) * 100);
  if (gained >= Math.round(nominal * 100)) return null;
  if (gained <= 0) return `+0 points now: already at the ${pct(cap)} cap`;
  return `+${gained} ${gained === 1 ? 'point' : 'points'} now: the ${pct(cap)} cap`;
}

/**
 * A simulated survival rate, said as what was measured. Never 100% or 0% (a simulation is no
 * guarantee): the ends say all or none of the runs, and the rest keeps two places near them.
 */
export function simulatedOdds(p: number, runs = TRIBULATION_RUNS): string {
  const k = Math.round(p * runs);
  if (k >= runs) return `Survived all ${runs} simulations`;
  if (k <= 0) return `Survived none of ${runs} simulations`;
  const share = (k / runs) * 100;
  return `${share < 1 || share > 99 ? share.toFixed(2) : share.toFixed(0)}%`;
}

/**
 * A probability, as a player reads it before deciding. Whole percents in the middle, but never
 * "100%" for what can still fail or "0%" for what can still happen: 0.996 reads 99.6%, 0.004 reads
 * 0.4%. Only a true certainty or impossibility says 100% or 0%. For chances only: bonuses and
 * multipliers, which may pass 100%, keep `pct`.
 */
export function chancePct(p: number): string {
  if (!(p > 0)) return '0%';
  if (p >= 1) return '100%';
  const v = p * 100;
  const r = Math.round(v);
  if (r >= 1 && r <= 99) return `${r}%`;
  if (r < 1) return v < 0.1 ? 'under 0.1%' : `${(Math.ceil(v * 10) / 10).toFixed(1)}%`;
  return `${(Math.floor(v * 10) / 10).toFixed(1)}%`;
}
