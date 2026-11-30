import { useEffect, useState } from 'react';
import { CloseMark } from './CloseMark';
import { currentUndo, onUndo, publishUndo, type UndoOffer } from './undo';

/** How long the line stays, in milliseconds. Long enough to read and reach, short enough not to linger. */
const SHOW_MS = 12_000;

/** The line itself (ui/undo.ts): what changed, Put it back, and a close. At the foot of the screen. */
export function UndoLine() {
  const [offer, setOffer] = useState<UndoOffer | null>(currentUndo);
  // Held while the pointer or the keyboard is on it, so it never goes from under a reaching hand.
  const [held, setHeld] = useState(false);
  useEffect(() => onUndo(setOffer), []);
  useEffect(() => {
    if (!offer || held) return;
    const t = setTimeout(() => {
      if (currentUndo()?.id === offer.id) publishUndo(null);
    }, SHOW_MS);
    return () => clearTimeout(t);
  }, [offer, held]);
  if (!offer) return null;
  return (
    <div
      className="undo-line"
      role="status"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className="text-sm">{offer.text}</span>
      <button
        type="button"
        className="small"
        onClick={() => {
          offer.undo();
          publishUndo(null);
        }}
      >
        Put it back
      </button>
      <button type="button" className="small" aria-label="Close" onClick={() => publishUndo(null)}>
        <CloseMark />
      </button>
    </div>
  );
}
