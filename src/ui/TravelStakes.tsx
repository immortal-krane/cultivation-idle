import { daysText } from '../data/map';
import { fieldClueText, nextFieldClue, travelStakes } from '../engine/systems/travelStakes';
import { duration } from './format';
import { useGame } from './useGame';

// Before the road: when you would arrive, how dangerous it is there, and what takes you there. And
// on the World page, the next field clue you hold (the Foundations audit, 8 Dec 2026).

export function TravelStakesLine({ regionId }: { regionId: string }) {
  const game = useGame();
  const st = travelStakes(game.state, regionId);
  if (!st) return null;
  return (
    <div className="col text-sm" style={{ gap: 2 }} aria-label="What this journey is for and what it risks">
      <span>
        <span className="muted">You come for: </span>
        {st.purpose}
      </span>
      <span>
        <span className="muted">Arrive by road: </span>
        {st.days === null ? 'no road you can survive goes there' : st.days === 0 ? 'at once' : `in ${daysText(st.days)} (${duration(st.arriveSec)})`}
        <span className="muted"> · Danger there: </span>
        <span className={st.risky ? 'danger-text' : ''}>{st.danger}</span>
        <span className="faint">
          {st.ambushPct > 0 ? `, ${st.ambushPct}% chance of an ambush on the road in` : ', no ambush on the road in'}
          {st.beastsAbove ? `; its strongest beasts are ${st.beastsAbove}, above you` : ''}.
        </span>
      </span>
    </div>
  );
}

export function FieldClueLine({ className = '' }: { className?: string }) {
  const game = useGame();
  const clue = nextFieldClue(game.state);
  if (!clue) return null;
  return <p className={`text-sm ${className}`.trim()}>{fieldClueText(game.state, clue)}</p>;
}
