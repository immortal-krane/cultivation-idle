import { TallyExchange } from '../TallyExchange';
import { ON_FOOT } from '../OnFootNotes'; // the Foundations audit, 8 Dec 2026
import { recentPlaces } from '../recentPlaces';
import { regionName as placeName } from '../../engine/systems/map';
import { lazy, useEffect, useState } from 'react';
import { isTravelling, regionName, travelDaysLeft, currentRegionId } from '../../engine/systems/map';
import { upkeepPerHour } from '../../engine/systems/formations';
import { here } from '../../engine/systems/settlement';
import { PageGlyph } from '../art/Art';
import { Modal, PageHeader, PageTabs } from '../components';
import { duration } from '../format';
import { INVASION_KINDS } from '../../data/invasions';
import { SETTLEMENT_BY_ID } from '../../data/settlements';
import { MAP_LAYER_NAME, mapLayerOf, REGION_MAP, REGION_MAP_BY_ID, type MapLayer } from '../../data/map';
import { BELOW_MAP } from '../../data/belowMap';
import { BEYOND_FROM, BEYOND_MAP } from '../../data/beyondMap';
import { foundTheGate } from '../../engine/systems/worldBelow';
import { BELOW_OPENS } from '../../data/worldBelow';
import { UPPER_MAP, UPPER_OPENS } from '../../data/upperMap';
import { realmTitle } from '../../data/realms';
import { useOutdoor } from '../../platform/edition';
import { MerchantRounds } from '../Merchants';
import { useGame } from '../useGame';
import { CursePanel } from '../CursePanel';
import { OnTheRoads } from '../Wilds';
import { FieldClueLine } from '../TravelStakes'; // the Foundations audit, 8 Dec 2026
import { PlaceSheet, type Opened } from './PlaceSheet';
import { WorldMap } from './WorldMap';
import { LoadingThree } from '../LoadingScroll';
import { regionArt } from '../art/gameArt';

/**
 * The world, as a map and nothing else.
 *
 * This page used to be five tabs — the town you stood in, travel, the auction, events and the
 * almanac — with a map added as a sixth. Now the map IS the page: press a town and it opens in
 * front of the map with its market, kitchen, teahouse and auction inside; press anywhere else and
 * the road there is offered; press a sect's gate and it leads to the sect. The world's events and
 * the merchants have no place on the land, so they are buttons in the map's corner, and open the
 * same way. The almanac moved to the Character page.
 */

type Sheet = Opened | { kind: 'merchants' } | { kind: 'exchange' };

/**
 * Walking the region you stand in, in third person (docs/SPEC.md (M19)). Its own download, fetched
 * the first time somebody presses Walk, so three.js costs nothing to anybody who never does.
 */
const WalkMode = lazy(() => import('../../world3d/WalkMode'));

