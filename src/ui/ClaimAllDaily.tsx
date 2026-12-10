import { useState } from 'react';
import { dailyTaskProgress } from '../engine/systems/time';
import { useGame } from './useGame';

/**
 * Claim every finished daily task in one press, with one receipt (the roadmap's stage 52: one Claim
 * per task was the click players named). On the Almanac when two or more are ready, and on the
 * Overview's row whenever one is. Claiming one by one stays on the Almanac.
 */
// `quiet`: a plain button, so a reward that keeps never outshouts a job stopped for want of supplies (the Foundations audit, 8 Dec 2026).
export function ClaimAllDaily({ min = 1, onClaimed, quiet = false }: { min?: number; onClaimed?: (receipt: string) => void; quiet?: boolean }) {
  const game = useGame();
  const s = game.state;
  const [receipt, setReceipt] = useState<string | null>(null);
  const ready = s.daily.tasks.filter((t, i) => !t.claimed && dailyTaskProgress(s, i).done).length;
  if (ready < min && !receipt) return null;
  return (
    <span className="row wrap" style={{ gap: 6 }}>
      {ready >= min && (
        <button className={quiet ? 'small' : 'small primary'} onClick={() => {
            const r = game.claimAllDaily();
            setReceipt(r);
            // A row that goes once nothing is left to claim hands the receipt to its page to keep.
            if (r) onClaimed?.(r);
          }}>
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
