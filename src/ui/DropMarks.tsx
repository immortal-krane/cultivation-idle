import { HUNT_DRY } from '../data/carry';
import { ITEMS } from '../data/items';
import type { MonsterDef } from '../data/types';
import { defeated, HUNT_PERK, huntLeft, huntMark, markable } from '../engine/systems/fortuneMarks';
import { useGame } from './useGame';

/**
 * Beside a drop on a beast's card: The Hunter's List's mark (systems/fortuneMarks.ts). Nothing shows
 * without the perk, or before the beast has fallen to you.
 */
export function DropMarks({ m, itemId }: { m: MonsterDef; itemId: string }) {
  const game = useGame();
  const s = game.state;
  const entry = m.loot.find((l) => l.itemId === itemId);
  if (!entry || !markable(m, entry) || !defeated(s, m.id)) return null;
  if ((s.legacy.perks[HUNT_PERK] ?? 0) <= 0) return null;
  const hunt = huntMark(s);
  const marked = hunt?.monsterId === m.id && hunt.itemId === itemId;
  const left = marked ? huntLeft(s)! : 0;
  const name = ITEMS[itemId].name;
  return (
    <span className="row wrap" style={{ gap: 6, display: 'inline-flex', marginLeft: 6 }}>
      {marked ? (
        <>
          <span className="jade">
            🎯 marked, {left === 0 ? 'sure on the next kill' : `sure within ${left + 1} kills`}
          </span>
          <button type="button" className="small" onClick={() => game.setHunt(null)}>
            Clear
          </button>
        </>
      ) : (
        <button
          type="button"
          className="small"
          onClick={() => game.setHunt({ monsterId: m.id, itemId })}
          title={`The Hunter’s List: after ${HUNT_DRY} kills of the ${m.name} without ${name}, the next always gives it.${hunt ? ' This replaces your current mark.' : ''}`}
        >
          🎯 Mark
        </button>
      )}
    </span>
  );
}
