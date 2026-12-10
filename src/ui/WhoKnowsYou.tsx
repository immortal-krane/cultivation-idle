import { whoKnowsYou } from '../engine/systems/whoKnowsYou';
import { useGame } from './useGame';

/**
 * Before a costly social choice, who recognises you and as whom (the Foundations audit, 8 Dec 2026).
 * The person and the land are two lines: what one person thinks of you is not what a land says.
 */
export function WhoKnowsYouNote({ personId }: { personId?: string | null }) {
  const s = useGame().state;
  const w = whoKnowsYou(s, personId);
  return (
    <div className="col text-xs" style={{ gap: 2 }}>
      {w.person && <span className="muted">{w.person}</span>}
      <span className="muted">{w.land}</span>
    </div>
  );
}
