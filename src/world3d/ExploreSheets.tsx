import { townMarks } from './townMap';
import { useEffect, useMemo, useState } from 'react';
import { DAOS } from '../data/daos';
import { LANDMARK_BY_ID, SECRET_BY_ID, SECRETS } from '../data/explore';
import { MONSTERS } from '../data/combat';
import { HUNTING_GROUND_BY_ID } from '../data/hunt';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID, regionDanger, TRAVEL_SUPPLY_COST_PER_DAY } from '../data/map';
import { hasFoundLandmark, hasFoundSecret, spotRegrowsIn } from '../engine/systems/explore';
import { regionName, travelBlocker } from '../engine/systems/map';
import { Modal } from '../ui/components';
import { fmtInt } from '../ui/format';
import { useGame } from '../ui/useGame';
import type { Mover } from './controller';
import type { Site } from './site';
import { heightAt, WALK_RADIUS } from './terrain';
import { compass, spotTint } from './finds';
import type { Waystone } from './wilds';
import { CloseMark } from '../ui/CloseMark';

/**
 * The sheets that exploring opens over the scene (docs/SPEC.md (M19), M19.5): a waystone's road, a
 * secret found, a landmark reached, and the map of the region you are walking.
 */

/** A waystone: where the road goes, what it asks, and setting out. */
export function WaystoneSheet({ way, onClose, onSetOut }: { way: Waystone; onClose: () => void; onSetOut: () => void }) {
  const game = useGame();
  const s = game.state;
  const to = REGION_MAP_BY_ID[way.to];
  const blocker = travelBlocker(s, way.to);
  const cost = to.travelDays * TRAVEL_SUPPLY_COST_PER_DAY;
  return (
    <Modal title={`The road to ${regionName(way.to)}`} onClose={onClose}>
      <p className="talk-scene">{to.atmosphere}</p>
      <dl className="walk-facts">
        <div><dt>On the road</dt><dd>{to.travelDays} days</dd></div>
        <div><dt>Supplies</dt><dd>{fmtInt(cost)} spirit stones</dd></div>
        <div><dt>The land</dt><dd>{to.terrain}</dd></div>
        <div><dt>Danger</dt><dd>{regionDanger(to.danger)}</dd></div>
      </dl>
      <p className="faint text-sm">Setting out ends your walk here. The journey is the same as from the map, and the rest of your cultivation keeps running while you are on the road.</p>
      {blocker && <p className="warning-text" role="note">{blocker}</p>}
      <div className="row wrap">
        <button
          className="primary"
          disabled={!!blocker}
          onClick={() => {
            if (game.travelTo(way.to)) onSetOut();
          }}
        >
          Set out
        </button>
        <button onClick={onClose}>Not yet</button>
      </div>
    </Modal>
  );
}

/** What was in a secret, read when it is found. */
export function SecretSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const def = SECRET_BY_ID[id];
  return (
    <Modal title={def.name} onClose={onClose}>
      <p className="talk-line">{def.found}</p>
      <ul className="walk-gains" aria-label="You found">
        <li>{fmtInt(def.spiritStones)} spirit stones</li>
        {def.items.map((it) => (
          <li key={it.itemId}>
            {it.qty} × {ITEMS[it.itemId]?.name ?? it.itemId}
          </li>
        ))}
      </ul>
      <div className="row">
        <button className="primary" onClick={onClose}>
          Walk on
        </button>
      </div>
    </Modal>
  );
}

/** Reaching a landmark for the first time: its name and its story, over the top of the scene. */
export function LandmarkCard({ id, onClose }: { id: string; onClose: () => void }) {
  const def = LANDMARK_BY_ID[id];
  return (
    <section className="walk-hud walk-found" aria-labelledby="walk-found-name">
      <div className="walk-found-card">
        <div className="spread">
          <span className="walk-found-eyebrow">Landmark found</span>
          <button className="small" onClick={onClose} aria-label="Close">
            <CloseMark />
          </button>
        </div>
        <h3 id="walk-found-name">{def.name}</h3>
        <p>{def.lore}</p>
        <p className="walk-found-dao">Standing here, your understanding of the {DAOS[def.dao].name} deepens.</p>
      </div>
    </section>
  );
}

