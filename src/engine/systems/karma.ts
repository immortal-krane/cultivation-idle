import { onKarma } from './namedRoots';
import { ALIGNMENT_INFO, alignmentOf } from '../../data/sects';
import { feedDaos } from './dao';
import { feedRings } from './karmaRings';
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
  // Karma moved forges the ring of its sign, kept in every life (systems/karmaRings.ts).
  feedRings(g, delta);
  // A rise repays a Karmic Thread Root's broken thread (systems/namedRoots.ts).
  onKarma(g, p.karma - was);
  const after = alignmentOf(p.karma);
  if (after !== before) {
    g.log(`Your deeds have made you ${ALIGNMENT_INFO[after].name} in the eyes of heaven.`, after === 'demonic' ? 'warning' : 'info');
  }
}

export function karmaHeartDemonBonus(karma: number): number {
  return Math.max(0, -karma) / 5;
}
