// Rooms to let (data/steamWorks.ts, InnDef): one, three or eight times the price of a bed, paid once, and theirs for a whole day of
// the walk from then. The sleep in it is the bed's own (steamHome.ts), with the same rest and the same refusals. They have one room
// at a time; what a better one gives is quiet, a better view and a better door, and no more strength than any other.
import { BED_PRICE } from '../../../data/steamCrafts';
import type { RoomDef } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { spendStones, type GameContext, type GameState } from '../../state';
import { RANKED } from '../blessing';
import { isTravelling } from '../place';
import { sleepAt } from '../steamHome';
import { isKey, type WorldKept } from './state';

export const roomPrice = <A>(room: RoomDef<A>): number => BED_PRICE * ([1, 3, 8].includes(room.price) ? room.price : 1);
/** The room they have now, wherever it is, or null. */
export function stayNow(s: GameState): NonNullable<WorldKept['stay']> | null {
  const { stay } = s.kept.world;
  // Longer than a day from now is no stay that was ever sold.
  return stay && stay.until > s.time.worldSec && stay.until <= s.time.worldSec + WALK_DAY_SEC ? stay : null;
}
export const hasRoom = (s: GameState, inn: string, room: string): boolean => { const x = stayNow(s); return !!x && x.inn === inn && x.room === room; };

/** Why they cannot take this room, or null. `may`: whether what it asks for holds. */
export function hireWhy<A>(s: GameState, inn: string, room: RoomDef<A>, may: boolean): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!may || !isKey(inn) || !isKey(room.id)) return 'That room is not to be had.';
  if (s.combat) return 'Not in the middle of a fight.';
  if (isTravelling(s)) return 'You are on the road.';
  if (hasRoom(s, inn, room.id)) return 'It is yours until tomorrow already.';
  return s.spiritStones < roomPrice(room) ? `The room is ${roomPrice(room)} spirit stones, and you have not got them.` : null;
}
/** Take it. A room they had until now is given up. */
export function hireRoom<A>(g: GameContext, inn: string, room: RoomDef<A>, may: boolean): boolean {
  const s = g.state;
  if (hireWhy(s, inn, room, may)) return false;
  spendStones(s, roomPrice(room), 'Inns');
  s.kept.world.stay = { inn, room: room.id, until: s.time.worldSec + WALK_DAY_SEC };
  g.log('You have a room until tomorrow.', 'info');
  g.invalidate();
  return true;
}
/** Sleep in the room they have. It is paid, so it is lain down in as in a bed of one's own, which costs nothing. */
export function sleepInRoom(g: GameContext, inn: string, room: string): { hour: number } | null {
  const { kept } = g.state, { house } = kept;
  if (!hasRoom(g.state, inn, room)) return null;
  kept.house = true;
  try { return sleepAt(g, 'house'); } finally { kept.house = house; }
}
