import type { Grave, LifeEcho } from '../engine/state';
import { echoOrigin, graveOrigin, sealOrigin } from '../engine/systems/pastLifeDeeds';
import { useGame } from './useGame';

/**
 * Which past life left this and what it did (the Foundations audit, 8 Dec 2026): on an echo's
 * encounter, a grave and a sealed inheritance. It only names; the choice stays the player's.
 */
export function PastLifeDeed(props: { echo?: LifeEcho; grave?: Grave; sealLife?: number }) {
  const game = useGame();
  const s = game.state;
  const text = props.echo ? echoOrigin(s, props.echo) : props.grave ? graveOrigin(s, props.grave) : props.sealLife !== undefined ? sealOrigin(s, props.sealLife) : null;
  if (!text) return null;
  return <span className="muted text-xs">{text}</span>;
}
