import { useEffect, useLayoutEffect, useRef } from 'react';

// Go to the exact thing (the roadmap's stage 33, a review, 2026-11-10): the Next goal and search took
// you to a page and left you to find the Dao, recipe or beast on it. Now a target goes with the page,
// and the page's own card for it is found (`data-focus` on the card: `dao:<id>`, `recipe:<id>`,
// `beast:<id>`, `item:<id>`), its folds opened, scrolled to the middle of the screen and lit briefly.

let pending: string | null = null;

/** The card to find once the next page has drawn. */
export function focusNext(key: string | null | undefined): void {
  pending = key ?? null;
  if (pending) for (const fn of asked) fn(pending);
}

const asked = new Set<(key: string) => void>();

/**
 * A page with tabs hears a target meant for it: the waiting one as it opens, and any later one while
 * it is already open (going to the Codex from the Codex kept the old tab). `pick` opens the tab that
 * holds the card; the card itself is found after (useFocusTarget).
 */
export function useFocusRequest(pick: (key: string) => void): void {
  const latest = useRef(pick);
  // Kept current after each draw, never during one (React's rule for refs).
  useLayoutEffect(() => {
    latest.current = pick;
  });
  useEffect(() => {
    const fn = (key: string) => latest.current(key);
    if (pending) fn(pending);
    asked.add(fn);
    return () => void asked.delete(fn);
  }, []);
}

/** The waiting target, without taking it: a page with tabs opens the tab that holds it (the card is found after). */
export function peekFocus(): string | null {
  return pending;
}

/** Find the waiting target after the page changes. Tries for a couple of seconds, while lazy parts load. */
export function useFocusTarget(page: unknown): void {
  useEffect(() => {
    const key = pending;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const stop = () => {
      if (timer) clearTimeout(timer);
    };
    // Nothing to find: the same cleanup all the same, so every path of the effect hands one back.
    if (!key) return stop;
    const find = () => {
      const el = document.querySelector<HTMLElement>(`[data-focus="${CSS.escape(key)}"]`);
      if (!el) {
        if (++tries < 40) timer = setTimeout(find, 50);
        else pending = null;
        return;
      }
      pending = null;
      reveal(el);
      timer = setTimeout(() => el.classList.remove('focus-flash'), 2400);
    };
    find();
    return stop;
  }, [page]);
}

/** Whether movement is off: the operating system's setting or the game's own (Settings). */
function still(): boolean {
  return document.documentElement.dataset.motion === 'reduced' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Bring a card into view: chosen if it is chosen by pressing, its folds opened, centred and lit. */
function reveal(el: HTMLElement): void {
  // A card that is chosen by pressing it (the ring's slots) is chosen as well.
  if (el.dataset.focusSelect !== undefined) el.click();
  for (let p = el.parentElement; p; p = p.parentElement) if (p instanceof HTMLDetailsElement) p.open = true;
  el.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
  el.classList.remove('focus-flash');
  void el.offsetWidth;
  el.classList.add('focus-flash');
}

/**
 * The same, on the page already open (the Cultivation page's "Where it comes from" goes to its own
 * speed breakdown). Keyboard focus goes with it when the card can take it. Whether it was found.
 */
export function focusOnPage(key: string): boolean {
  const el = document.querySelector<HTMLElement>(`[data-focus="${CSS.escape(key)}"]`);
  if (!el) return false;
  reveal(el);
  el.focus({ preventScroll: true });
  setTimeout(() => el.classList.remove('focus-flash'), 2400);
  return true;
}
