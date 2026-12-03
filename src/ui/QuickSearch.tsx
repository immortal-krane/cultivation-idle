import { useEffect, useState } from 'react';
import { isUnlocked } from '../engine/systems/tutorial';
import { Modal } from './components';
import { forgetTypedSearch, typedSearch } from './typedSearch';
import { recentFor, searchHits, type Hit } from './quickSearchData';
import { PAGE_SHORTCUTS } from './shortcuts';
import { quickActions, type QuickAction } from './quickActions';
import { useGame } from './useGame';

/**
 * Quick search (the roadmap; Ctrl+K, or the search button in the top bar): a page, something in
 * your codex, a recipe you can make, a beast you have slain or a region, by name, and straight
 * there. Only what you have found or opened: it is a way around the game, not a list of spoilers.
 */
export function QuickSearch({ onGo, onClose }: { onGo: (page: string, focus?: string) => void; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  // What was typed into the box that stood in while this was fetched (ui/LazyWait.tsx), carried on.
  const [q, setQ] = useState(typedSearch);
  useEffect(() => forgetTypedSearch, []);
  const [at, setAt] = useState(0);
  const query = q.trim().toLowerCase();

  const hits = query ? searchHits(s, query) : [];
  // An empty search offers where you went lately (roadmap stage 52). Recents are kept on the device,
  // not the character, so each is checked again against this one: a fresh cultivator is not shown
  // what an advanced one found.
  const recent = query ? [] : recentFor(s, recentHits());
  const actions = quickActions(game, query);
  const found = query ? hits.slice(0, 30) : recent;
  // What can be done comes first, then where to go.
  const shown: (Hit | QuickAction)[] = [...actions, ...found];
  const pick = (h: Hit | QuickAction | undefined) => {
    if (!h) return;
    if ('run' in h) {
      const page = h.run(game);
      if (page) onGo(page);
      onClose();
      return;
    }
    rememberHit(h);
    onGo(h.page, h.focus);
    onClose();
  };

  return (
    <Modal title="Quick search" onClose={onClose}>
      <input
        type="search"
        autoFocus
        // And again if focus is moved off it as the dialog settles (useDialogFocus): the box is the
        // whole point of this dialog, so it, not the ✕ before it, is where the caret belongs.
        data-autofocus
        // The caret after what was carried over, so typing goes on where it stopped.
        onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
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
            <span className="faint text-xs">{'run' in h ? 'Do' : h.kind}</span>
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
