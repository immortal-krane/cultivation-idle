import { ALIGNMENT_INFO, alignmentOf } from '../../data/sects';
import { feedDaos } from './dao';
import type { GameContext } from '../state';

// Karma & alignment. See docs/SPEC.md (M4) §1.

export const KARMA_LIMIT = 100;
/** How many changes of karma the Character page remembers. */
export const KARMA_LOG_MAX = 30;

/**
 * Karma moves by `delta`, for the reason `why` (said to the player: "Seized a spirit vein"). The
 * last few changes are kept, with when and why, and shown under your karma: a player's karma went
 * below zero with nothing to say what did it (Mui, 2026-11-20).
 */
export function addKarma(g: GameContext, delta: number, why = 'Your deeds'): void {
  if (!delta) return;
  const p = g.state.player;
  const before = alignmentOf(p.karma);
  const was = p.karma;
  p.karma = Math.max(-KARMA_LIMIT, Math.min(KARMA_LIMIT, p.karma + delta));
  if (p.karma !== was) {
    p.karmaLog = [...(p.karmaLog ?? []), { at: g.state.time.worldSec, delta: Math.round((p.karma - was) * 10) / 10, why }].slice(-KARMA_LOG_MAX);
  }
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
