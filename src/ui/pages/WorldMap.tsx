import { TideStamp, TideWash } from '../HeavensWill';
import { useEffect, useRef, type ReactNode } from 'react';
import { daysText, REGION_MAP } from '../../data/map';
import { UPPER_GATE, UPPER_LOOK, UPPER_MAP, UPPER_POS } from '../../data/upperMap';
import { BELOW_GATE, BELOW_LANDMARKS, BELOW_LOOK, BELOW_MAP, BELOW_POS } from '../../data/belowMap';
import { BEYOND_GATE, BEYOND_LANDMARKS, BEYOND_LOOK, BEYOND_MAP, BEYOND_POS } from '../../data/beyondMap';
import type { MapLayer } from '../../data/map';
import { realmTitle } from '../../data/realms';
import { ALIGNMENT_INFO, SECT_BY_ID } from '../../data/sects';
import { SETTLEMENT_BY_REGION } from '../../data/settlements';
import { GATE_TAG, GROUND_POS, MAP_HEIGHT, MAP_LANDMARKS, MAP_WIDTH, PLACE_LAYOUT, REGION_LOOK, REGION_POS, SECT_OFFSET, UPPER_LANDMARKS, type MapPoint } from '../../data/worldMap';
import { currentRegionId, isTravelling, regionName, travelDaysLeft } from '../../engine/systems/map';
import { allMerchants } from '../../engine/systems/merchants';
import { throneHeld } from '../../engine/systems/arcs';
import { RIFT_REALM, riftRegions } from '../../engine/systems/immortal';
import { belowMapArt, beyondMapArt, upperMapArt, worldMapArt } from '../art/gameArt';
import { SectEmblem } from '../art/SectEmblem';
import { MAP_SEAL } from '../han';
import { useGame } from '../useGame';
import { HUNTING_GROUNDS } from '../../data/hunt';
import { MAP_ZOOM_MAX, useMapZoom } from './useMapZoom';
import type { Opened } from './PlaceSheet';

/**
 * The world, drawn.
 *
 * Every region at its place, the roads between them, the town in each and the sect whose mountain
 * overlooks it. Press anything on it and it opens in front of the map (PlaceSheet.tsx): the town's
 * market, auction, restaurant and teahouse when you are standing there, the road there when you
 * are not, the sect, the hunting grounds.
 *
 * It draws itself entirely in SVG, so it works before any painting exists. When
 * `art/world/world-map.png` is made (see art/OTHER-ART-PROMPTS.txt) it goes underneath as the ground, and the
 * roads, towns and markers stay on top where they can be clicked.
 *
 * Every place is a real button — reached by Tab, named for a screen reader, and pressed with Enter.
 * A map made of clickable shapes that a keyboard cannot reach would be the same failure as the
 * profession cards had.
 */

/**
 * `onOpen` opens a place in front of the map (PlaceSheet.tsx). `children` are laid over the map's
 * corner — the almanac and the world's events, which have no place of their own on it.
 */
/**
 * `hidden`: something covers the map (a walk is open over it), so its mist stops drifting rather than
 * animating unseen under the 3D scene and taking the processor from it.
 */
/**
 * `layer`: the mortal world, the Upper Lands (data/upperMap.ts), the world below (data/belowMap.ts) or
 * the lands beyond the Dao (data/beyondMap.ts),
 * each on its painting. `onLayer` turns to another map from the gate road that joins them, for the
 * maps `open` says are open.
 */

/** The gate roads off each map: where they leave from, where their button stands, and where they go. */
const GATES: Record<MapLayer, { from: string; tag: MapPoint; to: MapLayer; name: string; leads: string }[]> = {
  mortal: [
    { from: UPPER_GATE.mortal, tag: GATE_TAG.mortal, to: 'upper', name: 'The Road Up', leads: 'to the Upper Lands' },
    { from: BELOW_GATE.mortal, tag: GATE_TAG.mortalDown, to: 'below', name: 'The Ghost Gate', leads: 'to the world below' },
  ],
  upper: [
    { from: UPPER_GATE.upper, tag: GATE_TAG.upper, to: 'mortal', name: 'The Road Down', leads: 'to the Mortal Lands' },
    { from: BEYOND_GATE.upper, tag: GATE_TAG.upperOn, to: 'beyond', name: 'The Road Beyond', leads: 'past the Dao' },
  ],
  below: [{ from: BELOW_GATE.below, tag: GATE_TAG.below, to: 'mortal', name: 'The Road Up', leads: 'to the Mortal Lands' }],
  beyond: [{ from: BEYOND_GATE.beyond, tag: GATE_TAG.beyond, to: 'upper', name: 'The Road Down', leads: 'to the Upper Lands' }],
};
/** How close the map must be before the land's small names are lettered on it. */
const LANDMARK_ZOOM = 1.5;
/** A map narrower than this opens this far in (WorldMap). */
const PHONE_MAP_PX = 600;
const PHONE_MAP_ZOOM = 2;

