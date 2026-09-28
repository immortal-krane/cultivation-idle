import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useSettings } from '../platform/settings';

/**
 * A guided walk: everything dims except the one thing being talked about.
 *
 * The old opening was three cards in a modal, which told the player what the game was but never
 * showed them anything. This points. The dimming is not decoration — it is the whole mechanism,
 * because "press Meditate" is a sentence and *this button here* is an instruction.
 *
 * Three things it has to get right, and each one is a way this pattern usually goes wrong:
 *
 * 1. **The highlighted thing stays usable.** The dim is one element with an enormous spread
 *    shadow and `pointer-events: none`, so the hole in the middle is a real hole: the player
 *    clicks the actual button, and that click is what advances the step. A tour where you click a
 *    fake button and the real one does nothing teaches nothing.
 * 2. **It never traps anybody.** Every step has a Next button and Escape ends the whole thing, so
 *    a keyboard user, a screen-reader user, and anybody who simply does not want this are all one
 *    key away from the game.
 * 3. **A step whose target is not on screen does not point at nothing.** Targets are lists, tried
 *    in order, and a step with no visible target falls back to a plain centred card — which is
 *    what happens on a phone, where the sidebar lives off-screen behind a menu button.
 */

export interface SpotlightStep {
  /** CSS selectors, tried in order. The first one on screen is the one pointed at. */
  target?: string[];
  title: string;
  body: ReactNode;
  /**
   * `click` waits for the player to use the highlighted control, and the Next button reads as a
   * way past rather than the way on. `button` advances on Next alone.
   */
  advance?: 'click' | 'button';
  /**
   * Scroll the target into view when the step begins. For a page longer than the screen, such as
   * character creation, where the thing being talked about starts below the fold. Off by default:
   * scrolling the game's main page to reach something is more disorienting than a centred card.
   */
  scroll?: boolean;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** On screen means: it has a size, and some of it is inside the viewport. */
function visibleRect(el: Element): Rect | null {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  if (r.bottom < 0 || r.right < 0 || r.top > window.innerHeight || r.left > window.innerWidth) return null;
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

function findTarget(selectors: string[] | undefined): { el: HTMLElement; rect: Rect } | null {
  for (const sel of selectors ?? []) {
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const rect = visibleRect(el);
      if (rect) return { el, rect };
    }
  }
  return null;
}

const PAD = 8;
const CARD_W = 340;
const GAP = 14;

export function Spotlight({ steps, onDone, doneLabel = 'Start playing' }: { steps: SpotlightStep[]; onDone: () => void; doneLabel?: string }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const targetEl = useRef<HTMLElement | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useSettings();

  const step = steps[index];
  const last = index === steps.length - 1;
  const next = useCallback(() => (last ? onDone() : setIndex((i) => i + 1)), [last, onDone]);

  // Re-measure on every frame the page could have moved under us: a step change, a resize, a
  // scroll, and any re-render of the page itself (a bar filling changes nothing, but a panel
  // appearing does). An interval is the blunt instrument that covers the last case without
  // wiring an observer into every page in the game.
  // A step that asks for it brings its target into view first, then measures. Found without the
  // visibility filter, since the whole point is that it is not on screen yet.
  useLayoutEffect(() => {
    if (!step?.scroll) return;
    for (const sel of step.target ?? []) {
      const el = document.querySelector<HTMLElement>(sel);
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
        break;
      }
    }
  }, [step, reducedMotion]);

  useLayoutEffect(() => {
    const measure = () => {
      const found = findTarget(step?.target);
      targetEl.current = found?.el ?? null;
      setRect(found?.rect ?? null);
    };
    measure();
    const timer = window.setInterval(measure, 250);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [step]);

  // Using the highlighted control is what moves the walk on. Captured on the document rather than
  // bound to the element, because the element is re-measured every quarter second and may be a
  // different node by the time the player reaches for it.
  useEffect(() => {
    if (step?.advance !== 'click') return;
    const onClick = (e: MouseEvent) => {
      const el = targetEl.current;
      if (el && e.target instanceof Node && el.contains(e.target)) next();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [step, next]);

  // Escape ends the walk, the same way it closes any dialog in this game.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDone();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onDone]);

  // Focus follows the step, so a screen reader reads each one as it arrives rather than announcing
  // the first and then going quiet.
  useEffect(() => {
    card.current?.focus();
  }, [index]);

  if (!step) return null;

  // Where the card goes. Under the highlight if there is room, over it if there is not, and in the
  // middle of the screen when there is nothing to point at.
  //
  // A tall target — the sidebar is the whole height of the window — has no room above or below it
  // and would push the card off screen, so it is placed beside instead, on whichever side has more
  // space. Getting this wrong is not cosmetic: a card half off the bottom of a phone takes its
  // Next button with it.
  const tall = rect !== null && rect.height > window.innerHeight * 0.5;
  const width = Math.min(CARD_W, window.innerWidth - GAP * 2);
  let style: React.CSSProperties = {};
  const roomBeside = rect !== null && (rect.left > width + GAP * 2 || window.innerWidth - (rect.left + rect.width) > width + GAP * 2);
  if (rect && tall && !roomBeside) {
    style = { position: 'fixed', left: GAP, right: GAP, bottom: GAP, width: 'auto' };
  } else if (rect && tall) {
    const toTheRight = rect.left + rect.width + GAP + width < window.innerWidth;
    style = {
      position: 'fixed',
      top: Math.min(Math.max(GAP, rect.top + GAP), Math.max(GAP, window.innerHeight - 260)),
      left: toTheRight ? rect.left + rect.width + GAP : Math.max(GAP, rect.left - width - GAP),
      width,
    };
  } else if (rect) {
    const below = rect.top + rect.height + GAP;
    const roomBelow = window.innerHeight - below > 190;
    style = {
      position: 'fixed',
      top: roomBelow ? below : undefined,
      bottom: roomBelow ? undefined : Math.max(GAP, window.innerHeight - rect.top + GAP),
      left: Math.min(Math.max(GAP, rect.left + rect.width / 2 - width / 2), Math.max(GAP, window.innerWidth - width - GAP)),
      width,
    };
  }

  return (
    <div className={`spotlight ${reducedMotion ? 'still' : ''}`}>
      {rect ? (
        <div
          className="spotlight-ring"
          style={{ top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 }}
        />
      ) : (
        <div className="spotlight-scrim" />
      )}

      <div
        className={`spotlight-card panel ${rect ? '' : 'centred'}`}
        style={style}
        ref={card}
        tabIndex={-1}
        role="dialog"
        aria-label={step.title}
      >
        <h3>{step.title}</h3>
        <div className="muted">{step.body}</div>
        {step.advance === 'click' && rect && <div className="jade text-sm">Go ahead — the highlighted control is live.</div>}
        <div className="spotlight-dots" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s.title} className={i === index ? 'on' : ''} />
          ))}
        </div>
        <div className="row wrap">
          <button className="small" onClick={onDone}>
            Skip the tour
          </button>
          <button className="primary" onClick={next}>
            {last ? doneLabel : step.advance === 'click' ? 'Skip this step' : 'Next'}
          </button>
        </div>
        <div className="faint text-xs">
          Step {index + 1} of {steps.length}. Escape leaves at any point.
        </div>
      </div>
    </div>
  );
}
