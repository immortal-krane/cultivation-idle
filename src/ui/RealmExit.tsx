// Inside a secret realm or a festival's: the last safe exit, the time left, and what leaving now
// gives up (the Foundations audit, 8 Dec 2026). Says nothing of unseen floors or fork passages.
import { realmExitLines } from '../engine/systems/realmExit';
import { useGame } from './useGame';
import { duration } from './format';

export function RealmExitNote() {
  const game = useGame();
  const lines = realmExitLines(game.state, Date.now(), duration);
  if (!lines.length) return null;
  return (
    <div className="col stack-1" aria-label="Leaving the realm">
      {lines.map((l) => (
        <div key={l.text} className={`${l.tone === 'warning' ? 'warning-text' : 'faint'} text-xs`}>
          {l.text}
        </div>
      ))}
    </div>
  );
}
