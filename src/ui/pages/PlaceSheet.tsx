import { TownAnswers } from '../Renown';
import { OnFootList } from '../OnFootList';
import { OnFootNote } from '../OnFootNotes'; // the Foundations audit, 8 Dec 2026
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { rememberPlace } from '../recentPlaces';
import { TOWN_VIEW_SPOTS } from '../../data/townView';
import { LANDMARKS, SECRETS } from '../../data/explore';
import { MONSTERS } from '../../data/combat';
import { HUNTING_GROUNDS } from '../../data/hunt';
import { ITEMS } from '../../data/items';
import { floodDays } from '../../engine/systems/weather';
import { daysText, mapLayerOf, neighboursOf, REGION_MAP_BY_ID, regionDanger, roadSupplies } from '../../data/map';
import { realmTitle } from '../../data/realms';
import { ALIGNMENT_INFO, SECT_BY_ID } from '../../data/sects';
import { SETTLEMENT_BY_REGION, TIERS, type SettlementTier, type VenueKind } from '../../data/settlements';
import { currentRegionId, isTravelling, journeyDays, planRoute, regionName, roadDaysTo, type Route, teleportBlocker, teleportCost, teleportMinutes, travelBlocker, travelDaysLeft } from '../../engine/systems/map';
import { isUnlocked } from '../../engine/systems/tutorial';
import { tradeBlocker } from '../../engine/systems/settlement';
import { wandererToday, wandererWaiting } from '../../engine/systems/roads';
import { regionArt, townArt } from '../art/gameArt';
import { SectEmblem } from '../art/SectEmblem';
import { Bar, ConfirmButton, Modal } from '../components';
import { useOutdoor } from '../../platform/edition';
import { PLACE_SEAL, REGION_HAN } from '../han';
import { MerchantsInTown } from '../Merchants';
import { useGame } from '../useGame';
import { peekFocus } from '../focus';
import { AuctionHall } from './AuctionPage';
import { MarketVenue, RestaurantVenue, TeahouseVenue } from './SettlementPanel';
import { fmtInt } from '../format';
import { RequestBoard, TerrorPanel } from '../Wilds';
import { BelowPanel, GravesPanel, MasterPanel } from '../Finds';
import { TravelStakesLine } from '../TravelStakes'; // the Foundations audit, 8 Dec 2026
import { KingdomPanel } from '../Arcs';
import { PlaceDeeds } from '../FoundationsWorld'; // the Foundations audit, 8 Dec 2026

/**
 * A place on the world map, opened in front of it.
 *
 * Everything the World page used to spread over five tabs — the town you are in, its market and
 * kitchen and teahouse, the auction hall, the road to somewhere else — is now reached by pressing
 * the place on the map. The sheet says what the place is, and then either lets you in (you are
 * standing there) or offers the road (you are not). The region's painting sits faded behind it.
 */

export type Opened = { kind: 'place'; region: string } | { kind: 'sect'; sect: string; region: string };

export function PlaceSheet({ opened, onClose, onGo }: { opened: Opened; onClose: () => void; onGo: (page: 'sect' | 'combat' | 'walk', at?: string) => void }) {
  if (opened.kind === 'sect') return <SectSheet sectId={opened.sect} region={opened.region} onClose={onClose} onGo={onGo} />;
  return <RegionSheet regionId={opened.region} onClose={onClose} onGo={onGo} />;
}

const VENUE: Record<VenueKind, { icon: string; name: string }> = {
  market: { icon: '🏮', name: 'Market' },
  auction: { icon: '🔨', name: 'Auction' },
  restaurant: { icon: '🍜', name: 'Restaurant' },
  teahouse: { icon: '🍵', name: 'Teahouse' },
};
const VENUE_LABEL = (v: VenueKind) => `${VENUE[v].icon} ${VENUE[v].name}`;

/** How far along each town the player had looked, as a share of the room to pan, kept for the
 *  session so stepping into a venue, out to the map and back finds the same street. */
const townPan = new Map<string, number>();

