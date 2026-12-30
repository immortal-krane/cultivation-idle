// The things in an ordinary standing building: the bed, the shelf, the counter, the stove, the board. What one of them answers
// goes by what the building IS (docs/world-plan/TWO-LANDS-PLAN.md, section 10), so one page serves every inn of the sixteen
// lands. What is done with them is run.ts, the pages are doorRoom.ts, and the words are uses.ts, a draft until the owner has
// read them: the game knows only shipped.ts.
//
// Whoever stands in a room by name belongs to the town (spots/lands/towns.ts), and is not here.
import type { Goods } from '../../data/steamWorks';
import type { SkillId } from '../../data/types';
import type { Gain } from '../../engine/systems/knownGain';
import type { Kind as Shelf } from '../books';
import type { Hours } from '../tasks/types';
import type { MoreWork } from '../works/types';

/** The kinds of building. What the Steam world calls each room is run.ts, CALLED. */
export type RoomKindId =
  | 'herbs' | 'shop' | 'stall' | 'smithy' | 'inn' | 'teahouse' | 'auction' | 'office' | 'hall' | 'arena' | 'shrine' | 'library' | 'sect'
  | 'home' | 'farm' | 'barn' | 'cavern'
  // Learning, faith, farming, living (drafts/learning.ts)
  | 'academy' | 'chamber' | 'pavilion' | 'exam' | 'discipline' | 'clanhall' | 'garden' | 'stable' | 'nursery' | 'bathhouse'
  // Crafts and commerce (drafts/tradeKinds.ts)
  | 'alchemist' | 'refinery' | 'talismanShop' | 'formationShop' | 'beastShop' | 'armourer' | 'weaponShop' | 'appraiser' | 'clinic' | 'bank' | 'strongroom' | 'antiques'
  | 'eatery' | 'brewery' | 'tailor' | 'jeweller' | 'joinery' | 'potter' | 'paperShop' | 'guild' | 'bounty' | 'courier' | 'ferryOffice' | 'shipyard' | 'fishShop' | 'property';

/** What narrows a line, a thing or an act of a kind of house. Without them it is in every house of the kind. */
export interface Only {
  /** Only in rooms the client calls by one of these words (run.ts, CALLED): a mine has what a hermit's cave has not. */
  uses?: string[];
  /** Only in these lands. */
  lands?: string[];
}
/** What is asked before a button can be pressed. It shows all the same, with `not` under it: why not, and what would help. */
export interface Wants {
  /** Of the sect that holds the land, and at least so high in it: 0 Servant, 1 Outer Disciple. Hidden where no sect holds the land. */
  member?: number;
  realm?: number;
  /** This town's families have opened to them on so many days. */
  known?: number;
  /** Their own level in a craft. */
  skill?: { id: SkillId; level: number };
  not: string;
}

/** What is seen or said. One of those that fit is picked by the house and the week, so two houses of a street differ. */
export interface RoomLine extends Only {
  says: string;
  hours?: Hours;
  seasons?: ('spring' | 'summer' | 'autumn' | 'winter')[];
  /** For whoever this town's families have opened the door to on so many days. */
  known?: number;
}

/** What a thing lets one do. Every page but the look of it is one the game has already. */
export type RoomAct = { label?: string; wants?: Wants; /** Not shown at any other season, but for something of theirs that still lies there. */ season?: 'spring' | 'summer' | 'autumn' | 'winter' } & Only & (
  /** `opens`: which of that page's own pages comes first, by its button there ("buy:Pills:0"), never one that pays. "{land}" in it is the land. */
  | { is: 'market' | 'restaurant' | 'teahouse' | 'auction' | 'board' | 'union' | 'merchant' | 'feast'; opens?: string }
  /** The town's doctor: what ails them, what it costs, and then being seen to. */
  | { is: 'heal' }
  /** The cart of whoever of the travelling merchants is in this land today; not there on other days. */
  | { is: 'cart' }
  /** Where the ore of this land that is found in the fewest lands is mined, and what the market says to it (where.ts). */
  | { is: 'dug' }
  /** The land's hunting grounds and what roams them. */
  | { is: 'roams' }
  /** Something to go and see: it is told, and that is all. */
  | { is: 'look'; text: string }
  /** One of their own pages: the ring, their home, their beasts (doors.ts, OWN); or their boat's (doorCraft.ts), for whoever has one. */
  | { is: 'own'; page: 'bag' | 'home' | 'beast' | 'boat' }
  | { is: 'bed' }
  /** The mission board and the treasury of the sect that holds the land. */
  | { is: 'sect' }
  /** The page of a craft, which the client opens itself (Came.bench of doorRoom.ts). */
  | { is: 'bench'; craft: SkillId }
  /** The same page for whoever the town does not know yet: hired until tomorrow for so many times the price of a bed. Not shown from `until` known days on. */
  | { is: 'hire'; craft: SkillId; beds: number; until: number }
  /** The lots of the running sale, looked at before one bids. How much is told goes by their rank in `eye` in this house. */
  | { is: 'viewing'; eye: string }
  /** A family asks them to stay and eat, between these hours, once a day in a town. It gives nothing but what is said over it. */
  | { is: 'meal'; hours: Hours; early: string; had: string; says: string[] }
  /** The piece that is given on the stage in this season, act by act. */
  | { is: 'play'; plays: Record<'spring' | 'summer' | 'autumn' | 'winter', { title: string; acts: string[] }> }
  /** A shelf of the game's own books, or one book on it. */
  | { is: 'books'; shelf: Shelf; book?: string }
  /** Sit down and cultivate. `says` is told as they do. */
  | { is: 'sit'; says: string }
  /** Face the wall, for whoever has karma to clear. */
  | { is: 'wall' }
  /** What the second layer has: a library, a maker, a bath, rooms to let (works/types.ts). Its definition is in rooms/more.ts, with no place. */
  | { is: 'use'; work: MoreWork }
  /** A slip of paper: one a day, the same all day long. It costs nothing and gives nothing but what it says. */
  | { is: 'slip'; slips: string[] }
  /** The blessing of whoever sits there: once a day in all the shrines together, worth a village's tea and in the place of a meal (settlement.ts, shrineBless). */
  | { is: 'bless'; name: string; says: string; end: string }
  /** Something of theirs is laid down, once on a day in a town. `gives` is given through knownGain.ts, so once ever here. */
  | { is: 'offer'; goods: Goods; says: string; end: string; gives?: Gain }
  /** The stone cup is filled. */
  | { is: 'water' }
  /**
   * Lend a hand, for a little pay once a day in the whole land. Another of `among` is right each day and `tell` gives it away.
   */
  | { is: 'work'; says: string; among: { id: string; label: string; tell: string }[]; wrong: string; end: string }
);

export interface RoomThing extends Only {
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
