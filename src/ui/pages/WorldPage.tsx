import { lazy, Suspense, useEffect, useState } from 'react';
import { isTravelling, regionName, travelDaysLeft, currentRegionId } from '../../engine/systems/map';
import { upkeepPerHour } from '../../engine/systems/formations';
import { here } from '../../engine/systems/settlement';
import { dailyTaskProgress } from '../../engine/systems/time';
import { PageGlyph } from '../art/Art';
import { Modal, PageHeader } from '../components';
import { useSettings } from '../../platform/settings';
import { MerchantRounds } from '../Merchants';
import { useGame } from '../useGame';
import { AlmanacPanel } from './AlmanacPage';
import { PlaceSheet, type Opened } from './PlaceSheet';
import { WorldEventsPanel } from './WorldEventsPage';
import { WorldMap } from './WorldMap';

/**
 * The world, as a map and nothing else.
 *
 * This page used to be five tabs — the town you stood in, travel, the auction, events and the
 * almanac — with a map added as a sixth. Now the map IS the page: press a town and it opens in
 * front of the map with its market, kitchen, teahouse and auction inside; press anywhere else and
 * the road there is offered; press a sect's gate and it leads to the sect. The almanac and the
 * world's events have no place on the land, so they are the two buttons in the map's corner, and
 * they open the same way.
 */

type Sheet = Opened | { kind: 'almanac' } | { kind: 'events' } | { kind: 'merchants' };

/**
 * Walking the region you stand in, in third person (docs/SPEC.md (M19)). Its own download, fetched
 * the first time somebody presses Walk, so three.js costs nothing to anybody who never does.
 */
const WalkMode = lazy(() => import('../../world3d/WalkMode'));

export function WorldPage({ onGo }: { onGo?: (page: 'sect' | 'combat' | 'martial') => void }) {
  const game = useGame();
  const walkOn = useSettings().walking;
  const s = game.state;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [walking, setWalking] = useState(false);
  // A storm overhead (a tribulation faced in person) is met in the walk; with walking switched off
  // there is nowhere to meet it, so it strikes out in full.
  const storm = !!s.storm;
  const walkingNow = walking || (storm && walkOn);
  useEffect(() => {
    if (storm && !walkOn) game.abandonStorm();
  }, [storm, walkOn, game]);

  const town = here(s);
  // What the cave abode's formations burn, so a purse going down while you mine says why.
  const upkeep = upkeepPerHour(s);
  const travelling = isTravelling(s);
  const claimable = s.daily.tasks.filter((t, i) => !t.claimed && dailyTaskProgress(s, i).done).length;
  const where = travelling
    ? `On the road · ${travelDaysLeft(s)} days left`
    : town
      ? town.name
      : regionName(currentRegionId(s));

  const go = (page: 'sect' | 'combat' | 'walk' | 'martial') => {
    setSheet(null);
    if (page === 'walk') setWalking(true);
    else onGo?.(page);
  };

  return (
    <div>
      <PageHeader icon={<PageGlyph name="map" size={32} />} title="The World" subtitle="Press a town, a sect or a region to open it.">
        <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
          <span className="gold text-lg">{where}</span>
          {/* Whole stones, in figures of one width: formation upkeep is taken a little at a time, and
              its fractions made the line jump about as the number changed length (a player's video). */}
          <span className="faint text-xs" style={{ fontVariantNumeric: 'tabular-nums' }}>
            💠 {Math.floor(s.spiritStones).toLocaleString()} spirit stones
          </span>
          {upkeep > 0 && s.formations.powered && (
            <span className="faint text-xs">Formations: −{upkeep.toLocaleString()} an hour</span>
          )}
        </div>
      </PageHeader>

      <WorldMap onOpen={setSheet} hidden={walkingNow && walkOn}>
        {/* Named for a screen reader in full; on a narrow map the visible label folds away to the
            icon, so the buttons stop covering the northern towns. */}
        <button
          className="small wm-corner-button"
          aria-label={claimable > 0 ? `Almanac, ${claimable} to claim` : 'Almanac'}
          onClick={() => setSheet({ kind: 'almanac' })}
        >
          <span aria-hidden="true">📜</span>
          <span className="wm-corner-label" aria-hidden="true">Almanac</span>
          {claimable > 0 && <span className="nav-dot" />}
        </button>
        <button className="small wm-corner-button" aria-label="World Events" onClick={() => setSheet({ kind: 'events' })}>
          <span aria-hidden="true">⚡</span>
          <span className="wm-corner-label" aria-hidden="true">World Events</span>
        </button>
        <button className="small wm-corner-button" aria-label="Travelling merchants" onClick={() => setSheet({ kind: 'merchants' })}>
          <span aria-hidden="true">🛒</span>
          <span className="wm-corner-label" aria-hidden="true">Merchants</span>
        </button>
        {/* Walk the region you are standing in. Not on the road: there is nowhere to stand yet. Gone
            altogether for a player who has turned walking off (Settings). */}
        {walkOn && (
        <button
          className="small wm-corner-button walk-button"
          aria-label={travelling ? 'Walk (not while on the road)' : `Walk ${regionName(currentRegionId(s))}`}
          disabled={travelling}
          onClick={() => setWalking(true)}
        >
          <span aria-hidden="true">🚶</span>
          <span className="wm-corner-label" aria-hidden="true">Walk</span>
        </button>
        )}
      </WorldMap>

      {sheet?.kind === 'almanac' && (
        <Modal title="The Almanac" onClose={() => setSheet(null)} wide>
          <AlmanacPanel />
        </Modal>
      )}
      {sheet?.kind === 'events' && (
        <Modal title="World Events" onClose={() => setSheet(null)} wide>
          <WorldEventsPanel />
        </Modal>
      )}
      {sheet?.kind === 'merchants' && (
        <Modal title="Travelling merchants" onClose={() => setSheet(null)}>
          <MerchantRounds />
        </Modal>
      )}
      {(sheet?.kind === 'place' || sheet?.kind === 'sect') && <PlaceSheet opened={sheet} onClose={() => setSheet(null)} onGo={go} />}
      {walkingNow && walkOn && (
        <Suspense fallback={<div className="walk-loading" role="status">Walking out into {regionName(currentRegionId(s))}…</div>}>
          {/* Keyed by the region, so stepping off a teleportation array builds the new one. */}
          <WalkMode
            key={currentRegionId(s)}
            onLeave={() => setWalking(false)}
            onGo={(to) => {
              setWalking(false);
              onGo?.(to);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
