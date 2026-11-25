import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'button:not(:disabled), summary, [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * Whether a control can be reached by Tab right now. A control inside a closed `<details>` is not
 * (only its own summary is), nor is one inside hidden or inert content, nor one that takes no room.
 */
export function isReachable(el: HTMLElement): boolean {
  if (el.closest('[hidden], [inert]')) return false;
  // Inside a closed details, only that details' own summary can be reached.
  for (let d = el.closest('details'); d; d = d.parentElement?.closest('details') ?? null) {
    if (d.open) continue;
    const own = el.tagName === 'SUMMARY' && el.parentElement === d;
    if (!own) return false;
  }
  if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0 && el.tagName !== 'SUMMARY') return false;
  return true;
}

/** The controls inside a dialog that Tab can reach, in order. */
export function reachableControls(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(isReachable);
}

interface Layer {
  dialog: RefObject<HTMLElement | null>;
  escape: { current: (() => void) | undefined };
  live: { current: boolean };
  trap: boolean;
}

/** Open dialogs, oldest first. Only the topmost live one answers Escape and Tab. */
const layers: Layer[] = [];

function onKey(e: KeyboardEvent) {
  let top: Layer | undefined;
  for (let i = layers.length - 1; i >= 0; i--) {
    if (layers[i].live.current) {
      top = layers[i];
      break;
    }
  }
  if (!top) return;
  if (e.key === 'Escape' && top.escape.current) {
    top.escape.current();
    return;
  }
  if (e.key !== 'Tab' || !top.trap || !top.dialog.current) return;
  const items = reachableControls(top.dialog.current);
  if (!items.length) return;
  const [first, last] = [items[0], items[items.length - 1]];
  const here = document.activeElement;
  if (!top.dialog.current.contains(here)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  } else if (e.shiftKey && here === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && here === last) {
    e.preventDefault();
    first.focus();
  }
}

function push(layer: Layer) {
  if (!layers.length) document.addEventListener('keydown', onKey);
  layers.push(layer);
}

function pull(layer: Layer) {
  const at = layers.indexOf(layer);
  if (at >= 0) layers.splice(at, 1);
  if (!layers.length) document.removeEventListener('keydown', onKey);
}

export interface DialogFocusOptions {
  /** The dialog is on the page. A drawer that mounts only when open passes `open` here. Default true. */
  present?: boolean;
  /** Keep Tab inside. A drawer beside a usable page sets this false. Default true. */
  trap?: boolean;
}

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
 *
 * One listener serves every open dialog, and the topmost answers: a search opened over the queue
 * drawer closes first, and the drawer on the next Escape. Focus goes first to a control already
 * focused inside (a field with autoFocus), then to one marked `data-autofocus`, then to the first
 * control Tab can reach. Controls in a closed fold are skipped; its summary is not.
 */
export function useDialogFocus(dialog: RefObject<HTMLElement | null>, onEscape: (() => void) | undefined, active = true, options: DialogFocusOptions = {}) {
  const { present = true, trap = true } = options;
  const escape = useRef(onEscape);
  escape.current = onEscape;
  // A dialog with another open on top of it (a town's market opened while walking its street)
  // stands aside: the one on top takes Escape and Tab until it closes.
  const live = useRef(active);
  live.current = active;
  // Whatever had focus before this opened, read while rendering: an autoFocus field has taken focus
  // by the time any effect runs, and Escape must give focus back to the opener, not to it.
  const opener = useRef<HTMLElement | null>(null);
  const was = useRef(false);
  if (present && !was.current) opener.current = typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null);
  was.current = present;

  // Escape is listened for from before paint: registered in a passive effect, a dialog opened by a
  // key (M for the walk's map) could take an Escape pressed straight after it while nobody was
  // listening, and stay open with the walk beneath it standing aside.
  useLayoutEffect(() => {
    if (!present) return;
    const layer: Layer = { dialog, escape, live, trap };
    push(layer);
    return () => pull(layer);
  }, [dialog, present, trap]);

  // Focus in, and back out, after paint: when a dialog closes, what opened it is only back on the
  // page once the commit has finished (the Walk button, under the walk).
  useEffect(() => {
    if (!present) return;
    const root = dialog.current;
    if (root && !root.contains(document.activeElement)) {
      const wanted = root.querySelector<HTMLElement>('[data-autofocus]');
      (wanted && isReachable(wanted) ? wanted : reachableControls(root)[0])?.focus();
    }
    const back = opener.current;
    return () => {
      // Back to whatever opened the dialog, without scrolling the page to it: the map should be
      // where the player left it. Not when focus has already gone on to something else on the
      // page (Xardio, 2026-11-25): quick search's stand-in box goes as the search itself arrives
      // with the caret in its field, and handing focus back to the search button then took the
      // caret out from under the player's typing.
      const here = document.activeElement as HTMLElement | null;
      const movedOn = !!here && here !== document.body && here.isConnected && !(root && root.contains(here));
      if (!movedOn && back && back.isConnected) back.focus?.({ preventScroll: true });
    };
  }, [dialog, present]);
}
