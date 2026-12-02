import { circle, pastimeBlocker, pastimesFor } from '../engine/systems/circle';
import { useGame } from './useGame';

// For the fun of it (roadmap stage 60, Release 2): shared by the companion cards and the beast cards.

/** Something to do together that gives nothing at all: no count, no reminder (data/circle.ts, PASTIMES). */
export function IdleHour({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  if (pastimeBlocker(s, id)) return null;
  const last = circle(s).pastime[id];
  return (
    <details>
      <summary>For the fun of it</summary>
      <div className="col" style={{ gap: 4, marginTop: 3 }}>
        <div className="row wrap" style={{ gap: 6 }}>
          {pastimesFor(id).map((p) => (
            <button key={p.id} className="small" onClick={() => game.spendIdleHour(id, p.id)}>
              {p.name}
            </button>
          ))}
        </div>
        {last && <span className="faint">{last}</span>}
      </div>
    </details>
  );
}
