// Seeded RNG (mulberry32). The seed lives in GameState so simulations are reproducible.

export interface RngState {
  seed: number;
}

export function nextFloat(rng: RngState): number {
  rng.seed = (rng.seed + 0x6d2b79f5) | 0;
  let t = rng.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(rng: RngState, min: number, max: number): number {
  return min + Math.floor(nextFloat(rng) * (max - min + 1));
}

export function randRange(rng: RngState, min: number, max: number): number {
  return min + nextFloat(rng) * (max - min);
}

export function chance(rng: RngState, p: number): boolean {
  return nextFloat(rng) < p;
}

export function weightedPick<T>(rng: RngState, entries: readonly T[], weight: (e: T) => number): T {
  const total = entries.reduce((sum, e) => sum + weight(e), 0);
  let roll = nextFloat(rng) * total;
  for (const e of entries) {
    roll -= weight(e);
    if (roll < 0) return e;
  }
  return entries[entries.length - 1];
}

/**
 * A fresh seed for a new world, for the caller to pick (the page, the session). The engine itself never
 * calls it in play: every roll after creation comes from `state.rng`, so a replay is exact.
 */
export function newSeed(): number {
  return (Math.random() * 0xffffffff) | 0;
}
