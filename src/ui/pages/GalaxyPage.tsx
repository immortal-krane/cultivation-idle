import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { nextWorldStep, worldName } from '../../engine/systems/worldGrowth';
import { ALL_DAO_ORDER, DAO_LEVEL_NAMES } from '../../data/daos';
import { MYRIAD_BONUS_EVERY, MYRIAD_BONUS_PCT, UNIVERSE_REALM } from '../../data/universe';
import { realmTitle } from '../../data/realms';
import { WORLD_LIT_LEVEL, WORLD_REGIONS } from '../../data/worlds';
import { myriadDaos, smallDaos } from '../../engine/systems/universe';
import { bestDaoLevel, mainWorldLit } from '../../engine/systems/worlds';
import { resumeBlocker, smallWorldKey, worldPassesGrowth, worldWork, type OfferingFilter } from '../../engine/systems/worldGrowth';
import { SANCTUARY, WORLD_STAGES } from '../../data/worldGrowth';
import { updateSettings, useSettings } from '../../platform/settings';
import { WORLDS, type WorldEntry } from '../../world3d/galaxy/catalogue';

/** A world's place in the galaxy's order, from its key (systems/worldGrowth.ts). */
const worldIndexOf = (key: string): number => {
  const main = ALL_DAO_ORDER.indexOf(key as never);
  if (main >= 0) return main;
  const n = key.startsWith('s') ? Number(key.slice(1)) : NaN;
  return Number.isInteger(n) && n >= 0 && n < WORLDS.length - ALL_DAO_ORDER.length ? ALL_DAO_ORDER.length + n : -1;
};
import { canDrawGalaxy, type GalaxyView } from '../../world3d/galaxy/view';
import { PageGlyph } from '../art/Art';
import { PageHeader } from '../components';
import { useGo } from '../go';
import { useFocusRequest } from '../focus';
import { useGame } from '../useGame';
import { WorldGrowthPanel, WorldsSummary } from './WorldGrowthPanel';
import { FirstWorldsIntro } from '../FoundationsThreeThousand'; // the Foundations audit, 8 Dec 2026
import { worldLitBy } from '../../engine/systems/foundationsThreeThousand';

const GalaxyScene = lazy(() => import('../../world3d/galaxy/GalaxyScene'));

/** How many rows of the collection show at first, and each time you ask for more. */
const PAGE_ROWS = 60;

type LitFilter = 'all' | 'lit' | 'unlit' | 'worked';
type KindFilter = 'all' | 'main' | 'small';
type SortBy = 'galaxy' | 'name' | 'region';

/**
 * The Three Thousand (roadmap stage 42, the owner's galaxy): every Dao a world in one galaxy, which
 * opens with the Dao page. Your own Daos light their worlds at Dao Seed; at Dao Ancestor the galaxy
 * becomes your universe and the small Daos' worlds light as its epochs form. Turn it, zoom it, pick a
 * region or a world, or find any of the three thousand in the list below, which is also how the page
 * reads without the galaxy (a screen reader, or a browser that cannot draw it).
 */
