import { rankingTierOf } from '../../data/heavenlyRanking';
import { wagerFor } from '../../data/stele';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { campaignMight, outerTotal } from './lowerRealms';
import { localDateKey } from './time';
import { amount } from '../numText';

/**
 * Bouts between players' sects (Aprix: raids grow easy, so a sect ranking and bouts between players'
 * sects). The other sect's numbers are what its founder last published (platform/heavenlyRanking.ts);
 * the bout is fought here and changes nothing on their side. Once a day, among sects whose founders
 * stand in your own tier of realms, with a purse and a little renown for the winner.
 */

export interface SectEntry {
  user_id: string;
  slot: number;
  name: string;
  founder: string;
  realm: number;
  might: number;
  reputation: number;
  disciples: number;
  conquered: number;
}

/** What your sect publishes while you are on the ranking. */
export function sectRow(ctx: GameContext) {
  const s = ctx.state;
  return {
    name: s.ownSect.name.slice(0, 40),
    founder: s.player.name.slice(0, 24),
    realm: s.player.realm,
    might: Math.round(campaignMight(s, ctx)),
    reputation: Math.min(10_000_000, Math.round(s.ownSect.reputation)),
    disciples: s.ownSect.disciples.length + outerTotal(s),
    conquered: s.ownSect.conquered ?? 0,
  };
}

/** A bout's purse, in wagers of your realm. */
export const BOUT_PURSE_WAGERS = 0.5;

export function boutBlocker(state: GameState, them: SectEntry, mine: { userId: string; slot: number } | null, now: number): string | null {
  if (!mine) return 'Sign in with a cloud save first.';
  if (!state.ownSect.founded) return 'Found a sect first.';
  if (them.user_id === mine.userId && them.slot === mine.slot) return 'This is your own sect.';
  if (rankingTierOf(them.realm).id !== rankingTierOf(state.player.realm).id) return 'Its founder stands in another tier of realms.';
  if (state.ownSect.bouts?.date === localDateKey(now)) return 'Your sect has fought its bout today.';
  return null;
}

export function boutOdds(state: GameState, ctx: GameContext, them: SectEntry): number {
  const mine = campaignMight(state, ctx);
  return Math.min(0.9, Math.max(0.1, mine / (mine + Math.max(1, them.might))));
}

/** Fight the day's bout: a purse to your sect's stores and a mark on its record if you win. */
export function fightBout(ctx: GameContext, them: SectEntry, mine: { userId: string; slot: number } | null, now: number): { won: boolean; text: string } | null {
  const s = ctx.state;
  if (boutBlocker(s, them, mine, now)) return null;
  const won = chance(s.rng, boutOdds(s, ctx, them));
  const b = s.ownSect.bouts ?? { date: '', wins: 0, losses: 0 };
  s.ownSect.bouts = { date: localDateKey(now), wins: b.wins + (won ? 1 : 0), losses: b.losses + (won ? 0 : 1) };
  let text = `${them.name} turns your sect back.`;
  if (won) {
    const purse = Math.round(wagerFor(s.player.realm) * BOUT_PURSE_WAGERS);
    s.ownSect.pending.stones += purse;
    addStat(s, 'sectBoutsWon');
    text = `${s.ownSect.name} carries the day against ${them.name}: ${amount(purse)} spirit stones to your stores.`;
  }
  ctx.log(`🏵️ ${text}`, won ? 'success' : 'warning');
  ctx.invalidate();
  return { won, text };
}