/**
 * The town as a painting of its kind, each venue lettered on its building (data/townView.ts).
 *
 * The painting's box is the painting's own shape before it loads (1536×1024), so nothing below it
 * jumps when it arrives: it used to have no height until then, which pushed a scrolled market
 * ~270px down under the player. In a narrow card (a phone) it keeps a readable size and pans
 * sideways instead of shrinking under four thumb-sized plaques that hid it.
 */
function TownView({ townId, name, tier, venues, venue, onVenue }: { townId: string; name: string; tier: SettlementTier; venues: VenueKind[]; venue: VenueKind; onVenue: (v: VenueKind) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const [pans, setPans] = useState(false);
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const room = () => el.scrollWidth - el.clientWidth;
    const restore = () => {
      const r = room();
      setPans(r > 1);
      if (r <= 1) return;
      const kept = townPan.get(townId);
      if (kept !== undefined) {
        el.scrollLeft = kept * r;
        return;
      }
      // First look: the open venue's building in the middle of the frame.
      const at = TOWN_VIEW_SPOTS[tier][venue];
      if (at) el.scrollLeft = Math.max(0, Math.min(r, at.x * el.scrollWidth - el.clientWidth / 2));
    };
    restore();
    const onScroll = () => {
      const r = room();
      if (r > 1) townPan.set(townId, el.scrollLeft / r);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    // A turned phone or a resized window keeps the same street in view.
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(restore);
    watch?.observe(el);
    return () => {
      el.removeEventListener('scroll', onScroll);
      watch?.disconnect();
    };
    // The open venue only places the first look; changing it must not pan the town.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [townId, tier]);

  return (
    <div className="town-view-wrap">
      <div className="town-view" ref={frame}>
        <div className="town-canvas">
          <img src={townArt(tier)} alt={`${name}, seen from above`} width={1536} height={1024} decoding="async" />
          <div className="town-doors" role="tablist" aria-label={`Places in ${name}`}>
            {venues.map((v) => {
              const at = TOWN_VIEW_SPOTS[tier][v];
              if (!at) return null;
              return (
                <button
                  key={v}
                  role="tab"
                  aria-selected={venue === v}
                  className={`town-door ${venue === v ? 'active' : ''}`}
                  // On its building, but never hanging off the painting: half its own width is the
                  // nearest it comes to either side (world.css, .town-door).
                  ref={(b) => b?.style.setProperty('--half', `${b.offsetWidth / 2 + 2}px`)}
                  style={{ '--x': `${at.x * 100}%`, top: `${at.y * 100}%` } as CSSProperties}
                  onClick={() => onVenue(v)}
                >
                  <span aria-hidden="true">{VENUE[v].icon}</span> {VENUE[v].name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {pans && <span className="faint text-sm town-pan-hint">Swipe along the town to reach every door.</span>}
    </div>
  );
}

/**
 * Where a land's painting keeps its subject, for the phone's band across the top (the review of
 * 2026-11-30): the Battlefield's fallen god lies on the right, and the centre crop showed only banners.
 */
const REGION_ART_FOCUS: Record<string, string> = { fallenBattlefield: '82% 40%' };

function RegionSheet({ regionId, onClose, onGo }: { regionId: string; onClose: () => void; onGo: (page: 'sect' | 'combat' | 'walk', at?: string) => void }) {
  const game = useGame();
  const walkOn = useOutdoor();
  const s = game.state;
  const r = REGION_MAP_BY_ID[regionId];
  const town = SETTLEMENT_BY_REGION[regionId];
  const sect = r.heldBy ? SECT_BY_ID[r.heldBy] : null;
  const travelling = isTravelling(s);
  const isHere = regionId === currentRegionId(s) && !travelling;
  const known = isHere || s.map.visited.includes(regionId);
  const blocker = travelBlocker(s, regionId);
  // No road straight there: the way over several, if there is one.
  const route = !isHere && !travelling && !neighboursOf(currentRegionId(s)).includes(regionId) ? planRoute(s, regionId) : null;
  // A Go target names the venue to open on ('venue:auction', from the Overview's auction watch).
  const asked = /^venue:(.+)$/.exec(peekFocus() ?? '')?.[1] as VenueKind | undefined;
  const [venue, setVenue] = useState<VenueKind | null>(asked && town?.venues.includes(asked) ? asked : (town?.venues[0] ?? null));

  return (
    <Modal
      title={town ? town.name : regionName(regionId)}
      onClose={onClose}
      wide
      art={regionArt(regionId)}
      artFocus={REGION_ART_FOCUS[regionId]}
      seal={PLACE_SEAL[regionId]}
      lettering={REGION_HAN[regionId] ? { han: REGION_HAN[regionId], name: regionName(regionId) } : undefined}
    >
      <div className="place-head">
        <div className="row wrap stack-2">
          {town && <span className="tag">{TIERS[town.tier].name}</span>}
          <span className="muted text-sm">
            {town ? `${regionName(regionId)} · ` : ''}
            <span className={r.danger >= 4 ? 'danger-text' : ''}>{regionDanger(r.danger)}</span>
            {sect && ` · held by ${sect.name}`}
          </span>
        </div>
        <p className="muted">{town ? town.description : r.atmosphere}</p>
        {town && <span className="gold text-sm">{town.specialtyNote}</span>}
        {town && <MerchantsInTown settlementId={town.id} />}
      </div>

      {/* Where you stand relative to it: here, on the road, or not yet. */}
      {isHere ? (
        <div className="row wrap">
          <span className="tag jade">You are here</span>
          {isUnlocked(s, 'combat') && (
            <button className="small" onClick={() => onGo('combat', regionId)}>
              Hunt here
            </button>
          )}
          {walkOn && mapLayerOf(regionId) === 'mortal' && (
            <button className="small" onClick={() => onGo('walk')}>
              🚶 Walk here
            </button>
          )}
          {/* What only the walk offers, and where leaving returns you (the Foundations audit, 8 Dec 2026). */}
          {walkOn && mapLayerOf(regionId) === 'mortal' && <OnFootNote place="walk" />}
        </div>
      ) : travelling ? (
        <OnTheRoad />
      ) : (
        <section className="panel col stack-2">
          {/* Arrival, danger and what takes you there, before you go (the Foundations audit, 8 Dec 2026). */}
          <TravelStakesLine regionId={regionId} />
          {route ? (
            <RouteThere regionId={regionId} route={route} onDone={onClose} />
          ) : (
          <>
          <div className="spread wrap">
            <strong>The road there</strong>
            <span className="muted text-sm">
              {daysText(roadDaysTo(s, regionId))}
              {roadDaysTo(s, regionId) - floodDays(s, currentRegionId(s), regionId) < r.travelDays ? `, quicker at your realm (${r.travelDays} at the start)` : ''}
              {floodDays(s, currentRegionId(s), regionId) ? ', a day longer in the spring floods' : ''} · 💠 {roadSupplies(roadDaysTo(s, regionId)).toLocaleString()} in supplies · needs {realmTitle(r.realmReq)}
            </span>
          </div>
          {blocker ? (
            <span className="faint text-sm">{blocker}</span>
          ) : (
            <ConfirmButton
              className="primary"
              question={`Set out for ${regionName(regionId)}? ${daysText(roadDaysTo(s, regionId))} on the road, and you cannot act until you arrive.`}
              confirm="Set out"
              onConfirm={() => {
                rememberPlace(regionId);
                game.travelTo(regionId);
                onClose();
              }}
            >
              Travel here
            </ConfirmButton>
          )}
          </>
          )}
          <TeleportOffer regionId={regionId} onDone={onClose} />
        </section>
      )}

      {/* The walk's finds without the walk, for a machine that cannot draw it (the owner's list, 2026-12-22). */}
      {isHere && mapLayerOf(regionId) === 'mortal' && <OnFootList key={regionId} regionId={regionId} />}

      {/* Inside the town: one tab per venue. Only open to somebody standing in it. */}
      {town && isHere && venue && (
        <section className="panel col stack-3">
          {/* One row of equal tiles, icon over name, so every door fits on one line at any width:
              as wrapping buttons in the narrower card, the Teahouse fell onto a line of its own. */}
          {townArt(town.tier) ? (
            // The town as a painting of its kind, each venue lettered on its building (data/townView.ts).
            <TownView townId={town.id} name={town.name} tier={town.tier} venues={town.venues} venue={venue} onVenue={setVenue} />
          ) : (
          <div
            className="tabs venue-tabs"
            role="tablist"
            aria-label={`Places in ${town.name}`}
            style={{ '--venues': town.venues.length } as CSSProperties}
          >
            {town.venues.map((v) => (
              <button key={v} role="tab" aria-selected={venue === v} className={venue === v ? 'active' : ''} onClick={() => setVenue(v)}>
                <span className="venue-icon" aria-hidden="true">
                  {VENUE[v].icon}
                </span>
                <span>{VENUE[v].name}</span>
              </button>
            ))}
          </div>
          )}
          {/* The shelves, the menu and the tea list are written on parchment; the auction hall,
              which is lots on cards, stays on the lacquer. */}
          {/* Open to you, or shut and why: a town taken by invaders keeps its counters closed, and
              shelves you could press but not buy from looked like broken buttons. */}
          {venue !== 'auction' && tradeBlocker(s, venue) && <div className="warning-text text-sm">{tradeBlocker(s, venue)}</div>}
          {venue !== 'auction' && !tradeBlocker(s, venue) && (
            <div className="on-paper venue-paper">
              {venue === 'market' && <MarketVenue town={town} />}
              {venue === 'restaurant' && <RestaurantVenue town={town} />}
              {venue === 'teahouse' && <TeahouseVenue />}
            </div>
          )}
          {venue === 'auction' && (
            <div data-focus="venue:auction">
              <AuctionHall />
            </div>
          )}
        </section>
      )}
      {/* What this town says of your name: a hero's request, a black stall (systems/renown.ts, roadmap stage 60). */}
      {town && isHere && <TownAnswers />}
      {town && !isHere && (
        <section className="panel col stack-2">
          <strong>In {town.name}</strong>
          <div className="row wrap">
            {town.venues.map((v) => (
              <span key={v} className="tag">
                {VENUE_LABEL(v)}
              </span>
            ))}
          </div>
          <span className="faint text-sm">Travel there to use them.</span>
        </section>
      )}
      {!town && isHere && (
        <section className="panel col stack-2">
          <strong>Nobody lives here</strong>
          <span className="muted text-sm">
            There is no market, restaurant or auction here. Come for what grows here.
          </span>
        </section>
      )}

      {/* The town's board, for somebody standing in it (roadmap stage 57). */}
      {town && isHere && <RequestBoard townId={town.id} />}
      {/* The land's named terror, once you have stood in it (roadmap stage 57). */}
      {known && <TerrorPanel regionId={regionId} onFight={() => onGo('combat', regionId)} />}
      {/* Things to find (roadmap stage 57, Release 3): the World Below's market and arena, a hidden master, graves. */}
      {isHere && <BelowPanel />}
      {known && <MasterPanel regionId={regionId} />}
      {/* Its kingdom and throne (roadmap stage 57, Release 4). */}
      {known && <KingdomPanel regionId={regionId} />}
      {/* What your deeds changed here (the Foundations audit, 8 Dec 2026). */}
      {known && <PlaceDeeds regionId={regionId} />}
      <GravesPanel regionId={regionId} />

      {/* What the land gives, which is the reason to walk here at all. */}
      <section className="panel col stack-2">
        <strong>What grows here</strong>
        {/* The wilds' own, not the market's: read as a shop list, a town looked to sell what it does not (Legion). */}
        {town && <span className="faint text-xs">Found in the wilds around {town.name}, by gathering or on foot. Its market sells its own goods.</span>}
        {known ? (
          <>
            <div className="row wrap">
              {r.natives.map((n) => (
                <span key={n.itemId} className="item-qty">
                  {ITEMS[n.itemId]?.icon} {ITEMS[n.itemId]?.name ?? n.itemId}
                </span>
              ))}
            </div>
            <div className="kv detail-2">
              <span>Terrain</span>
              <span>{r.terrain}</span>
              <span>Weather</span>
              <span>{r.weather}</span>
              {/* What walking it has turned up (M19.5): found only on foot, and only in the mortal world. */}
              {mapLayerOf(regionId) === 'mortal' && <span>Explored</span>}
              {mapLayerOf(regionId) === 'mortal' && <span>
                {LANDMARKS.filter((l) => l.regionId === regionId && s.walk.landmarks.includes(l.id)).length} of {LANDMARKS.filter((l) => l.regionId === regionId).length} landmarks ·{' '}
                {SECRETS.filter((x) => x.regionId === regionId && s.walk.secrets.includes(x.id)).length} of {SECRETS.filter((x) => x.regionId === regionId).length} secrets, on foot
              </span>}
              {/* Asked for by players (2026-11-18): the king, which an achievement counts, and today's traveller. */}
              {mapLayerOf(regionId) === 'mortal' &&
                HUNTING_GROUNDS.filter((h) => h.regionId === regionId && h.king).map((h) => (
                  <KingLine key={h.id} name={MONSTERS[h.king!]?.name ?? h.king!} slain={(s.stats[`hunted_${h.king}`] ?? 0) > 0} />
                ))}
              {mapLayerOf(regionId) === 'mortal' && <span>Wanderer</span>}
              {mapLayerOf(regionId) === 'mortal' && <span>
                {!wandererToday(s, regionId) ? 'Nobody out in the wilds today' : wandererWaiting(s, regionId) ? 'A wandering cultivator is out in the wilds today' : 'You met today’s wanderer'}
              </span>}
            </div>
          </>
        ) : (
          <span className="muted text-sm">You have not been here yet. Go there once to learn what grows here.</span>
        )}
      </section>
    </Modal>
  );
}

/** A region king's line: slain on foot or not, as the kings' achievement counts it. */
function KingLine({ name, slain }: { name: string; slain: boolean }) {
  return (
    <>
      <span>Region king</span>
      <span>
        {name} · {slain ? '✓ slain on foot' : 'not yet slain on foot'}
      </span>
    </>
  );
}

/**
 * Show the road (a review, 2026-11-18): a place with no road straight there gets the quickest way over
 * several (systems/map.ts, planRoute), its stops, its days and supplies, and the first leg to take.
 */
function RouteThere({ regionId, route, onDone }: { regionId: string; route: Route | null; onDone: () => void }) {
  const game = useGame();
  const s = game.state;
  if (!route) return null;
  const first = route.stops[0];
  const blocker = travelBlocker(s, first);
  const end = REGION_MAP_BY_ID[regionId];
  const tooHigh = s.player.realm < end.realmReq;
  return (
    <>
      <div className="spread wrap">
        <strong>The road there</strong>
        <span className="muted text-sm">
          {route.stops.length} {route.stops.length === 1 ? 'road' : 'roads'} · {daysText(route.days)} in all · 💠 {route.supplies.toLocaleString()} in supplies · needs {realmTitle(end.realmReq)}
        </span>
      </div>
      <span className="text-sm">
        No road runs straight there. The way: {[currentRegionId(s), ...route.stops].map((id) => regionName(id)).join(' → ')}.
      </span>
      {tooHigh && <span className="warning-text text-sm">The last road would kill you until you reach {realmTitle(end.realmReq)}.</span>}
      {blocker ? (
        <span className="faint text-sm">{blocker}</span>
      ) : (
        <ConfirmButton
          className="primary"
          question={`Set out for ${regionName(first)}, the first stop? ${daysText(roadDaysTo(s, first))} on the road, and you cannot act until you arrive.`}
          confirm="Set out"
          onConfirm={() => {
            rememberPlace(regionId);
            game.travelTo(first);
            onDone();
          }}
        >
          Take the first road, to {regionName(first)}
        </ConfirmButton>
      )}
    </>
  );
}

/**
 * The teleportation array: anywhere your realm can bear, dearer where you have never stood, reached at once, for
 * spirit stones (systems/map.ts). Offered beside the road, so the two prices can be compared.
 */
export function TeleportOffer({ regionId, onDone, bare = false }: { regionId: string; onDone?: () => void; bare?: boolean }) {
  const game = useGame();
  const s = game.state;
  const cost = teleportCost(s, regionId);
  const minutes = teleportMinutes(s, regionId);
  const blocked = teleportBlocker(s, regionId);
  if (!Number.isFinite(cost)) return null;
  return (
    <div className="col stack-1" style={bare ? undefined : { borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <div className="spread wrap">
        {/* Standing on the array, the list is all arrays: it needs no heading of its own. */}
        {!bare && <strong>The teleportation array</strong>}
        <span className="muted text-sm">At once · 💠 {fmtInt(cost)}</span>
      </div>
      {/* The stones in a number that means something: what it would take to hunt them at your realm. */}
      <span className="faint text-xs">About {minutes} {minutes === 1 ? 'minute' : 'minutes'} of hunting at your realm.</span>
      {blocked ? (
        <span className="faint text-sm">{blocked}</span>
      ) : (
        <ConfirmButton
          question={`Burn ${fmtInt(cost)} spirit stones to stand in ${regionName(regionId)} at once?`}
          confirm="Teleport"
          onConfirm={() => {
            game.teleportTo(regionId);
            onDone?.();
          }}
        >
          🌀 Teleport there
        </ConfirmButton>
      )}
    </div>
  );
}

function OnTheRoad() {
  const game = useGame();
  const s = game.state;
  const to = s.map.travellingTo!;
  const left = travelDaysLeft(s);
  const total = journeyDays(s);
  return (
    <section className="panel col stack-2">
      <strong>On the road to {regionName(to)}</strong>
      <Bar
        kind="gold"
        value={Math.max(0, total - left)}
        max={Math.max(1, total)}
        label={`${daysText(left)} still to walk`}
        ariaLabel="Journey progress"
        tall
      />
      <span className="muted text-sm">You cultivate as you walk. Everything else waits until you arrive.</span>
    </section>
  );
}

/** Also opened from the sect's hall while walking (src/world3d), where the scene is its picture already. */
export function SectSheet({ sectId, region, onClose, onGo, painted = true }: { sectId: string; region: string; onClose: () => void; onGo: (page: 'sect' | 'combat' | 'walk', at?: string) => void; painted?: boolean }) {
  const game = useGame();
  const sect = SECT_BY_ID[sectId];
  const town = SETTLEMENT_BY_REGION[region];
  const align = ALIGNMENT_INFO[sect.alignment];
  return (
    <Modal title={sect.name} onClose={onClose} wide art={painted ? regionArt(region) : undefined}>
      <div className="place-head sect-head">
        <SectEmblem id={sect.id} size={72} />
        <div className="col stack-1" style={{ minWidth: 0 }}>
        <div className="row wrap stack-2">
          <span className="tag" style={{ color: align.color, borderColor: align.color }}>
            {align.name}
          </span>
          <span className="muted text-sm">Its gate stands above {town ? town.name : regionName(region)}.</span>
        </div>
        <p className="muted">
          <em>{sect.motto}</em>
        </p>
        </div>
      </div>
      <section className="panel col stack-2">
        <p className="muted">{sect.description}</p>
        <span className="gold text-sm detail-2">{sect.specialty}</span>
        {isUnlocked(game.state, 'sect') ? (
          <button className="primary" onClick={() => onGo('sect')}>
            Visit the sects
          </button>
        ) : (
          <span className="faint text-sm">The sects are not open to you yet.</span>
        )}
      </section>
    </Modal>
  );
}
