import { useEffect, useRef } from 'react';
import { showTab } from './chosenTab';

/**
 * A tab strip that scrolls sideways on a phone says which side still hides tabs: sets data-more on
 * the element ("start", "end", "both" or "none"), which layout.css turns into an edge fade.
 */
export function useScrollCue<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  // Arriving with a later tab already open (a link to Settings, Saves): it starts in view.
  useEffect(() => {
    const on = ref.current?.querySelector('[role="tab"][aria-selected="true"]');
    if (on) showTab(on);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const more = el.scrollLeft > 4;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      // Written only when it changes: this looks again after every tick of the game, and writing the
      // same word still had the browser style the strip afresh each time.
      const says = more && end ? 'both' : more ? 'start' : end ? 'end' : 'none';
      if (el.dataset.more !== says) el.dataset.more = says;
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro?.disconnect();
    };
  });
  return ref;
}
