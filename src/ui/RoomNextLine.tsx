import type { RoomId } from '../data/abode';
import { roomNext } from '../engine/systems/roomNext';
import { useGame } from './useGame';

/**
 * On a room's card: what its next level opens, and what waits on it (the Foundations audit, 8 Dec
 * 2026). "Next level: a second incubator. Your Jade Moon Rabbit Egg is waiting."
 */
export function RoomNextLine({ id }: { id: RoomId }) {
  const game = useGame();
  const next = roomNext(game.state, id);
  if (!next) return null;
  const why = next.why ? next.why.charAt(0).toUpperCase() + next.why.slice(1) : '';
  return (
    <div className="text-xs">
      <span className="muted">Next level: {next.opens}.</span>
      {why && <span className="jade"> {why}</span>}
    </div>
  );
}
