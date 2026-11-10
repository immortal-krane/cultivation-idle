import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Rows that move glide to their new places instead of jumping (a review, 2026-11-10): toasts closing
 * up when one goes, queue jobs moved earlier. Each child marked `data-flip="<stable key>"` is measured
 * after every render; one that has moved is drawn back where it was and let go, over `ms`. Uses the
 * Web Animations API, so nothing is left on the element afterwards (a transform left behind traps
 * fixed-position dialogs: see layout.css on .page-enter). Off with reduced motion.
 */
export function useFlip(container: RefObject<HTMLElement | null>, ms = 180): void {
  const last = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    const still = document.documentElement.dataset.motion === 'reduced' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const now = new Map<string, number>();
    for (const el of root.querySelectorAll<HTMLElement>('[data-flip]')) {
      const key = el.dataset.flip!;
      const top = el.getBoundingClientRect().top;
      now.set(key, top);
      const was = last.current.get(key);
      if (still || was === undefined || Math.abs(was - top) < 1 || typeof el.animate !== 'function') continue;
      el.animate([{ transform: `translateY(${was - top}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    }
    last.current = now;
  });
}