export function GalaxyPage() {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  const { lightWalk, reducedMotion, galaxyList, pinnedWorlds: devicePins } = useSettings();
  // Pins used to be kept on the device. Carry this device's into the save once, so they sync (Aaru).
  useEffect(() => {
    if (devicePins.length === 0) return;
    for (const k of devicePins) if (!game.state.legacy.pinnedWorlds.includes(k)) game.pinWorld(k, true);
    updateSettings({ pinnedWorlds: [] });
  }, [devicePins, game]);
  const pinnedWorlds = s.legacy.pinnedWorlds;
  const [view, setView] = useState<GalaxyView>({ level: 'galaxy' });
  // "List only" is kept once chosen, so the galaxy is not drawn again on every visit (Atyi).
  const [drawn, setDrawn] = useState(() => canDrawGalaxy() && !galaxyList);
  // The browser said it could draw and then would not (world3d/webgl.ts): the list alone, for this
  // visit only. Not kept as "List only", since a restart of the browser usually brings it back.
  const [refused, setRefused] = useState(false);
  const toggleDrawn = () => {
    updateSettings({ galaxyList: drawn });
    setDrawn(!drawn);
  };
  // Pinned worlds, the ones you are working on, first on the page (Aaru).
  const pinned = pinnedWorlds.map((k) => worldIndexOf(k)).filter((i) => i >= 0).map((i) => WORLDS[i]);
  const small = smallDaos(s);

  // Lit worlds, one byte each in the galaxy's order. Only ever grows (engine/systems/worlds.ts).
  const mainKey = WORLDS.filter((w) => w.daoId && mainWorldLit(s, w.daoId)).map((w) => w.index).join(',');
  const lit = useMemo(() => {
    const out = new Uint8Array(WORLDS.length);
    if (mainKey) for (const i of mainKey.split(',')) out[Number(i)] = 1;
    for (const w of WORLDS) if (w.small !== undefined && w.small < small) out[w.index] = 1;
    return out;
  }, [mainKey, small]);
  const litCount = useMemo(() => lit.reduce((a, b) => a + b, 0), [lit]);
  // How far each world has grown (release 3), and the ships out between them (release 4).
  const grownKey = JSON.stringify(Object.entries(s.legacy.worlds ?? {}).map(([k, d]) => [k, d.stage]));
  const grown = useMemo(() => {
    const out = new Uint8Array(WORLDS.length);
    for (const [k, stage] of JSON.parse(grownKey) as [string, number][]) {
      const i = worldIndexOf(k);
      if (i >= 0) out[i] = stage;
    }
    return out;
  }, [grownKey]);
  const shipsKey = JSON.stringify((s.legacy.expeditions ?? []).map((e) => [e.from, e.to, e.depart, e.back]));
  const ships = useMemo(
    () =>
      (JSON.parse(shipsKey) as [string, string, number, number][])
        .map(([from, to, depart, back]) => ({ from: worldIndexOf(from), to: worldIndexOf(to), depart, back }))
        .filter((x) => x.from >= 0 && x.to >= 0),
    [shipsKey],
  );
  const mainLit = mainKey ? mainKey.split(',').length : 0;
  const bonus = Math.floor(myriadDaos(s) / MYRIAD_BONUS_EVERY) * MYRIAD_BONUS_PCT;

  const pickWorld = (index: number) => setView({ level: 'world', index });
  // From further down the page (the list, the ledger): go to the world's own card, or the click seemed
  // to do nothing (a review: Dao of Infinity's card 821 pixels above the screen). To the card, not the
  // panel's top: on a phone the galaxy fills the screen above it, and the list's own scroll to the top
  // of the page then left the card at 953 pixels and its offering at 1,554 (a review, 2026-11-28).
  // A pick on the galaxy itself does not move the page, so looking around still works.
  const [brought, setBrought] = useState(0);
  const showWorld = (index: number) => {
    pickWorld(index);
    setBrought((n) => n + 1);
  };
  useEffect(() => {
    if (!brought) return;
    document.querySelector('[data-world-card]')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }, [brought, reducedMotion]);
  // Sent here for one world (the way back from finding it a steward): open it and go to its card.
  useFocusRequest((key) => {
    if (!key.startsWith('world:')) return;
    const i = worldIndexOf(key.slice('world:'.length));
    if (i >= 0) showWorld(i);
  });
  const pickRegion = (region: string) => setView({ level: 'region', region });
  const chosen = view.level === 'world' ? WORLDS[view.index] : null;
  const region = view.level === 'region' ? view.region : chosen?.region ?? null;

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="universe" size={32} />}
        title="The Three Thousand"
        subtitle="Every Dao there is, each a world in one galaxy. Yours light their worlds as you come to understand them, and they stay lit in every life."
      />
      {/* The first lit worlds, named from their Daos (the Foundations audit, 8 Dec 2026). */}
      <FirstWorldsIntro
        onWorld={(key) => {
          const i = worldIndexOf(key);
          if (i >= 0) showWorld(i);
        }}
      />

      <section className="panel col mb-4 galaxy-panel" style={{ gap: 8 }}>
        <div className="spread wrap" style={{ gap: 8 }}>
          <nav aria-label="Where you are in the galaxy" className="galaxy-crumbs">
            <button type="button" className="link-button" aria-current={view.level === 'galaxy' ? 'page' : undefined} onClick={() => setView({ level: 'galaxy' })}>
              The galaxy
            </button>
            {region && (
              <>
                <span aria-hidden="true"> › </span>
                <button type="button" className="link-button" aria-current={view.level === 'region' ? 'page' : undefined} onClick={() => pickRegion(region)}>
                  {region}
                </button>
              </>
            )}
            {chosen && (
              <>
                <span aria-hidden="true"> › </span>
                <span aria-current="page">{chosen.name}</span>
              </>
            )}
          </nav>
          {pinned.length > 0 && (
            <nav aria-label="Pinned worlds" className="row wrap" style={{ gap: 6 }}>
              <span className="text-sm muted">Pinned:</span>
              {pinned.map((w) => (
                <button key={w.index} type="button" className={`small ${chosen?.index === w.index ? 'primary' : ''}`} onClick={() => pickWorld(w.index)}>
                  📌 {w.name}
                </button>
              ))}
            </nav>
          )}
          <span className="text-sm">
            <strong>{litCount.toLocaleString()}</strong> of {WORLDS.length.toLocaleString()} worlds lit · {mainLit} of your own Daos, {small.toLocaleString()} small
          </span>
        </div>

        {drawn ? (
          <Suspense fallback={<div className="galaxy-stage galaxy-waiting">Gathering the stars…</div>}>
            <GalaxyScene lit={lit} grown={grown} ships={ships} view={view} onPickWorld={pickWorld} onPickRegion={pickRegion} onRefused={() => setRefused(true)} light={lightWalk} still={reducedMotion} />
          </Suspense>
        ) : null}
        <div className="row wrap faint text-xs" style={{ gap: 12 }}>
          {drawn && !refused && <span>Drag to turn, scroll or pinch to zoom, click a light to visit it, a name to go to its region.</span>}
          {canDrawGalaxy() && (
            <button type="button" className="small" onClick={toggleDrawn}>
              {drawn ? 'List only' : 'Show the galaxy'}
            </button>
          )}
        </div>

        {chosen ? <WorldCard world={chosen} lit={!!lit[chosen.index]} small={small} onRegion={pickRegion} go={go} /> : region ? <RegionCard region={region} lit={lit} onWorld={pickWorld} /> : null}

        <span className="muted text-sm">
          {small > 0
            ? `Your universe is filling with small Daos: every epoch formed, every realm past ${realmTitle(UNIVERSE_REALM)} and every Dao at Unity brings more. The Three Thousand give +${bonus}% to attack, vitality and cultivation.`
            : `Your own Daos light their worlds at ${DAO_LEVEL_NAMES[WORLD_LIT_LEVEL]}. The small Daos' worlds wait for a universe of your own, forged at ${realmTitle(UNIVERSE_REALM)}.`}
        </span>
      </section>

      <WorldsSummary
        onWorld={(key) => {
          const i = worldIndexOf(key);
          if (i < 0) return;
          showWorld(i);
        }}
      />
      <Collection lit={lit} onPick={showWorld} chosen={chosen?.index ?? null} />
    </div>
  );
}

