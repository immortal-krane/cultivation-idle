/**
 * The world treats you as your realm deserves (roadmap stage 46, release 2; data/recognition.ts).
 */
import { REGARDS, STANDINGS } from '../../data/recognition';
import { REGION_MAP_BY_ID } from '../../data/map';
import type { GameContext, GameState } from '../state';
import { currentRegionId, regionName } from './place';

/** How the world addresses you now. */
export function standing(state: GameState): (typeof STANDINGS)[number] {
  return [...STANDINGS].reverse().find((s) => state.player.realm >= s.from) ?? STANDINGS[0];
}

/** How a region receives you, or null if you are no one special there. */
export function regardIn(state: GameState, regionId: string): (typeof REGARDS)[number] | null {
  const region = REGION_MAP_BY_ID[regionId];
  if (!region) return null;
  const gap = state.player.realm - region.realmReq;
  return [...REGARDS].reverse().find((r) => gap >= r.gap) ?? null;
}

/** The courtesy price where you stand, as a share off (0 to 1). */
export function courtesyHere(state: GameState): number {
  return (regardIn(state, currentRegionId(state))?.discountPct ?? 0) / 100;
}

/** Nothing on a region's roads dares an ambush on someone it reveres or respects. */
export function nothingDares(state: GameState, regionId: string): boolean {
  return regardIn(state, regionId) !== null;
}

/** On arriving, a region that knows what you are says so. */
export function greetArrival(ctx: GameContext, regionId: string): void {
  const regard = regardIn(ctx.state, regionId);
  if (!regard) return;
  const text = regard.greeting.replaceAll('{address}', standing(ctx.state).address);
  ctx.log(`🙇 ${regionName(regionId)}: ${text}`, 'info');
}
