/**
 * Page shortcuts (the roadmap): Alt and a number goes straight to a page, from anywhere, as long as
 * the page has opened. Ctrl+K (or Cmd+K) opens quick search (ui/QuickSearch.tsx).
 */
export const PAGE_SHORTCUTS: { key: string; page: string; name: string }[] = [
  { key: '1', page: 'cultivation', name: 'Cultivation' },
  { key: '2', page: 'dao', name: 'Dao' },
  { key: '3', page: 'combat', name: 'Combat' },
  { key: '4', page: 'bank', name: 'Storage Ring' },
  { key: '5', page: 'world', name: 'The World' },
  { key: '6', page: 'sect', name: 'Sects' },
  { key: '7', page: 'codex', name: 'Codex' },
  { key: '8', page: 'guide', name: 'Guide' },
  { key: '9', page: 'settings', name: 'Settings' },
];

/** Whether a key press belongs to whatever is being typed in, and so is not a shortcut. */
export function typing(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
}

/** What Space or Enter presses when it holds the keyboard focus: a button, a fold's heading, a link, or anything given the role of one. */
const PRESSABLE =
  'button, summary, a[href], [role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="option"], [role="menuitem"]';

/** The control a key press landed on that Space or Enter would press, if there is one. */
export function pressable(target: EventTarget | null): Element | null {
  return target instanceof Element ? target.closest(PRESSABLE) : null;
}

// A mouse click leaves the focus on the button it pressed, and a player who then presses a game key
// (Space, to guide qi) means the game, not that button a second time: the menu's own "Cultivation"
// button is where the focus rests on arriving at the page by mouse. So the focus that makes a key a
// control's own is one the keyboard put there (Tab), or the page itself (a dialog opening, a screen
// reader). `clicked` is the control a pointer press left the focus on, forgotten when focus moves on
// or Tab is pressed. A touch gives its focus after the finger lifts, and so counts as the keyboard's:
// the control keeps its key, which is the safe way to be wrong.
let pressing = false;
let clicked: EventTarget | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', () => void (pressing = true), true);
  window.addEventListener('pointerup', () => void (pressing = false), true);
  window.addEventListener('pointercancel', () => void (pressing = false), true);
  window.addEventListener(
    'focusin',
    (e) => {
      if (pressing) clicked = e.target;
      // The window coming back to the front gives the same control its focus again: still a click's.
      else if (e.target !== clicked) clicked = null;
    },
    true,
  );
  // A press let go outside the window never says so here: the next key, or the window going to the
  // back, ends it, so a Tab after it is still the keyboard's.
  window.addEventListener(
    'keydown',
    (e) => {
      pressing = false;
      if (e.key === 'Tab') clicked = null;
    },
    true,
  );
  window.addEventListener('blur', () => void (pressing = false));
}

/**
 * Whether a key press belongs to the control that holds the keyboard focus, and so is not a game
 * key: a field being typed in, or a button, fold heading or link reached with the keyboard, which
 * Space and Enter press (WCAG 2.1.1). A page-wide key handler asks this first and, when it is so,
 * does nothing at all: it must not call preventDefault, or the control never hears its own key.
 */
export function ownKey(e: KeyboardEvent): boolean {
  return typing(e) || (!!pressable(e.target) && e.target !== clicked);
}
