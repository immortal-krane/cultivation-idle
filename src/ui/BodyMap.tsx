import { useEffect, useId, useReducer, useRef } from 'react';
import { ACUPOINTS, MAJOR_ACUPOINTS, RESONANCE_WINDOW } from '../data/cycles';
import { acupointCost, firstBlockedIndex, lapSeconds, routeDef } from '../engine/systems/circulation';
import { useSettings } from '../platform/settings';
import { isDualCultivating } from '../engine/systems/companions';
import { useGame } from './useGame';
import { seatedPoint } from './seatedPoint';
import { CultivationField } from './fx/CultivationField';
import { cultivatorArt, sceneArt } from './art/gameArt';
import { ART_SCALE, ART_VIEW, CHART, pointOnRoute, toArt, type Pt } from './bodyArt';
import { dantianLook } from '../data/dantian';
import { DantianAura, DantianCore, QiMotes, RisingHalo } from './art/Dantian';
import { currentRank } from '../engine/systems/ascent';
import { ELEMENT_INFO } from '../data/roots';
import { onBeat, stepAnimations } from './svgPace';

/** How far behind the pulse each mote of its trail runs, as a share of a lap. */
const TRAIL = [0.01, 0.02, 0.032, 0.046, 0.062];

/** The engine's lap progress, carried on between its 100 ms updates. */
type Sync = { progress: number; time: number };
const displayProgress = (sync: Sync, lapSec: number, running: boolean) =>
  running ? (sync.progress + Math.min((performance.now() - sync.time) / 1000, 0.25) / lapSec) % 1 : sync.progress;

/** The acupoint the pulse is passing, where a press would resonate; -1 between points. */
function pointInWindow(progress: number, n: number, guided: readonly number[]): number {
  const seg = progress * n;
  const nearest = Math.round(seg);
  return nearest > 0 && Math.abs(seg - nearest) <= RESONANCE_WINDOW && !guided.includes(nearest) ? nearest % n : -1;
}

