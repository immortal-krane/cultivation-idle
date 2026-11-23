import { useEffect } from 'react';
import type { Game } from '../engine/game';
import { aheadWarnings } from '../engine/systems/ahead';
import { useSettings } from '../platform/settings';

// Said once each (roadmap stage 52): the keys already warned of, for this visit. A reload may say one
// again; that is the cheaper mistake than a warning missed.
const said = new Set<string>();

/** Every half minute, the warnings ahead you switched on, each said once in the Chronicle. */
export function useAheadWarnings(game: Game): void {
  const { ahead } = useSettings();
  const any = Object.values(ahead).some(Boolean);
  useEffect(() => {
    if (!any) return;
    const look = () => {
      for (const w of aheadWarnings(game, Date.now())) {
        if (!ahead[w.kind] || said.has(w.key)) continue;
        said.add(w.key);
        game.log(`⏳ ${w.text}`, 'warning');
      }
    };
    look();
    const t = setInterval(look, 30_000);
    return () => clearInterval(t);
  }, [game, ahead, any]);
}
