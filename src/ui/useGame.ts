import { createContext, useContext, useSyncExternalStore } from 'react';
import type { Game } from '../engine/game';

export const GameContext = createContext<Game | null>(null);

/** Returns the game and re-renders whenever the engine emits. */
export function useGame(): Game {
  const game = useContext(GameContext);
  if (!game) throw new Error('useGame must be used inside <GameContext.Provider>');
  useSyncExternalStore(game.subscribe, game.getVersion);
  return game;
}
