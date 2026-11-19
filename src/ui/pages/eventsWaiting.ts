import { attention } from '../attention';
import type { useGame } from '../useGame';

/** Whether anything among the world events is waiting for you: for the dot on the Combat page's tab. */
export function eventsWaiting(game: ReturnType<typeof useGame>): boolean {
  const s = game.state;
  const { openRealms } = attention(game, Date.now());
  return openRealms > 0 || (s.worldBoss.slainAt !== null && !s.worldBoss.claimed) || (s.invasion.active !== null && s.action?.type !== 'invasion');
}
