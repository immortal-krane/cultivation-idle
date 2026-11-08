// The Supporter Pack (2026-11-07): a one-time purchase that sells no power. What it opens is room
// (more character slots, presets, gear sets and queue jobs), a theme, and a mark on the ranking.
//
// Whether this player has it is the account's business, read from the server (platform/supporter.ts)
// and set here; the engine only asks how much room there is. Nothing in a save says so, so a save
// carries no purchase to another account, and editing one opens nothing.

let supporter = false;
const listeners = new Set<() => void>();

export function setSupporter(on: boolean): void {
  if (supporter === on) return;
  supporter = on;
  for (const fn of listeners) fn();
}

export function isSupporter(): boolean {
  return supporter;
}

export function subscribeSupporter(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** How much more room a supporter has, as a multiple of the usual. */
export const SUPPORTER_ROOM = 2;

/** A limit, doubled for a supporter. */
export function roomFor(base: number): number {
  return supporter ? base * SUPPORTER_ROOM : base;
}
