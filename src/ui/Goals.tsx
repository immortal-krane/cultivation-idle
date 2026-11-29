import { ITEMS } from '../data/items';
import { goalHave } from '../engine/systems/presets';
import { Bar } from './components';
import { GoalAction } from './GoalAction';
import { fmt } from './format';
import { useGame } from './useGame';
import { CloseMark } from './CloseMark';

/**
 * The goals you track (the roadmap's goal tracker), under the sidebar's head on every page: so many
 * of an item, and how far you have got. Set from the Storage Ring; reached ones say so.
 */
export function Goals() {
  const game = useGame();
  const s = game.state;
  if (s.goals.length === 0) return null;
  return (
    <div className="sidebar-goals" aria-label="Your goals">
      <div className="nav-group">
        <span>Goals</span>
      </div>
      {s.goals.map((g, i) => {
        const def = ITEMS[g.itemId];
        const have = goalHave(s, g.itemId);
        const done = have >= g.qty;
        return (
          <div key={g.itemId} className="sidebar-goal">
            <span className="spread text-xs" style={{ gap: 4 }}>
              <span className={done ? 'jade' : ''}>
                {def?.icon} {def?.name ?? g.itemId}
              </span>
              <button className="small goal-remove" aria-label={`Stop tracking ${def?.name ?? 'this goal'}`} onClick={() => game.removeGoal(i)}>
                <CloseMark />
              </button>
            </span>
            <Bar value={Math.min(have, g.qty)} max={g.qty} label={done ? 'Reached' : `${fmt(have)} / ${fmt(g.qty)}`} />
            {!done && <GoalAction itemId={g.itemId} qty={g.qty} compact />}
          </div>
        );
      })}
    </div>
  );
}
