import { useEffect, useRef, useState } from 'react';
import { useFlip } from '../useFlip';
import { useSettings } from '../../platform/settings';
import { onFx, type FxEvent, type FxTone } from './bus';
import './fx.css';

interface Toast {
  id: number;
  icon: string;
  title: string;
  text?: string;
  tone: FxTone;
}

const TOAST_MS = 3800;
const MAX_TOASTS = 4;
const BREAKTHROUGH_MS = 4200;
const BURST_MS = 3000;
/** Bursts queue rather than stack; beyond this many waiting, the rest are dropped. */
const MAX_BURST_QUEUE = 3;

interface Burst {
  id: number;
  icon: string;
  title: string;
  subtitle?: string;
  tone: FxTone;
}
let seq = 0;

/** Screen-space effects: breakthrough ripple, toasts and flashes. */
export function FxLayer() {
  const settings = useSettings();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [breakthrough, setBreakthrough] = useState<(FxEvent & { type: 'breakthrough'; id: number }) | null>(null);
  const [flash, setFlash] = useState<{ id: number; tone: 'white' | 'crimson' } | null>(null);
  // One burst on screen at a time. Two blooming over each other read as neither.
  const [bursts, setBursts] = useState<Burst[]>([]);
  const burst = bursts[0] ?? null;

  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setBursts((q) => q.slice(1)), BURST_MS);
    return () => clearTimeout(t);
  }, [burst]);

  useEffect(
    () =>
      onFx((e) => {
        const id = ++seq;
        if (e.type === 'toast') {
          setToasts((list) => [...list.slice(-(MAX_TOASTS - 1)), { id, icon: e.icon, title: e.title, text: e.text, tone: e.tone }]);
          setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), TOAST_MS);
        } else if (e.type === 'burst') {
          setBursts((q) => (q.length > MAX_BURST_QUEUE ? q : [...q, { id, icon: e.icon, title: e.title, subtitle: e.subtitle, tone: e.tone }]));
        } else if (e.type === 'breakthrough') {
          setBreakthrough({ ...e, id });
          setTimeout(() => setBreakthrough((b) => (b?.id === id ? null : b)), BREAKTHROUGH_MS);
        } else {
          setFlash({ id, tone: e.tone });
          setTimeout(() => setFlash((f) => (f?.id === id ? null : f)), 600);
        }
      }),
    [],
  );

  const effects = settings.visualEffects;
  // When one goes, the others close up smoothly rather than jumping (ui/useFlip.ts).
  const stack = useRef<HTMLDivElement>(null);
  useFlip(stack);
  return (
    <div className={`fx-layer ${settings.reducedMotion ? 'reduced' : ''}`} aria-live="polite">
      {effects && flash && <div key={flash.id} className={`fx-flash ${flash.tone}`} />}

      {effects && breakthrough && (
        <div key={breakthrough.id} className="fx-breakthrough">
          <div className="ripple" />
          <div className="ripple late" />
          {!settings.reducedMotion &&
            Array.from({ length: 18 }, (_, i) => (
              <span key={i} className="mote" style={{ left: `${8 + ((i * 53) % 84)}%`, animationDelay: `${(i % 6) * 0.18}s` }} />
            ))}
          <div className="fx-title">
            <div className="sub">{breakthrough.subtitle}</div>
            <div className="main">{breakthrough.title}</div>
          </div>
        </div>
      )}

      {effects && burst && !breakthrough && (
        <div key={burst.id} className={`fx-burst ${burst.tone}`}>
          <div className="fx-burst-emblem">
            <span className="fx-burst-ring" />
            <span className="fx-burst-ring late" />
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className="fx-burst-spark" style={{ transform: `rotate(${i * 45}deg)` }} />
            ))}
            <span className="fx-burst-icon">{burst.icon}</span>
          </div>
          <div className="fx-burst-caption">
            <div className="fx-burst-title">{burst.title}</div>
            {burst.subtitle && <div className="fx-burst-sub">{burst.subtitle}</div>}
          </div>
        </div>
      )}

      <div className="fx-toasts" ref={stack}>
        {toasts.map((t) => (
          <div key={t.id} data-flip={t.id} className={`fx-toast ${t.tone}`}>
            <span className="fx-toast-icon">{t.icon}</span>
            <div>
              <div className="fx-toast-title">{t.title}</div>
              {t.text && <div className="fx-toast-text">{t.text}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
