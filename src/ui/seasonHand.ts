import { SEASON_HAND } from '../data/rankedStart';
import { GRAZE } from '../engine/systems/tribulation';

// What a season player is told where something is done by hand: there it counts the same for everyone
// (data/rankedStart.ts, SEASON_HAND), so a screen must not promise more for doing it well.

/** Said beside a hand game in a season. */
export const SEASON_HAND_NOTE = 'In a season this counts as a good hand for everyone, however it goes.';

/** How much weaker a bolt faced by hand strikes in a season, in percent. */
export const SEASON_BOLT_PCT = Math.round(GRAZE * SEASON_HAND * 100);
export const SEASON_BOLT_NOTE = `In a season every bolt you face yourself strikes ${SEASON_BOLT_PCT}% weaker, wherever you stand.`;

/** How a bolt landed, in words. `amount` is what it took, already written out. */
export function boltWords(graze: boolean, seasonal: boolean, amount: string): string {
  if (seasonal) return `You meet it well: −${amount}.`;
  return graze ? `Out from under it: a graze, −${amount}.` : `A direct hit, −${amount}.`;
}