/** `region`: a place to open on, its sheet up (a town's market, a land's wild goods), as a Go button names it (ui/go.ts). */
export function WorldPage({ onGo, region: opening }: { onGo?: (page: 'sect' | 'combat' | 'martial', at?: string) => void; region?: string }) {
  const game = useGame();
  // Walking out of doors: not on itch, where the cave abode is the only 3D place (platform/edition.ts).
  const walkOn = useOutdoor();
  const s = game.state;
  const [sheet, setSheet] = useState<Sheet | null>(opening && REGION_MAP_BY_ID[opening] ? { kind: 'place', region: opening } : null);
  const [walking, setWalking] = useState(false);
  // One chosen place for the map and the list under it, kept when its sheet closes.
  const [chosen, setChosen] = useState<string | null>(opening && REGION_MAP_BY_ID[opening] ? opening : null);
  const openSheet = (o: Sheet | null) => {
    if (o && 'region' in o && o.region) setChosen(o.region);
    setSheet(o);
  };
  // The Upper Lands open at Spirit Severing, the world below once the Ghost Gate would let you
  // through it (Core Formation, and the marsh above it found); a player already standing on either
  // sees it whatever their realm. The page opens on the map you are standing in (or walking to).
  const upperOpen = s.player.realm >= UPPER_OPENS || UPPER_MAP.some((r) => s.map.visited.includes(r.id));
  const belowOpen = (s.player.realm >= BELOW_OPENS && foundTheGate(s)) || BELOW_MAP.some((r) => s.map.visited.includes(r.id));
  // The chart beyond the Dao, once the road past the Unspoken Name would let you on (Dao Sovereign).
  const beyondOpen = s.player.realm >= BEYOND_FROM || BEYOND_MAP.some((r) => s.map.visited.includes(r.id));
  const open: Record<MapLayer, boolean> = { mortal: true, upper: upperOpen, below: belowOpen, beyond: beyondOpen };
  const where0 = s.map.travellingTo ?? currentRegionId(s);
  const whereLayer = open[mapLayerOf(where0)] ? mapLayerOf(where0) : 'mortal';
  // Opened on a place (a Go button), the page turns to that place's map if it is open to you.
  const [layer, setLayer] = useState<MapLayer>(opening && REGION_MAP_BY_ID[opening] && open[mapLayerOf(opening)] ? mapLayerOf(opening) : whereLayer);
  // Arriving on, or stepping off an array onto, another map turns the page to it (adjusted while
  // rendering, as React advises for state that follows a changing value).
  const [seenLayer, setSeenLayer] = useState(whereLayer);
  if (seenLayer !== whereLayer) {
    setSeenLayer(whereLayer);
    setLayer(whereLayer);
  }
  const awayLayer = mapLayerOf(currentRegionId(s));
  const upperHere = awayLayer !== 'mortal';
  // A storm overhead (a tribulation faced in person) is met in the walk; with walking switched off
  // there is nowhere to meet it, so it strikes out in full.
  // A storm faced by hand stays on the Cultivation page (ui/HandStorm.tsx).
  const storm = !!s.storm && !s.storm.byHand;
  // Nobody walks the Upper Lands or the world below yet, so a storm there cannot be met in person either.
  const walkingNow = (walking || (storm && walkOn)) && !upperHere;
  useEffect(() => {
    if (storm && (!walkOn || upperHere)) game.abandonStorm();
  }, [storm, walkOn, upperHere, game]);

  const town = here(s);
  // What the cave abode's formations burn, so a purse going down while you mine says why.
  const upkeep = upkeepPerHour(s);
  const travelling = isTravelling(s);
  const walkName = travelling
    ? 'Walk (not while on the road)'
    : upperHere
      ? `Walk (not in ${MAP_LAYER_NAME[awayLayer]} yet)`
      : `Walk ${regionName(currentRegionId(s))}`;
  const where = travelling
    ? `On the road · ${travelDaysLeft(s)} days left`
    : town
      ? town.name
      : regionName(currentRegionId(s));

  // `at`: the place a sheet's button names, so "Hunt here" opens Combat on that hunting ground.
  const go = (page: 'sect' | 'combat' | 'walk' | 'martial', at?: string) => {
    setSheet(null);
    if (page === 'walk') setWalking(true);
    else onGo?.(page, at);
  };

  return (
    <div>
      <PageHeader icon={<PageGlyph name="map" size={32} />} title="The World" subtitle="Press a town, a sect or a region to open it.">
        <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
          <span className="gold text-lg">{where}</span>
          {/* Your spirit stones are in the top bar on every page, so not repeated here (2026-11-25). */}
          {upkeep > 0 && s.formations.powered && (
            <span className="faint text-xs">Formations: −{upkeep.toLocaleString()} an hour</span>
          )}
        </div>
      </PageHeader>
      <CursePanel />
      {/* What you have taken on out here, where it is done (Kit, 2026-12-06): it was only on the Almanac. */}
      <OnTheRoads className="mb-4" />
      {/* The next field clue you hold, where it is and where you come back to (the Foundations audit, 8 Dec 2026). */}
      <FieldClueLine className="mb-4" />

      {s.invasion.active && (
        <section className="panel col mb-4 invasion-panel" style={{ gap: 4 }}>
          <strong>
            {INVASION_KINDS[s.invasion.active.kind].icon} {INVASION_KINDS[s.invasion.active.kind].name} at {SETTLEMENT_BY_ID[s.invasion.active.townId]?.name}
          </strong>
          <span className="muted text-sm">
            {duration(Math.max(0, (s.invasion.active.endsAt - Date.now()) / 1000))} before it falls. Meet them from the Combat page.{' '}
            <button className="small" onClick={() => onGo?.('combat', 'events-invasions')}>
              To the Combat page
            </button>
          </span>
        </section>
      )}
      {!upperOpen && s.player.realm >= UPPER_OPENS - 1 && (
        // Nothing said the world went on until the day it did (El asked where the way up was).
        <span className="faint text-xs">
          Past the Fallen Battlefield a road climbs to the Upper Lands. It opens to you at {realmTitle(UPPER_OPENS)}, and they get a map of their own here.
        </span>
      )}
      {(upperOpen || belowOpen) && (
        <PageTabs
          label="World maps"
          tabs={(
            [
              ['mortal', 'The Mortal Lands'],
              ['upper', 'The Upper Lands'],
              ['below', 'The World Below'],
              ['beyond', 'Beyond the Dao'],
            ] as [MapLayer, string][]
          ).filter(([id]) => open[id])}
          value={layer}
          onChange={setLayer}
        />
      )}
      <RecentPlaces onOpen={(region) => openSheet({ kind: 'place', region })} />
      <WorldMap selected={chosen} onOpen={openSheet} hidden={walkingNow && walkOn} layer={open[layer] ? layer : 'mortal'} open={open} onLayer={setLayer}>
        {/* Named for a screen reader in full; on a narrow map the visible label folds away to the
            icon, so the buttons stop covering the northern towns. */}
        {/* World events live in Combat now (roadmap stage 38): the map's button goes there. */}
        <button className="small wm-corner-button" aria-label="World Events" title="World Events, in Combat" onClick={() => onGo?.('combat', 'events')}>
          <span aria-hidden="true">⚡</span>
          <span className="wm-corner-label" aria-hidden="true">World Events</span>
        </button>
        <button className="small wm-corner-button" aria-label="Travelling merchants" title="Travelling merchants" onClick={() => setSheet({ kind: 'merchants' })}>
          <span aria-hidden="true">🛒</span>
          <span className="wm-corner-label" aria-hidden="true">Merchants</span>
        </button>
        {/* What the caches buried in the walk buy (data/caches.ts): only for a player who walks. */}
        {walkOn && (
          <button className="small wm-corner-button" aria-label="Tally Exchange" title="Tally Exchange" onClick={() => setSheet({ kind: 'exchange' })}>
            <span aria-hidden="true">🀄</span>
            <span className="wm-corner-label" aria-hidden="true">Tally Exchange</span>
          </button>
        )}
        {/* Walk the region you are standing in. Not on the road: there is nowhere to stand yet. Gone
            altogether for a player who has turned walking off (Settings). */}
        {walkOn && (
        <button
          className="small wm-corner-button walk-button"
          aria-label={walkName}
          title={travelling || upperHere ? walkName : `${walkName}. ${ON_FOOT.walk.only} ${ON_FOOT.walk.back}` /* the Foundations audit, 8 Dec 2026 */}
          disabled={travelling || upperHere}
          onClick={() => setWalking(true)}
        >
          <span aria-hidden="true">🚶</span>
          <span className="wm-corner-label" aria-hidden="true">Walk</span>
        </button>
        )}
      </WorldMap>

      {!(walkingNow && walkOn) && <PlaceList layer={open[layer] ? layer : 'mortal'} chosen={chosen} onOpen={(region) => openSheet({ kind: 'place', region })} />}

      {sheet?.kind === 'exchange' && (
        <Modal title="Tally Exchange" onClose={() => setSheet(null)}>
          <TallyExchange />
        </Modal>
      )}
      {sheet?.kind === 'merchants' && (
        <Modal title="Travelling merchants" onClose={() => setSheet(null)}>
          <MerchantRounds />
        </Modal>
      )}
      {(sheet?.kind === 'place' || sheet?.kind === 'sect') && <PlaceSheet opened={sheet} onClose={() => setSheet(null)} onGo={go} />}
      {walkingNow && walkOn && (
        <LoadingThree key={currentRegionId(s)} label={`Walking out into ${regionName(currentRegionId(s))}…`} painting={regionArt(currentRegionId(s))} onReturn={() => setWalking(false)}>
          {/* Keyed by the region, so stepping off a teleportation array builds the new one. */}
          <WalkMode
            key={currentRegionId(s)}
            onLeave={() => setWalking(false)}
            onGo={(to) => {
              setWalking(false);
              onGo?.(to);
            }}
          />
        </LoadingThree>
      )}
    </div>
  );
}