function WorldCard({ world, lit, small, onRegion, go }: { world: WorldEntry; lit: boolean; small: number; onRegion: (r: string) => void; go: (key: string, focus?: string) => void }) {
  const game = useGame();
  const s = game.state;
  const level = world.daoId ? bestDaoLevel(s, world.daoId) : 0;
  const key = world.daoId ?? smallWorldKey(world.small ?? 0);
  const isPinned = s.legacy.pinnedWorlds.includes(key);
  return (
    <div className={`card col world-card ${lit ? 'active' : ''}`} style={{ gap: 4 }} aria-live="polite" data-world-card="">
      <div className="spread">
        <strong>{world.name}</strong>
        <span className={`text-sm ${lit ? 'jade' : 'muted'}`}>{lit ? 'Lit' : 'Not yet lit'}</span>
      </div>
      <span className="muted text-sm">
        {world.daoId ? 'One of the great Daos' : 'A small Dao'} of the region of {world.region}.
      </span>
      <span className="text-sm">
        {world.daoId
          ? lit
            ? `${worldLitBy(s, world.daoId) ?? `Lit since you reached ${DAO_LEVEL_NAMES[WORLD_LIT_LEVEL]} in it.`} Your best: ${DAO_LEVEL_NAMES[level]}.` /* the Foundations audit, 8 Dec 2026 */
            : `Lights when you reach ${DAO_LEVEL_NAMES[WORLD_LIT_LEVEL]} in it, in any life. Your best so far: ${DAO_LEVEL_NAMES[level]}.`
          : lit
            ? 'Arrived as your universe formed.'
            : small > 0
              ? (world.small ?? 0) === small
                ? 'The next small Dao to arrive as your universe goes on forming.'
                : `Arrives as your universe goes on forming, after ${((world.small ?? 0) - small).toLocaleString()} more small Daos.`
              : `Arrives once you forge a universe of your own, at ${realmTitle(UNIVERSE_REALM)}.`}
      </span>
      {lit && <WorldGrowthPanel world={world} />}
      <div className="row wrap" style={{ gap: 6 }}>
        <button type="button" className="small" onClick={() => onRegion(world.region)}>
          Back to {world.region}
        </button>
        <button type="button" className="small" aria-pressed={isPinned} onClick={() => game.pinWorld(key, !isPinned)}>
          {isPinned ? 'Unpin' : '📌 Pin this world'}
        </button>
        {world.daoId && (
          <button type="button" className="small" onClick={() => go('dao', `dao:${world.daoId}`)}>
            Open on the Dao page
          </button>
        )}
      </div>
    </div>
  );
}

