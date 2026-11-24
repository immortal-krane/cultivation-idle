import { OPENING_LIMIT } from '../platform/push';
import { REMINDER_HORIZON_SEC } from '../engine/systems/reminders';

/**
 * Whether this opening falls outside the soonest OPENING_LIMIT that reminders send (platform/push.ts,
 * fitSchedule), counting this one whether or not it is set yet. Only openings within the next day are
 * foreseen, as when the list is sent. Ties go to the one asked for first.
 */
export function pastOpeningLimit(asked: { key: string; at: number }[], key: string, at: number, now: number): boolean {
  const soon = (t: number) => t > now && (t - now) / 1000 <= REMINDER_HORIZON_SEC;
  if (!soon(at)) return false;
  const others = asked.filter((r) => r.key !== key && soon(r.at));
  const sooner = others.filter((r) => r.at <= at).length;
  return sooner >= OPENING_LIMIT;
}
