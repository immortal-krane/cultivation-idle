import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import type { GameContext, QueueJob } from '../state';
import { IDLE_ACTIVITIES, idleBlocker, jobEstimate, jobName, queueRunning, queueWaiting } from './activityQueue';
import { queueShortages } from './batchPlan';

// "Can I log off now?" (the roadmap's stage 52): what the queue is doing, what comes next, and the
// first thing that will stop it, kept apart by kind. Work that simply finishes, a supply that runs
// short first, and a job that will wait on you read differently, because only the last needs you back.

export type StopKind =
  /** Every job has a known end: the queue is done then, and the default activity takes over. */
  | 'done'
  /** An ingredient runs short when a craft's turn comes. */
  | 'runsOut'
  /** A job will wait on something only you can change (a level, a realm), or the queue is paused. */
  | 'needsYou'
  /** A job runs until it stops by itself, so its end is not known ahead. */
  | 'open';

export interface QueueOutlook {
  /** The job under way and about how long it has left, or null when nothing in the queue runs. */
  now: { name: string; sec: number | null } | null;
  next: string | null;
  stop: { kind: StopKind; sec: number | null; text: string };
  /** What you will be doing once the queue is done or stuck: the default activity, or meditation. */
  after: string;
  paused: boolean;
}

export function queueOutlook(g: GameContext): QueueOutlook | null {
  const s = g.state;
  const q = s.activityQueue;
  if (q.length === 0) return null;
  const running = queueRunning(s);
  const waiting = queueWaiting(s);
  const idle = IDLE_ACTIVITIES.find((a) => a.id === (s.idleActivity ?? 'meditate')) ?? IDLE_ACTIVITIES[0];
  const blocked = idleBlocker(g, idle.id);
  const after = blocked ? `${IDLE_ACTIVITIES[0].name}, since ${idle.name.toLowerCase()} cannot be done now` : idle.name;
  const now = running ? { name: jobName(q[0]), sec: jobEstimate(g, q[0]).sec } : null;
  const next = running ? (q[1] ? jobName(q[1]) : null) : jobName(q[0]);
  if (!running && !waiting) {
    return { now, next, after, paused: true, stop: { kind: 'needsYou', sec: 0, text: 'Paused: nothing in it runs until you resume it' } };
  }
  const short = queueShortages(s);
  let elapsed = 0;
  for (let i = 0; i < q.length; i++) {
    const job = q[i];
    if (short[i]?.length) {
      const what = short[i].map((m) => ITEMS[m.itemId]?.name ?? m.itemId).join(' and ');
      // It still makes what it has the ingredients for before it runs short.
      const sec = elapsed + (jobEstimate(g, job).sec ?? 0) * shareBeforeShort(job, short[i]);
      return { now, next, after, paused: false, stop: { kind: 'runsOut', sec, text: `${what} runs short for ${jobName(job)}` } };
    }
    // A craft waiting only for its ingredients is told by the shortages above: once the jobs ahead
    // will make them, its old reason no longer stands.
    if (job.waiting && !(job.kind === 'craft' && /^(Missing|Keeping) /.test(job.waiting))) {
      return { now, next, after, paused: false, stop: { kind: 'needsYou', sec: elapsed, text: `${jobName(job)} waits: ${job.waiting}` } };
    }
    const est = jobEstimate(g, job).sec;
    if (est === null) {
      return { now, next, after, paused: false, stop: { kind: 'open', sec: elapsed, text: `${jobName(job)} runs until it stops by itself` } };
    }
    elapsed += est;
  }
  return { now, next, after, paused: false, stop: { kind: 'done', sec: elapsed, text: 'The queue is done' } };
}

/** How much of a craft gets made before an ingredient runs short: the scarcest ingredient's share. */
function shareBeforeShort(job: QueueJob, short: { itemId: string; qty: number }[]): number {
  if (job.kind !== 'craft') return 0;
  const def = SKILL_ACTIONS[job.actionId];
  if (!def) return 0;
  const left = Math.max(1, job.qty - job.made);
  let share = 1;
  for (const m of short) {
    const per = def.inputs.find((inp) => inp.itemId === m.itemId)?.qty ?? 1;
    const need = per * left + (job.keep ?? 0);
    share = Math.min(share, Math.max(0, (need - m.qty) / need));
  }
  return share;
}
