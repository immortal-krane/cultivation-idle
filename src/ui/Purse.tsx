import { useCallback, useState, type ReactNode } from 'react';
import { SpendTally } from './purseTally';
import { purseText } from './format';
import { useGame } from './useGame';

/**
 * Your purse at the counter, and what you have spent at this one since you came in (MJ58: "we should
 * be able to see how much money we have when we go and buy things and how much we spend"). The
 * auction showed it; the market, the kitchen, the teahouse and the merchants did not, and in the walk
 * they open over the street where the bar at the top may not be in view.
 */
export function PurseBar({ children }: { children: ReactNode }) {
  const s = useGame().state;
  const [spent, setSpent] = useState(0);
  const record = useCallback((stones: number) => setSpent((n) => n + Math.max(0, stones)), []);
  return (
    <SpendTally.Provider value={record}>
      <div className="spread wrap purse-bar" role="status" aria-live="polite">
        <span>
          <span className="faint text-xs">Your purse </span>
          <span className="gold">💠 {purseText(s.spiritStones)}</span>
        </span>
        {spent > 0 && (
          <span>
            <span className="faint text-xs">Spent here </span>
            <span>💠 {purseText(spent)}</span>
          </span>
        )}
      </div>
      {children}
    </SpendTally.Provider>
  );
}
