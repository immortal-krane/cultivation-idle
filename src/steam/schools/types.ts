// A place that teaches: somebody who knows a thing, those who help, ranks earned by different pieces of work, bouts among
// friends, a shelf of thin books, and pupils of one's own at the end of it (docs/world-plan/TWO-LANDS-PLAN.md, S3, S4, S10).
// The words are the school's own; what is done with them is schools/run.ts, and the pages are doorSchool.ts.
//
// Everything a school remembers is in the save's one store (engine/systems/known.ts), under "<school>.<what>".

/** Something they must have done here before. A rank or a step of standing asks for several, and never for the same twice. */
export type Want =
  | { met: string; days: number }
  | { did: string }
  | { read: number }
  | { faced: string }
  | { beat: string }
  | { heard: number }
  | { rank: number }
  | { realm: number }
  | { taught: string }
  | { stood: true };

/** How to meet somebody in a bout. Each way is right against one kind of stand (the book on feet tells which). */
export type Way = 'wait' | 'press' | 'circle';

export interface Fighter {
  /** How good they are when both hold to one measure: 1 is an equal. */
  edge: number;
  /** The way that answers them, or none when it changes from day to day. */
  open?: Way;
  /** How they stand, when it does not change. */
  tell?: string;
  won: string;
  /** Lost, though it was met the right way. */
  lost: string;
  /** Lost by meeting it the wrong way: what it cost, which is what there is to learn. */
  wrong: string;
}

export interface SchoolPerson {
  id: string;
  name: string;
  who: string;
  /** What they say, by how well they know you: five of them, the stranger's first. */
  lines: [string, string, string, string, string];
  /** What each of the four steps from stranger to one of us asks. */
  standing: [Want[], Want[], Want[], Want[]];
  bout?: Fighter;
  offers?: string[];
  /** The medicinal baths of the game can be taken with them. */
  bath?: true;
}

export interface Rank {
  name: string;
  /** What must be done before the examination. */
  wants: Want[];
  /** The examination: something to do, or a bout with somebody while the head of the school watches. */
  exam: { task: string } | { bout: string };
  /** What is said of it before, and when it is passed. */
  tells: string;
  passed: string;
}

export interface Book { title: string; text: string[] }
export interface Told { wants: Want[]; text: string[] }

/** A pupil of one's own: what they lack each year, and how the yearly bout went. */
export interface Pupil {
  id: string;
  grows: { needs: string; sign: string; won: string; lost: string }[];
  /** What they are when there is nothing left to teach them. */
  grown: string;
}
export interface Practice { id: string; label: string; does: Record<string, string> }

export interface School {
  id: string;
  name: string;
  land: string;
  /** Who gives the ranks. */
  head: string;
  /** What must be done to belong here at all. */
  join: string;
  people: SchoolPerson[];
  ranks: Rank[];
  shelf: Book[];
  posts: string[];
  /** The arts taught by a task, to be shown again in a next life. */
  arts: { task: string; art: string }[];
  /** What the head tells of himself, in order. */
  story: { ask: string; parts: Told[] };
  /** The three ways of standing, in words: what is seen when it changes from day to day. */
  stands: Record<Way, string>;
  ways: Record<Way, string>;
  /** The head with nothing held back, and what comes after somebody has beaten that. `edge` is his at the start of `realm`; it
   *  falls by `falls` over each realm of theirs, so it is a mountain first, then a contest, and at last they have passed him. */
  whole: Fighter & { falls: number; realm: number; asks: string };
  turned: { realm: number; asks: string; ask: string; options: { id: string; label: string; says: string }[]; board: string };
  /** Once a year. `won`: by how many of the bouts were won. */
  day: { name: string; asks: string; others: { from: string; who: string }[]; won: string[]; rank: number };
  pupils: Pupil[];
  practices: Practice[];
  /** Who else is on the board of names, by rank from the first. */
  board: string[][];
  rack: { item: string; asks: string };
}
