/**
 * How close two friends are (supabase/migrations/026_profiles_and_bonds.sql, `bond_rank`). Shown
 * only: no rank gives a bonus, a reward or a power. It is worked out by the server from two things
 * that cannot be raised by one person alone: how long you have been friends, and gifts each of you
 * has sent and the other has opened. The numbers here are mirrored by the SQL function, and a test
 * checks the two agree: change both together.
 */
export interface BondRank {
  id: string;
  name: string;
  /** Days since you became friends. */
  days: number;
  /** Gifts each way that the other has opened: both people need this many. */
  gifts: number;
  says: string;
}

export const BOND_RANKS: BondRank[] = [
  { id: 'acquaintance', name: 'Acquaintance', days: 0, gifts: 0, says: 'You have met.' },
  { id: 'companion', name: 'Companion on the Road', days: 3, gifts: 1, says: 'You have shared a little of the road.' },
  { id: 'trusted', name: 'Trusted Friend', days: 14, gifts: 5, says: 'Each of you knows the other will answer.' },
  { id: 'sworn', name: 'Sworn Friend', days: 45, gifts: 15, says: 'A bond kept through seasons.' },
  { id: 'best', name: 'Best Friend', days: 120, gifts: 40, says: 'Few are this close in a thousand years.' },
];

export interface Bond {
  /** Index into BOND_RANKS. */
  rank: number;
  days: number;
  gifts_given: number;
  gifts_received: number;
}

/** The rank two friends hold: the highest whose days and gifts, both ways, they have reached. */
export function bondRankOf(days: number, given: number, received: number): number {
  let rank = 0;
  BOND_RANKS.forEach((r, i) => {
    if (days >= r.days && Math.min(given, received) >= r.gifts) rank = i;
  });
  return rank;
}

/** What the next rank still needs, in words, or null at the top. */
export function nextBondNeeds(b: Bond): string | null {
  const next = BOND_RANKS[b.rank + 1];
  if (!next) return null;
  const parts: string[] = [];
  if (b.days < next.days) parts.push(`${next.days - b.days} more ${next.days - b.days === 1 ? 'day' : 'days'} as friends`);
  const you = Math.max(0, next.gifts - b.gifts_given);
  const them = Math.max(0, next.gifts - b.gifts_received);
  if (you > 0) parts.push(`${you} more ${you === 1 ? 'gift' : 'gifts'} from you, opened`);
  if (them > 0) parts.push(`${them} more from them, opened by you`);
  return `${next.name}: ${parts.join(', ')}.`;
}
