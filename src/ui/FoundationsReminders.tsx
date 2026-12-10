import { isSupporter } from '../engine/supporter';
import { nextDailyReset, runningJobEnd, slotCapacityText } from '../engine/systems/foundationsReminders';
import { MAX_SLOTS, SUPPORTER_SLOTS } from '../platform/cloudSaves';
import { pushAvailable } from '../platform/push';
import { session } from '../platform/session';
import { useSettings } from '../platform/settings';
import { useSession } from './auth/useSession';
import { duration } from './format';
import { useGame } from './useGame';

// The Foundations audit, 8 Dec 2026: a reminder you choose beside the job under way, the daily reset
// on your own clock, and the cultivator slots counted where the Supporter Pack is offered. The
// figures are worked out in engine/systems/foundationsReminders.ts.

/** Beside the job under way: a reminder on this device when it ends, if you want one. Opt-in, per job. */
export function RemindJobEnd() {
  const game = useGame();
  const settings = useSettings();
  const now = Date.now();
  const end = runningJobEnd(game, now);
  if (!pushAvailable() || !end) return null;
  const on = game.state.remindMe.some((r) => r.key === end.key);
  const off = !settings.reminders || settings.reminderKinds.opening === false;
  return (
    <button
      type="button"
      className={`small${on ? ' active' : ''}`}
      aria-pressed={on}
      disabled={off && !on}
      title={off ? 'Turn reminders on in Settings, with "Something you asked to be reminded of"' : on ? 'Take the reminder back' : 'A reminder on this device when this job ends'}
      onClick={() => game.toggleRemindMe(end.key, end.title, end.at)}
    >
      {on ? 'Reminder set' : 'Remind me when it ends'}
    </button>
  );
}

/** The clock time on this device, as the player reads their own clock: "12:00 am" or "00:00". */
export function localClock(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/** "resets at 12:00 am your time, in 3h 12m": the day's tasks turn on this device's clock. */
export function dailyResetText(now: number): string {
  const at = nextDailyReset(now);
  return `resets at ${localClock(at)} your time, in ${duration((at - now) / 1000)}`;
}

/** The account's cultivator slots, and how an ordinary player makes room. Signed in only. */
export function SlotCapacity() {
  const snap = useSession();
  // A roster not read yet says nothing rather than "0 of 6".
  if (snap.mode !== 'cloud' || !session.account || snap.roster.length === 0) return null;
  const supporter = isSupporter();
  const limit = supporter ? SUPPORTER_SLOTS : MAX_SLOTS;
  const { line, full } = slotCapacityText(snap.roster.length, limit, SUPPORTER_SLOTS, supporter);
  return (
    <div className="col text-sm" style={{ gap: 2 }}>
      <span className={full ? 'warning-text' : undefined}>{line}</span>
      <span className="faint text-xs">
        Free a slot by deleting a cultivator under Main menu, Cultivators &amp; saves. Save it as a file first in Settings, Saves, if you may want it back.
      </span>
    </div>
  );
}
