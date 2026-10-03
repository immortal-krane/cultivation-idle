import { createContext } from 'react';

/**
 * Whether a wiki page is being read inside the game (the Guide page) rather than on the website.
 * Inside the game there is no "start cultivating" to send anybody to: they are already playing.
 */
export const InGame = createContext(false);
