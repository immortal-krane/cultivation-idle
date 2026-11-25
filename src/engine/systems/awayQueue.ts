import type { GameContext, GameState, QueueJob } from '../state';
import { jobEstimate, queuePaused, queueRunning } from './activityQueue';

// The queue across an absence (the interface review, 2026-11-24, brief 4): what it was when you
// went, and how it stands now, so the away report can open with one line and the one thing to do
// about it ("Minor Healing Pill: 12 of 20 made. The rest need 4 more Morning Dew Lotus" · Find herbs).

/** The queue as you left it: the jobs themselves (the same objects the catch-up works on) and whether it was paused. */
export interface QueueBefore {
  jobs: QueueJob[];
  paused: boolean;
}

export function queueBefore(state: GameState): QueueBefore | null {
  if (state.activityQueue.length === 0) return null;
  return { jobs: [...state.activityQueue], paused: queuePaused(state) };
}

export interface AwayJob {
  /** The job as it ended the absence (a copy): its counts are how far it got. */
  job: QueueJob;
  /** Done and gone from the queue. */
  finished: boolean;
}

export interface AwayQueue {
  /**
   * finished: every job done. short: the job at the front waits for something it lacks (`missing`).
   * waiting: it waits for another reason (its `waiting`). running: still under way. paused: you had
   * paused it before you went, and it waited.
   */
  state: 'finished' | 'short' | 'waiting' | 'running' | 'paused';
  jobs: AwayJob[];
  /** The job the first line is about: an index into `jobs`. */
  focus: number;
  /** What the job in focus lacks, for `short`. */
  missing: { itemId: string; qty: number }[];
  /** About how long the job in focus has left, for `running`; null when it cannot be told. */
  etaSec: number | null;
}

/** How the queue stands after an absence, against how it was left. Null when there was no queue. */
export function awayQueue(g: GameContext, before: QueueBefore | null): AwayQueue | null {
  if (!before) return null;
  const s = g.state;
  const now = s.activityQueue;
  const jobs: AwayJob[] = before.jobs.map((j) => ({ job: { ...j }, finished: !now.includes(j) }));
  const at = (job: QueueJob | undefined) => Math.max(0, job ? before.jobs.indexOf(job) : -1);
  if (now.length === 0) return { state: 'finished', jobs, focus: 0, missing: [], etaSec: null };
  if (before.paused && queuePaused(s)) return { state: 'paused', jobs, focus: at(now[0]), missing: [], etaSec: null };
  if (queueRunning(s)) return { state: 'running', jobs, focus: at(now[0]), missing: [], etaSec: jobEstimate(g, now[0]).sec };
  // Every job waits its turn: the one that waited for something it lacks first, else the first.
  const lacking = now.find((j) => j.waiting && jobEstimate(g, j).missing.length > 0);
  const stuck = lacking ?? now.find((j) => j.waiting) ?? now[0];
  const missing = jobEstimate(g, stuck).missing;
  return { state: missing.length > 0 ? 'short' : 'waiting', jobs, focus: at(stuck), missing, etaSec: null };
}
