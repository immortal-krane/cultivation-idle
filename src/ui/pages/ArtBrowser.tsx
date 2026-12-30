import { artFitsPath } from '../../engine/systems/sixPaths';
import { useState, type ComponentType } from 'react';
import { masteryTier, masteryUses } from '../../engine/systems/combat';
import { MASTERY_TIERS } from '../../data/combat';
import { PATHS, TECHNIQUE_LIST } from '../../data/combat';
import { gradeForRealm } from '../../data/grades';
import { REALMS } from '../../data/realms';
import { ROLE_ORDER, ROLES, roleOf, type TechniqueRole } from '../../data/techniqueFamilies';
import type { PathId, TechniqueDef } from '../../data/types';
import type { GameState } from '../../engine/state';
import { GradeTag } from '../components';
import { peekFocus } from '../focus';
import { useGame } from '../useGame';

/**
 * Every martial art, by realm, path and role (the technique overhaul, release 6, 2026-11-12). It was
 * one fold per path holding up to 110 cards in list order, with no way to ask "what opens next?".
 */

const SHOW = [
  ['all', 'Everything'],
  ['learned', 'Comprehended'],
  ['belt', 'On a belt'],
  ['now', 'Open to you now'],
  ['next', 'At your next realm'],
  // Arts a little practice from their next mastery (roadmap stage 52).
  ['close', 'Close to next mastery'],
] as const;
type Show = (typeof SHOW)[number][0];

const learnedOf = (s: GameState, t: TechniqueDef) => s.player.learnedTechniques.includes(t.id);
const beltedOf = (s: GameState, t: TechniqueDef) =>
  (s.player.loadouts?.[t.path] ?? []).includes(t.id) || (artFitsPath(t, s.player.activePath) && s.player.loadout.includes(t.id));

function shows(s: GameState, t: TechniqueDef, show: Show): boolean {
  const realm = t.realm ?? 0;
  switch (show) {
    case 'all':
      return true;
    case 'learned':
      return learnedOf(s, t);
    case 'belt':
      return beltedOf(s, t);
    case 'now':
      return !learnedOf(s, t) && realm <= s.player.realm;
    case 'next':
      return realm === s.player.realm + 1;
    case 'close': {
      if (!learnedOf(s, t)) return false;
      const tier = masteryTier(s, t.id);
      const next = MASTERY_TIERS[tier + 1];
      if (!next) return false;
      const from = MASTERY_TIERS[tier].uses;
      return (masteryUses(s, t.id) - from) / Math.max(1, next.uses - from) >= 0.75;
    }
  }
}

// The filters you last used are kept on this device (roadmap stage 52), so the list opens as you left it.
const FILTER_KEY = 'ascendant-dao:art-filters';
function savedFilters(): { path?: string; role?: string; show?: string } {
  try {
    return JSON.parse(localStorage.getItem(FILTER_KEY) ?? '{}') as { path?: string; role?: string; show?: string };
  } catch {
    return {};
  }
}
function saveFilters(f: { path: string; role: string; show: string }): void {
  try {
    localStorage.setItem(FILTER_KEY, JSON.stringify(f));
  } catch {
    // Private windows refuse storage; the filters are simply not kept.
  }
}

// Family chapters are assigned by realm, path level and then original list order.
export function byArtProgression(a: TechniqueDef, b: TechniqueDef) {
  return (a.realm ?? 0) - (b.realm ?? 0) || a.pathLevel - b.pathLevel;
}

