import { useEffect, useRef, type ReactNode } from 'react';
import { dueFrame, onBeat } from '../svgPace';

type Field = {
  road: 'qi' | 'body' | 'soul';
  active: boolean;
  level: number;
  accent?: string;
  /** The body's blood is awakened: the second light burns red. */
  awakened?: boolean;
  surge?: number;
  bath?: boolean;
  deep?: boolean;
  haze?: number;
  light: boolean;
};
const tau = Math.PI * 2;

// A perspective camera looking at the seated portrait's plane. Split the field at z=0
// so the actual robe silhouette occludes distant points without hiding SVG gameplay cues.
function paint(back: CanvasRenderingContext2D, front: CanvasRenderingContext2D, f: Field, t: number, orbit: number) {
  for (const ctx of [back, front]) {
    ctx.clearRect(-8, -18, 376, 386);
    ctx.globalCompositeOperation = 'lighter';
  }
  const body = f.road === 'body';
  const soul = f.road === 'soul';
  const color = body ? '#ff6734' : soul ? '#ac83ff' : '#48f5cb';
  const accent = f.accent ?? (f.awakened ? '#ff375b' : soul ? '#94dbff' : '#ffd67a');
  const breath = 0.5 + 0.5 * Math.sin(t * (body ? 2.4 : 1.35));
  const surge = Math.max(0, 1 - (Date.now() - (f.surge ?? 0)) / 700);
  const power = Math.min(1, f.level / 12);
  const glow = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tint: string, opacity: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, tint);
    g.addColorStop(1, 'transparent');
    ctx.globalAlpha = opacity;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  glow(back, 180, 178, 175, color, 0.4 + power * 0.16 + (f.active ? breath * 0.22 : 0));
  if (f.active) glow(front, 180, body ? 168 : soul ? 95 : 224, 48 + 30 * surge, color, 0.09 + breath * 0.09 + surge * 0.4);
  const count = f.light ? 96 : 240;
  // Two tilted arcs follow the same camera projection as the stars.
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 72; i++) {
      const phase = i / 72;
      const angle = orbit * 0.52 + arm * Math.PI - phase * 2.7;
      const z = 150 * Math.sin(angle);
      const depth = 620 / (620 - z);
      const x = 180 + 150 * Math.cos(angle) * depth;
      const y = 175 + (33 + z * 0.22 + (x - 180) * (soul ? -0.51 : body ? 0.19 : -0.31)) * depth;
      const ctx = z > 0 ? front : back;
      const tint = arm ? accent : color;
      if (i === 0) glow(ctx, x, y, 10, tint, 0.72);
      ctx.globalAlpha = (1 - phase) * (f.active ? 0.64 : 0.42);
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.arc(x, y, (1 - phase) * 1.65 * depth, 0, tau);
      ctx.fill();
    }
  }
  for (let i = 0; i < count; i++) {
    // Deterministic phases keep the same constellation across game ticks.
    const seed = (i * 0.61803399) % 1;
    const p = (seed + orbit * 0.095) % 1;
    const belt = i % 3 === 0;
    const a = (i % 2) * Math.PI + (belt ? seed * tau + orbit * 0.33 : p * tau * 1.35);
    const spread = Math.sin(i * 83.1);
    const radius = belt ? 145 + 5 * spread : (body ? 143 - 62 * p : soul ? 105 + 36 * p : 151 - 133 * p * p) + 12 * spread;
    const x = radius * Math.cos(a);
    const z = radius * Math.sin(a);
    const depth = 620 / (620 - z);
    const y = belt ? (f.bath ? 280 : 303) + 0.135 * z + spread * 3
      : body ? 305 - p * 215 + breath * 7
      : soul ? 298 - p * 282 + (f.haze ?? 0) * 18 * Math.sin(t * 3 + i)
      : 76 + 149 * p + 0.36 * z;
    const ctx = z > 0 ? front : back;
    const u = 180 + x * depth;
    const v = 175 + (y - 175) * depth;
    const alpha = (belt ? 0.55 : Math.sin(p * Math.PI)) * (f.active ? 0.94 : 0.67) * (0.72 + 0.28 * Math.sin(t + i));
    const tint = i % 4 === 0 ? accent : color;
    const size = depth * (1 + power * 0.45 + surge + 0.44 * spread);
    if (i % 4 === 0) glow(ctx, u, v, size * 5, tint, alpha * 0.6);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(u, v, size, 0, tau);
    ctx.fill();
  }
}

export function CultivationField({ children, enabled, ...field }: Field & { children: ReactNode; enabled: boolean }) {
  const rear = useRef<HTMLCanvasElement>(null);
  const near = useRef<HTMLCanvasElement>(null);
  const latest = useRef(field);
  useEffect(() => { latest.current = field; });
  const scale = field.light ? 1 : 2;
  useEffect(() => {
    const node = rear.current;
    const back = node?.getContext('2d');
    const front = near.current?.getContext('2d');
    if (!enabled || !node || !back || !front) return;
    for (const ctx of [back, front]) ctx.setTransform(scale, 0, 0, scale, 8 * scale, 18 * scale);
    let frame = 0;
    let last = 0;
    let time = 0;
    let orbit = 0;
    let visible = true;
    const draw = (now: number) => {
      const state = latest.current;
      // Qi's light keeps time with the figure it is drawn on, which redraws the same picture (svgPace.ts).
      const due = state.active && (state.road === 'qi' || !state.light) ? onBeat(now) : dueFrame(now, last, state.active ? 20 : 12);
      if (due) {
        const dt = Math.min(0.1, (now - last) / 1000);
        time += dt;
        orbit += dt * (state.active ? state.deep ? 1.55 : 1 : 0.22);
        last = now;
        paint(back, front, state, time, orbit);
      }
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(node);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, [enabled, scale]);
  const layer = (ref: typeof rear) => (
    <foreignObject x={-8} y={-18} width={376} height={386} pointerEvents="none" aria-hidden="true">
      <canvas ref={ref} width={376 * scale} height={386 * scale} style={{ width: '100%', height: '100%', display: 'block' }} />
    </foreignObject>
  );
  return <>{enabled && layer(rear)}{children}{enabled && layer(near)}</>;
}
