import { useSyncExternalStore } from 'react';

// The way back from a shortage (the roadmap's stage 52): "Go" from a missing ingredient takes you to
// its source, and a bar says what you went for and takes you back to the same plan, the same amount,
// open where you left it. Kept in memory only: a reload forgets it, as it should.

/** A craft plan to put back as it was: which recipe, how many, and where it was being planned. */
export interface PlanRestore {
  actionId: string;
  mode: 'times' | 'until';
  qty: number;
  keep: number;
  /** The queue's recipe adder on the profession page, or the recipe's own card. */
  where: 'adder' | 'card';
}

export interface ReturnTrip {
  /** What you were doing, in a few words: "Healing Pill ×20". */
  label: string;
  /** Where Back goes, as `useGo` takes it, and the card to find there. Unset: Back only opens the queue. */
  page?: string;
  focus?: string;
  /** The item you went for, and how many you need to hold. */
  itemId: string;
  need: number;
  restore?: PlanRestore;
  /** Back opens the queue drawer too (a stuck job's row). */
  queue?: boolean;
}

let trip: ReturnTrip | null = null;
let pending: { restore: PlanRestore; at: number } | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function setReturnTrip(t: ReturnTrip | null): void {
  trip = t;
  emit();
}

export function useReturnTrip(): ReturnTrip | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => trip,
  );
}

/** Back was pressed: the plan waits for its page to take it. */
export function armRestore(restore: PlanRestore | undefined): void {
  pending = restore ? { restore, at: Date.now() } : null;
}

/**
 * The plan to put back, once, for this recipe in this place. Only just after Back: a plan nobody took
 * (Back to a page that was already open) is not put back later by surprise.
 */
export function takeRestore(where: PlanRestore['where'], actionId?: string): PlanRestore | null {
  if (!pending || Date.now() - pending.at > 3000) return null;
  const r = pending.restore;
  if (r.where !== where || (actionId !== undefined && r.actionId !== actionId)) return null;
  pending = null;
  return r;
}
