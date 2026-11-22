import { useState } from 'react';
import { setMissing, setWorn } from '../engine/systems/presets';
import { useGame } from './useGame';

/**
 * Put on a saved gear set for what you are about to do (the roadmap's stage 52), where you are about
 * to do it: a dungeon, the Body trial, a gathering or crafting page. Says what each set is missing
 * before you wear it, and keeps what you had on so Put back returns to it, until you change gear
 * some other way. Nothing when you have no sets.
 */
export function WearForThis({ what }: { what: string }) {
  const game = useGame();
  const s = game.state;
  const sets = s.gearSets;
  const [pick, setPick] = useState(0);
  const [said, setSaid] = useState<string | null>(null);
  if (sets.length === 0) return null;
  const before = s.gearBefore;
  const wornFor = before ? sets.find((x) => x.name === before.name) : undefined;
  const canPutBack = !!before && !!wornFor && setWorn(s, wornFor);
  const chosen = sets[Math.min(pick, sets.length - 1)];
  const missing = setMissing(s, chosen);
  const wearing = setWorn(s, chosen);
  return (
    <div className="row wrap text-sm wear-for-this" style={{ gap: 6 }}>
      <span className="muted">Gear for {what}:</span>
      <select aria-label={`Gear set for ${what}`} value={Math.min(pick, sets.length - 1)} onChange={(e) => setPick(Number(e.target.value))}>
        {sets.map((x, i) => (
          <option key={`${x.name}-${i}`} value={i}>
            {x.name}
            {setWorn(s, x) ? ' (wearing)' : ''}
          </option>
        ))}
      </select>
      <button
        className="small"
        disabled={wearing}
        onClick={() => {
          game.wearGearSetFor(Math.min(pick, sets.length - 1));
          setSaid(missing.length ? `Wearing ${chosen.name}, without ${missing.join(', ')}.` : `Wearing ${chosen.name}.`);
        }}
      >
        {wearing ? 'Wearing it' : 'Wear it'}
      </button>
      {!wearing && missing.length > 0 && <span className="warning-text text-xs">Missing: {missing.join(', ')}</span>}
      {canPutBack && (
        <button
          className="small"
          onClick={() => {
            game.putBackGear();
            setSaid('Back in what you had on.');
          }}
        >
          Put back what you had
        </button>
      )}
      {said && (
        <span className="faint text-xs" role="status">
          {said}
        </span>
      )}
    </div>
  );
}