export function ArtBrowser({ order, Card }: { order: PathId[]; Card: ComponentType<{ t: TechniqueDef }> }) {
  const s = useGame().state;
  const saved = savedFilters();
  const [path, setPathState] = useState<PathId | 'all'>(saved.path === 'all' || (saved.path && saved.path in PATHS) ? (saved.path as PathId | 'all') : s.player.activePath);
  const [role, setRoleState] = useState<TechniqueRole | 'all'>(saved.role === 'all' || (saved.role && saved.role in ROLES) ? (saved.role as TechniqueRole | 'all') : 'all');
  const [show, setShowState] = useState<Show>(SHOW.some(([id]) => id === saved.show) ? (saved.show as Show) : 'all');
  const setPath = (v: PathId | 'all') => (setPathState(v), saveFilters({ path: v, role, show }));
  const setRole = (v: TechniqueRole | 'all') => (setRoleState(v), saveFilters({ path, role: v, show }));
  const setShow = (v: Show) => (setShowState(v), saveFilters({ path, role, show: v }));
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const arts = TECHNIQUE_LIST.filter(
    (t) =>
      (path === 'all' || artFitsPath(t, path)) &&
      (role === 'all' || roleOf(t) === role) &&
      shows(s, t, show) &&
      // Only a name you can read is searched: an art not yet comprehended shows as ???.
      (!q || (learnedOf(s, t) && t.name.toLowerCase().includes(q))),
  );
  const byRealm = new Map<number, TechniqueDef[]>();
  for (const t of arts) byRealm.set(t.realm ?? 0, [...(byRealm.get(t.realm ?? 0) ?? []), t]);
  const realms = [...byRealm.keys()].sort((a, b) => a - b);
  const pathOrder = new Map(order.map((p, i) => [p, i]));

  return (
    <div className="col" style={{ gap: 8 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 12 }}>
        <label className="col text-sm" style={{ gap: 4 }}>
          <span className="muted">Path</span>
          <select aria-label="Path" value={path} onChange={(e) => setPath(e.target.value as PathId | 'all')}>
            <option value="all">Every path</option>
            {order.map((id) => (
              <option key={id} value={id}>
                {PATHS[id].name}
                {id === s.player.activePath ? ' (yours)' : ''}
              </option>
            ))}
          </select>
        </label>
        <label className="col text-sm" style={{ gap: 4 }}>
          <span className="muted">Role</span>
          <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value as TechniqueRole | 'all')}>
            <option value="all">Every role</option>
            {ROLE_ORDER.map((r) => (
              <option key={r} value={r}>
                {ROLES[r].plural}
              </option>
            ))}
          </select>
        </label>
        <label className="col text-sm" style={{ gap: 4 }}>
          <span className="muted">Show</span>
          <select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value as Show)}>
            {SHOW.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="col text-sm" style={{ gap: 4 }}>
          <span className="muted">Name</span>
          <input type="search" aria-label="Name" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      {role !== 'all' && <div className="faint text-xs">{ROLES[role].line} Each role on a path is a family: a new art in it starts with half the mastery of the best earlier one you have practised.</div>}
      {realms.length === 0 && <span className="muted text-sm">No art fits all of these.</span>}
      {realms.map((realm) => (
        <RealmFold
          key={`${realm}-${path}-${role}-${show}-${q}`}
          realm={realm}
          here={realm === s.player.realm}
          arts={byRealm.get(realm)!.sort((a, b) => (pathOrder.get(a.path) ?? 0) - (pathOrder.get(b.path) ?? 0) || byArtProgression(a, b))}
          known={byRealm.get(realm)!.filter((t) => learnedOf(s, t)).length}
          Card={Card}
        />
      ))}
    </div>
  );
}

/** One realm's arts. Closed to begin with, and its cards drawn only once it is opened: there are over a thousand. */
function RealmFold({ realm, here, arts, known, Card }: { realm: number; here: boolean; arts: TechniqueDef[]; known: number; Card: ComponentType<{ t: TechniqueDef }> }) {
  // Its cards are drawn at once when the page was asked to find one of its arts (Back from where it is
  // taught), so the card is there to be found: the focus request (ui/focus.ts) then opens this fold.
  // It never opens itself (ui/folds.test.ts).
  const [drawn, setDrawn] = useState(() => arts.some((t) => peekFocus() === `art:${t.id}`));
  return (
    <details className="art-fold" onToggle={(e) => setDrawn((e.target as HTMLDetailsElement).open)}>
      <summary className="muted">
        {REALMS[realm].name} <GradeTag grade={gradeForRealm(realm)} />
        {here && <span className="fold-here"> your realm</span>}
        <span className="faint text-xs">
          {' '}
          · {arts.length} {arts.length === 1 ? 'art' : 'arts'}, {known} comprehended
        </span>
      </summary>
      {drawn && <div className="grid">{arts.map((t) => <Card key={t.id} t={t} />)}</div>}
    </details>
  );
}
