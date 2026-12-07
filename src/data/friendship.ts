import type { DaoId } from './daos';
import type { Modifier, PathId } from './types';

/**
 * Friendship with the cast, beyond the one you take the Dao vow with. See docs/SPEC.md
 * ("Friendships").
 *
 * A player pointed out that once you had a partner, getting on well with everyone else did
 * nothing at all. Now a friend trades with you, and a close friend lends you something of their
 * path for as long as you stay close. A partner notices close friends (the jealousy opportunity
 * starts at the same line), so keeping many is a choice with a cost.
 */

/** Affinity at which someone is a friend, and will trade. The "Close" rung of the ladder. */
export const FRIEND_AFFINITY = 40;
/** Affinity at which a friend is close, lends you their bonus and trades more generously. */
export const CLOSE_FRIEND_AFFINITY = 60;
/**
 * A close friend's gift grows with the friendship (the progression rework): its size at close
 * (60), twice that at 100. Visits, gifts and outings that raise affinity past close used to change
 * nothing a player could see.
 */
export const FRIEND_GIFT_FULL_AFFINITY = 100;
export function friendGiftScale(affinity: number): number {
  const t = (affinity - CLOSE_FRIEND_AFFINITY) / (FRIEND_GIFT_FULL_AFFINITY - CLOSE_FRIEND_AFFINITY);
  return 1 + Math.max(0, Math.min(1, t));
}

/** How many close friends' bonuses count at once. The closest count first. */
export const MAX_FRIEND_BONUSES = 3;
/** In-game days between trades with the same friend: a week. */
export const TRADE_EVERY_DAYS = 7;

/** What a close friend lends you, by the path they walk. Percentages, so it holds at every rank. */
export const FRIEND_GIFT: Record<PathId, Modifier[]> = {
  jian: [{ key: 'critChancePct', value: 2 }],
  dao: [{ key: 'attackPct', value: 3 }],
  qiang: [{ key: 'attackSpeedPct', value: 3 }],
  gun: [{ key: 'maxHpPct', value: 4 }],
  bian: [{ key: 'lifestealPct', value: 1 }],
  shan: [{ key: 'stabilityPct', value: 6 }],
  quan: [{ key: 'maxHpPct', value: 3 }],
  gong: [{ key: 'accuracyPct', value: 4 }],
  kuilei: [{ key: 'skillSpeedPct', value: 4 }],
  hua: [{ key: 'insightPct', value: 4 }],
  shu: [{ key: 'craftQualityFlat', value: 2 }],
  soul: [{ key: 'heartDemonResist', value: 4 }],
  spell: [{ key: 'insightPct', value: 4 }],
  poison: [{ key: 'skillXpPct', value: 3 }],
  formation: [{ key: 'luckFlat', value: 2 }],
};

/** The Dao a friend's seed comes from when they have nothing else to teach you. */
export const FRIEND_DAO: Partial<Record<PathId, DaoId>> = {
  jian: 'sword',
  dao: 'sword',
  quan: 'strength',
  gun: 'strength',
  spell: 'lightning',
};
