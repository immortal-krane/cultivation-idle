import type { GameContext, QueueJob } from '../state';
import { jobEstimate, jobName, queueRunning } from './activityQueue';
import { REMINDER_HORIZON_SEC } from './reminders';

// The Foundations audit, 8 Dec 2026: a reminder offered beside the job under way ("Remind me when it
// ends"), the daily reset on the player's own clock, and the cultivator slots counted where the
// Supporter Pack is offered. Nothing here adds to the save: a job reminder is an entry in the same
// `remindMe` list the secret realms and the world boss use, under a key that starts "job:".

export const JOB_REMINDER_PREFIX = 'job:';
const SOONEST_SEC = 60;

/** What a job is, kept steady while it runs: kind and what it works on. Two queued jobs of one craft share it. */
export function jobReminderKey(job: QueueJob): string {
  const what = job.kind === 'craft' ? job.actionId : job.kind === 'fight' ? job.monsterId : job.kind === 'dungeon' ? job.dungeonId : `${job.activity}${job.daoId ? `:${job.daoId}` : ''}`;
  return `${JOB_REMINDER_PREFIX}${job.kind}:${what}`;
}

export const isJobReminder = (key: string): boolean => key.startsWith(JOB_REMINDER_PREFIX);

/**
 * The job under way, when it can be reminded of: its key, the push's title and when it should end.
 * Null when nothing in the queue runs, its end is not known ahead, or it ends too soon or too far
 * off for a reminder to be sent (the same window as every other reminder).
 */
export function runningJobEnd(g: GameContext, now: number): { key: string; title: string; at: number; sec: number } | null {
  const s = g.state;
  if (!queueRunning(s)) return null;
  const job = s.activityQueue[0];
  if (!job) return null;
  const sec = jobEstimate(g, job).sec;
  if (sec === null || !Number.isFinite(sec) || sec < SOONEST_SEC || sec > REMINDER_HORIZON_SEC) return null;
  return { key: jobReminderKey(job), title: `${jobName(job)} has ended`, at: Math.round(now + sec * 1000), sec };
}

/**
 * A job reminder as the game goes out of sight: timed again to the job as it stands now, since a job
 * speeds up or slows as you level and the time asked for was only a guess. Gone once that job is no
 * longer the one under way (finished, removed, or the queue stopped), so no push comes for a job you
 * already saw end.
 */
export function jobReminderNow(g: GameContext, key: string, now: number): { sec: number; title: string; body: string } | null {
  const end = runningJobEnd(g, now);
  if (!end || end.key !== key) return null;
  return { sec: end.sec, title: end.title, body: 'Come and choose what it does next.' };
}

/** The next daily reset: midnight on this device's own clock, in milliseconds since 1970. */
export function nextDailyReset(now: number): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return next.getTime();
}

/** The cultivator slots on an account, in words: how many are used, and what a supporter gets. */
export function slotCapacityText(used: number, limit: number, supporterLimit: number, supporter: boolean): { line: string; full: boolean } {
  const full = used >= limit;
  const line = supporter
    ? `Cultivator slots: ${used} of ${limit} used.`
    : `Cultivator slots: ${used} of ${limit} used. Supporters get ${supporterLimit}.`;
  return { line, full };
}
