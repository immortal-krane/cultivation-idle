// What a collection's count is out of, and what counts toward it (the Foundations audit, 8 Dec 2026).
import type { GameState } from '../engine/state';
import { codexTabRuleLine, setRuleLine } from '../engine/systems/setRule';

/** Under a collection achievement: "8 of the 24 treasures of the Heavenly Ranking. Held at least once, in any life, counts." */
export function AchievementSetRule({ s, id, value, target }: { s: GameState; id: string; value: number; target: number }) {
  const line = setRuleLine(s, id, value, target);
  if (!line) return null;
  return <span className="muted text-xs">{line}</span>;
}

/** Under the Codex tabs, for the tab open: what its count is out of and what counts. */
export function CodexTabRule({ tab, found, total }: { tab: 'items' | 'monsters' | 'techniques' | 'beasts'; found: number; total: number }) {
  return <p className="muted text-sm mb-3">{codexTabRuleLine(tab, found, total)}</p>;
}
