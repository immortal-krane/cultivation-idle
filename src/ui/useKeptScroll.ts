import { useEffect } from 'react';

/**
 * Where a page (or one tab of it) was scrolled to when you left it, for as long as the game is open,
 * so coming back lands where you were (the UI review, 2026-12-09: the Codex and the Character page).
 */
const kept: Record<string, number[]> = {};

/** Every element that may scroll the page: the document on a desktop, the app shell on a phone. */
function pageScrollers(): HTMLElement[] {
  return [document.scrollingElement as HTMLElement | null, document.querySelector<HTMLElement>('.app'), document.getElementById('main')].filter((el): el is HTMLElement => !!el);
}

export function useKeptScroll(key: string): void {
  useEffect(() => {
    const saved = kept[key];
    // Tried again each frame for about half a second: a page still laying out its panels is not yet
    // tall enough, and the first try is cut short (a phone, the review found).
    let frame = 0;
    let tries = 0;
    const restore = () => {
      const els = pageScrollers();
      els.forEach((el, i) => (el.scrollTop = saved![i] ?? 0));
      if (++tries < 30 && els.some((el, i) => Math.abs(el.scrollTop - (saved![i] ?? 0)) > 2)) frame = requestAnimationFrame(restore);
    };
    if (saved) frame = requestAnimationFrame(restore);
    // Recorded as you scroll, not as you leave: by the time a page is gone its scroller already
    // shows the next page, scrolled to its top.
    const note = () => (kept[key] = pageScrollers().map((el) => el.scrollTop));
    let started = false;
    const begin = requestAnimationFrame(() => {
      started = true;
      window.addEventListener('scroll', note, { capture: true, passive: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(begin);
      if (started) window.removeEventListener('scroll', note, { capture: true });
    };
  }, [key]);
}
