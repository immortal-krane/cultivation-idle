import { createContext, useContext } from 'react';

/**
 * The key of the page being shown (App's `pageKey`: `world`, `skill:alchemy`), for the parts of a
 * page that dress themselves by it - the painting and the seal in its header - without every page
 * having to pass its own name down.
 */
export const PageKeyContext = createContext<string | null>(null);

export const usePageKey = () => useContext(PageKeyContext);

/**
 * Opens the Guide at a page's own section (src/wiki/byPage.tsx), by the page's key: what the
 * Guide button in a page's header calls. Null where there is no way to get there (the wiki).
 */
export const OpenGuideContext = createContext<((key: string) => void) | null>(null);

export const useOpenGuide = () => useContext(OpenGuideContext);
