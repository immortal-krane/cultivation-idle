import { useRef } from 'react';
import type { PageKey } from '../data/unlocks';
import { nextGoal, type Goal } from '../engine/systems/goals';
import { about } from './format';
import { useGame } from './useGame';

/** How often the goal is worked out again. Its estimate plays out laps; the top bar redraws ten times a second. */
const RECOMPUTE_MS = 2000;

/**
 * The one thing to aim for next, in the top bar on every page (engine/systems/goals.ts). Pressing it
 * goes to where that is done. At the middle and full levels of detail it also says what that opens.
 */
export function NextGoal({ onGo }: { onGo: (page: PageKey) => void }) {
  const game = useGame();
  const s = game.state;
  // Worked out again when anything it depends on changes, and otherwise every couple of seconds.
  const key = `${s.player.realm}:${s.player.stage}:${s.circulation.phase}:${s.action?.type ?? ''}:${s.tutorial.announced.length}`;
  const cache = useRef<{ key: string; at: number; goal: Goal } | null>(null);
  const now = Date.now();
  if (!cache.current || cache.current.key !== key || now - cache.current.at > RECOMPUTE_MS) {
    cache.current = { key, at: now, goal: nextGoal(game) };
  }
  const goal = cache.current.goal;
  const eta = goal.etaSec !== null ? about(goal.etaSec) : null;

  return (
    <button className={`next-goal goal-${goal.kind}`} onClick={() => onGo(goal.page)} data-tour="goal">
      <span className="ng-line">
        <span className="ng-label">Next</span>
        <span className="ng-text">{goal.text}</span>
        {eta && <span className="ng-eta">· {eta}</span>}
      </span>
      {goal.then && (
        <span className="ng-then detail-2">
          Then {goal.then.name} opens: {goal.then.requirement.charAt(0).toLowerCase() + goal.then.requirement.slice(1)}
        </span>
      )}
    </button>
  );
}
