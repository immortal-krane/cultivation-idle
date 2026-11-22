import { useState } from 'react';
import { dailyTaskProgress } from '../engine/systems/time';
import { useGame } from './useGame';

/**
 * Claim every finished daily task in one press, with one receipt (the roadmap's stage 52: one Claim
 * per task was the click players named). On the Almanac when two or more are ready, and on the
 * Overview's row whenever one is. Claiming one by one stays on the Almanac.
 */
export function ClaimAllDaily({ min = 1 }: { min?: number }) {
  const game = useGame();
  const s = game.state;
  const [receipt, setReceipt] = useState<string | null>(null);
  const ready = s.daily.tasks.filter((t, i) => !t.claimed && dailyTaskProgress(s, i).done).length;
  if (ready < min && !receipt) return null;
  return (
    <span className="row wrap" style={{ gap: 6 }}>
      {ready >= min && (
        <button className="small primary" onClick={() => setReceipt(game.claimAllDaily())}>
          {ready === 1 ? 'Claim it' : `Claim all ${ready}`}
        </button>
      )}
      {receipt && (
        <span className="jade text-xs" role="status">
          {receipt}
        </span>
      )}
    </span>
  );
}
