import { isFavourite } from '../engine/systems/presets';
import { useGame } from './useGame';

/**
 * Mark something a favourite, so it stays at the top of its lists (roadmap stage 40, Haru). The key
 * names what it is: `item:<id>`, `recipe:<action>`, `beast:<uid>`, `companion:<id>`, `dao:<id>`.
 */
export function FavStar({ fav, name }: { fav: string; name: string }) {
  const game = useGame();
  const on = isFavourite(game.state, fav);
  return (
    <button
      type="button"
      className={`fav-star ${on ? 'on' : ''}`}
      aria-pressed={on}
      aria-label={on ? `${name} is a favourite: unmark it` : `Mark ${name} a favourite`}
      title={on ? 'A favourite: kept at the top. Press to unmark.' : 'Mark as a favourite, kept at the top'}
      onClick={(e) => {
        e.stopPropagation();
        game.toggleFavourite(fav);
      }}
    >
      {on ? '★' : '☆'}
    </button>
  );
}
