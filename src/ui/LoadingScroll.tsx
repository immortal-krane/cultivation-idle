import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { TIPS } from '../data/tips';
import { loadingPaintings } from './art/gameArt';

/**
 * While a walk or a room loads: a scene from the story mounted as a handscroll (art/loading/), a
 * tip under it, and what is loading. It stays a moment once the scene behind it is ready, so the
 * painting is seen and not flashed; a click past then goes straight in. With no paintings yet it
 * is the words alone.
 */

/** The least time the scroll is up, in milliseconds, however fast the scene behind it loads. */
const SHOWN_AT_LEAST = 2500;

const pick = <T,>(list: readonly T[]): T | undefined => list[Math.floor(Math.random() * list.length)];

/** Loads `children` (a lazy 3D mode) behind the scroll, and takes the scroll away once it is ready. */
export function LoadingThree({ label, children }: { label: string; children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [up, setUp] = useState(true);
  return (
    <>
      <Suspense fallback={null}>
        <Ready onReady={() => setReady(true)} />
        {children}
      </Suspense>
      {up && <LoadingScroll label={label} ready={ready} onDone={() => setUp(false)} />}
    </>
  );
}

/** Mounted only once everything beside it in the same Suspense has loaded. */
function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => onReady(), [onReady]);
  return null;
}

/** The tips for this device: a phone or a tablet has no keys to press. */
function tipsHere() {
  const keyboard = !window.matchMedia?.('(pointer: coarse)').matches;
  return TIPS.filter((t) => keyboard || !t.keys);
}

function LoadingScroll({ label, ready, onDone }: { label: string; ready: boolean; onDone: () => void }) {
  const [painting] = useState(() => pick(loadingPaintings()));
  const [tips] = useState(tipsHere);
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tips.length));
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setWaited(true), SHOWN_AT_LEAST);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (ready && waited) onDone();
  }, [ready, waited, onDone]);

  return (
    <div
      className="loading-scroll"
      /* a11y: convenience only. The scroll goes by itself once the scene behind it is ready, so a
         click past it is never the only way on. */
      onClick={() => ready && onDone()}
    >
      {painting && (
        <div className="map-mount loading-mount">
          <span className="map-roller" aria-hidden="true" />
          <div className="map-silk">
            <img src={painting} alt="" className="loading-painting" />
          </div>
          <span className="map-roller" aria-hidden="true" />
        </div>
      )}
      <div className="loading-tip">
        <p>{tips[tip]?.text}</p>
        <button
          type="button"
          className="small"
          onClick={(e) => {
            e.stopPropagation();
            setTip((t) => (t + 1) % tips.length);
          }}
        >
          Next tip
        </button>
      </div>
      <div className="loading-what" role="status">
        {label}
      </div>
    </div>
  );
}
