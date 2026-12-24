// The things in an ordinary standing building: the bed, the shelf, the counter, the stove, the board. What one of them answers
// goes by what the building IS (docs/world-plan/TWO-LANDS-PLAN.md, section 10), so one page serves every inn of the sixteen
// lands. What is done with them is run.ts, the pages are doorRoom.ts, and the words are uses.ts, a draft until the owner has
// read them: the game knows only shipped.ts.
//
// Whoever stands in a room by name belongs to the town (spots/lands/towns.ts), and is not here.
import type { SkillId } from '../../data/types';
import type { Kind as Shelf } from '../books';
import type { Hours } from '../tasks/types';
import type { MoreWork } from '../works/types';

/** The seventeen kinds of building. What the Steam world calls each room is run.ts, KIND_OF. */
export type RoomKindId =
  | 'herbs' | 'shop' | 'stall' | 'smithy' | 'inn' | 'teahouse' | 'auction' | 'office' | 'hall' | 'arena' | 'shrine' | 'library' | 'sect'
  | 'home' | 'farm' | 'barn' | 'cavern';

/** What is seen or said. One of those that fit is picked by the house and the week, so two houses of a street differ. */
export interface RoomLine {
  says: string;
  hours?: Hours;
  seasons?: ('spring' | 'summer' | 'autumn' | 'winter')[];
  /** For whoever this town's families have opened the door to on so many days. */
  known?: number;
}

/** What a thing lets one do. Every page but the look of it is one the game has already. */
export type RoomAct = { label?: string } & (
  | { is: 'market' | 'restaurant' | 'teahouse' | 'auction' | 'board' | 'union' | 'merchant' | 'feast' }
  | { is: 'bed' }
  /** The mission board and the treasury of the sect that holds the land. */
  | { is: 'sect' }
  /** The page of a craft, which the client opens itself (Came.bench of doorRoom.ts). */
  | { is: 'bench'; craft: SkillId }
  /** A shelf of the game's own books, or one book on it. */
  | { is: 'books'; shelf: Shelf; book?: string }
  /** Sit down and cultivate. `says` is told as they do. */
  | { is: 'sit'; says: string }
  /** Face the wall, for whoever has karma to clear. */
  | { is: 'wall' }
  /** What the second layer has: a library, a maker, a bath, rooms to let (works/types.ts). Its definition is in rooms/more.ts, with no place. */
  | { is: 'use'; work: MoreWork }
  /** The stone cup is filled. */
  | { is: 'water' }
  /**
   * Lend a hand, for a little pay once a day in the whole land. Another of `among` is right each day and `tell` gives it away.
   */
  | { is: 'work'; says: string; among: { id: string; label: string; tell: string }[]; wrong: string; end: string }
);

export interface RoomThing {
  /** One short word, for ever: the client names the thing by it. */
  id: string;
  name: string;
  /** Under it: what the key does. */
  use: string;
  says: RoomLine[];
  does?: RoomAct[];
  /** It is somebody's own: until this town's families have opened to them on so many days, `not` is all that is told. */
  leave?: { days: number; not: string };
}

export interface RoomKind {
  id: RoomKindId;
  name: string;
  things: RoomThing[];
  /** Small stories of a house: one house in twelve has one, told at its door to whoever is known in the town. */
  stories?: string[];
}
