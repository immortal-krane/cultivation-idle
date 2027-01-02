// A new place of the Steam world with somebody or something in it: an inn on a pass, a drowned shrine, a camp of salt cutters
// (docs/world-plan/PLACES-TO-READ.md). Who stands there and what they say, what can be pressed, and what each of them keeps:
// a counter, a kitchen, a bed, an activity. All of it is data, so another place needs only words. What is done with it is
// spots/run.ts, its pages are doorSpot.ts, and where everything stands is the layout's (shared/world/spots/<land>.json).
//
// A place that teaches, with ranks and bouts, is a School (schools/types.ts), as Willow Staff Hall is.
import type { CraftId, CraftRank, LeftKind } from '../../data/steamCrafts';
import type { Element, RootGrade } from '../../data/types';
import type { Hours } from '../tasks/types';
import type { MoreWork } from '../works/types';

/** Something they must have done. A step of standing asks for several, and never for the same twice. */
export type Ask =
  | { met: string; days: number } // spoken with this person of the place on so many walking days
  | { did: string }               // a task done, by its whole id
  | { chose: string; as: string } // the answer they gave to a task's last choice
  | { read: string }              // a thing of the place read, by its id here
  | { realm: number }
  | { sense: number }             // spiritual sense, as the You page counts it
  | { has: string }               // an item in the ring
  | { standing: number }          // how well the place knows them: 1 Known face, 2 Welcome, 3 Trusted, 4 One of us
  | { sect: string }              // is of this sect (data/sects.ts), whatever their rank
  | { sectRank: number }          // stands this high in the sect they are of: 1 Outer Disciple to 8 Sect Ancestor
  | { root: RootGrade; as?: Element } // was born with this grade of spirit root in this life; `as`: and this element in it
  | { craft: CraftId; rank: CraftRank } // 1 Helper, 2 Apprentice, 3 Hand, 4 Trusted Hand
  | { made: string }              // a piece of a craft made or done, by its id ("clay.cups")
  | { owns: 'house' | 'boat' }
  | { mount: true }               // has a beast big enough to carry them (data/beasts.ts, mount), at home or beside them. It can go again
  | { open: string }              // this secret realm (data/secretRealms.ts, by its id) lets people in now, by the real clock
  | { used: string }              // the keepsake of this task was shown, used or put up (tasks/types.ts, KeepUse)
  | { set: string; of: number }   // has so many keepsakes of this set
  // What the second layer keeps (works/types.ts, data/steamWorks.ts)
  | { bond: string; of: number }    // how close this person of the place (by their id here) or this kept animal (by its own) is: 1 Acquaintance to 5 Family
  | { knows: string }               // a topic, learned from a book, a person or a place anywhere
  | { course: string; tier: number } // a course's tier reached: the task's whole id, 1 is the first
  | { rung: string; of: number }    // so many opponents of this ladder beaten
  | { depth: string; of: number }   // a ground understood so deep
  | { eye: string; of: number }     // an eye of this rank: 1 to 3
  | { board: string; of: number; who?: string } // so many of those who play at this board beaten once, or `who` of them so many times
  | { lent: string }                // has this lent thing now
  | { studied: string }             // a book studied to its end
  | { won: string }                 // has won this contest at least once
  | { supplied: string; of: number } // how well a house knows them for their goods: 1 to 3
  | { season: 'spring' | 'summer' | 'autumn' | 'winter' }
  | { stop: string; at: string }    // this moving place (by its roam's id) stands at this stop today
  | { event: string };            // it is that day (living/types.ts); living/run.ts writes it, no draft of a place does

/** What somebody keeps. The first nine are pages the website has, opened by whoever serves them in a town. */
export type Service =
  | 'market' | 'restaurant' | 'teahouse' | 'board' | 'doctor' | 'union' | 'merchant' | 'feast' | 'auction'
  | 'bed'       // a night's rest, for the price an inn may ask
  | 'ferry'     // the boats of the land
  | 'trade'     // a counter with its own few goods (`goods`)
  | 'master' | 'realm' | 'dungeon' | 'vein' | 'tribulation' | 'gu'; // the page of the hidden thing that is here (`opens`)

/**
 * What is worked, left or kept here (doorCraft.ts). Each is one button of whoever or whatever has it. `label` is the button's own
 * words, when the usual ones do not fit; `when` is what it waits for, and until then it does not show.
 */
