import { beyondActionTag, thresholdLine, type BeyondAction, type BeyondThreshold } from '../engine/systems/foundationsBeyond';
import type React from 'react';
import { useGame } from './useGame';

// The Foundations audit, 8 Dec 2026: Beyond Heaven says what each button does
// (engine/systems/foundationsBeyond.ts). ActionLead goes inside a button, before its label;
// ActionNote goes under it; ThresholdLink sits under a section's opening words and jumps to its action.

/** The leading words inside a button: "Spends 12 Primordial Qi:", "Starts a fight:", "Collect:". */
export function ActionLead({ action }: { action: BeyondAction }) {
  const s = useGame().state;
  return <>{beyondActionTag(s, action).tag} </>;
}

/** One short line under a button: what else the press uses up or risks. */
export function ActionNote({ action }: { action: BeyondAction }) {
  const s = useGame().state;
  return <span className="faint text-xs">{beyondActionTag(s, action).note}</span>;
}

/** The id an action's wrapper carries, so ThresholdLink can reach it. */
export const thresholdTarget = (which: BeyondThreshold) => `beyond-act-${which}`;

/** Which realm opens a power, a link to the action that does it, and whose world or life it changes. */
export function ThresholdLink({ which, available = true }: { which: BeyondThreshold; available?: boolean }) {
  const s = useGame().state;
  const line = thresholdLine(s, which);
  const jump = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Not on the page yet (no friends loaded, say): the section itself is the nearest place to go.
    const el = document.getElementById(thresholdTarget(which)) ?? e.currentTarget.closest('section');
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    const btn = el instanceof HTMLButtonElement ? el : el.querySelector<HTMLButtonElement>('button:not([disabled])');
    btn?.focus();
  };
  return (
    <span className="row wrap text-sm" style={{ gap: 6, alignItems: 'center' }}>
      <span className={line.reached ? 'jade' : 'muted'}>{line.reached ? 'Open to you:' : `Opens at ${line.realmName}:`}</span>
      {line.action && available ? (
        <button type="button" className="small" onClick={jump} title="Go to the button that does it">
          {line.action} ↓
        </button>
      ) : (
        !line.action && <span className="muted">Automatic.</span>
      )}
      <strong>{line.changes}</strong>
    </span>
  );
}
