import { useState } from 'react';

/**
 * A page's tabs, as the Treasures page has them: one part of a long page at a time, so the page is
 * not one endless scroll (the owner: "organize pages like the treasures"). The tab last open on each
 * page is remembered on this device, as a convenience.
 */
export function usePageTab<T extends string>(page: string, ids: readonly T[], fallback: T): [T, (t: T) => void] {
  const key = `ascendant-dao:tab:${page}`;
  const [tab, setTab] = useState<T>(() => {
    try {
      const v = localStorage.getItem(key) as T | null;
      return v && ids.includes(v) ? v : fallback;
    } catch {
      return fallback;
    }
  });
  const choose = (t: T) => {
    setTab(t);
    try {
      localStorage.setItem(key, t);
    } catch {
      // A private window refuses storage; the tab is just not remembered.
    }
  };
  return [ids.includes(tab) ? tab : fallback, choose];
}
