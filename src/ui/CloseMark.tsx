/**
 * The cross on every close, remove and delete button, drawn rather than typed.
 *
 * It was the character ✕ (U+2715), which is in no font the game ships: each device found it in a
 * font of its own, and one without it showed the button as an empty outline (a review, 2026-11-29).
 * Drawn, it is the same on every device, takes the button's own colour, and is sized by its text.
 * It says nothing to a screen reader: the button's own label does that.
 */
export function CloseMark() {
  return (
    <svg className="close-mark" viewBox="0 0 12 12" width="0.85em" height="0.85em" aria-hidden="true" focusable="false">
      <path d="M2.25 2.25l7.5 7.5M9.75 2.25l-7.5 7.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
