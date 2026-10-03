import type { ReactNode } from 'react';
import { daysText, REGION_MAP } from '../../data/map';
import { realmTitle } from '../../data/realms';
import { ALIGNMENT_INFO, SECT_BY_ID } from '../../data/sects';
import { SETTLEMENT_BY_REGION } from '../../data/settlements';
import { MAP_HEIGHT, MAP_WIDTH, PLACE_LAYOUT, REGION_LOOK, REGION_POS, SECT_OFFSET } from '../../data/worldMap';
import { currentRegionId, isTravelling, regionName, travelDaysLeft } from '../../engine/systems/map';
import { worldMapArt } from '../art/gameArt';
import { SectEmblem } from '../art/SectEmblem';
import { MAP_SEAL } from '../han';
import { useGame } from '../useGame';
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
 * `art/world/world-map.png` is made (see art/WORLD-PROMPTS.txt) it goes underneath as the ground, and the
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
export function WorldMap({ onOpen, children, hidden = false }: { onOpen: (o: Opened) => void; children?: ReactNode; hidden?: boolean }) {
  const game = useGame();
  const s = game.state;
  const hereId = currentRegionId(s);
  const travelling = isTravelling(s);
  const goingTo = s.map.travellingTo;
  const art = worldMapArt();

  // Every road once, not twice: neighbours are listed from both ends.
  const roads: [string, string][] = [];
  for (const r of REGION_MAP) for (const n of r.neighbours) if (r.id < n) roads.push([r.id, n]);

  return (
    <div className="world-map-wrap">
      {/* Mounted as a handscroll: a wooden roller at either end and a border of silk brocade
          round the painting (art/ui/scroll-roller.png, silk.png; drawn stand-ins until then). */}
      <div className="map-mount" data-bleed>
      <span className="map-roller" aria-hidden="true" />
      <div className="map-silk">
      <div className={`world-map ${art ? 'painted' : ''}`} role="group" aria-label="World map">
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
            REGION_MAP.map((r) => {
              const p = REGION_POS[r.id];
              return <ellipse key={r.id} cx={p.x} cy={p.y} rx={120} ry={92} fill={REGION_LOOK[r.id].tint} opacity={0.16} filter="url(#wm-soft)" />;
            })}

          {/* Roads, gently curved so they read as paths rather than a diagram. */}
          {roads.map(([a, b]) => {
            const pa = REGION_POS[a];
            const pb = REGION_POS[b];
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
        </svg>

        {/* Mist drifting slowly over the land, and the painting's edges darkening into the silk as
            an old scroll's do. Still under Reduced motion. Behind every marker, never over one. */}
        {!hidden && (
          <>
            <div className="map-mist" aria-hidden="true" />
            <div className="map-mist two" aria-hidden="true" />
          </>
        )}
        <div className="map-edge" aria-hidden="true" />
        {/* A seal in the corner, as a painting is signed. */}
        <span className="map-seal" aria-hidden="true">
          <span className="han">{MAP_SEAL}</span>
        </span>

        {/* The places, as real buttons laid over the drawing. Percent positions keep them on their
            spot at any width, because the SVG scales by the same proportions. */}
        {REGION_MAP.map((r) => {
          const p = REGION_POS[r.id];
          const town = SETTLEMENT_BY_REGION[r.id];
          const sect = r.heldBy ? SECT_BY_ID[r.heldBy] : null;
          const locked = s.player.realm < r.realmReq;
          const isHere = r.id === hereId && !travelling;
          const at = (dx: number, dy: number) => ({ left: `${((p.x + dx) / MAP_WIDTH) * 100}%`, top: `${((p.y + dy) / MAP_HEIGHT) * 100}%` });
          const layout = PLACE_LAYOUT[r.id] ?? { sect: SECT_OFFSET, align: 'centre' as const };
          return (
            <div key={r.id} className={`wm-place ${locked ? 'locked' : ''} ${isHere ? 'here' : ''}`}>
              <button
                type="button"
                className={`wm-town ${town ? `tier-${town.tier}` : 'wild'} label-${layout.align}`}
                style={at(0, 0)}
                aria-label={`${town ? `${town.name}, ` : ''}${regionName(r.id)}${isHere ? ', you are here' : ''}${locked ? `, needs ${realmTitle(r.realmReq)}` : ''}`}
                onClick={() => onOpen({ kind: 'place', region: r.id })}
              >
                <span className="wm-emblem" aria-hidden="true">
                  <PlaceGlyph kind={town ? town.tier : 'wild'} />
                  {locked && <span className="wm-lock">🔒</span>}
                </span>
                <span className="wm-label">
                  <span className="wm-name">{town ? town.name : REGION_LOOK[r.id].land}</span>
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
                </button>
              )}
            </div>
          );
        })}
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
function PlaceGlyph({ kind }: { kind: 'city' | 'town' | 'village' | 'wild' }) {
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
