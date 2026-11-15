import { AMMO, ammoMight, type AmmoTier } from '../../data/ammo';
import type { PathId } from '../../data/types';
import type { GameState } from '../state';
import { itemCount, removeItem } from './inventory';

// What a path's arts spend besides qi (roadmap stage 41, data/ammo.ts): the bow's quiver, the
// puppeteer's spare parts. What is held, and spending it.

/** All of a path's ammunition held, of any grade. 0 for a path that has none. */
export function ammoHeld(state: GameState, path: PathId): number {
  return (AMMO[path]?.tiers ?? []).reduce((sum, a) => sum + itemCount(state, a.id), 0);
}

/** What is spent next: the grade made nearest your realm, so the strongest you hold. */
export function bestAmmo(state: GameState, path: PathId): AmmoTier | null {
  let best: AmmoTier | null = null;
  for (const a of AMMO[path]?.tiers ?? []) if (itemCount(state, a.id) > 0 && (!best || a.realm > best.realm)) best = a;
  return best;
}

/**
 * Spend `n`, the best first, and say how hard they strike: their might as a multiplier on the art,
 * averaged over what was spent. 1 when nothing could be spent (the caller checks first).
 */
export function spendAmmo(state: GameState, path: PathId, n: number): number {
  let left = n;
  let might = 0;
  while (left > 0) {
    const a = bestAmmo(state, path);
    if (!a) break;
    const take = Math.min(left, itemCount(state, a.id));
    removeItem(state, a.id, take);
    might += take * ammoMight(a.realm, state.player.realm);
    left -= take;
  }
  const spent = n - left;
  return spent > 0 ? might / spent : 1;
}
