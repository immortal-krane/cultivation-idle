import { useDeferredValue, useSyncExternalStore } from 'react';
import { DAO_LEVEL_NAMES, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { contemplateBlocker, isDaoAtBottleneck } from '../../engine/systems/dao';
import { equippedDaos, findDaos, type DaoFilter as Filter } from '../daoFind';
import { useGo } from '../go';
import { useGame } from '../useGame';

/**
 * Find a Dao without knowing its category (the Daos page review, 2026-11-30): Equipped, In progress
 * and All, and a search, above the category tabs. Picking one opens its card where it lives.
 *
 * The three filters are the game's own rules. Equipped: its ability sits in one of your ability slots
 * (legacy.daoBuild), or it is the Dao you are contemplating. In progress: begun and not yet complete.
 * All: every Dao your realm has opened. The search and filter are kept while the page is closed, for
 * this visit to the game, so coming back from a Dao finds the list as you left it.
 */

let kept: { filter: Filter; query: string } = { filter: null, query: '' };
const listeners = new Set<() => void>();
const keep = (next: Partial<typeof kept>) => {
  kept = { ...kept, ...next };
  listeners.forEach((l) => l());
};
const useKept = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => kept,
  );

const FILTER_NAMES: Record<Exclude<Filter, null>, string> = { equipped: 'Equipped', progress: 'In progress', all: 'All Daos' };
const FILTERS: { id: Exclude<Filter, null>; name: string }[] = [
  { id: 'equipped', name: 'Equipped' },
  { id: 'progress', name: 'In progress' },
  { id: 'all', name: 'All Daos' },
];

/** How many the finder found, or what an empty result means. */
function foundWords(n: number, filter: Filter, q: string): string {
  if (n > 0) return `${n} ${n === 1 ? 'Dao' : 'Daos'}`;
  if (filter === 'equipped' && !q) return 'No Dao is equipped: set one in an ability slot below, or contemplate one.';
  const among = filter && filter !== 'all' ? ` among ${FILTER_NAMES[filter].toLowerCase()}` : '';
  return `No Dao ${q ? `named like “${q}”` : 'here'}${among}.`;
}

export function DaoFinder() {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  const { filter, query } = useKept();
  const q = useDeferredValue(query);
  const searching = !!filter || !!q.trim();
  const found = searching ? findDaos(s, filter ?? 'all', q) : [];
  const equipped = equippedDaos(s);
  const counts = { equipped: findDaos(s, 'equipped', '').length, progress: findDaos(s, 'progress', '').length, all: findDaos(s, 'all', '').length };
  return (
    <section className="panel col mb-4 dao-finder" style={{ gap: 8 }} aria-label="Find a Dao">
      <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
        <div className="segmented" role="group" aria-label="Show Daos">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={filter === f.id ? 'active' : ''} aria-pressed={filter === f.id} onClick={() => keep({ filter: filter === f.id ? null : f.id })}>
              {f.name} <span className="faint text-xs">{counts[f.id]}</span>
            </button>
          ))}
        </div>
        <input type="search" aria-label="Search the Daos by name" placeholder="Search by name" value={query} onChange={(e) => keep({ query: e.target.value })} style={{ minWidth: 0, flex: '1 1 10em' }} />
        {searching && (
          <button type="button" className="small" onClick={() => keep({ filter: null, query: '' })}>
            Clear
          </button>
        )}
      </div>
      {searching && (
        <>
          <span className="muted text-sm" aria-live="polite">
            {foundWords(found.length, filter, q.trim())}
          </span>
          <ul className="col dao-finder-list" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
            {found.map((id) => (
              <DaoRow key={id} id={id} equipped={equipped.has(id)} onOpen={() => go('dao', `dao:${id}`)} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** One Dao in the finder: its level, how far into the next, and what you can do with it now. */
function DaoRow({ id, equipped, onOpen }: { id: DaoId; equipped: boolean; onOpen: () => void }) {
  const game = useGame();
  const s = game.state;
  const d = s.daos[id];
  const dao = DAOS[id];
  const active = s.action?.type === 'contemplate' && s.action.daoId === id;
  const maxed = d.level >= MAX_DAO_LEVEL;
  const blocked = active ? null : contemplateBlocker(s, id);
  const bottleneck = isDaoAtBottleneck(s, id);
  return (
    <li className="card dao-finder-row">
      <button type="button" className="link-button dao-finder-name" onClick={onOpen} title="Open its card">
        <span aria-hidden="true">{dao.icon}</span> <strong>{dao.name}</strong>
      </button>
      <span className="text-sm">
        <span className="gold">{DAO_LEVEL_NAMES[d.level]}</span>
        <span className="muted"> · level {d.level}/{MAX_DAO_LEVEL}</span>
        {!maxed && <span className="muted"> · {d.percent.toFixed(1)}% toward {DAO_LEVEL_NAMES[d.level + 1]}</span>}
        {equipped && <span className="tag state-tag">{active ? 'Contemplating' : 'In a slot'}</span>}
      </span>
      <span className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
        {maxed ? (
          <span className="jade text-sm">Complete</span>
        ) : bottleneck ? (
          <button type="button" className="small primary" onClick={onOpen}>
            Break through
          </button>
        ) : (
          <button type="button" className={active ? 'small danger' : 'small primary'} disabled={!!blocked} onClick={() => (active ? game.stopAction() : game.contemplate(id))}>
            {active ? 'Stop' : 'Contemplate'}
          </button>
        )}
        {blocked && !maxed && !bottleneck && <span className="faint text-xs">{blocked}</span>}
      </span>
    </li>
  );
}
