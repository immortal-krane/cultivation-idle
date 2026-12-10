import { useRef, type ReactNode } from 'react';
import { useDialogFocus } from '../ui/useDialogFocus';
import { coolingSeconds } from './touchHud';
import { RoleGlyph, type BeltArt } from './TouchControls';

/**
 * The walk's heads-up display on a computer (WalkMode.tsx), beside the phone's (PhoneHud.tsx): the
 * list of controls folded behind one button in the bottom-left corner, and the belt of arts at the
 * bottom centre. The card and the corner map are shared with the phone.
 */

/** The button that opens the list of controls: click it, or press ?. */
export function ControlsButton({ open, controls, onToggle }: { open: boolean; controls: string; onToggle: () => void }) {
  return (
    <button type="button" className="walk-controls-button" aria-expanded={open} aria-controls={controls} onClick={onToggle}>
      Controls <kbd aria-hidden="true">?</kbd>
    </button>
  );
}

/**
 * The list of controls, open over the corner. It does not hold the keyboard: you can walk with it
 * open. Escape shuts it before it can leave the walk (useDialogFocus's layers), and focus goes back
 * to its button.
 */
export function ControlsPanel({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useDialogFocus(panel, onClose, true, { trap: false });
  return (
    <div ref={panel} className="walk-controls-panel">
      {/* Focus lands here, not on the drawing's switch, so Space still jumps rather than pressing it. */}
      <h3 className="walk-controls-title" tabIndex={-1} data-autofocus>
        Controls
      </h3>
      {children}
    </div>
  );
}

/**
 * The arts on your belt, at the bottom centre: four places that keep their order, each with its key,
 * its picture and a sign of what it does. A cooling art shows its seconds and a shade that drains.
 * Its whole name shows over it on hover or keyboard focus, and is its accessible name; a click casts
 * it, as its key does.
 */
export function DeskBelt({ arts, onArt, storm }: { arts: (BeltArt | null)[]; onArt: (slot: number) => void; storm: boolean }) {
  if (!arts.some(Boolean)) return null;
  return (
    <div className="walk-hud walk-dbelt" role="group" aria-label="Arts on your belt">
      {arts.map((a, i) => {
        // With heaven overhead, 1 and 2 are the storm's (the array, a treasure).
        const keyTaken = storm && i < 2;
        if (!a) {
          return (
            <span key={`empty${i}`} className="walk-dbelt-slot walk-dbelt-empty" aria-hidden="true">
              <span className="walk-dbelt-key">{i + 1}</span>
            </span>
          );
        }
        const cooling = a.wait > 0;
        const secs = coolingSeconds(a.wait);
        const name = cooling ? `${a.name}, ready in ${secs} seconds` : a.name;
        return (
          <button
            key={a.id}
            type="button"
            className={`walk-dbelt-slot ${cooling ? 'cooling' : ''}`}
            aria-label={`${name}${keyTaken ? '' : `, key ${i + 1}`}`}
            aria-disabled={cooling || undefined}
            style={{ ['--cool' as string]: cooling ? Math.min(1, a.wait / Math.max(0.1, a.cooldown)) : 0 }}
            onClick={() => onArt(i)}
          >
            {a.icon ? <img src={a.icon} alt="" className="walk-dbelt-icon" draggable={false} /> : <span className="walk-dbelt-glyph" aria-hidden="true">{a.glyph}</span>}
            <RoleGlyph role={a.role} />
            {/* Its initials (touchHud.ts, beltMarks): two arts drawn alike still read apart. */}
            <span className="walk-dbelt-mark" aria-hidden="true">{a.mark}</span>
            {cooling && (
              <span className="walk-dbelt-cool" aria-hidden="true">
                {secs}
              </span>
            )}
            {!keyTaken && <span className="walk-dbelt-key" aria-hidden="true">{i + 1}</span>}
            <span className="walk-dbelt-name" aria-hidden="true">
              {name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
