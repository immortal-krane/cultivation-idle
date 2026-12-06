import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { TIPS } from '../data/tips';
import { loadingPaintings } from './art/gameArt';

/**
 * While a walk or a room loads: a scene from the story mounted as a handscroll (art/loading/), a
 * tip under it, and what is loading. With no paintings yet it is the words alone.
 *
 * Only for a real wait (the interface review, 2026-11-24, finding 6): a scene already fetched opens
 * at once, with no scroll at all. Once the scene is ready, an Enter button (focused, so the Enter key
 * works too) goes straight in, set apart from Next tip; a player who just watches is taken in after
 * the scroll has been up a moment, so the painting is seen and not flashed.
 */

/** How long a scene may take before the scroll is drawn at all: one ready sooner opens straight away. */
const QUIET_FOR = 250;
/** When the scroll steps aside by itself once the scene is ready, counted from when it was drawn. */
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
  const [drawn, setDrawn] = useState(false);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const show = window.setTimeout(() => setDrawn(true), QUIET_FOR);
    const done = window.setTimeout(() => setWaited(true), QUIET_FOR + SHOWN_AT_LEAST);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(done);
    };
  }, []);
  useEffect(() => {
    // Ready before the scroll was drawn (the scene was already here), or ready and seen long enough.
    if (ready && (!drawn || waited)) onDone();
  }, [ready, drawn, waited, onDone]);
  if (!drawn) return null;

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
        {ready ? 'Ready.' : label}
      </div>
      {ready && (
        <button
          type="button"
          className="primary loading-enter"
          autoFocus
          onClick={(e) => {
            e.stopPropagation();
            onDone();
          }}
        >
          Enter
        </button>
      )}
    </div>
  );
}
