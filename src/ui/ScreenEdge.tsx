import { playerStats } from '../engine/stats';
import type { Game } from '../engine/game';
import { useSettings } from '../platform/settings';
import { useGame } from './useGame';

// The edge of the screen answers what you are doing (roadmap stage 52): calm while you meditate, a
// warning in Qi Deviation, low vitality in a fight. A word in the corner says it as well as the
// colour, so it is never colour alone. On until switched off in Settings.

type EdgeMood = 'calm' | 'deviation' | 'lowVitality';

const WORD: Record<EdgeMood, string> = {
  calm: 'Meditating',
  deviation: 'Qi Deviation',
  lowVitality: 'Vitality low',
};

/** Below this share of vitality in a fight, the edge warns. */
const LOW_VITALITY = 0.3;

function edgeMood(game: Game): EdgeMood | null {
  const s = game.state;
  if (s.combat) {
    const max = playerStats(s, game.mods()).maxHp;
    if (max > 0 && s.player.hp / max < LOW_VITALITY) return 'lowVitality';
  }
  if (s.buffs.some((b) => b.id === 'qiDeviation')) return 'deviation';
  if (s.action?.type === 'meditate') return 'calm';
  return null;
}

export function ScreenEdge() {
  const game = useGame();
  const { screenEdge } = useSettings();
  const mood = screenEdge ? edgeMood(game) : null;
  if (!mood) return null;
  // Meditating needs no word of its own: the top bar already names it beside Stop, so the colour is
  // never alone. The word floated over the page there and covered its text (owner's phone,
  // 2026-12-07). The two warnings keep theirs.
  return (
    <div className={`screen-edge screen-edge-${mood}`} aria-hidden="true">
      {mood !== 'calm' && <span className="screen-edge-word">{WORD[mood]}</span>}
    </div>
  );
}
