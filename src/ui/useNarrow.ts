import { useSyncExternalStore } from 'react';

/** The phone layout's width (layout.css: 760px and under). */
const NARROW = '(max-width: 760px)';

function subscribe(onChange: () => void): () => void {
  const m = window.matchMedia?.(NARROW);
  m?.addEventListener('change', onChange);
  return () => m?.removeEventListener('change', onChange);
}

/** Whether the screen is a phone's width, kept current as the window changes. */
export function useNarrow(): boolean {
  return useSyncExternalStore(subscribe, () => !!window.matchMedia?.(NARROW).matches, () => false);
}
