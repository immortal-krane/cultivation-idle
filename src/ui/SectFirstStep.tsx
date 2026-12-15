/**
 * My Sect, said plainly (the Foundations audit, 8 Dec 2026): the founder's first order as one line
 * and one button, the roster summed up a line a group, and what a dispatch leaves at the gate.
 * The figures come from engine/systems/sectFirstStep.ts.
 */
import { Fragment } from 'react';
import type { ErrandKind } from '../data/sectLife';
import { dispatchLine, dispatchOutlook, fieldLine, rosterGroups, sectFirstStep } from '../engine/systems/sectFirstStep';
import { useGame } from './useGame';

/** The founder's next concrete order, with a button that gives it. Nothing once the sect is under way. */
export function SectFirstStep() {
  const game = useGame();
  const step = sectFirstStep(game.state);
  if (!step) return null;
  const who = step.uid !== null ? game.state.ownSect.disciples.find((d) => d.uid === step.uid) : null;
  return (
    <section className="panel row wrap mb-4" aria-label="First step" style={{ gap: 8 }}>
      <span>{step.text}</span>
      {who && step.duty && (
        <button className="small primary" onClick={() => game.setDiscipleDuty(who.uid, step.duty!)}>
          Set {who.name} to {step.duty}
        </button>
      )}
    </section>
  );
}

/** The roster in a few lines: at home by duty, away and when back, and who needs you. */
export function RosterSummary() {
  const game = useGame();
  const groups = rosterGroups(game.state);
  if (!groups.length) return null;
  return (
    <div className="kv detail-2 text-sm" style={{ gridColumn: '1 / -1' }} aria-label="The roster at a glance">
      {groups.map((g) => (
        <Fragment key={g.label}>
          <span className="muted">{g.label}</span>
          <span className={g.warn ? 'warning-text' : undefined}>{g.line}</span>
        </Fragment>
      ))}
    </div>
  );
}

/** Under a Send button: who goes, who stays on the gate, and what a raid would meet. */
export function DispatchNote({ uids, kind }: { uids: number[]; kind: ErrandKind }) {
  const game = useGame();
  const line = dispatchLine(dispatchOutlook(game.state, uids, kind));
  if (!line) return null;
  return <span className="faint text-xs">{line}</span>;
}

/** Beside a strike, an assault or a campaign: who takes the field, and what the gate keeps. */
export function FieldNote({ kind }: { kind: 'strike' | 'assault' | 'campaign' }) {
  const game = useGame();
  if (!game.state.ownSect.founded) return null;
  return <span className="faint text-xs">{fieldLine(game.state, kind)}</span>;
}