/** The land seen from above, painted once per region: water, lava, and the land's own colours by height. */
const painted = new Map<string, string>();
function paintLand(site: Site): string {
  const hit = painted.get(site.regionId);
  if (hit) return hit;
  const N = 130;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const x = c.getContext('2d');
  if (!x) return '';
  const img = x.createImageData(N, N);
  const land = site.land;
  const cols = [land.colours.low, land.colours.mid, land.colours.high, land.colours.peak].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  let lo = Infinity;
  let hi = -Infinity;
  const hs: number[] = [];
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const h = heightAt(land, ((i + 0.5) / N) * 2 * WALK_RADIUS - WALK_RADIUS, ((j + 0.5) / N) * 2 * WALK_RADIUS - WALK_RADIUS);
      hs.push(h);
      if (h > land.waterLevel) {
        lo = Math.min(lo, h);
        hi = Math.max(hi, h);
      }
    }
  }
  for (let k = 0; k < N * N; k++) {
    const h = hs[k];
    let rgb: number[];
    if (h <= land.waterLevel) rgb = land.lava ? [196, 74, 30] : [58, 88, 108];
    else {
      const t = Math.min(0.999, Math.max(0, (h - lo) / Math.max(1, hi - lo))) * 3;
      const a = cols[Math.floor(t)];
      const b = cols[Math.min(3, Math.floor(t) + 1)];
      const f = t - Math.floor(t);
      // Shaded from the north-west, so the hills stand up off the page.
      const east = hs[k + 1] ?? h;
      const south = hs[k + N] ?? h;
      const shade = Math.max(0.72, Math.min(1.18, 1 - (east - h + south - h) * 0.06));
      rgb = a.map((v, n) => Math.min(255, (v + (b[n] - v) * f) * shade));
    }
    img.data.set([rgb[0], rgb[1], rgb[2], 255], k * 4);
  }
  x.putImageData(img, 0, 0);
  const url = c.toDataURL();
  painted.set(site.regionId, url);
  return url;
}

/**
 * The region from above: the town, the sect, the roads out, the landmarks (named once found, a
 * question mark until then), the secrets you have found, the gathering spots, and you. Everything on
 * it is also written out beside it, for anybody who cannot see the picture.
 */
/**
 * The small map in the corner of the walk: the land, its roads, the landmarks you have found, and
 * you, with the way you face. Read off the walker a few times a second rather than every frame, as
 * a glance at a map does not need to be smoother than that. Opens the full map when pressed.
 */