function RegionCard({ region, lit, onWorld }: { region: string; lit: Uint8Array; onWorld: (i: number) => void }) {
  const worlds = WORLDS.filter((w) => w.region === region);
  const lights = worlds.filter((w) => lit[w.index]).length;
  const great = worlds.filter((w) => w.daoId);
  return (
    <div className="card col" style={{ gap: 6 }}>
      <div className="spread">
        <strong>{region}</strong>
        <span className="text-sm muted">
          {lights} of {worlds.length} lit
        </span>
      </div>
      {great.length > 0 && (
        <>
          <span className="muted text-sm">The great Daos here:</span>
          <div className="row wrap" style={{ gap: 6 }}>
            {great.map((w) => (
              <button key={w.index} type="button" className={`small ${lit[w.index] ? 'primary' : ''}`} onClick={() => onWorld(w.index)}>
                {w.name}
              </button>
            ))}
          </div>
        </>
      )}
      {great.length === 0 && <span className="muted text-sm">No great Dao stands here: only small ones, and what lies past them.</span>}
    </div>
  );
}

/** The list's search, filters, order and length, kept in memory across visits (not across reloads). */
const keptList: Record<string, unknown> = {};
function useKeptList<T>(key: string, start: T): [T, (v: T | ((was: T) => T)) => void] {
  const [v, setV] = useState<T>(() => (key in keptList ? (keptList[key] as T) : start));
  // Kept after the state settles, never inside the update, which React may run twice.
  useEffect(() => {
    keptList[key] = v;
  }, [key, v]);
  return [v, setV];
}