/** The places you set out for lately (roadmap stage 52), each one press from its sheet. */
/**
 * Every place on the map in view, as a list (the UI review, 2026-12-09): the same places as the
 * painting with the same press, for a phone where the map is small and a reader who wants words.
 * Folded like every list; the place chosen on either is marked on both.
 */
function PlaceList({ layer, chosen, onOpen }: { layer: MapLayer; chosen: string | null; onOpen: (region: string) => void }) {
  const s = useGame().state;
  const regions = layer === 'upper' ? UPPER_MAP : layer === 'below' ? BELOW_MAP : layer === 'beyond' ? BEYOND_MAP : REGION_MAP;
  const hereId = currentRegionId(s);
  return (
    <details className="panel venue mt-3">
      <summary>
        <span className="venue-title">Places on this map</span>
        <span className="faint text-xs">
          {regions.length} places{chosen && regions.some((r) => r.id === chosen) ? ` · chosen: ${placeName(chosen)}` : ''}
        </span>
      </summary>
      <ul className="plain-list col stack-1" aria-label="Places on this map">
        {regions.map((r) => (
          <li key={r.id}>
            <button type="button" className={`small${chosen === r.id ? ' active' : ''}`} aria-current={chosen === r.id ? 'true' : undefined} onClick={() => onOpen(r.id)}>
              {placeName(r.id)}
              {r.id === hereId && <span className="jade"> · you are here</span>}
              {s.player.realm < r.realmReq && <span className="faint"> · needs {realmTitle(r.realmReq)}</span>}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

function RecentPlaces({ onOpen }: { onOpen: (region: string) => void }) {
  const list = recentPlaces().filter((id) => REGION_MAP_BY_ID[id]);
  if (list.length === 0) return null;
  return (
    <div className="row wrap text-sm mb-3" style={{ gap: 6 }} aria-label="Recent places">
      <span className="muted">Recent:</span>
      {list.map((id) => (
        <button key={id} className="small" onClick={() => onOpen(id)}>
          {placeName(id)}
        </button>
      ))}
    </div>
  );
}