export function MiniMap({ site, mover, onOpen }: { site: Site; mover: () => Mover; onOpen: () => void }) {
  const s = useGame().state;
  const bg = useMemo(() => paintLand(site), [site]);
  const [me, setMe] = useState(() => mover());
  useEffect(() => {
    const t = setInterval(() => setMe({ ...mover() }), 250);
    return () => clearInterval(t);
  }, [mover]);
  const R = WALK_RADIUS;
  const facing = (me.facing * 180) / Math.PI;
  return (
    <button className="walk-minimap" onClick={onOpen} aria-label="Map of the region: open the full map">
      <svg viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} aria-hidden="true">
        <clipPath id="walk-minimap-clip">
          <circle r={R} />
        </clipPath>
        <g clipPath="url(#walk-minimap-clip)">
          {bg && <image href={bg} x={-R} y={-R} width={R * 2} height={R * 2} preserveAspectRatio="none" />}
          {(site.land.roads ?? []).map((r, i) => (
            <line key={i} x1={r.a.x} y1={r.a.z} x2={r.b.x} y2={r.b.z} stroke="#e8dcb8" strokeWidth={r.width * 1.4} strokeLinecap="round" opacity={0.8} />
          ))}
          {site.town && (townMarks(site)
            ? townMarks(site)!.map((b, i) => <rect key={`${b.id}:${i}`} x={-b.w / 2} y={-b.d / 2} width={b.w} height={b.d} transform={`translate(${b.x} ${b.z}) rotate(${(-b.rot * 180) / Math.PI})`} fill="#2a2420" stroke="#e8c870" strokeWidth={b.venue ? 2.2 : 1.2} />)
            : <rect x={-16} y={-16} width={32} height={32} rx={3} fill="#2a2420" stroke="#e8c870" strokeWidth={3} />)}
          {site.landmarks.map((l) => (
            <circle key={l.id} cx={l.x} cy={l.z} r={8} fill={hasFoundLandmark(s, l.id) ? '#e8c870' : '#1a1614'} stroke="#e8c870" strokeWidth={2.5} />
          ))}
        </g>
        <circle r={R - 1} fill="none" stroke="#0b0d0e" strokeWidth={5} />
        <g transform={`translate(${me.x} ${me.z}) rotate(${-facing})`}>
          <path d="M0 14 L10 -10 L0 -4 L-10 -10 Z" fill="#6ae0a0" stroke="#0b0d0e" strokeWidth={2.5} />
        </g>
      </svg>
    </button>
  );
}

