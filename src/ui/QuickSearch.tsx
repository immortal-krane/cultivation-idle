import { useState } from 'react';
import { ITEMS } from '../data/items';
import { MONSTERS, REGIONS } from '../data/combat';
import { ALL_MAP_REGIONS } from '../data/map';
import { SKILL_ACTIONS, SKILL_ORDER, SKILLS } from '../data/skills';
import { skillLevel } from '../engine/systems/skills';
import { regionName } from '../engine/systems/place';
import { knowsRecipe } from '../engine/systems/roads';
import { isUnlocked } from '../engine/systems/tutorial';
import { Modal } from './components';
import { PAGE_SHORTCUTS } from './shortcuts';
import { useGame } from './useGame';

/** The pages by name, for search. Professions are added from their own list. */
const PAGES: { key: string; name: string }[] = [
  { key: 'cultivation', name: 'Cultivation' },
  { key: 'meridians', name: 'Meridians' },
  { key: 'dao', name: 'Dao' },
  { key: 'galaxy', name: 'The Three Thousand' },
  { key: 'physique', name: 'Physique' },
  { key: 'gu', name: 'Gu Cultivation' },
  { key: 'seclusion', name: 'Seclusion' },
  { key: 'soul', name: 'Soul' },
  { key: 'character', name: 'Character' },
  { key: 'abode', name: 'Cave Abode' },
  { key: 'bank', name: 'Storage Ring' },
  { key: 'combat', name: 'Combat' },
  { key: 'techniques', name: 'Techniques' },
  { key: 'opportunities', name: 'Opportunities' },
  { key: 'treasures', name: 'Treasures' },
  { key: 'world', name: 'The World' },
  { key: 'sect', name: 'Sects' },
  { key: 'ownSect', name: 'My Sect' },
  { key: 'martial', name: 'Martial Stage' },
  { key: 'daoists', name: 'Fellow Daoists' },
  { key: 'companions', name: 'Dao Companion' },
  { key: 'lineage', name: 'Master & Disciples' },
  { key: 'clan', name: 'Clan' },
  { key: 'universe', name: 'Universe' },
  { key: 'legacy', name: 'Legacy' },
  { key: 'achievements', name: 'Achievements' },
  { key: 'codex', name: 'Codex' },
  { key: 'settings', name: 'Settings' },
  { key: 'guide', name: 'Guide' },
  ...SKILL_ORDER.map((id) => ({ key: `skill:${id}`, name: SKILLS[id].name })),
];

interface Hit {
  key: string;
  label: string;
  kind: string;
  page: string;
  /** The card to find on that page (ui/focus.ts). */
  focus?: string;
}

/**
 * Quick search (the roadmap; Ctrl+K, or the search button in the top bar): a page, something in
 * your codex, a recipe you can make, a beast you have slain or a region, by name, and straight
 * there. Only what you have found or opened: it is a way around the game, not a list of spoilers.
 */
export function QuickSearch({ onGo, onClose }: { onGo: (page: string, focus?: string) => void; onClose: () => void }) {
  const s = useGame().state;
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const query = q.trim().toLowerCase();

  const hits: Hit[] = [];
  if (query) {
    const has = (name: string) => name.toLowerCase().includes(query);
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
      // A lost recipe only once a torn page has taught it, as on the profession's page (SkillPage.tsx).
      if (a.lost && !knowsRecipe(s, a.id)) continue;
      if (isUnlocked(s, page) && skillLevel(s, a.skill) >= a.level && has(a.name)) hits.push({ key: `recipe:${a.id}`, label: a.name, kind: SKILLS[a.skill].name, page, focus: `recipe:${a.id}` });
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
  }
  // An empty search offers where you went lately (roadmap stage 52), still only what is open to you.
  const recent = query ? [] : recentHits().filter((h) => isUnlocked(s, h.page.split(':')[0] === 'skill' ? h.page : h.page.split(':')[0]));
  const shown = query ? hits.slice(0, 30) : recent;
  const pick = (h: Hit | undefined) => {
    if (!h) return;
    rememberHit(h);
    onGo(h.page, h.focus);
    onClose();
  };

  return (
    <Modal title="Quick search" onClose={onClose}>
      <input
        type="search"
        autoFocus
        aria-label="Search for a page, an item, a recipe, a beast or a region"
        placeholder="A page, an item, a recipe, a beast, a region…"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setAt(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setAt((i) => Math.min(shown.length - 1, i + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setAt((i) => Math.max(0, i - 1));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            pick(shown[at]);
          }
        }}
      />
      {query && shown.length === 0 && <span className="faint text-sm">Nothing you have found goes by that name.</span>}
      {!query && recent.length > 0 && <span className="faint text-xs">Lately</span>}
      <div className="col quick-results" role="listbox" aria-label={query ? 'Results' : 'Where you went lately'}>
        {shown.map((h, i) => (
          <button key={h.key} type="button" role="option" aria-selected={i === at} className={`quick-hit ${i === at ? 'active' : ''}`} onClick={() => pick(h)}>
            <span>{h.label}</span>
            <span className="faint text-xs">{h.kind}</span>
          </button>
        ))}
      </div>
      {!query && (
        <div className="col stack-1">
          <span className="faint text-xs">Keys: Ctrl+K opens this anywhere. Alt and a number goes straight to a page:</span>
          <span className="muted text-xs">
            {PAGE_SHORTCUTS.filter((p) => isUnlocked(s, p.page))
              .map((p) => `Alt+${p.key} ${p.name}`)
              .join(' · ')}
          </span>
        </div>
      )}
    </Modal>
  );
}

const RECENT_KEY = 'ascendant-dao:recent-search';
const RECENT_MAX = 6;

/** Where quick search last took you, newest first, on this device. */
function recentHits(): Hit[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as unknown;
    return Array.isArray(list) ? (list as Hit[]).filter((h) => h && typeof h.key === 'string' && typeof h.page === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

function rememberHit(h: Hit): void {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([h, ...recentHits().filter((x) => x.key !== h.key)].slice(0, RECENT_MAX)));
  } catch {
    // Private windows refuse storage; nothing is remembered.
  }
}
