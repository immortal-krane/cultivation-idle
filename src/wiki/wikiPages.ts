import type { ReactNode } from 'react';
import { Cast } from './cast';
import { GettingStarted, Home } from './pages';
import { Systems } from './systems';
import { World } from './world';

/** A page of the wiki on ascendantdao.com (src/wiki/pages.tsx draws them; `npm run wiki` writes them). */
export interface WikiPage {
  /** Where it lives on the site, from the root: `wiki/getting-started`. */
  path: string;
  title: string;
  /** For search results and link previews. */
  description: string;
  body: () => ReactNode;
}

/** The wiki's pages. */
export const WIKI_PAGES: WikiPage[] = [
  {
    path: 'wiki',
    title: 'Ascendant Dao Wiki',
    description: 'A guide to Ascendant Dao, the xianxia cultivation idle game.',
    body: Home,
  },
  {
    path: 'wiki/getting-started',
    title: 'Getting started',
    description: 'A beginner’s guide to Ascendant Dao: spirit roots, cultivation manuals, your first breakthroughs, and what opens as you climb.',
    body: GettingStarted,
  },
  {
    path: 'wiki/systems',
    title: 'Systems',
    description: 'How Ascendant Dao works: every realm, cultivation and its paces, closed-door seclusion, the Daos, professions and the great sects.',
    body: Systems,
  },
  {
    path: 'wiki/world',
    title: 'The world',
    description: 'Every region of Ascendant Dao: its town and sect, the road there, the beasts, the goods found only there, and its landmarks.',
    body: World,
  },
  {
    path: 'wiki/cast',
    title: 'The cast',
    description: 'The rivals and wanderers of Ascendant Dao: who they are, where to look for them, and the gifts they treasure.',
    body: Cast,
  },
];
