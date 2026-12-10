import { createContext } from 'react';

/**
 * Whether a wiki page is being read inside the game (the Guide page) rather than on the website.
 * Inside the game there is no "start cultivating" to send anybody to: they are already playing.
 */
export const InGame = createContext(false);

/**
 * Inside the game, a way from a guide step to the page it is about (the UI review, 2026-12-09), for
 * the pages already open to you. Null on the website, so the wiki never reaches into the game.
 */
export const GuideGo = createContext<{ go: (key: string) => void; open: (key: string) => boolean } | null>(null);
