import { useRef } from 'react';
import { nextGoal, type Goal } from '../engine/systems/goals';
import type { useGame } from './useGame';

/**
 * The next goal (engine/systems/goals.ts), worked out no more often than the top bar's: it plays out
 * laps to estimate, which is too much for every tick. Shared by the Overview and the Cultivation page.
 */
export function useNextGoal(game: ReturnType<typeof useGame>): Goal {
  const s = game.state;
  const key = `${s.player.realm}:${s.player.stage}:${s.circulation.phase}:${s.action?.type ?? ''}:${s.tutorial.announced.length}`;
  const cache = useRef<{ key: string; at: number; goal: Goal } | null>(null);
  const now = Date.now();
  if (!cache.current || cache.current.key !== key || now - cache.current.at > 2000) cache.current = { key, at: now, goal: nextGoal(game) };
  return cache.current.goal;
}
