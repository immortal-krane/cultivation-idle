import { createContext, useContext } from 'react';

/**
 * Go to a page from anywhere (the roadmap's "getting around the game"): a page key as the sidebar
 * knows it, `skill:<id>` for a profession. Provided by App; outside it, does nothing.
 */
export const GoContext = createContext<(key: string, focus?: string) => void>(() => {});

/** Go to a page, and with `focus` find a card on it (ui/focus.ts): `dao:<id>`, `recipe:<id>`, `beast:<id>`, `item:<id>`. */
export function useGo(): (key: string, focus?: string) => void {
  return useContext(GoContext);
}
