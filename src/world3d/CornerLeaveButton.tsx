import { cornerLeave, type LeaveWords } from './leaveCorner';

/**
 * A phone's visible way out of the walk, under the menu button beside the corner map (the
 * Foundations audit, 8 Dec 2026). It does what the menu's Leave does, warning first under a storm
 * or a raid; the walk itself, its timing and its movement, are untouched.
 */
export function CornerLeaveButton({ words, armed, onLeave }: { words: LeaveWords; armed: boolean; onLeave: () => void }) {
  const { text, label } = cornerLeave(words, armed);
  return (
    <button type="button" className={`walk-corner-leave ${armed ? 'armed' : ''}`} aria-label={label} onClick={onLeave}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M6 2.5H3v11h3M10 5l3 3-3 3M13 8H6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span aria-hidden="true">{text}</span>
    </button>
  );
}
