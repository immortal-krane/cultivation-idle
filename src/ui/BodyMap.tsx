import { useEffect, useRef, useState } from 'react';
import { ACUPOINTS, MAJOR_ACUPOINTS, RESONANCE_WINDOW } from '../data/cycles';
import { acupointCost, firstBlockedIndex, lapSeconds, routeDef } from '../engine/systems/circulation';
import { useSettings } from '../platform/settings';
import { isDualCultivating } from '../engine/systems/companions';
import { useGame } from './useGame';

/** Smoothly extrapolates the engine's lap progress between 100 ms engine updates. */
function useDisplayProgress(progress: number, lapSec: number, running: boolean): number {
  const sync = useRef({ progress, time: performance.now() });
  const [, setFrame] = useState(0);
  if (sync.current.progress !== progress) sync.current = { progress, time: performance.now() };

  useEffect(() => {
    if (!running) return;
    let id = requestAnimationFrame(function loop() {
      setFrame((n) => (n + 1) % 1_000_000);
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [running]);

  if (!running) return progress;
  const elapsed = (performance.now() - sync.current.time) / 1000;
  return (progress + Math.min(elapsed, 0.25) / lapSec) % 1;
}

function lerp(a: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

export function BodyMap() {
  const game = useGame();
  const settings = useSettings();
  const s = game.state;
  const c = s.circulation;
  const route = routeDef(c.route);
  const n = route.points.length;
  const meditating = s.action?.type === 'meditate';
  const blocked = firstBlockedIndex(s);
  const display = useDisplayProgress(c.lapProgress, lapSeconds(s), meditating);
  const coords = route.points.map((id) => ACUPOINTS[id]);

  // Pulse position. A blocked route sends qi out to the blockage and back.
  const pulseAt = (progress: number): { x: number; y: number } => {
    if (blocked >= 0) {
      const travel = (progress < 0.5 ? progress * 2 : (1 - progress) * 2) * blocked;
      const i = Math.min(Math.floor(travel), Math.max(0, blocked - 1));
      return lerp(coords[i], coords[Math.min(i + 1, blocked)], Math.min(1, travel - i));
    }
    const seg = progress * n;
    const i = Math.floor(seg) % n;
    return lerp(coords[i], coords[(i + 1) % n], seg - Math.floor(seg));
  };
  const pulse = pulseAt(display);
  let nearIndex = -1;
  if (blocked < 0) {
    const seg = display * n;
    const nearest = Math.round(seg);
    if (nearest > 0 && Math.abs(seg - nearest) <= RESONANCE_WINDOW && !c.guided.includes(nearest)) nearIndex = nearest % n;
  }
  // Dual cultivation: your partner's qi circles the same route in the opposite direction.
  const dual = isDualCultivating(s);
  const partnerPulse = dual ? pulseAt((1 - display) % 1) : null;
  // A fading trail of qi motes behind the pulse.
  const trail = meditating && settings.visualEffects && !settings.reducedMotion
    ? [0.01, 0.02, 0.032, 0.046, 0.062].map((lag) => pulseAt((display - lag + 1) % 1))
    : [];

  const opened = new Set(c.opened);
  const segments = coords.map((a, i) => {
    const b = coords[(i + 1) % n];
    const flowing = opened.has(route.points[i]) && opened.has(route.points[(i + 1) % n]);
    return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`route-seg ${flowing ? 'open' : 'closed'}`} />;
  });

  return (
    <svg className="bodymap" viewBox="0 0 200 360" role="img" aria-label={`${route.name} circulation map`}>
      <g className="silhouette">
        <circle cx="100" cy="32" r="22" />
        <line x1="100" y1="52" x2="100" y2="76" strokeWidth="14" />
        <rect x="68" y="78" width="64" height="172" rx="28" />
        <polyline points="68,92 48,158 38,222" strokeWidth="16" fill="none" />
        <polyline points="132,92 152,158 162,222" strokeWidth="16" fill="none" />
        <polyline points="86,244 82,300 80,350" strokeWidth="22" fill="none" />
        <polyline points="114,244 118,300 120,350" strokeWidth="22" fill="none" />
      </g>

      {segments}

      {coords.map((pt, i) => {
        const id = route.points[i];
        const isOpen = opened.has(id);
        const isBlocked = i === blocked;
        const progress = isBlocked ? (c.openingProgress[id] ?? 0) / acupointCost(s, id) : 0;
        const guided = c.guided.includes(i === 0 ? n : i);
        return (
          <g key={id} className={`acupoint ${isOpen ? 'open' : 'closed'} ${isBlocked ? 'blocked' : ''} ${nearIndex === i ? 'window' : ''} ${guided ? 'guided' : ''}`}>
            <title>
              {pt.name}, {pt.meaning}
              {isBlocked ? ` (opening ${Math.floor(progress * 100)}%)` : isOpen ? '' : ' (sealed)'}
            </title>
            {nearIndex === i && <circle cx={pt.x} cy={pt.y} r="11" className="halo" />}
            <circle cx={pt.x} cy={pt.y} r={i === 0 ? 7 : 5} />
            {isBlocked && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r="9"
                className="opening-ring"
                pathLength={100}
                strokeDasharray={`${progress * 100} 100`}
                transform={`rotate(-90 ${pt.x} ${pt.y})`}
              />
            )}
          </g>
        );
      })}

      {MAJOR_ACUPOINTS.map((gate) => {
        const open = s.gates.opened.includes(gate.id);
        const assault = s.gates.assault?.target === gate.id;
        return gate.positions.map((pos, i) => (
          <g key={`${gate.id}-${i}`} className={`gate ${open ? 'open' : ''} ${assault ? 'assault' : ''}`}>
            <title>
              {gate.name}, {gate.meaning}
              {open ? ' (open)' : assault ? ' (under assault)' : ' (sealed Heavenly Gate)'}
            </title>
            <polygon points={`${pos.x},${pos.y - 8} ${pos.x + 8},${pos.y} ${pos.x},${pos.y + 8} ${pos.x - 8},${pos.y}`} />
          </g>
        ));
      })}

      {trail.map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r={5 - i * 0.8} className="qi-trail" style={{ opacity: 0.55 - i * 0.1 }} />
      ))}
      {partnerPulse && <circle cx={partnerPulse.x} cy={partnerPulse.y} r="5" className="qi-pulse partner" />}
      {meditating && <circle cx={pulse.x} cy={pulse.y} r="6" className="qi-pulse" />}
    </svg>
  );
}
