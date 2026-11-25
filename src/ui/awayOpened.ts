import { useSyncExternalStore } from 'react';

// Whether the player asked to read a quiet absence's full report (ui/AwayHeadline.tsx, AwayNote).

let opened = false;
const listeners = new Set<() => void>();
export const setAwayOpened = (v: boolean) => {
  opened = v;
  listeners.forEach((l) => l());
};
/** Whether the player asked to read a quiet absence's full report. */
export function useAwayOpened(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => opened,
  );
}

/** The report was read and closed: the next quiet absence starts as a line again. */
export function forgetAwayOpened(): void {
  setAwayOpened(false);
}
