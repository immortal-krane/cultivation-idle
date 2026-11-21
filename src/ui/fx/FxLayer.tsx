import { useEffect, useRef, useState } from 'react';
import { useFlip } from '../useFlip';
import { useSettings } from '../../platform/settings';
import { onFx, type FxEvent, type FxTone } from './bus';
import './fx.css';
import { mergeToast, type Toast } from './toasts';

/** At most this many on a phone's narrow screen, where they cover what you are reading. */
const MAX_TOASTS_NARROW = 2;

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
  // When each toast goes, by its id: a merged one's time starts again with each that joins it.
  const expiry = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const shown = useRef<Toast[]>([]);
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
          const max = window.matchMedia?.('(max-width: 760px)').matches ? MAX_TOASTS_NARROW : MAX_TOASTS;
          // Merged against the toasts showing now (kept in a ref beside the state), and the timer set
          // here, outside the state's updater, which React may run twice.
          const { list: next, merged } = mergeToast(shown.current, { id, icon: e.icon, title: e.title, text: e.text, tone: e.tone }, max);
          shown.current = next;
          setToasts(next);
          // A merged toast keeps its place on screen until the newest of its kind has had its time.
          const keep = merged ?? id;
          const timers = expiry.current;
          clearTimeout(timers.get(keep));
          timers.set(
            keep,
            setTimeout(() => {
              timers.delete(keep);
              shown.current = shown.current.filter((t) => t.id !== keep);
              setToasts(shown.current);
            }, TOAST_MS),
          );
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
          // Keyed by the count too, so a toast that another joins plays its arrival again.
          <div key={`${t.id}:${t.count}`} data-flip={t.id} className={`fx-toast ${t.tone}`}>
            <span className="fx-toast-icon">{t.icon}</span>
            <div>
              <div className="fx-toast-title">
                {t.title}
                {t.count > 1 && <span className="fx-toast-count"> ×{t.count}</span>}
              </div>
              {t.text && <div className="fx-toast-text">{t.text}</div>}
              {t.count > 1 && <div className="fx-toast-text">and {t.count - 1} more like it, in the Chronicle</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
