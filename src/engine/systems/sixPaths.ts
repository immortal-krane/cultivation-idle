import { TECHNIQUES } from '../../data/combat';
import type { RingId } from '../../data/karmaRings';
import { SAMSARA_LEVEL, SIX_PATH_ARTS, SIX_PATH_PER_TURN, SIX_PATHS_REALM, WHEEL_SUTRAS } from '../../data/sixPaths';
import { MARTIAL_PATHS, type PathId, type TechniqueDef } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { daoLevel } from './dao';
import { karmaRings, ringTurns, turnsLit } from './karmaRings';

// The Six Paths arts (data/sixPaths.ts): any martial path belts them, their ring makes them stronger,
// and the Dao of Samsara or a temple's wheel sutra teaches them.

/** Whether this art can go on the belt of this path: its own path's, or a Six Paths art on any martial path. */
export function artFitsPath(t: TechniqueDef, path: PathId): boolean {
  return t.sixPath ? (MARTIAL_PATHS as readonly PathId[]).includes(path) : t.path === path;
}

/** How much more a Six Paths art does for its ring's lit turns; 1 for every other art. */
export function sixPathPower(state: GameState, t: TechniqueDef): number {
  return t.sixPath ? 1 + SIX_PATH_PER_TURN * turnsLit(state, t.sixPath.ring) : 1;
}

/** Whether you can learn this Six Paths art now: its realm, and its ring turned far enough. */
export function canHoldSixPath(state: GameState, t: TechniqueDef): boolean {
  if (!t.sixPath) return false;
  return state.player.realm >= SIX_PATHS_REALM && ringTurns(karmaRings(state)[t.sixPath.ring]) >= t.sixPath.turn;
}

/** What still stands between you and a Six Paths art, in a few words, or null. */
export function sixPathBlocker(state: GameState, t: TechniqueDef): string | null {
  if (!t.sixPath) return null;
  if (state.player.realm < SIX_PATHS_REALM) return 'a deeper realm';
  const have = ringTurns(karmaRings(state)[t.sixPath.ring]);
  if (have < t.sixPath.turn) return `the ${t.sixPath.ring === 'merit' ? 'Golden Ring of Merit' : 'Crimson Ring of Sin'} at turn ${t.sixPath.turn} (now ${have})`;
  return null;
}

/** The next art of a ring a wheel sutra would teach, or null when none can be held or all are known. */
export function nextWheelArt(state: GameState, ring: RingId): TechniqueDef | null {
  return SIX_PATH_ARTS.find((t) => t.sixPath!.ring === ring && !state.player.learnedTechniques.includes(t.id) && canHoldSixPath(state, t)) ?? null;
}

/** The ring a wheel sutra belongs to, or null for any other item. */
export function sutraRing(itemId: string): RingId | null {
  return itemId === WHEEL_SUTRAS.merit ? 'merit' : itemId === WHEEL_SUTRAS.sin ? 'sin' : null;
}

/**
 * The Dao of Samsara at SAMSARA_LEVEL works out each Six Paths art its ring has turned far enough for.
 * Cheap enough to ask every update: six arts, each a few lookups.
 */
export function comprehendSixPaths(g: GameContext): void {
  const s = g.state;
  if (daoLevel(s, 'samsara') < SAMSARA_LEVEL || s.player.realm < SIX_PATHS_REALM) return;
  for (const t of SIX_PATH_ARTS) {
    if (s.player.learnedTechniques.includes(t.id) || !canHoldSixPath(s, t)) continue;
    s.player.learnedTechniques.push(t.id);
    s.codex.techniques[t.id] = 1;
    g.log(`The wheel turns in your understanding of Samsara, and you see the road of ${TECHNIQUES[t.id].name}: an art any martial path can belt.`, 'success');
  }
}
