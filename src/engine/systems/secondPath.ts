import { PATHS, TECHNIQUES } from '../../data/combat';
import { SECOND_BELT_SIZE, SECOND_PATH_REALM } from '../../data/deeperFights';
import type { PathId, TechniqueDef } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { learnReachedArts, secondFits, techniqueReached } from './combat';
import { noteSecondPath } from './carryRecords';
// For artBeltsLine (the Foundations audit, 8 Dec 2026).
import { REALMS } from '../../data/realms';

// A second path (roadmap stage 61, Release 3; the owner's answer: 30% strength, from Nascent Soul).
// Chosen on the Techniques page; its arts go on a belt of three of their own and are cast in the fight
// beside your own at part strength (combat.ts, castSecond). Kills teach it a share of what they teach
// the first, so it grows, and opens its arts, as you fight.

/** Whether a second path can be chosen yet. */
export function secondPathOpen(s: GameState): boolean {
  return s.player.realm >= SECOND_PATH_REALM;
}

/** The paths that could be a second path: every one but the one you walk. */
export function secondPathChoices(s: GameState): PathId[] {
  return (Object.keys(PATHS) as PathId[]).filter((p) => p !== s.player.activePath);
}

/** The arts of the second path that can go on its belt: learned, and needing nothing its own fight builds. */
export function secondArts(s: GameState): TechniqueDef[] {
  const second = s.player.secondPath;
  if (!second) return [];
  return s.player.learnedTechniques.map((id) => TECHNIQUES[id]).filter((t): t is TechniqueDef => !!t && t.path === second && secondFits(t) && techniqueReached(s, t));
}

/** Learned arts of the second path that fit its belt but ask more than you have reached (the first belt names these too). */
export function secondArtsWaiting(s: GameState): TechniqueDef[] {
  const second = s.player.secondPath;
  if (!second) return [];
  return s.player.learnedTechniques.map((id) => TECHNIQUES[id]).filter((t): t is TechniqueDef => !!t && t.path === second && secondFits(t) && !techniqueReached(s, t));
}

export function setSecondPath(g: GameContext, path: PathId | null): boolean {
  const s = g.state;
  if (path !== null && (!secondPathOpen(s) || path === s.player.activePath || !PATHS[path])) return false;
  if (s.player.secondPath === path) return false;
  s.player.secondPath = path;
  s.player.secondBelt = Array(SECOND_BELT_SIZE).fill(null);
  if (path) noteSecondPath(s, path);
  if (!path) {
    g.log('You set the second path down.', 'info');
    return true;
  }
  // What its level has already reached opens now; the rest as kills teach it.
  for (const t of learnReachedArts(s, path)) g.log(`Your second path opens ${t.name}.`, 'realm');
  const fits = secondArts(s);
  fits.slice(0, SECOND_BELT_SIZE).forEach((t, i) => (s.player.secondBelt[i] = t.id));
  g.log(`You take up ${PATHS[path].name} beside your own path, its arts at part strength.`, 'success');
  g.invalidate();
  return true;
}

export function setSecondBelt(s: GameState, slot: number, techniqueId: string | null): boolean {
  if (slot < 0 || slot >= SECOND_BELT_SIZE || !s.player.secondPath) return false;
  if (techniqueId !== null && !secondArts(s).some((t) => t.id === techniqueId)) return false;
  const belt = (s.player.secondBelt ??= Array(SECOND_BELT_SIZE).fill(null));
  if (techniqueId) for (let i = 0; i < belt.length; i++) if (belt[i] === techniqueId) belt[i] = null;
  belt[slot] = techniqueId;
  return true;
}

/**
 * Which belts can hold an art, said before it is paid for (the Foundations audit, 8 Dec 2026). A Six
 * Paths art goes on any martial path's belt; any other on its own path's, and on the second belt
 * too when it needs nothing its own path's fight builds (secondFits), once a second path can be had.
 */
export function artBeltsLine(s: GameState, t: TechniqueDef): string {
  if (t.sixPath) return 'Fits the belt of any martial path (a Six Paths art).';
  const name = PATHS[t.path]?.name ?? t.path;
  const own = t.path === s.player.activePath ? `the ${name} belt (your path)` : `the ${name} belt`;
  if (!secondFits(t)) return `Fits ${own} only.`;
  return `Fits ${own}, or the second belt with ${name} as your second path${secondPathOpen(s) ? '' : ` (from ${REALMS[SECOND_PATH_REALM]?.name ?? 'Nascent Soul'})`}.`;
}
