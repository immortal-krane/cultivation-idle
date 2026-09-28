import { useEffect, useRef, useState } from 'react';
import type { Blow } from '../engine/state';
import { useGame } from './useGame';

export type ShownBlow = Blow & { id: number; at: number };

/** How long a number stays on screen. */
export const BLOW_SHOWN_MS = 1500;
/** A blow older than this when the screen first sees it is not shown at all (see below). */
export const BLOW_FRESH_MS = 700;
/** At most this many new blows are shown from one update. */
export const BLOWS_PER_UPDATE = 5;

/**
 * The blows of the current fight that the battle screen should be showing right now.
 *
 * The engine reports each blow as it lands (Game.blows). This picks out the ones this screen has
 * not seen yet, calls `onNew` for each (for sounds), and keeps them for BLOW_SHOWN_MS so each can
 * rise and go.
 *
 * Only fresh blows count. Coming back to a tab after a while, or after offline catch-up, the engine
 * simulates many seconds of fighting in one update; replaying a minute of numbers in one frame
 * would be a blizzard of meaningless digits and a drum roll of sound. Anything older than
 * BLOW_FRESH_MS is skipped, and no more than BLOWS_PER_UPDATE are taken from one update.
 */
export function useBlows(onNew?: (b: ShownBlow) => void): ShownBlow[] {
  const game = useGame();
  const latest = game.blows.length ? game.blows[game.blows.length - 1].id : 0;
  // Whatever happened before this screen opened is not news.
  const seen = useRef(latest);
  const handler = useRef(onNew);
  handler.current = onNew;
  const [shown, setShown] = useState<ShownBlow[]>([]);

  useEffect(() => {
    if (latest <= seen.current) return;
    const now = Date.now();
    const fresh = game.blows.filter((b) => b.id > seen.current && now - b.at < BLOW_FRESH_MS).slice(-BLOWS_PER_UPDATE);
    seen.current = latest;
    if (!fresh.length) return;
    for (const b of fresh) handler.current?.(b);
    setShown((prev) => [...prev.filter((p) => now - p.at < BLOW_SHOWN_MS), ...fresh].slice(-10));
  }, [latest, game]);

  // Let the last ones go even if the fight goes quiet.
  useEffect(() => {
    if (!shown.length) return;
    const t = setTimeout(() => setShown((prev) => prev.filter((p) => Date.now() - p.at < BLOW_SHOWN_MS)), 300);
    return () => clearTimeout(t);
  }, [shown]);

  return shown;
}
