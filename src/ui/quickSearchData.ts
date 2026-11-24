import { ITEMS } from '../data/items';
import { MONSTERS, REGIONS } from '../data/combat';
import { ALL_MAP_REGIONS } from '../data/map';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { UNLOCKS } from '../data/unlocks';
import type { GameState } from '../engine/state';
import { regionName } from '../engine/systems/place';
import { isUnlocked } from '../engine/systems/tutorial';
import { recipeFound } from './recipeFound';

/**
 * The pages by name, for search: every page in the unlock registry (src/data/unlocks.ts), the
 * professions included, so a new page cannot go missing from search. It was a second list kept by
 * hand, and the Cultivator Overview was never added to it.
 */
export const PAGES: { key: string; name: string }[] = UNLOCKS.map((u) => ({ key: u.key, name: u.name }));

export interface Hit {
  key: string;
  label: string;
  kind: string;
  page: string;
  /** The card to find on that page (ui/focus.ts). */
  focus?: string;
}

/** Every place quick search can take this cultivator whose name `has` accepts: only what is open to them. */
function collectHits(s: GameState, has: (name: string) => boolean): Hit[] {
  const hits: Hit[] = [];
  for (const p of PAGES) if (isUnlocked(s, p.key) && has(p.name)) hits.push({ key: `page:${p.key}`, label: p.name, kind: 'Page', page: p.key });
  for (const id of Object.keys(s.codex.items)) {
    const def = ITEMS[id];
    if (!def || def.baseId || !has(def.name)) continue;
    // Both, when you hold it: the ring to use it, the codex to read where it comes from (Summer Leon).
    if (s.bank[id]) hits.push({ key: `item:${id}`, label: `${def.icon} ${def.name}`, kind: 'In your storage ring', page: 'bank', focus: `item:${id}` });
    hits.push({ key: `codex:${id}`, label: `${def.icon} ${def.name}`, kind: 'In the codex', page: 'codex', focus: `item:${id}` });
  }
  for (const a of Object.values(SKILL_ACTIONS)) {
    const page = `skill:${a.skill}`;
    // A recipe as the profession's page lists it: not lost, level reached, realm reached (recipeFound).
    if (isUnlocked(s, page) && recipeFound(s, a) && has(a.name)) hits.push({ key: `recipe:${a.id}`, label: a.name, kind: SKILLS[a.skill].name, page, focus: `recipe:${a.id}` });
  }
  if (isUnlocked(s, 'combat')) {
    for (const [id, m] of Object.entries(MONSTERS)) {
      if ((s.stats[`kill_${id}`] ?? 0) === 0 || !has(m.name)) continue;
      // Its own hunting ground, where its card is (ui/focus.ts).
      const region = REGIONS.find((r) => r.monsters.includes(id));
      hits.push({ key: `beast:${id}`, label: `${m.icon} ${m.name}`, kind: 'Beast', page: region ? `combat:${region.id}` : 'combat', focus: `beast:${id}` });
    }
  }
  if (isUnlocked(s, 'world')) {
    for (const r of ALL_MAP_REGIONS) if (s.map.visited.includes(r.id) && has(regionName(r.id))) hits.push({ key: `region:${r.id}`, label: regionName(r.id), kind: 'Region', page: `world:${r.id}` });
  }
  return hits;
}

/** What a search finds for this cultivator. */
export function searchHits(s: GameState, rawQuery: string): Hit[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  return collectHits(s, (name) => name.toLowerCase().includes(query));
}

/** The remembered places this cultivator may still be shown: each one found again among what is open to them. */
export function recentFor(s: GameState, stored: Hit[]): Hit[] {
  const open = new Map(collectHits(s, () => true).map((h) => [h.key, h]));
  const out: Hit[] = [];
  for (const h of stored) {
    const now = open.get(h.key);
    if (now) out.push(now);
  }
  return out;
}

