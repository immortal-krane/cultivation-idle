import { useEffect } from 'react';
import { sendDailyStats } from '../platform/playStats';
import { useGame } from './useGame';

/** Send today's anonymous statistics row once the game is running, and look again every half hour. */
export function usePlayStats(): void {
  const game = useGame();
  useEffect(() => {
    const send = () => void sendDailyStats(game.state).catch(() => {});
    send();
    const timer = setInterval(send, 30 * 60_000);
    return () => clearInterval(timer);
  }, [game]);
}
