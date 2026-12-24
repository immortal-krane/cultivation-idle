// A new place of the Steam world with somebody or something in it: an inn on a pass, a drowned shrine, a camp of salt cutters
// (docs/world-plan/PLACES-TO-READ.md). Who stands there and what they say, what can be pressed, and what each of them keeps:
// a counter, a kitchen, a bed, an activity. All of it is data, so another place needs only words. What is done with it is
// spots/run.ts, its pages are doorSpot.ts, and where everything stands is the layout's (shared/world/spots/<land>.json).
//
// A place that teaches, with ranks and bouts, is a School (schools/types.ts), as Willow Staff Hall is.
import type { Hours } from '../tasks/types';

/** Something they must have done. A step of standing asks for several, and never for the same twice. */
export type Ask =
  | { met: string; days: number } // spoken with this person of the place on so many walking days
  | { did: string }               // a task done, by its whole id
  | { chose: string; as: string } // the answer they gave to a task's last choice
  | { read: string }              // a thing of the place read, by its id here
  | { realm: number }
  | { sense: number }             // spiritual sense, as the You page counts it
  | { has: string }               // an item in the ring
  | { standing: number };         // how well the place knows them: 1 Known face, 2 Welcome, 3 Trusted, 4 One of us

/** What somebody keeps. The first nine are pages the website has, opened by whoever serves them in a town. */
export type Service =
  | 'market' | 'restaurant' | 'teahouse' | 'board' | 'doctor' | 'union' | 'merchant' | 'feast' | 'auction'
  | 'bed'       // a night's rest, for the price an inn may ask
  | 'ferry'     // the boats of the land
  | 'trade'     // a counter with its own few goods (`goods`)
  | 'master' | 'realm' | 'dungeon' | 'vein' | 'tribulation' | 'gu'; // the page of the hidden thing that is here (`opens`)

export interface Line { says: string; when?: Ask[]; hours?: Hours; sky?: string[] }

export interface SpotPerson {
  /** One short word, for ever: it goes into the save. */
  id: string;
  name: string;
  who: string;
  /** Which figure they have (the people that exist; no new ones). */
  look: string;
  /** What they say. The last line whose `when` holds is said, so the stranger's comes first and has none. */
  lines: Line[];
  /** What else can be asked of them, on their page. */
  asks?: { id: string; ask: string; says: string; when?: Ask[] }[];
  /** Tasks they have for whoever asks, by whole id. */
  offers?: string[];
  serves?: Service[];
  /** For 'trade': what lies on their counter, items the game has. The price is the engine's. */
  goods?: string[];
  /** For the page of a hidden thing: its id in the game. */
  opens?: string;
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
  offers?: string[];
  serves?: Service[];
  opens?: string;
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
}
