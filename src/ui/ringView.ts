import { useSyncExternalStore } from 'react';

// How the Storage Ring was left (the interface redesign, 2026-11-24): the filter, the search, the item
// chosen and its grade, and whether a phone had it open. Going from the ring to where an item comes
// from and back used to forget all of it and land on "All" with nothing chosen. Kept in memory only,
// as the way back from a shortage is (returnTrip.ts): a reload starts the ring fresh.

export interface RingView {
  filter: string;
  /** One effect the items shown must have (ui/itemEffects.ts), or '' for any. */
  effect: string;
  search: string;
  selected: string | null;
  grade: string | null;
  /** A phone shows the chosen item as a sheet over the ring; whether it was open. */
  sheet: boolean;
}

const FRESH: RingView = { filter: 'all', effect: '', search: '', selected: null, grade: null, sheet: false };

let view: RingView = FRESH;
const listeners = new Set<() => void>();

export function setRingView(patch: Partial<RingView>): void {
  view = { ...view, ...patch };
  listeners.forEach((l) => l());
}

export function useRingView(): RingView {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => view,
  );
}

/** For tests: the ring as a new session finds it. */
export function resetRingView(): void {
  view = FRESH;
  listeners.forEach((l) => l());
}