export type Work = { label?: string; when?: Ask[] } & (
  /** The bench or the teacher of a craft: its pieces are made here. `teaches`: whoever asks is taken on. `says`: said over the page. `pieces`: only these. */
  | { is: 'craft'; craft: CraftId; teaches?: true; says?: string; pieces?: string[] }
  /** One exact spot where one thing of theirs ripens. `as`: a short word of its own. `what`: only these (flowers, wines, pieces). */
  | { is: 'leave'; kind: LeftKind; as: string; what?: string[] }
  /** A day's digging or cutting: blueClay, thinCane, lakeReed, mountainPlum, pineResin, spiritClay. */
  | { is: 'raw'; raw: string }
  /** A spring or a well: the stone cup is filled here. Shows only to whoever has one. */
  | { is: 'water' }
  /** A blessing for the next hour's fishing, once on any day. */
  | { is: 'blessing' }
  /** The small house: a bed that costs nothing, a table and the chest. Shows only once it is theirs. */
  | { is: 'house' }
  /** Where their own boat lies, and is worked on: its three changes. At any landing the client itself offers the crossing. */
  | { is: 'boat' }
  /** What the second layer adds: courses, ladders, orders, libraries and the rest. */
  | MoreWork
);

export interface Line { says: string; when?: Ask[]; hours?: Hours; sky?: string[] }

export interface SpotPerson {
  /** One short word, for ever: it goes into the save. */
  id: string;
  name: string;
  who: string;
  /** Nothing stands under their name, on purpose: `who` is empty. Without this an empty one is a fault. */
  nameOnly?: true;
  /** Which figure they have (the people that exist; no new ones). */
  look: string;
  /** What they say. The last line whose `when` holds is said, so the stranger's comes first and has none. */
  lines: Line[];
  /**
   * What else can be asked of them, on their page. `by`: one button whose answer goes on by what one is, with the first of these that
   * holds; without one that holds it is not offered.
   */
  asks?: { id: string; ask: string; says: string; when?: Ask[]; by?: { when: Ask[]; says: string }[] }[];
  /** Tasks they have for whoever asks, by whole id. */
  offers?: string[];
  serves?: Service[];
  /** For 'trade': what lies on their counter, items the game has. The price is the engine's. */
  goods?: string[];
  /** What they say while their counter is looked over, and when something on it has been bought. */
  looks?: string;
  sold?: string;
  /** For the page of a hidden thing: its id in the game. */
  opens?: string;
  works?: Work[];
  /** Not quite there: a goose feather turns when one of them is near, and says so. */
  faint?: true;
  /** Nobody sees them before this holds. */
  seen?: Ask[];
  /** Only on some days: one day in so many, worked out from the day itself. `with`: those who come together. */
  comes?: { oneIn: number; with?: string };
  /** The hours they are to be found. Always, without it. */
  hours?: Hours;
}

export interface SpotThing {
  id: string;
  /** The line at the foot of the screen, as "The drowned bell". */
  name: string;
  /** Under it: what the key does, as "Read the stone". */
  use: string;
  /** What is read, or what is seen. The last whose `when` holds. */
  text: { says: string[]; when?: Ask[] }[];
  /** What can be tried with it. `under`: shown only on the page that this other one of them leads to. */
  asks?: { id: string; ask: string; says: string; when?: Ask[]; under?: string }[];
  offers?: string[];
  serves?: Service[];
  opens?: string;
  works?: Work[];
  /** Nothing is shown of it before this holds; `hint` is what is told instead, or nothing at all. */
  hidden?: { until: Ask[]; hint?: string };
  /** A seat: they can sit down and cultivate here, and this is what is said of the place. */
  seat?: string;
}

/** Something that is there or not there by what they did: the client shows or hides the object of this name. */
export interface Changed { id: string; when: Ask[] }

export interface Spot {
  /** The place's id in shared/world/places.json. */
  id: string;
  /** The five steps of being known here, when the place has them: what each of the four asks. */
  standing?: [Ask[], Ask[], Ask[], Ask[]];
  people: SpotPerson[];
  things: SpotThing[];
  changed?: Changed[];
  /**
   * Doors of the world that stand open to them as they are now, as by their sect or their rank. The client is told with `changed`, by the
   * same names, but nothing that lasts may lean on one: it shuts again when they leave or fall. Whoever is inside can always get out.
   */
  doors?: Changed[];
}
