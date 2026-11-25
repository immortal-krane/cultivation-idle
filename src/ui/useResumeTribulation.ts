import { useEffect, useRef } from 'react';
import type { Game } from '../engine/game';
import { lifeKey, pendingTribulation } from './tribulationPending';
import { useGame } from './useGame';

/** Put a waiting report back in front of the player: the scene opens on it, from the start. */
function resume(game: Game): void {
  if (game.tribulationReport || !game.state.created) return;
  const report = pendingTribulation(lifeKey(game.state));
  if (!report) return;
  game.tribulationReport = report;
  game.emit();
}

/**
 * A tribulation scene still playing when the page closed is shown again when the same life is
 * opened: the report is kept beside the save until Continue (tribulationPending.ts). Called once the
 * game is up (fx/GameFeedback.tsx).
 */
export function useResumeTribulation(): void {
  const game = useGame();
  const tried = useRef<unknown>(null);
  useEffect(() => {
    if (tried.current === game) return;
    tried.current = game;
    resume(game);
  }, [game]);
}
