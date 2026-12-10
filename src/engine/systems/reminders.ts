import type { GameContext } from '../state';
import { isLastStage } from './circulation';
import { queueRunning } from './activityQueue';
import { queueOutlook } from './queueOutlook';
import { nextGoal } from './goals';
import { inSeclusion, seclusionProgress } from './seclusion';
import { isJobReminder, jobReminderNow } from './foundationsReminders'; // the Foundations audit, 8 Dec 2026

// Reminders when the game is closed (roadmap stage 44, release 4; supabase/migrations/022_push_reminders.sql).
// As the game goes out of sight it works out when the things it can foresee will happen and hands the
// times to the server, which sends a push to this device when one comes due. Coming back clears them.
// The rest (a gift waiting, a party back, a sect war strike) the server knows for itself.

/** The kinds a player can switch on: the first three foreseen here, the rest by the server. */
export type ReminderKind = 'queue' | 'seclusion' | 'breakthrough' | 'opening' | 'gift' | 'expedition' | 'sectWar';
export const REMINDER_KINDS: { id: ReminderKind; label: string }[] = [
  { id: 'queue', label: 'Your queue is done' },
  { id: 'seclusion', label: 'Your seclusion has ended' },
  { id: 'breakthrough', label: 'Your base is steady for the breakthrough' },
  { id: 'opening', label: 'Something you asked to be reminded of: an opening, or a job ending' }, // the Foundations audit, 8 Dec 2026
  { id: 'gift', label: 'A friend sent you a gift' },
  { id: 'expedition', label: 'Your sect’s expedition is back' },
  { id: 'sectWar', label: 'Your sect is at war and you have not struck today' },
];

export interface Reminder {
  kind: ReminderKind;
  /** When, in milliseconds since 1970. */
  at: number;
  title: string;
  body: string;
}

/**
 * The game catches up at most a day of time away (game.ts, MAX_OFFLINE_SEC), so nothing further off
 * is foreseen; and nothing sooner than a minute, which the player would see before they left.
 */
export const REMINDER_HORIZON_SEC = 24 * 3600;
const SOONEST_SEC = 60;

/** What this cultivator's game can foresee from now, soonest first. */
export function foreseeReminders(g: GameContext, now: number): Reminder[] {
  const s = g.state;
  const out: Reminder[] = [];
  const add = (kind: ReminderKind, sec: number | null, title: string, body: string) => {
    if (sec !== null && Number.isFinite(sec) && sec >= SOONEST_SEC && sec <= REMINDER_HORIZON_SEC) out.push({ kind, at: Math.round(now + sec * 1000), title, body });
  };

  if (queueRunning(s)) {
    // The queue's own outlook, so the reminder and the player's "Can I log off?" never disagree: each
    // job counted where it stands, after what the jobs before it make and spend. Each job was weighed
    // against the ring as it is now, so a craft fed by the mining ahead of it got no reminder, and two
    // jobs sharing one stock both looked supplied (bug sprint 2026-11-24). Only a queue that simply
    // finishes is foreseen.
    const outlook = queueOutlook(g);
    if (outlook?.stop.kind === 'done') add('queue', outlook.stop.sec, 'Your queue is done', 'Every job in it should be finished. Come and set the next ones.');
  }
  if (inSeclusion(s)) add('seclusion', seclusionProgress(s).realSecLeft, 'Your seclusion has ended', 'You can emerge. Come and see what the time brought.');
  // Steadying the last stage is the one wait before a breakthrough that runs by itself.
  const goal = nextGoal(g);
  if (goal.kind === 'stabilize' && isLastStage(s) && s.action?.type === 'meditate') {
    add('breakthrough', goal.etaSec, 'Your base should be steady', 'The breakthrough is waiting on you now.');
  }
  // Openings you asked about (roadmap stage 52): a secret realm, the world boss's return.
  for (const r of s.remindMe) {
    // A job you asked about, timed again as it stands (the Foundations audit, 8 Dec 2026).
    if (isJobReminder(r.key)) {
      const job = jobReminderNow(g, r.key, now);
      if (job) add('opening', job.sec, job.title, job.body);
      continue;
    }
    add('opening', (r.at - now) / 1000, r.title, 'It is open now.');
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Ask to be reminded when something opens; asking again for the same thing takes it back. Past ones fall away. */
export function toggleRemindMe(state: GameContext['state'], key: string, title: string, at: number, now: number): boolean {
  state.remindMe = state.remindMe.filter((r) => r.at > now);
  const had = state.remindMe.some((r) => r.key === key);
  state.remindMe = had ? state.remindMe.filter((r) => r.key !== key) : [...state.remindMe, { key, title, at }].slice(-20);
  return !had;
}
