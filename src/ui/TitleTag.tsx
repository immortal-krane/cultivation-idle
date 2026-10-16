import { titleTier, wornTitle, wornTitleId } from '../data/titles';
import type { GameState } from '../engine/state';

/** The title you wear, in its rarity's colour; the rarest shimmer (ui/layout.css, .title-tag). */
export function TitleTag({ state, suffix = '' }: { state: GameState; suffix?: string }) {
  const id = wornTitleId(state);
  const name = wornTitle(state);
  if (!id || !name) return null;
  return (
    <span className={`title-tag title-${titleTier(id)}`}>
      the {name}
      {suffix}
    </span>
  );
}
