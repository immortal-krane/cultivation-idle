// The Foundations audit, 8 Dec 2026: the one lead line over each Path Beyond the Dao realm's controls,
// naming that realm's decision and its stakes (words from engine/systems/pathDecision.ts).
import { wallClock } from '../engine/clock';
import { pathDecision } from '../engine/systems/pathDecision';
import { duration } from './format';
import { useGame } from './useGame';

export function PathDecisionLead({ realm }: { realm: number }) {
  const game = useGame();
  const d = pathDecision(game.state, realm, wallClock());
  if (!d) return null;
  return (
    <p className="text-sm" style={{ margin: 0 }} data-testid="path-decision">
      <strong>This realm's choice: {d.choice}.</strong> {d.stakes.charAt(0).toUpperCase() + d.stakes.slice(1)}
      {d.waitSec !== null && d.waitFor && <span className="warning-text"> {duration(d.waitSec)} {d.waitFor}.</span>}
    </p>
  );
}