/** The figure's shapes, drawn twice by BodyMap: once blurred as an aura, once as the body. */
export function Figure() {
  return (
    <>
      <ellipse cx="100" cy="31" rx="19" ry="23" />
      <ellipse cx="100" cy="9" rx="8" ry="6" />
      <rect x="91" y="50" width="18" height="24" rx="6" />
      <path d="M72,80 Q100,70 128,80 L140,96 C138,150 132,200 130,240 C134,290 140,330 141,354 Q100,363 59,354 C60,330 66,290 70,240 C68,200 62,150 60,96 Z" />
      <polyline points="65,94 49,158 39,221" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <polyline points="135,94 151,158 164,238" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

export function BodyMap({ seated: wantSeated = false }: { seated?: boolean } = {}) {
  const game = useGame();
  const settings = useSettings();
  const s = game.state;
  const c = s.circulation;
  const route = routeDef(c.route);
  const n = route.points.length;
  const meditating = s.action?.type === 'meditate';
  const blocked = firstBlockedIndex(s);
  const feedback = game.lastGuide && Date.now() - game.lastGuide.at < 900 ? game.lastGuide.result : null;
  // The acupoint a resonant press just landed on, for a moment: a gold ring opens out from it, so the
  // timing feels caught where the eye was rather than only named in words under the figure.
  const struck = game.lastGuide?.point && settings.visualEffects && Date.now() - game.lastGuide.at < 400 ? game.lastGuide : null;
  const lapSec = lapSeconds(s);
  const sync = useRef<Sync>({ progress: c.lapProgress, time: performance.now() });
  if (sync.current.progress !== c.lapProgress) sync.current = { progress: c.lapProgress, time: performance.now() };
  const display = displayProgress(sync.current, lapSec, meditating);
  // The seated qi painting (art/cultivators/qi.png) where it is asked for and there; else the standing chart.
  const qiArt = wantSeated ? cultivatorArt('qi') : undefined;
  const seated = !!qiArt;
  const art = qiArt ?? sceneArt('meridians-figure');
  const P = (p: Pt): Pt => (seated ? seatedPoint(p, true) : art ? toArt(p) : p);
  const coords = route.points.map((id) => P(ACUPOINTS[id]));

  // Pulse position. A blocked route sends qi out to the blockage and back.
  // Map endpoints before interpolating. The painting's piecewise mapping is nonlinear: mapping
  // an interpolated data point would make qi wander off the straight segment it is following.
  const pulseAt = (progress: number) => pointOnRoute(coords, progress, blocked);
  const pulse = pulseAt(display);
  const nearIndex = blocked < 0 ? pointInWindow(display, n, c.guided) : -1;
  // Dual cultivation: your partner's qi circles the same route in the opposite direction.
  const dual = isDualCultivating(s);
  const partnerPulse = dual ? pulseAt((1 - display) % 1) : null;
  // A fading trail of qi motes behind the pulse.
  const trail = meditating && settings.visualEffects && !settings.reducedMotion
    ? TRAIL.map((lag) => pulseAt((display - lag + 1) % 1))
    : [];

  // Between the game's own updates the qi is moved straight on the drawing: redrawing the whole figure
  // through React for each step of it was most of what an open page cost (svgPace.ts). React draws it
  // again only when the pulse comes into an acupoint's window or leaves it, so the ring is on time.
  const svg = useRef<SVGSVGElement>(null);
  const [, redraw] = useReducer((x: number) => x + 1, 0);
  const held = useRef(new WeakSet<Animation>());
  const live = useRef({ lapSec, pulseAt, near: -1, guided: c.guided, blocked, n });
  useEffect(() => { live.current = { lapSec, pulseAt, near: nearIndex, guided: c.guided, blocked, n }; });
  useEffect(() => {
    const root = svg.current;
    if (!meditating || !root) return;
    let frame = 0;
    let last = performance.now();
    let seen = true;
    const put = (el: Element | null, p: Pt) => {
      el?.setAttribute('cx', String(p.x));
      el?.setAttribute('cy', String(p.y));
    };
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      if (!onBeat(now)) return;
      const dt = Math.min(100, now - last);
      last = now;
      const v = live.current;
      const at = displayProgress(sync.current, v.lapSec, true);
      put(root.querySelector(':scope > .qi-pulse:not(.partner)'), v.pulseAt(at));
      put(root.querySelector(':scope > .qi-pulse.partner'), v.pulseAt((1 - at) % 1));
      root.querySelectorAll(':scope > .qi-trail').forEach((el, i) => put(el, v.pulseAt((at - TRAIL[i] + 1) % 1)));
      stepAnimations(root, dt, held.current);
      const near = v.blocked < 0 ? pointInWindow(at, v.n, v.guided) : -1;
      if (near !== v.near) {
        v.near = near;
        redraw();
      }
    };
    // Nothing moves on a figure scrolled out of sight.
    const eye = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === seen) return;
      seen = entry.isIntersecting;
      cancelAnimationFrame(frame);
      last = performance.now();
      if (seen) frame = requestAnimationFrame(step);
    });
    eye.observe(root);
    frame = requestAnimationFrame(step);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [meditating]);

  const opened = new Set(c.opened);
  const uid = useId().replace(/:/g, '');

  // The painted meridian chart is the body, when it exists: the points are placed on it by
  // bodyArt.ts and everything is drawn in the painting's own pixels. Without it, the drawn figure
  // below, in the 200 × 360 units the acupoint data was written in. All the arithmetic above stays
  // in drawing coordinates: both the pulse and its endpoints use the same mapped route.
  // The figure on a transparent ground (see scripts/build-art.mjs), so the panel shows around the
  // body. The build only writes it for the painting bodyArt.ts was measured on (meridianChart.json),
  // so a new chart that has not been measured yet leaves the drawn figure in place rather than
  // putting the old chart's points on a new body.
  // Markers on the seated painting drawn a size larger, to read at the panel's size.
  const k = seated ? 1.3 : art ? ART_SCALE : 1;
  const view = seated ? '-8 -18 376 386' : art ? `${ART_VIEW.x} ${ART_VIEW.y} ${ART_VIEW.width} ${ART_VIEW.height}` : '-6 -42 212 414';
  const dantian = P({ x: 100, y: 196 });
  // What the dantian holds at this realm (data/dantian.ts), and the frame for the light that
  // spreads over the whole body in the higher realms.
  const look = dantianLook(s.player.realm, s.player);
  const head = P({ x: 100, y: 30 });
  const crown = P({ x: 100, y: 0 });
  const soles = P({ x: 100, y: 350 });
  const palm = P({ x: 166, y: 238 });
  const body = { cx: dantian.x, cy: (crown.y + soles.y) / 2, rx: (palm.x - dantian.x) * 1.2, ry: ((soles.y - crown.y) / 2) * 1.08 };

  const segments = coords.map((a, i) => {
    const b = coords[(i + 1) % n];
    const flowing = opened.has(route.points[i]) && opened.has(route.points[(i + 1) % n]);
    return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`route-seg ${flowing ? 'open' : 'closed'}`} />;
  });

  return (
    <figure className="bodymap-figure">
    <svg
      ref={svg}
      className={`bodymap ${seated ? 'seated' : ''} ${meditating ? 'meditating' : ''} ${art ? 'painted' : ''}`}
      viewBox={view}
      role="img"
      aria-label={`${route.name} circulation map. In your dantian: ${look.title}.`}
      // Tapping the figure guides qi, as the button and Space do: on a phone the button sits below
      // the figure, and the pulse and the button could not both be watched (a player's note).
      onPointerDown={(e) => {
        if (!meditating || blocked >= 0) return;
        e.preventDefault();
        game.guide(e.pointerType === 'touch');
      }}
      style={meditating && blocked < 0 ? { cursor: 'pointer', touchAction: 'manipulation' } : undefined}
    >
      <defs>
        <linearGradient id={`${uid}-robe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--panel-2)' }} />
          <stop offset="1" style={{ stopColor: 'var(--bg-2)' }} />
        </linearGradient>
        <radialGradient id={`${uid}-dantian`}>
          <stop offset="0" style={{ stopColor: 'var(--jade)', stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: 'var(--jade)', stopOpacity: 0 }} />
        </radialGradient>
        <filter id={`${uid}-aura`} x="-40%" y="-20%" width="180%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* The cultivator: robed, standing, arms loose. Drawn once as an aura behind and once as the
          figure, so qi reads as coming off the body rather than being painted beside it. The
          shapes are sized to enclose every acupoint in data/cycles.ts — the points sit on this
          body, not beside it. */}
      {look.rings === 0 && <RisingHalo realm={s.player.realm} bodyRank={currentRank(s)} head={head} u={k} uid={`${uid}-rh`} />}
      <DantianAura look={look} head={head} body={body} u={k} uid={`${uid}-dt`} />
      {art ? (
        <CultivationField road="qi" enabled={seated && settings.visualEffects && !settings.reducedMotion}
          active={meditating} light={settings.lightWalk} level={s.player.realm} surge={struck?.at}
          accent={s.player.root.elements.map(e => ELEMENT_INFO[e.element].color)[0]}>
          <image href={art} x="0" y="0" width={seated ? 360 : CHART.width} height={seated ? 360 : CHART.height} className="bodymap-art" />
        </CultivationField>
      ) : (
        <>
          <g className="silhouette-aura" filter={`url(#${uid}-aura)`}>
            <Figure />
          </g>
          <g className="silhouette" fill={`url(#${uid}-robe)`} stroke={`url(#${uid}-robe)`}>
            <Figure />
          </g>
          <g className="silhouette-detail">
            <path d="M88,78 L100,112 L112,78" />
            <rect x="71" y="190" width="58" height="9" rx="3" />
          </g>
        </>
      )}
      <circle cx={dantian.x} cy={dantian.y} r={30 * k} className="dantian" fill={`url(#${uid}-dantian)`} style={{ transformOrigin: `${dantian.x}px ${dantian.y}px` }} />
      {meditating && settings.visualEffects && !settings.reducedMotion && (
        <QiMotes
          at={dantian}
          colors={s.player.root.elements.map((e) => ELEMENT_INFO[e.element].color)}
          count={8 + Math.min(6, s.player.realm)}
          lapSec={lapSeconds(s)}
          u={k}
          spread={{ x: body.rx * 0.95, y: body.ry * 0.65 }}
        />
      )}

      {segments}

      {MAJOR_ACUPOINTS.map((gate) => {
        const open = s.gates.opened.includes(gate.id);
        const assault = s.gates.assault?.target === gate.id;
        return gate.positions.map((pos0, i) => {
          const pos = P(pos0);
          const d = 3.8 * k;
          return (
          <g key={`${gate.id}-${i}`} className={`gate ${open ? 'open' : ''} ${assault ? 'assault' : ''}`}>
            <title>
              {gate.name}, {gate.meaning}
              {open ? ' (open)' : assault ? ' (under assault)' : ' (sealed Heavenly Gate)'}
            </title>
            <polygon points={`${pos.x},${pos.y - d} ${pos.x + d},${pos.y} ${pos.x},${pos.y + d} ${pos.x - d},${pos.y}`} />
          </g>
          );
        });
      })}

      {coords.map((pos, i) => {
        const pt = { ...ACUPOINTS[route.points[i]], ...pos };
        const id = route.points[i];
        const isOpen = opened.has(id);
        const isBlocked = i === blocked;
        const progress = isBlocked ? (c.openingProgress[id] ?? 0) / acupointCost(s, id) : 0;
        const guided = c.guided.includes(i === 0 ? n : i);
        return (
          <g key={id} data-point={id} className={`acupoint ${isOpen ? 'open' : 'closed'} ${isBlocked ? 'blocked' : ''} ${nearIndex === i ? 'window' : ''} ${guided ? 'guided' : ''}`}>
            <title>
              {pt.name}, {pt.meaning}
              {isBlocked ? ` (opening ${Math.floor(progress * 100)}%)` : isOpen ? '' : ' (sealed)'}
            </title>
            {nearIndex === i && <circle cx={pt.x} cy={pt.y} r={11 * k} className="halo" />}
            <circle cx={pt.x} cy={pt.y} r={(i === 0 ? 5 : 3.6) * k} />
            {/* Keyed on the press, so a second resonance on the same point plays again. */}
            {struck?.point === id && <circle key={struck.at} cx={pt.x} cy={pt.y} r={9 * k} className="resonance-flash" />}
            {isBlocked && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r={9 * k}
                className="opening-ring"
                pathLength={100}
                strokeDasharray={`${progress * 100} 100`}
                transform={`rotate(-90 ${pt.x} ${pt.y})`}
              />
            )}
          </g>
        );
      })}

      {trail.map((pt, i) => {
        return <circle key={i} cx={pt.x} cy={pt.y} r={(3.6 - i * 0.6) * k} className="qi-trail" style={{ opacity: 0.55 - i * 0.1 }} />;
      })}
      <DantianCore look={look} at={dantian} u={k} uid={`${uid}-dc`} />
      {partnerPulse && <circle cx={partnerPulse.x} cy={partnerPulse.y} r={3.6 * k} className="qi-pulse partner" />}
      {meditating && <circle cx={pulse.x} cy={pulse.y} r={4.5 * k} className="qi-pulse" />}
    </svg>
    {/* What a press came to, on the figure where you are looking: below the button it was out of
        sight while you tapped the figure on a phone. */}
    {feedback && (
      <span className={`bodymap-feedback ${feedback === 'resonance' ? 'jade' : feedback === 'miss' ? 'danger-text' : 'warning-text'}`} aria-hidden="true">
        {feedback === 'resonance' ? 'Resonance!' : feedback === 'miss' ? 'Misstep' : 'Blocked'}
      </span>
    )}
    <figcaption className="dantian-caption">
      <span className="gold">{look.title}</span>
      <span className="faint detail-2"> · {look.line}</span>
    </figcaption>
    </figure>
  );
}
