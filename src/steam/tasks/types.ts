// Something to do at a place of the Steam world: sweep a cistern, carry a load up a hill, keep a night's watch, set stones in
// their order, choose between two people. Twenty-two kinds of them are planned (docs/world-plan/interactions.md), and all are
// made of the few parts below. What is done with them is tasks/run.ts; the words shown are the task's own.
//
// The client knows where a mark is and when somebody reaches it, drops what they carry or walks off. It says so by the mark's
// id, and everything else (what is next, whether it was in time, whether it counts) is decided here.
import type { Gain } from '../../engine/systems/knownGain';
import type { WorkPay } from '../../engine/systems/knownGive';
import type { CraftId, CraftRank } from '../../data/steamCrafts';
import type { CourseDef } from '../../data/steamWorks';
import type { Gift } from '../lore/types';

/** From this hour to that one, over midnight when the second is the smaller. */
export type Hours = [from: number, until: number];

/** Something to reach, touch or finish. Only the client knows where it is. */
export interface Mark {
  id: string;
  /** It counts only at these hours. */
  hours?: Hours;
  /** Seconds that must have gone by since the mark before it, or since the part began: a cup drunk, a vat trodden. */
  after?: number;
  /** What is told as it is reached, in place of the count. */
  says?: string;
}

interface Shared {
  /** What is asked now, in the task's own words. */
  says?: string;
  /** Not on the same day as the part before it. */
  nextDay?: true;
}
/** Marks, all of them or any `need` of them. */
export interface Marks extends Shared {
  is: 'marks';
  marks: Mark[];
  need?: number;
  inOrder?: true;
  /** Seconds for all of it, from the first moment. */
  within?: number;
  /** What is in their hands meanwhile. The client draws it, and says when it is let go. */
  holding?: string;
  /** What ends it, by the client's word for it, and what is told then. The part starts over; nothing else is lost. */
  spoilt?: Record<string, string>;
}
/** One of these, for good. */
export interface Choose extends Shared { is: 'choose'; options: { id: string; label: string; says?: string }[] }
/** The right turns in the right order. A wrong one starts it over. */
export interface Solve extends Shared { is: 'solve'; turns: { id: string; label: string }[]; right: string[]; wrong: string }
/**
 * Which of these is it today? Another one each day, and so many tries in a day. `tell` is what gives it away: the right one's is
 * shown, so that it can be thought about and learned. All of them have one, or none.
 */
export interface Guess extends Shared { is: 'guess'; among: { id: string; label: string; tell?: string }[]; tries: number; wrong: string }
export interface Give extends Shared { is: 'give'; gives: Gift[][] }
export type Part = Marks | Choose | Solve | Guess | Give;

/** When it can be begun at all. */
export interface When {
  hours?: Hours;
  /** The kinds of weather it wants (world3d/sky.ts). */
  sky?: string[];
  /** Every so many days of the calendar, on this one of them. */
  every?: { days: number; on: number };
  /** Only in this season of the calendar. */
  season?: 'spring' | 'summer' | 'autumn' | 'winter';
  realm?: number;
  /** Tasks that must have been finished before. */
  done?: string[];
  /** Not any more once they answered so at that task's last choice; `says` is why. */
  unless?: { chose: string; as: string; says: string };
  /** Only for those of this sect (data/sects.ts), or who stand this high in theirs: 1 Outer Disciple to 8 Sect Ancestor. */
  sect?: string;
  sectRank?: number;
  /** 1 Helper, 2 Apprentice, 3 Hand, 4 Trusted Hand. */
  craft?: { is: CraftId; rank: CraftRank };
  /** Only for whoever has a beast big enough to carry them. */
  mount?: true;
}

export interface Task {
  /** Its name in the save (engine/systems/known.ts): for ever, once it has shipped. */
  id: string;
  title: string;
  land: string;
  /** Who asks, or where it is. */
  sub?: string;
  /** What is told before it is begun. */
  asks: string[];
  parts: Part[];
  /** What happens when the last of it is done. */
  end?: string;
  when?: When;
  /** It can be done again on another day. It is written down once. */
  again?: true;
  /**
   * What is told from the second time on, so that what happens once is not told every day. `asks` in place of the first asking,
   * and one of `ends` by the day in place of `end`: "" where the pay says enough.
   */
  later?: { asks?: string[]; ends?: string[] };
  /** For the work, when all of it is done: once a day at most, and once ever for what cannot be done again. The engine holds how much. */
  pay?: WorkPay;
  /**
   * It is a delivery: something carried to somebody else. It takes one of the three requests that land's board has in a week, and
   * the engine says what it pays, so it has no `pay`. `wants` are goods of their own that are handed over at the end.
   */
  order?: { wants?: Gift[] };
  /**
   * It is a course: run again and again, and the best is written down (engine/systems/world/course.ts). It has `again` and one part,
   * marks in their order. By time the clock runs from the first mark to the last. By marks, whatever ends it is no failure: the
   * marks reached until then are what counts.
   */
  course?: CourseDef;
  /** The end of it makes this theirs, for good. */
  owns?: 'house' | 'boat';
  /** For whoever has a boat already: nobody gets a second one. `end` in place of the usual end, and the first of `fits` that theirs has not got is put on it, with its words. */
  better?: { end: string; fits: [change: 'sail' | 'tank' | 'lantern', says: string][] };
  /** What it teaches or leaves in their hands, each time it is finished. The engine holds how often each may be had. */
  gives?: Gain;
  /** The same, but by the answer to its last choice: { now: {…}, noon: {…} }. Not together with `gives`. */
  givesBy?: Record<string, Gain>;
  /** What they have of it for good, from the first time: a name to look back on, and no item. Or one for each answer of its last choice. */
  keep?: string | Record<string, string>;
  /** What that keepsake is good for. One, or one for each answer as `keep` has them. */
  use?: KeepUse | Record<string, KeepUse>;
}

/**
 * What a keepsake does (keeps.ts). A short list on purpose, and none of it is a bonus. Places react to a use through what they
 * ask (spots/types.ts, Ask): `{ used: '<task>' }` for show, opens, shelf and map, `{ set, of }` for a set.
 */
export type KeepUse =
  /** It is the thing itself: the task also hands it over (`gives`, `givesBy`, an item as `pay`) or makes it theirs (`owns`). */
  | { is: 'thing' }
  /** Shown once to this person ("<place>.<person>"), who says something for it. A new line, a question or a hidden thing may wait for `used`. */
  | { is: 'show'; to: string; says: string }
  /** Used once at this thing ("<place>.<thing>"): a gate, a lock, a shrine. `says` is what comes of it, and something there must wait for `used`. */
  | { is: 'opens'; at: string; says: string }
  /** It can stand on the shelf in their own home. `line` is what they see when they look at it. */
  | { is: 'shelf'; line: string }
  /** Looked at closely, it shows the way: the place, by its id, is marked on their map. `name` as the place is called. */
  | { is: 'map'; place: string; name: string }
  /** One of several that belong together. `set` is their shared short word: whoever collects them waits for `{ set, of }`. */
  | { is: 'set'; set: string };