/** All three thousand, to search, sort and filter; picking one flies the galaxy to it. */
function Collection({ lit, onPick, chosen = null }: { lit: Uint8Array; onPick: (i: number) => void; chosen?: number | null }) {
  const game = useGame();
  const s = game.state;
  // What you have done in each world, from the save: the Worked on filter and each row's progress.
  const keyOf = (w: WorldEntry) => w.daoId ?? smallWorldKey(w.small ?? 0);
  // Read fresh each render: only lit worlds are asked, and a tended world's progress moves.
  const worked = new Map<number, ReturnType<typeof worldWork>>();
  for (const w of WORLDS) {
    if (!lit[w.index]) continue;
    const work = worldWork(s, keyOf(w));
    if (work.worked) worked.set(w.index, work);
  }
  // Tending marked in the key too, so a world taken up or let go moves to its place in the list.
  const workedIds = [...worked.entries()].map(([i, w]) => `${i}${w.tending || w.steward ? 't' : ''}`).join(',');
  // Kept while the page is closed, for this visit to the game: back from a Dao's page, the list is as you left it.
  const [query, setQuery] = useKeptList('query', '');
  const [litFilter, setLit] = useKeptList<LitFilter>('lit', 'all');
  const [kind, setKind] = useKeptList<KindFilter>('kind', 'all');
  const [region, setRegion] = useKeptList('region', '');
  const [stage, setStage] = useKeptList('stage', '');
  const [offering, setOffering] = useKeptList<OfferingFilter>('offering', 'any');
  const [sort, setSort] = useKeptList<SortBy>('sort', 'galaxy');
  const [shown, setShown] = useKeptList('shown', PAGE_ROWS);
  const narrowed = (litFilter !== 'all' ? 1 : 0) + (kind !== 'all' ? 1 : 0) + (region ? 1 : 0) + (stage ? 1 : 0) + (offering !== 'any' ? 1 : 0) + (sort !== 'galaxy' ? 1 : 0);
  const reset = () => {
    setQuery('');
    setLit('all');
    setKind('all');
    setRegion('');
    setStage('');
    setOffering('any');
    setSort('galaxy');
    setShown(PAGE_ROWS);
  };
  const q = useDeferredValue(query.trim().toLowerCase());
  // Stage, offering and realm change under an open list: the two growth filters are reckoned again.
  const growthKey = `${s.player.realm}${JSON.stringify(Object.entries(s.legacy.worlds ?? {}).map(([k, d]) => [k, d.stage, d.paid]))}`;
  const rows = useMemo(() => {
    const list = WORLDS.filter(
      (w) =>
        (!q || w.name.toLowerCase().includes(q) || w.region.toLowerCase().includes(q)) &&
        (litFilter === 'all' || (litFilter === 'worked' ? worked.has(w.index) : (litFilter === 'lit') === !!lit[w.index])) &&
        (kind === 'all' || (kind === 'main') === !!w.daoId) &&
        (!region || w.region === region) &&
        worldPassesGrowth(s, keyOf(w), stage ? Number(stage) : null, offering),
    );
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'region') list.sort((a, b) => a.region.localeCompare(b.region) || a.index - b.index);
    // Worked on: the worlds being tended now (by you or a steward) come first, in the order chosen
    // (Blackshard, 2026-11-28: the list is checked to nudge the tended ones on).
    if (litFilter === 'worked') {
      const tended = (w: WorldEntry) => (worked.get(w.index)?.tending || worked.get(w.index)?.steward ? 0 : 1);
      list.sort((a, b) => tended(a) - tended(b));
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, litFilter, kind, region, stage, offering, sort, lit, workedIds, growthKey]);
  return (
    <section className="panel col" style={{ gap: 8 }} aria-labelledby="collection-title">
      <h2 className="h3" id="collection-title" style={{ margin: 0 }}>
        Every Dao
      </h2>
      <NextWorld />
      <div className="row wrap" style={{ gap: 8 }}>
        <label className="row stack-1 text-sm">
          Search
          <input type="search" aria-label="Search the Daos" placeholder="by name or region" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE_ROWS); }} />
        </label>
        {(narrowed > 0 || query) && (
          <button type="button" className="small" onClick={reset}>
            Clear{narrowed > 0 ? ` (${narrowed} filter${narrowed === 1 ? '' : 's'})` : ''}
          </button>
        )}
      </div>
      {/* The less used filters, folded; the summary says how many are set (the Daos page review, 2026-11-30). */}
      <details className="galaxy-filters">
        <summary className="text-sm" style={{ cursor: 'pointer' }}>
          Filters and order{narrowed > 0 ? <span className="jade"> · {narrowed} set</span> : null}
        </summary>
        <div className="row wrap mt-2" style={{ gap: 8 }}>
          <select aria-label="Lit or not" value={litFilter} onChange={(e) => { setLit(e.target.value as LitFilter); setShown(PAGE_ROWS); }}>
            <option value="all">Lit and not yet</option>
            <option value="lit">Lit</option>
            <option value="unlit">Not yet lit</option>
            <option value="worked">Worked on ({worked.size.toLocaleString()})</option>
          </select>
          <select aria-label="Great or small" value={kind} onChange={(e) => { setKind(e.target.value as KindFilter); setShown(PAGE_ROWS); }}>
            <option value="all">Great and small</option>
            <option value="main">The great Daos</option>
            <option value="small">The small Daos</option>
          </select>
          <select aria-label="Region" value={region} onChange={(e) => { setRegion(e.target.value); setShown(PAGE_ROWS); }}>
            <option value="">Every region</option>
            {WORLD_REGIONS.map((r) => (
              <option key={r.name} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
          <select aria-label="Stage" value={stage} onChange={(e) => { setStage(e.target.value); setShown(PAGE_ROWS); }}>
            <option value="">Every stage</option>
            {WORLD_STAGES.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
          <select aria-label="Offering" value={offering} onChange={(e) => { setOffering(e.target.value as OfferingFilter); setShown(PAGE_ROWS); }}>
            <option value="any">Any offering</option>
            <option value="needed">Offering still needed</option>
            <option value="made">Offering made</option>
          </select>
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as SortBy)}>
            <option value="galaxy">Galaxy order</option>
            <option value="name">By name</option>
            <option value="region">By region</option>
          </select>
        </div>
      </details>
      <span className="muted text-sm" aria-live="polite">
        {rows.length.toLocaleString()} {rows.length === 1 ? 'Dao' : 'Daos'}
      </span>
      <ul className="galaxy-list">
        {rows.slice(0, shown).map((w) => (
          <li key={w.index}>
            {/* The world open above, picked on the galaxy or here, is marked in the list too (the UI review, 2026-12-09). */}
            <button type="button" className={`galaxy-row${chosen === w.index ? ' active' : ''}`} aria-current={chosen === w.index ? 'true' : undefined} onClick={() => onPick(w.index)}>
              <span className={lit[w.index] ? 'jade' : 'muted'} aria-hidden="true">
                {lit[w.index] ? '●' : '○'}
              </span>
              <span className="galaxy-row-name">
                {w.daoId ? <strong>{w.name}</strong> : w.name}
                <span className="sr-only">{lit[w.index] ? ', lit' : ', not yet lit'}</span>
              </span>
              <span className="faint text-xs">{w.region}</span>
              {worked.has(w.index) && <WorkNote work={worked.get(w.index)!} />}
            </button>
            {worked.has(w.index) && <ResumeWorld worldKey={keyOf(w)} work={worked.get(w.index)!} />}
          </li>
        ))}
      </ul>
      {rows.length > shown && (
        <button type="button" className="small" onClick={() => setShown((n) => n + PAGE_ROWS * 4)}>
          Show more ({(rows.length - shown).toLocaleString()} left)
        </button>
      )}
    </section>
  );
}

