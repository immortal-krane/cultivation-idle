import { createContext, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { TIPS } from '../data/tips';
import { loadingPaintings } from './art/gameArt';

/** The file an address names, for saying which model failed: `/assets/house-3f2a.glb` → `house-3f2a.glb`. */
function fileOf(url: string): string {
  const path = url.split(/[?#]/)[0];
  return path.slice(path.lastIndexOf('/') + 1) || path;
}

/**
 * While a walk or a room loads: a scene from the story mounted as a handscroll (art/loading/), a
 * tip under it, and what is loading. With no paintings yet it is the words alone.
 *
 * Only for a real wait (the interface review, 2026-11-24, finding 6): a scene already fetched opens
 * at once, with no scroll at all. Once the scene is ready, an Enter button (focused, so the Enter key
 * works too) goes straight in, set apart from Next tip; a player who just watches is taken in after
 * the scroll has been up a moment, so the painting is seen and not flashed.
 *
 * The walk holds the scroll up (LoadingHold) until its world is in place, not just downloaded
 * (world3d/entry.ts, 2026-12-04): the scroll covers it from the first frame, says how much has
 * come, and goes the moment the walk is shown, with no wait of its own. If a model the walk needs
 * will not load, it says which, with Retry and Return. Return is there the whole time.
 */

/** What a walk loading behind the scroll reports (world3d/entry.ts): how far along, and what failed. */
export interface Held {
  phase: 'loading' | 'failed' | 'ready' | 'shown';
  done: number;
  total: number;
  failed: { label: string; url: string | null; why: string | null }[];
  retry: () => void;
}

/** Given to what loads behind the scroll: report to hold it up (null lets go). */
export const LoadingHold = createContext<((held: Held | null) => void) | null>(null);

/** How long a scene may take before the scroll is drawn at all: one ready sooner opens straight away. */
const QUIET_FOR = 250;
/** When the scroll steps aside by itself once the scene is ready, counted from when it was drawn. */
const SHOWN_AT_LEAST = 2500;

const pick = <T,>(list: readonly T[]): T | undefined => list[Math.floor(Math.random() * list.length)];

/**
 * Loads `children` (a lazy 3D mode) behind the scroll, and takes the scroll away once it is ready:
 * downloaded, and, if it holds the scroll (LoadingHold), shown. `painting` is the place's own
 * picture, in place of a scene picked at random; `onReturn` lets the player go back while it loads.
 */
export function LoadingThree({ label, painting, onReturn, children }: { label: string; painting?: string; onReturn?: () => void; children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [held, setHeld] = useState<Held | null>(null);
  const [up, setUp] = useState(true);
  const hold = useCallback((h: Held | null) => setHeld(h), []);
  const ready = loaded && (!held || held.phase === 'shown');
  return (
    <>
      <LoadingHold.Provider value={hold}>
        <Suspense fallback={null}>
          <Ready onReady={() => setLoaded(true)} />
          {children}
        </Suspense>
      </LoadingHold.Provider>
      {/* On the page's top level, beside the walk (itself a portal there) and over it: inside the
          page it stood under the walk, which took its clicks. */}
      {up && createPortal(<LoadingScroll label={label} painting={painting} ready={ready} held={held} onReturn={onReturn} onDone={() => setUp(false)} />, document.body)}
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

function LoadingScroll({ label, painting: own, ready, held, onReturn, onDone }: { label: string; painting?: string; ready: boolean; held: Held | null; onReturn?: () => void; onDone: () => void }) {
  const [painting] = useState(() => own ?? pick(loadingPaintings()));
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
  // A walk holding the scroll goes in the moment it is shown: what it waited for was real.
  const holding = held !== null;
  const failed = held?.phase === 'failed' ? held.failed : null;
  useEffect(() => {
    // Ready before the scroll was drawn (the scene was already here), or ready and seen long enough.
    if (ready && (!drawn || waited || holding)) onDone();
  }, [ready, drawn, waited, holding, onDone]);
  // Behind a held scroll the world is being put together: covered from the first frame, the
  // painting and the words coming once the wait is a real one (or something failed).
  if (!drawn && !failed) return holding ? <div className="loading-scroll loading-cover" aria-hidden="true" /> : null;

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
      {failed ? (
        <div className="loading-failed" role="alert">
          <p>Part of this place would not load, so the walk has not opened.</p>
          <ul>
            {failed.map((f) => (
              <li key={`${f.label}|${f.url}`}>
                {f.label}
                {f.url && <span className="loading-file"> ({fileOf(f.url)})</span>}
                {f.why && <span className="loading-file">: {f.why}</span>}
              </li>
            ))}
          </ul>
          <div className="loading-actions">
            <button
              type="button"
              className="primary"
              autoFocus
              onClick={(e) => {
                e.stopPropagation();
                held?.retry();
              }}
            >
              Retry
            </button>
            {onReturn && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReturn();
                }}
              >
                Return
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="loading-what" role="status">
          {ready ? 'Ready.' : held && held.total > 0 ? `${label} (${held.done} of ${held.total})` : label}
        </div>
      )}
      {!failed && !ready && onReturn && (
        <button
          type="button"
          className="small loading-return"
          onClick={(e) => {
            e.stopPropagation();
            onReturn();
          }}
        >
          Return
        </button>
      )}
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