export function WorldMap({
  onOpen,
  children,
  hidden = false,
  layer = 'mortal',
  open,
  onLayer,
  selected = null,
}: {
  /** The place last chosen, on the map or in the list under it: marked on both (the UI review, 2026-12-09). */
  selected?: string | null;
  onOpen: (o: Opened) => void;
  children?: ReactNode;
  hidden?: boolean;
  layer?: MapLayer;
  open?: Record<MapLayer, boolean>;
  onLayer?: (layer: MapLayer) => void;
}) {
  const game = useGame();
  const s = game.state;
  const hereId = currentRegionId(s);
  const travelling = isTravelling(s);
  const goingTo = s.map.travellingTo;
  const upper = layer === 'upper';
  const below = layer === 'below';
  const beyond = layer === 'beyond';
  const art = upper ? upperMapArt() : below ? belowMapArt() : beyond ? beyondMapArt() : worldMapArt();
  const regions = upper ? UPPER_MAP : below ? BELOW_MAP : beyond ? BEYOND_MAP : REGION_MAP;
  // What is where today, marked on each town (Fĕr: where the merchants, the rifts and the auctions are).
  const merchantTowns = new Set(allMerchants(s).filter((m) => m.here).map((m) => m.town.id));
  const rifts = new Set(s.player.realm >= RIFT_REALM ? riftRegions(s, Date.now()) : []);
  // The throne you hold (Adorian, hentaiko): its seat is marked while it is yours, and the mark goes with it.
  const throne = throneHeld(s);
  const POS = upper ? UPPER_POS : below ? BELOW_POS : beyond ? BEYOND_POS : REGION_POS;
  const LOOK = upper ? UPPER_LOOK : below ? BELOW_LOOK : beyond ? BEYOND_LOOK : REGION_LOOK;
  // The gate roads that leave this map for one that is open, and where each leads.
  const gates = onLayer ? GATES[layer].filter((g) => open?.[g.to] && POS[g.from]) : [];

  const zoom = useMapZoom();
  // On a phone the whole map is a hand's width and its names are lettered to the painting, too
  // small to read from there: it opens closer in, on where you stand (drag or pinch for the rest).
  const opened = useRef(false);
  const { focus, width } = zoom;
  useEffect(() => {
    if (opened.current || !width) return;
    opened.current = true;
    const here = POS[hereId];
    if (width < PHONE_MAP_PX && here) focus(here.x / MAP_WIDTH, here.y / MAP_HEIGHT, PHONE_MAP_ZOOM);
  }, [width, focus, POS, hereId]);
  // Close up, each region's hunting grounds are named where they lie on the painting (GROUND_POS).
  const detail = zoom.detail;
  const grounds = upper || below || beyond ? [] : HUNTING_GROUNDS.filter((g) => POS[g.regionId]);

  // Every road once, not twice: neighbours are listed from both ends.
  const roads: [string, string][] = [];
  for (const r of regions) for (const n of r.neighbours) if (r.id < n) roads.push([r.id, n]);

  return (
    <div className="world-map-wrap">
      {/* Mounted as a handscroll: a wooden roller at either end and a border of silk brocade
          round the painting (art/ui/scroll-roller.png, silk.png; drawn stand-ins until then). */}
      <div className="map-mount" data-bleed>
      <span className="map-roller" aria-hidden="true" />
      <div className="map-silk">
      <div
        ref={zoom.box}
        className={`world-map ${art ? 'painted' : ''} ${upper ? 'upper' : ''} ${below ? 'below' : ''} ${beyond ? 'beyond' : ''} ${zoom.z > 1 ? 'zoomed' : ''}`}
        role="group"
        aria-label={upper ? 'Map of the Upper Lands' : below ? 'Map of the world below' : beyond ? 'Chart of the lands beyond the Dao' : 'World map'}
        {...zoom.handlers}
      >
        {/* Everything that lies on the land moves and scales together, the names with it: they are
            lettered on the painting, so a close look shows the land and its names larger. */}
        <div
          className="wm-canvas"
          style={{
            transform: `translate(${-zoom.ox * zoom.z * 100}%, ${-zoom.oy * zoom.z * 100}%) scale(${zoom.z})`,
          }}
        >
        <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="world-map-svg" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id="wm-ground" cx="50%" cy="45%" r="75%">
              <stop offset="0%" style={{ stopColor: 'var(--panel)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--bg)' }} />
            </radialGradient>
            <filter id="wm-soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="28" />
            </filter>
          </defs>

          {art ? (
            <image href={art} x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} preserveAspectRatio="xMidYMid slice" />
          ) : (
            <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#wm-ground)" />
          )}

          {/* Each region as a wash of its colour — territory, not a boundary line. */}
          {!art &&
            regions.map((r) => {
              const p = POS[r.id];
              return <ellipse key={r.id} cx={p.x} cy={p.y} rx={120} ry={92} fill={LOOK[r.id].tint} opacity={0.16} filter="url(#wm-soft)" />;
            })}

          {/* Roads, gently curved so they read as paths rather than a diagram. */}
          {roads.map(([a, b]) => {
            const pa = POS[a];
            const pb = POS[b];
            const mx = (pa.x + pb.x) / 2 + (pb.y - pa.y) * 0.08;
            const my = (pa.y + pb.y) / 2 - (pb.x - pa.x) * 0.08;
            const walking = travelling && ((a === hereId && b === goingTo) || (b === hereId && a === goingTo));
            return (
              <path
                key={`${a}-${b}`}
                d={`M${pa.x},${pa.y} Q${mx},${my} ${pb.x},${pb.y}`}
                className={`wm-road ${walking ? 'walking' : ''}`}
              />
            );
          })}

          {/* The gate roads, running off this map onto the others. */}
          {gates.map(({ from, tag }) => {
            const gate = POS[from];
            return <path key={from} d={`M${gate.x},${gate.y} Q${(gate.x + tag.x) / 2 + 40},${(gate.y + tag.y) / 2} ${tag.x},${tag.y}`} className="wm-road gate" />;
          })}
        </svg>

        {/* Mist drifting slowly over the land, and the painting's edges darkening into the silk as
            an old scroll's do. Still under Reduced motion. Behind every marker, never over one. */}
        {!hidden && (
          <>
            <div className="map-mist" aria-hidden="true" />
            <div className="map-mist two" aria-hidden="true" />
            <TideWash />
          </>
        )}

        {/* The places, as real buttons laid over the drawing. Percent positions keep them on their
            spot at any width, because the SVG scales by the same proportions. */}
        {regions.map((r) => {
          const p = POS[r.id];
          const town = SETTLEMENT_BY_REGION[r.id];
          const sect = r.heldBy ? SECT_BY_ID[r.heldBy] : null;
          const locked = s.player.realm < r.realmReq;
          const isHere = r.id === hereId && !travelling;
          // A town at war, or taken (systems/invasion.ts), marked on its medallion.
          const besieged = !!town && s.invasion.active?.townId === town.id;
          const fallen = !!town && (s.invasion.fallen[town.id] ?? 0) > Date.now();
          const at = (dx: number, dy: number) => ({ left: `${((p.x + dx) / MAP_WIDTH) * 100}%`, top: `${((p.y + dy) / MAP_HEIGHT) * 100}%` });
          const layout = PLACE_LAYOUT[r.id] ?? { sect: SECT_OFFSET, align: 'centre' as const };
          const marks = [
            town && merchantTowns.has(town.id) && { icon: '🐫', says: 'a travelling merchant is here' },
            rifts.has(r.id) && { icon: '🌀', says: 'a Void Rift is open here today' },
            town?.venues.includes('auction') && { icon: '🔨', says: 'an auction hall' },
            town && s.clan.founded && s.clan.seat === town.id && { icon: '🏮', says: `the seat of the ${s.clan.name}` },
            throne && throne.capital === r.id && { icon: '👑', says: `your throne: you rule ${throne.name.replace(/^The /, 'the ')} from here` },
          ].filter((m): m is { icon: string; says: string } => !!m);
          return (
            <div key={r.id} className={`wm-place ${locked ? 'locked' : ''} ${selected === r.id ? 'selected' : ''} ${isHere ? 'here' : ''} ${besieged ? 'besieged' : ''} ${fallen ? 'fallen' : ''}`}>
              <button
                type="button"
                className={`wm-town ${town ? `tier-${town.tier}` : 'wild'} label-${layout.align}`}
                style={at(0, 0)}
                aria-label={`${town ? `${town.name}, ` : ''}${regionName(r.id)}${isHere ? ', you are here' : ''}${besieged ? ', under attack' : ''}${fallen ? ', fallen to invaders' : ''}${marks.map((m) => `, ${m.says}`).join('')}${locked ? `, needs ${realmTitle(r.realmReq)}` : ''}`}
                aria-current={selected === r.id ? 'true' : undefined}
                onClick={() => onOpen({ kind: 'place', region: r.id })}
              >
                <span className="wm-emblem" aria-hidden="true">
                  <PlaceGlyph kind={town ? town.tier : 'wild'} />
                  {locked && <span className="wm-lock">🔒</span>}
                  {besieged && <span className="wm-war">⚔️</span>}
                  {fallen && <span className="wm-war">🔥</span>}
                  {marks.length > 0 && (
                    <span className="wm-marks">
                      {marks.map((m) => (
                        <span key={m.icon} title={m.says[0].toUpperCase() + m.says.slice(1)}>
                          {m.icon}
                        </span>
                      ))}
                    </span>
                  )}
                </span>
                <span className="wm-label">
                  <span className="wm-name">{town ? town.name : LOOK[r.id].land}</span>
                  <span className="wm-region">{regionName(r.id)}</span>
                </span>
              </button>
              {sect && (
                <button
                  type="button"
                  className="wm-sect"
                  aria-label={`${sect.name}, a sect`}
                  title={sect.name}
                  style={{ ...at(layout.sect.x, layout.sect.y), ['--banner' as string]: ALIGNMENT_INFO[sect.alignment].color }}
                  onClick={() => onOpen({ kind: 'sect', sect: sect.id, region: r.id })}
                >
                  <SectCrest id={sect.id} />
                  <span className="wm-sect-name">{sect.name}</span>
                </button>
              )}
            </div>
          );
        })}
        {gates.map(({ from, tag, to, name, leads }) => {
          // Up to the Upper Lands, out of the world below or on past the Dao; down to the mortal world,
          // below it, or back off the chart.
          const down = to === 'below' || (upper && to === 'mortal') || (beyond && to === 'upper');
          return (
            // Lettered like a place: a seal on the road's end and its name, with where it leads.
            <button
              key={from}
              type="button"
              className={`wm-gate ${down ? 'down' : 'up'}`}
              style={{ left: `${(tag.x / MAP_WIDTH) * 100}%`, top: `${(tag.y / MAP_HEIGHT) * 100}%` }}
              aria-label={`${name}, ${leads}`}
              onClick={() => onLayer?.(to)}
            >
              <span className="wm-gate-seal" aria-hidden="true">
                <PlaceGlyph kind={down ? 'down' : 'up'} />
              </span>
              <span className="wm-gate-label" aria-hidden="true">
                <span className="wm-name">{name}</span>
                <span className="wm-region">{leads}</span>
              </span>
            </button>
          );
        })}
        {/* The land's own names (data/worldMap.ts): the great ones always, the small ones closer. */}
        {(upper ? UPPER_LANDMARKS : below ? BELOW_LANDMARKS : beyond ? BEYOND_LANDMARKS : MAP_LANDMARKS)
          .filter((l) => l.kind !== 'minor' || zoom.z >= LANDMARK_ZOOM)
          .map((l) => (
            <span key={l.name} className={`wm-landmark ${l.kind}`} style={{ left: `${(l.x / MAP_WIDTH) * 100}%`, top: `${(l.y / MAP_HEIGHT) * 100}%` }}>
              {l.name}
            </span>
          ))}
        {detail &&
          grounds.map((g) => {
            const p = POS[g.regionId];
            const d = g.dist * 0.6;
            const { x, y } = GROUND_POS[g.id] ?? { x: p.x + Math.sin(g.bearing) * d, y: p.y + Math.cos(g.bearing) * d };
            return (
              <button
                key={g.id}
                type="button"
                className="wm-ground"
                style={{ left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` }}
                aria-label={`${g.name}, hunting ground in ${regionName(g.regionId)}`}
                onClick={() => onOpen({ kind: 'place', region: g.regionId })}
              >
                <span aria-hidden="true">{g.king ? '👑' : '🐾'}</span> {g.name}
              </button>
            );
          })}
        </div>
        {/* The scroll's darkened edges and its seal belong to the frame, so they stay put however
            close the land is. So does the seal stamped when a tide begins (its colour lies on the land). */}
        <div className="map-edge" aria-hidden="true" />
        <span className="map-seal" aria-hidden="true">
          <span className="han">{MAP_SEAL}</span>
        </span>
        {!hidden && <TideStamp />}
        <div className="wm-zoom" role="group" aria-label="Zoom the map">
          <button type="button" className="small" onClick={zoom.zoomIn} disabled={zoom.z >= MAP_ZOOM_MAX} aria-label="Zoom in">
            +
          </button>
          <button type="button" className="small" onClick={zoom.zoomOut} disabled={zoom.z <= 1} aria-label="Zoom out">
            −
          </button>
          {zoom.z > 1 && (
            <button type="button" className="small" onClick={zoom.reset} aria-label="See the whole map">
              ⤢
            </button>
          )}
        </div>
        {children && <div className="wm-corner">{children}</div>}
        {travelling && goingTo && (
          <div className="wm-status" role="status">
            On the road to {regionName(goingTo)} · {daysText(travelDaysLeft(s))} left
          </div>
        )}
      </div>
      </div>
      <span className="map-roller" aria-hidden="true" />
      </div>
    </div>
  );
}

/**
 * What stands at a place, drawn as a small ink pictogram in the medallion: a pagoda for a city, a
 * gateway for a town, a hut for a village, a peak where nobody lives. The size of the settlement
 * reads before its name does, the way it does on a painted map.
 */
function PlaceGlyph({ kind }: { kind: 'city' | 'town' | 'village' | 'wild' | 'up' | 'down' }) {
  return (
    <svg viewBox="0 0 32 32" className={`wm-glyph ${kind}`}>
      {kind === 'city' && (
        <>
          <path d="M16 4 L8 9 H24 Z" />
          <rect x="11" y="9" width="10" height="4" />
          <path d="M16 12 L6 18 H26 Z" />
          <rect x="10" y="18" width="12" height="4" />
          <path d="M16 21 L4 27 H28 Z" />
          <rect x="9" y="27" width="14" height="2" />
        </>
      )}
      {kind === 'town' && (
        <>
          <path d="M4 11 Q16 5 28 11 L26 13 H6 Z" />
          <rect x="8" y="13" width="3" height="15" />
          <rect x="21" y="13" width="3" height="15" />
          <rect x="7" y="17" width="18" height="2.5" />
        </>
      )}
      {kind === 'village' && (
        <>
          <path d="M16 7 L4 17 H28 Z" />
          <rect x="8" y="17" width="16" height="10" />
          <rect x="14" y="21" width="4" height="6" className="door" />
        </>
      )}
      {/* The road between the lands: steps, and which way they climb. */}
      {(kind === 'up' || kind === 'down') && (
        <>
          <path d="M4 28 H10 V23 H15 V18 H20 V13 H28 V28 Z" />
          <path d={kind === 'up' ? 'M5 15 L10.5 7 L16 15 Z' : 'M5 7 L10.5 15 L16 7 Z'} />
        </>
      )}
      {kind === 'wild' && (
        <>
          <path d="M3 27 L12 12 L17 19 L21 14 L29 27 Z" />
          <path d="M12 12 L14.5 16 L10 16 Z" className="snow" />
        </>
      )}
    </svg>
  );
}

/**
 * A sect's crest, standing over its gate: the painted emblem itself, big enough to read, on a seal
 * in the colour of its road (righteous, neutral or demonic). It was a
 * pennant carrying the emblem at a size too small to make out.
 */
function SectCrest({ id }: { id: string }) {
  return (
    <span className="wm-crest" aria-hidden="true">
      <span className="wm-crest-seal">
        <SectEmblem id={id} size={48} />
      </span>
    </span>
  );
}
