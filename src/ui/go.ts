import { createContext, useContext } from 'react';

/**
 * Go to a page from anywhere (the roadmap's "getting around the game"): a page key as the sidebar
 * knows it, `skill:<id>` for a profession. Provided by App; outside it, does nothing.
 */
export const GoContext = createContext<(key: string) => void>(() => {});

export function useGo(): (key: string) => void {
  return useContext(GoContext);
}
