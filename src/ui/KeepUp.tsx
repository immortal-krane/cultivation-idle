import { AUTO_BUFFS_MAX, autoBuffOf, autoBuffWaiting, autoBuffWhen, keptUp } from '../engine/systems/autoBuffs';
import { useGame } from './useGame';

/**
 * "Keep up while meditating" for a pill or talisman with a timed bonus (engine/systems/autoBuffs.ts):
 * a tick, and, when it is marked but not being taken, why.
 */
export function KeepUp({ itemId }: { itemId: string }) {
  const game = useGame();
  const s = game.state;
  if (!autoBuffOf(itemId)) return null;
  const on = keptUp(s, itemId);
  const full = !on && s.autoBuffs.length >= AUTO_BUFFS_MAX;
  const waiting = on ? autoBuffWaiting(game, itemId) : null;
  return (
    <span className="col" style={{ gap: 2 }}>
      <label className="row text-xs" style={{ gap: 4 }} title={full ? `You keep ${AUTO_BUFFS_MAX} up already. Untick one first.` : undefined}>
        <input type="checkbox" checked={on} disabled={full} onChange={() => game.toggleAutoBuff(itemId)} /> Keep up while {autoBuffWhen(itemId) === 'profession' ? 'working a profession' : 'meditating'}
      </label>
      {waiting && <span className="faint text-xs">{waiting}</span>}
    </span>
  );
}
