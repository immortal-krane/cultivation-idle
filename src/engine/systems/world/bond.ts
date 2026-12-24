// Gifts to somebody of the Steam world (data/steamWorks.ts, BOND_AT; steam/works/bonds.ts counts them with the rest), and the one
// store that care for a kept animal shares (beastCare.ts). A gift leaves the ring and buys nothing but a little closeness.
//
// One gift counts on any day of the walk, as one talk does. All gifts together are worth GIFTS_MOST: half of the way to Family, so
// nobody is bought. What cannot count any more is not taken. A next life meets strangers (state.ts, worldAfterRebirth).
import { BOND_AT } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../state';
import { ITEMS } from '../../../data/items';
import { RANKED } from '../blessing';
import { payAnyGrade } from '../inventory';
import { walkDay } from '../known';
import { cannotPart } from '../knownGive';
import { isKey, WORLD_MOST, type WorldKept } from './state';

export const GIFTS_MOST = 12;
/** What they like best is the first of their list. */
export const GIFT_BEST = 3, GIFT_LIKED = 2;

type Bond = WorldKept['bonds'][string];
export const bondOf = (s: GameState, id: string): Bond => (Object.hasOwn(s.kept.world.bonds, id) ? s.kept.world.bonds[id] : { p: 0, day: 0, today: 0 });
/** What was written down for today: how many gifts, or which kinds of care. */
export const bondToday = (s: GameState, id: string): number => { const b = bondOf(s, id); return b.day === walkDay(s) ? b.today : 0; };
export const stageAt = (points: number): number => BOND_AT.filter((n) => points >= n).length;
/** Whether this store takes the name: a good one, and room for it. */
export const bondFits = (s: GameState, id: string): boolean => isKey(id) && (Object.hasOwn(s.kept.world.bonds, id) || Object.keys(s.kept.world.bonds).length < WORLD_MOST);
/** Write down so many points more, `most` in all, and what today holds now. */
export function noteBond(s: GameState, id: string, points: number, most: number, today: number): boolean {
  if (!bondFits(s, id)) return false;
  const { p } = bondOf(s, id);
  s.kept.world.bonds[id] = { p: Math.max(p, Math.min(most, p + points)), day: walkDay(s), today };
  return true;
}

/** Why nothing at all can be given to them now, or null. */
export function giftShut(s: GameState, who: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!bondFits(s, who)) return 'There is no room in your memory for one more face.';
  if (bondOf(s, who).p >= GIFTS_MOST) return 'They have had enough presents from you. It is your company they want now.';
  return bondToday(s, who) ? 'They have had something from you today. Two would be a debt.' : null;
}
export function giftWhy(s: GameState, who: string, likes: string[], item: string): string | null {
  return giftShut(s, who) ?? (likes.includes(item) ? cannotPart(s, [{ itemId: item, qty: 1 }]) : 'They would not know what to do with it.');
}
/** Give them one of it. The points it was worth, or null when nothing was given. */
export function giveGift(g: GameContext, who: string, likes: string[], item: string): number | null {
  const s = g.state;
  if (giftWhy(s, who, likes, item)) return null;
  const was = bondOf(s, who).p;
  if (!payAnyGrade(s, item, 1)) return null;
  noteBond(s, who, likes[0] === item ? GIFT_BEST : GIFT_LIKED, GIFTS_MOST, 1);
  g.log(`You give away 1 ${ITEMS[item].name}.`, 'info');
  g.invalidate();
  return bondOf(s, who).p - was;
}
