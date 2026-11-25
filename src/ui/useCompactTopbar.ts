import { useEffect } from 'react';

/**
 * On a phone the top bar is a quarter of the screen. Scrolling down folds it to the name and the two
 * bars; scrolling back up, or reaching the top, brings it back. The space it gives up is held as a
 * margin below it, so the page does not jump as it folds and a momentum scroll is never interrupted.
 */
export function useCompactTopbar(): void {
  useEffect(() => {
    if (document.documentElement.classList.contains('itch-frame')) return;
    const phone = window.matchMedia('(max-width: 760px)');
    let compact = false;
    let last = 0;
    let upBy = 0;
    let downBy = 0;
    const set = (bar: HTMLElement, on: boolean) => {
      if (on === compact) return;
      const before = bar.offsetHeight;
      // Hold the whole height as margin before folding: measuring the folded bar lays the page out,
      // and a page shorter by the fold would clamp a scroll near the bottom, which reads as scrolling
      // up and unfolds the bar again (the page bounced at the foot of a short page).
      if (on) bar.style.marginBottom = `${before}px`;
      bar.classList.toggle('compact', on);
      compact = on;
      bar.style.marginBottom = on ? `${before - bar.offsetHeight}px` : '';
    };
    const onScroll = (e: Event) => {
      const app = e.target as HTMLElement;
      if (!app.classList?.contains('app')) return;
      const bar = app.querySelector<HTMLElement>('.topbar');
      if (!bar) return;
      const y = app.scrollTop;
      const moved = y - last;
      last = y;
      if (!phone.matches || y < 40) {
        upBy = downBy = 0;
        set(bar, false);
      } else if (moved > 0) {
        upBy = 0;
        downBy += moved;
        if (y > 160 && downBy > 30) set(bar, true);
      } else if (moved < 0) {
        downBy = 0;
        upBy -= moved;
        if (upBy > 30) set(bar, false);
      }
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, []);
}
