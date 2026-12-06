import type { GameState } from '../engine/state';
import { raceChoices } from '../engine/systems/races';

// What the conflict screen shows of each copy beside its realm (idle audit, Phase 3 row 9): which life
// it is in and what it carries across lives. A copy reborn (life 2, a lower realm, its imprints spent)
// beside one that was not read as "keep the higher realm", which threw the rebirth away.

export interface CopyDetail {
  /** Which life this copy is in, counted from 1. */
  life: number;
  imprints: number;
  /** Imprint Tree perks bought, at any level. */
  perks: number;
  namedRoots: number;
  races: number;
  achievements: number;
  /** Items in the Codex. */
  codex: number;
}

export function copyDetail(s: GameState): CopyDetail {
  return {
    life: (s.legacy?.lives ?? 0) + 1,
    imprints: Math.floor(s.legacy?.imprints ?? 0),
    perks: Object.values(s.legacy?.perks ?? {}).filter((n) => n > 0).length,
    namedRoots: s.legacy?.rootsFound?.length ?? 0,
    races: raceChoices(s).length,
    achievements: Object.keys(s.legacy?.achievements ?? {}).length,
    codex: Object.keys(s.codex?.items ?? {}).length,
  };
}

/** A warning when the copies are in different lives: the one further on holds a rebirth. */
export function lifeWarning(local: CopyDetail, cloud: CopyDetail): string | null {
  if (local.life === cloud.life) return null;
  const [ahead, which] = local.life > cloud.life ? [local, 'This device’s'] : [cloud, 'The cloud’s'];
  return `${which} copy is in life ${ahead.life}, a life further on: keeping the other throws that rebirth away, even if its realm is higher.`;
}
