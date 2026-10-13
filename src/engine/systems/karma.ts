import { ALIGNMENT_INFO, alignmentOf } from '../../data/sects';
import { feedDaos } from './dao';
import type { GameContext } from '../state';

// Karma & alignment. See docs/SPEC.md (M4) §1.

export const KARMA_LIMIT = 100;

export function addKarma(g: GameContext, delta: number): void {
  if (!delta) return;
  const p = g.state.player;
  const before = alignmentOf(p.karma);
  p.karma = Math.max(-KARMA_LIMIT, Math.min(KARMA_LIMIT, p.karma + delta));
  feedDaos(g, ['karma'], Math.abs(delta) * 10 * (1 + p.realm));
  const after = alignmentOf(p.karma);
  if (after !== before) {
    g.log(`Your deeds have made you ${ALIGNMENT_INFO[after].name} in the eyes of heaven.`, after === 'demonic' ? 'warning' : 'info');
  }
}

/** Heaven punishes the wicked more harshly: ×0.8 at +100 karma, ×1.2 at −100. */
export function karmaTribulationMult(karma: number): number {
  return 1 - karma / 500;
}

export function karmaHeartDemonBonus(karma: number): number {
  return Math.max(0, -karma) / 5;
}
