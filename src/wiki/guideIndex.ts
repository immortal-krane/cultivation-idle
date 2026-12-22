import { SKILL_ORDER } from '../data/skills';

/**
 * Where each page of the game is written up in the guide (src/wiki/byPage.tsx), kept apart from the
 * guide itself so a page's header can offer its Guide button without loading every word of it.
 */

/** The anchor of a page's section: `cultivation`, `skill-alchemy`. */
export function guideAnchor(key: string): string {
  return key.replace(':', '-');
}

/** Which wiki page holds each page's section. */
export const GUIDE_PAGE_OF: Partial<Record<string, string>> = {
  cultivation: 'wiki/cultivation',
  meridians: 'wiki/cultivation',
  soul: 'wiki/cultivation',
  dao: 'wiki/cultivation',
  galaxy: 'wiki/cultivation',
  physique: 'wiki/cultivation',
  gu: 'wiki/cultivation',
  seclusion: 'wiki/cultivation',
  character: 'wiki/cultivation',
  abode: 'wiki/domain',
  bank: 'wiki/domain',
  combat: 'wiki/combat',
  'getting-stronger': 'wiki/combat',
  techniques: 'wiki/combat',
  opportunities: 'wiki/fortune',
  treasures: 'wiki/fortune',
  world: 'wiki/the-world',
  sect: 'wiki/the-world',
  ownSect: 'wiki/the-world',
  clan: 'wiki/the-world',
  universe: 'wiki/legacy',
  martial: 'wiki/the-world',
  companions: 'wiki/the-world',
  daoists: 'wiki/the-world',
  lineage: 'wiki/the-world',
  legacy: 'wiki/legacy',
  achievements: 'wiki/legacy',
  codex: 'wiki/legacy',
  ...Object.fromEntries(SKILL_ORDER.map((id) => [`skill:${id}`, 'wiki/professions'])),
};
