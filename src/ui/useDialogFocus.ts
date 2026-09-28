import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * What makes something a dialog to the keyboard: focus moves into it when it opens, Tab stays
 * inside it, Escape calls `onEscape`, and focus goes back to whatever opened it when it closes.
 * Shared by Modal and by the full-screen scenes (the tribulation), so they behave the same.
 *
 * `onEscape` is read when the key is pressed rather than captured when the dialog opened. It used to
 * be a dependency of the effect, and almost every caller writes it inline, so it was a new function
 * on every render. The game renders several times a second, so the effect re-ran several times a
 * second, and each run moved focus back to the first control at the top. Focusing an element
 * scrolls it into view, so a town's sheet could not be scrolled — it snapped back within a tick of
 * the player moving it. The setup now runs once, when the dialog opens.
 */
export function useDialogFocus(dialog: RefObject<HTMLElement | null>, onEscape: (() => void) | undefined, active = true) {
  const escape = useRef(onEscape);
  escape.current = onEscape;
  // A dialog with another open on top of it (a town's market opened while walking its street)
  // stands aside: the one on top takes Escape and Tab until it closes.
  const live = useRef(active);
  live.current = active;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (!live.current) return;
      if (e.key === 'Escape' && escape.current) {
        escape.current();
        return;
      }
      if (e.key !== 'Tab' || !dialog.current) return;
      const items = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) return;
      const [first, last] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      // Back to whatever opened the dialog, without scrolling the page to it: the map should be
      // where the player left it.
      previous?.focus?.({ preventScroll: true });
    };
  }, [dialog]);
}
