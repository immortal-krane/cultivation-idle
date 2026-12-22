import { HALL_PERKS, hallGiftCost } from '../../data/sectHalls';
import type { Modifier } from '../../data/types';
import { earnStones, spendStones, type GameContext, type GameState } from '../state';
import { amount } from '../numText';

/** The perks of the sect hall you belong to, from the level last read from the server. */
export function hallModifierSources(s: GameState): { source: string; modifiers: Modifier[] }[] {
  const held = HALL_PERKS.filter((p) => p.level <= s.hallLevel);
  return held.length ? [{ source: `Sect hall, level ${s.hallLevel}`, modifiers: held.flatMap((p) => p.modifiers) }] : [];
}

/** Why you cannot afford a gift now, or null. */
export function hallGiftBlocker(s: GameState): string | null {
  const cost = hallGiftCost(s.player.realm);
  return s.spiritStones < cost ? `A gift costs ${amount(cost)} spirit stones.` : null;
}

export function payHallGift(g: GameContext): void {
  spendStones(g.state, hallGiftCost(g.state.player.realm), 'Sect hall');
}

export function earnHallReward(g: GameContext, stones: number): void {
  earnStones(g.state, stones, 'Sect hall');
  g.log(`Your sect hall pays you ${amount(stones)} spirit stones.`, 'success');
}

/** As the server says it. A season's cultivator has no hall behind it: every one starts and climbs alike. */
export function setHallLevel(g: GameContext, told: number): void {
  const level = g.state.legacy.seasonal || !Number.isInteger(told) ? 0 : Math.max(0, told);
  if (g.state.hallLevel === level) return;
  g.state.hallLevel = level;
  g.invalidate();
}
