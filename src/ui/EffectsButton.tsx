import { useRef, useState } from 'react';
import { CloseMark } from './CloseMark';
import { describeModifier, duration } from './format';
import { useDialogFocus } from './useDialogFocus';
import { useGame } from './useGame';

/**
 * The timed effects on you (pills, talismans, injuries, states), one press from any page
 * (allhailgingging, 2026-11-29). A fight's own art buffs are left out: they live and die in the fight.
 * The same drawer as the queue's, beside it in the top bar.
 */
export function EffectsButton() {
  const game = useGame();
  const s = game.state;
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  useDialogFocus(panel, () => setOpen(false), true, { present: open, trap: false });
  const effects = s.buffs.filter((b) => b.kind !== 'technique' && (b.kind === 'state' || b.remainingSec > 0)).sort((a, b) => a.remainingSec - b.remainingSec);
  if (!effects.length) return null;
  const n = effects.length;
  return (
    <>
      <button type="button" className="small" aria-expanded={open} aria-label={`Effects on you: ${n}`} title="Effects on you" onClick={() => setOpen((o) => !o)}>
        ✨ {n}
      </button>
      {open && (
        <dialog open className="queue-drawer" aria-label="Effects on you" ref={panel}>
          <div className="spread" style={{ marginBottom: 4 }}>
            <strong>Effects on you</strong>
            <button type="button" className="small" aria-label="Close the effects" onClick={() => setOpen(false)}>
              <CloseMark />
            </button>
          </div>
          <ul className="plain-list col stack-1">
            {effects.map((b) => (
              <li key={b.id} className="col text-sm">
                <span className="spread">
                  <span className={b.kind === 'injury' ? 'warning-text' : undefined}>{b.name}</span>
                  <span className="muted text-xs">{b.kind === 'state' ? 'until it is resolved' : `${duration(b.remainingSec)} left`}</span>
                </span>
                {b.modifiers.length > 0 && <span className="muted text-xs">{b.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}</span>}
              </li>
            ))}
          </ul>
        </dialog>
      )}
    </>
  );
}
