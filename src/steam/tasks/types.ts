// Something to do at a place of the Steam world: sweep a cistern, carry a load up a hill, keep a night's watch, set stones in
// their order, choose between two people. Twenty-two kinds of them are planned (docs/world-plan/interactions.md), and all are
// made of the few parts below. What is done with them is tasks/run.ts; the words shown are the task's own.
//
// The client knows where a mark is and when somebody reaches it, drops what they carry or walks off. It says so by the mark's
// id, and everything else (what is next, whether it was in time, whether it counts) is decided here.
import type { Gain } from '../../engine/systems/knownGain';
import type { WorkPay } from '../../engine/systems/knownGive';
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
  realm?: number;
  /** Tasks that must have been finished before. */
  done?: string[];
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
  /** For the work, when all of it is done: once a day at most, and once ever for what cannot be done again. The engine holds how much. */
  pay?: WorkPay;
  /** What it teaches or leaves in their hands, each time it is finished. The engine holds how often each may be had. */
  gives?: Gain;
  /** What they have of it for good, from the first time: a name to look back on, and no item. Or one for each answer of its last choice. */
  keep?: string | Record<string, string>;
}
