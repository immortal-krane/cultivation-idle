import { createContext, useContext } from 'react';

/**
 * The key of the page being shown (App's `pageKey`: `world`, `skill:alchemy`), for the parts of a
 * page that dress themselves by it - the painting and the seal in its header - without every page
 * having to pass its own name down.
 */
export const PageKeyContext = createContext<string | null>(null);

export const usePageKey = () => useContext(PageKeyContext);