/** A world's progress, on its row: its step, how far toward the next, and who tends it. */
function WorkNote({ work }: { work: ReturnType<typeof worldWork> }) {
  const pct = work.need > 0 ? Math.min(100, Math.floor((work.done / work.need) * 100)) : 100;
  return (
    <span className="faint text-xs">
      {WORLD_STAGES[work.stage]}
      {work.stage < WORLD_STAGES.length - 1 ? `, ${pct}% toward ${WORLD_STAGES[work.stage + 1]}` : ''}
      {work.tending ? ' · tending now' : work.steward ? ' · a steward tends it' : ''}
    </span>
  );
}

/** Take up tending a world again, straight from the list, or say why it cannot be. */
function ResumeWorld({ worldKey, work }: { worldKey: string; work: ReturnType<typeof worldWork> }) {
  const game = useGame();
  // A sanctuary has grown as far as a world grows: nothing to resume, and the row already says so.
  if (work.tending || work.stage >= SANCTUARY) return null;
  const blocked = resumeBlocker(game.state, worldKey);
  return (
    <button type="button" className="small" disabled={!!blocked} title={blocked ?? 'Tend this world now'} onClick={() => game.tendWorld(worldKey)}>
      {blocked ? `Resume: ${blocked.replace(/\.$/, '')}` : 'Resume tending'}
    </button>
  );
}

/**
 * The one world you can move forward now (roadmap stage 52), so a return after a day does not open a
 * row of worlds to find it: tend it, make its offering, or what it is still short of.
 */
function NextWorld() {
  const game = useGame();
  const s = game.state;
  const next = nextWorldStep(s);
  if (!next) return null;
  const dev = s.legacy.worlds[next.key];
  return (
    <div className="row wrap text-sm" style={{ gap: 6 }}>
      <span className="muted">Next to move forward:</span>
      <strong>{worldName(next.key)}</strong>
      <span className={next.kind === 'short' ? 'faint text-xs' : 'text-xs'}>{next.text}</span>
      {next.kind === 'tend' && (
        <button className="small primary" onClick={() => game.tendWorld(next.key)}>
          Tend it
        </button>
      )}
      {next.kind === 'offer' && dev && (
        <button className="small primary" onClick={() => game.offerToWorld(next.key, dev.region)}>
          Make the offering
        </button>
      )}
    </div>
  );
}
