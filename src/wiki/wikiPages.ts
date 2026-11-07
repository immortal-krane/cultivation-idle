import type { ReactNode } from 'react';
import { Cast } from './cast';
import { GettingStarted, Home } from './pages';
import { CombatGuide, CultivationGuide, DomainGuide, FortuneGuide, LegacyGuide, ProfessionsGuide, WorldGuide } from './byPage';
import { World } from './world';
import { Questions } from './questions';
import { Stats } from './stats';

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
    path: 'wiki/questions',
    title: 'Questions',
    description: 'The questions Ascendant Dao players ask most: taming beasts, techniques you cannot belt, meals, crafting experience, the Upper Lands and more.',
    body: Questions,
  },
  {
    path: 'wiki/stats',
    title: 'What every stat means',
    description: 'What every Ascendant Dao stat does: vitality, attack, accuracy, evasion, defence, crit, purity, stability, toxicity, Dao Heart, luck and karma.',
    body: Stats,
  },
  // The game, page by page (src/wiki/byPage.tsx): one for each group of the sidebar, in its order.
  {
    path: 'wiki/cultivation',
    title: 'Cultivation',
    description: 'Ascendant Dao’s cultivation pages: meditating and the realms, breakthrough grades, meridians, the Dao, physique, Gu, seclusion and your character.',
    body: CultivationGuide,
  },
  {
    path: 'wiki/domain',
    title: 'Your Domain',
    description: 'Your cave abode in Ascendant Dao: where it can stand, its rooms, and your storage ring.',
    body: DomainGuide,
  },
  {
    path: 'wiki/combat',
    title: 'Combat',
    description: 'Fighting in Ascendant Dao: the hunting grounds, dungeons, secret realms and world bosses, hunting by hand, and techniques.',
    body: CombatGuide,
  },
  {
    path: 'wiki/fortune',
    title: 'Fortune',
    description: 'Opportunities and Heaven and Earth treasures in Ascendant Dao.',
    body: FortuneGuide,
  },
  {
    path: 'wiki/the-world',
    title: 'The World',
    description: 'The map and its towns, the great sects and your own, the Martial Stage, Dao companions, and masters and disciples in Ascendant Dao.',
    body: WorldGuide,
  },
  {
    path: 'wiki/professions',
    title: 'Professions',
    description: 'Every profession in Ascendant Dao, from herb gathering to puppetry, and when each opens.',
    body: ProfessionsGuide,
  },
  {
    path: 'wiki/legacy',
    title: 'Legacy',
    description: 'What carries past death in Ascendant Dao: Dao Imprints and perks, achievements and titles, and the codex.',
    body: LegacyGuide,
  },
  {
    path: 'wiki/world',
    title: 'Regions',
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