export function RegionMapSheet({ site, me, onClose }: { site: Site; me: Mover; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  const bg = useMemo(() => paintLand(site), [site]);
  const R = WALK_RADIUS;
  const landmarks = site.landmarks.map((l) => ({ ...l, found: hasFoundLandmark(s, l.id) }));
  const secrets = SECRETS.filter((x) => x.regionId === site.regionId).map((d) => ({ def: d, at: site.secrets.find((x) => x.id === d.id), found: hasFoundSecret(s, d.id) }));
  const readySpots = site.spots.filter((x) => spotRegrowsIn(s, site.regionId, x.i) === 0).length;
  const facing = (me.facing * 180) / Math.PI;
  return (
    <Modal title={`Map of ${regionName(site.regionId)}`} onClose={onClose} wide>
      <div className="walk-map">
        <svg viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} role="img" aria-labelledby="walk-map-title" className="walk-map-svg">
          <title id="walk-map-title">{`${regionName(site.regionId)} from above, north at the top. The lists beside it say what is on it.`}</title>
          {bg && <image href={bg} x={-R} y={-R} width={R * 2} height={R * 2} preserveAspectRatio="none" />}
          <circle r={R} fill="none" stroke="#0b0d0e" strokeWidth="2" />
          {(site.land.roads ?? []).map((r, i) => (
            <line key={i} x1={r.a.x} y1={r.a.z} x2={r.b.x} y2={r.b.z} stroke="#e8dcb8" strokeWidth={r.width * 0.8} strokeLinecap="round" opacity={0.85} />
          ))}
          {site.town && (townMarks(site)
            ? townMarks(site)!.map((b, i) => <rect key={`${b.id}:${i}`} x={-b.w / 2} y={-b.d / 2} width={b.w} height={b.d} transform={`translate(${b.x} ${b.z}) rotate(${(-b.rot * 180) / Math.PI})`} fill="#2a2420" stroke="#e8c870" strokeWidth={b.venue ? 1.4 : 0.7} />)
            : <rect x={-18} y={-18} width={36} height={36} rx={3} fill="#2a2420" stroke="#e8c870" strokeWidth={1.5} />)}
          {site.sect && <rect x={site.sect.x - 14} y={site.sect.z - 14} width={28} height={28} rx={3} fill="#1e2a3a" stroke="#e8c870" strokeWidth={1.5} />}
          {site.grounds.map((g) => (
            <g key={g.id}>
              <circle cx={g.x} cy={g.z} r={g.r} fill="rgba(160, 40, 30, 0.22)" stroke="#e05a44" strokeWidth={1.2} strokeDasharray="4 3" />
              <text x={g.x} y={g.z + 3} textAnchor="middle" className="walk-map-label">{g.name}</text>
            </g>
          ))}
          {site.spots.map((x) => {
            const ready = spotRegrowsIn(s, site.regionId, x.i) === 0;
            return <circle key={x.i} cx={x.x} cy={x.z} r={2.6} fill={ready ? spotTint(x.actionId) : 'none'} stroke="#0b0d0e" strokeWidth={1} />;
          })}
          {secrets.map((x) => x.found && x.at && <rect key={x.def.id} x={x.at.x - 3} y={x.at.z - 3} width={6} height={6} fill="#f6e7bd" stroke="#0b0d0e" strokeWidth={1} transform={`rotate(45 ${x.at.x} ${x.at.z})`} />)}
          {site.waystones.map((w) => (
            <g key={w.to}>
              <circle cx={w.x} cy={w.z} r={4} fill="#8a857a" stroke="#0b0d0e" strokeWidth={1.2} />
              <text x={w.x} y={w.z + (w.z < 0 ? 12 : -8)} textAnchor="middle" className="walk-map-label">{regionName(w.to)}</text>
            </g>
          ))}
          {landmarks.map((l) => (
            <g key={l.id}>
              <circle cx={l.x} cy={l.z} r={5.5} fill={l.found ? '#e8c870' : '#1a1614'} stroke={l.found ? '#0b0d0e' : '#e8c870'} strokeWidth={1.2} />
              <text x={l.x} y={l.z + 2.6} textAnchor="middle" className="walk-map-mark">{l.found ? '★' : '?'}</text>
              {l.found && <text x={l.x} y={l.z - 9} textAnchor="middle" className="walk-map-label">{l.name}</text>}
            </g>
          ))}
          <g transform={`translate(${me.x} ${me.z}) rotate(${-facing})`}>
            <path d="M0 7 L5 -5 L0 -2 L-5 -5 Z" fill="#6ae0a0" stroke="#0b0d0e" strokeWidth={1.2} />
          </g>
        </svg>
        {/* Focusable, because it scrolls once the region's lists outgrow the sheet: a keyboard has
            to be able to reach it to scroll it. */}
        <div className="walk-map-lists" tabIndex={0} role="region" aria-label="What the map shows">
          <h3>
            Landmarks <span className="faint">{landmarks.filter((l) => l.found).length} of {landmarks.length}</span>
          </h3>
          <ul>
            {landmarks.map((l) => (
              <li key={l.id}>{l.found ? <><strong>{l.name}</strong>: {LANDMARK_BY_ID[l.id].lore}</> : <span className="faint">Not yet found (a “?” on the map).</span>}</li>
            ))}
          </ul>
          <h3>
            Secrets <span className="faint">{secrets.filter((x) => x.found).length} of {secrets.length}</span>
          </h3>
          <ul>
            {secrets.map((x) => (
              <li key={x.def.id}>{x.found ? <strong>{x.def.name}</strong> : <span className="faint">{x.def.hint}</span>}</li>
            ))}
          </ul>
          <h3>Hunting grounds</h3>
          <ul>
            {site.grounds.map((g) => {
              const def = HUNTING_GROUND_BY_ID[g.id];
              return (
                <li key={g.id}>
                  <strong>{g.name}</strong>, to the {compass(Math.atan2(g.x, g.z))}: {def.monsters.map((id) => MONSTERS[id]?.name ?? id).join(', ')}
                  {def.king && <>, and its king, {MONSTERS[def.king]?.name}</>}
                </li>
              );
            })}
          </ul>
          <h3>Roads out</h3>
          <ul>
            {site.waystones.map((w) => (
              <li key={w.to}>
                To {regionName(w.to)}, to the {compass(w.bearing)}
              </li>
            ))}
          </ul>
          <p className="faint text-sm">
            {readySpots} of {site.spots.length} gathering spots ready to pick (the coloured dots).
          </p>
        </div>
      </div>
    </Modal>
  );
}
