// What a choice on the Body Road, in a soul trial or with a beast changes, said before it is made
// (the Foundations audit, 8 Dec 2026). The words come from engine/systems/foundationsBodySoulBeast.ts.
import type { StanceId } from '../data/bodyRoad';
import { bindStakes, bloodlineHeirs, bloodlineOrigin, evolveStakes, soulTrialStakes, stanceSwitchLine } from '../engine/systems/foundationsBodySoulBeast';
import { duration } from './format';
import { useGame } from './useGame';

/** What switching to this stance (null: standing down) does to the next body trial. */
export function StanceSwitchNote({ to }: { to: StanceId | null }) {
  const line = stanceSwitchLine(useGame().state, to);
  return line ? <div className="muted text-xs">{line}</div> : null;
}

/** Where the bloodline carried came from, and who can carry it on. */
export function BloodlineLineage() {
  const s = useGame().state;
  const origin = bloodlineOrigin(s);
  const heirs = bloodlineHeirs(s);
  if (!origin && !heirs.length) return null;
  return (
    <div className="col stack-1">
      {origin && <div className="text-sm muted">{origin}</div>}
      {heirs.length > 0 && (
        <>
          <strong className="text-sm">Who can carry it on</strong>
          <ul className="plain-list col stack-1">
            {heirs.map((h) => (
              <li key={h} className="text-xs muted">
                {h}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** A soul trial's stakes before any answer: the memory's clue, and what a failure costs. Never which answer is right. */
export function SoulTrialStakesNote() {
  const st = soulTrialStakes(useGame().state, duration);
  if (!st) return null;
  return (
    <div className="col stack-1">
      {st.clue && <span className="muted text-sm">{st.clue}</span>}
      <span className="warning-text text-sm">{st.fail}</span>
      {st.remnant && <span className="muted text-xs">{st.remnant}</span>}
      <span className="faint text-xs">{st.which}</span>
    </div>
  );
}

/** What evolving or binding a beast changes, keeps and loses: shown in the confirmation. */
export function BeastStakes({ uid, intoUid }: { uid: number; intoUid?: number | null }) {
  const s = useGame().state;
  const lines = intoUid == null ? evolveStakes(s, uid) : bindStakes(s, uid, intoUid);
  if (!lines.length) return null;
  return (
    <ul className="plain-list col stack-1" aria-label={intoUid == null ? 'What evolving changes' : 'What binding changes'}>
      {lines.map((l) => (
        <li key={l} className="text-xs">
          {l}
        </li>
      ))}
    </ul>
  );
}
