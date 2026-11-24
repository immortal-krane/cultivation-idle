import { useEffect } from 'react';
import { foreseeReminders } from '../engine/systems/reminders';
import { primeReminders, pushAvailable, sendSchedule, syncReminderKinds } from '../platform/push';
import { session } from '../platform/session';
import { getSettings } from '../platform/settings';
import { useGame } from './useGame';

/** The sign-in token the hand-over uses is read again this often while the game is in sight. */
export const TOKEN_REFRESH_MS = 10 * 60_000;

/**
 * Reminders when the game is closed (platform/push.ts): as the game goes out of sight, the times it
 * can foresee go to the server, by the kinds switched on; coming back into sight clears them, since a
 * player looking at the game needs no reminder. Opening the game fresh clears them too, and sends a
 * subscription saved under an older list of kinds again.
 */
export function useReminderSchedule(): void {
  const game = useGame();
  useEffect(() => {
    if (!pushAvailable()) return;
    const on = () => getSettings().reminders && !!session.account;
    // Read the sign-in first (it refreshes an expired one), then clear: a stale token would make the clear fail unseen.
    const clear = async () => {
      await primeReminders();
      // Gone out of sight again while that ran: the hand-over of times must not be wiped by a late clear.
      if (document.visibilityState === 'hidden' || !on()) return;
      await sendSchedule([]);
    };
    if (document.visibilityState !== 'hidden') {
      if (on()) {
        void clear().then(() => syncReminderKinds(getSettings().reminderKinds));
      } else {
        void primeReminders();
      }
    } else {
      void primeReminders();
    }
    const changed = () => {
      if (!on()) {
        if (document.visibilityState !== 'hidden') void primeReminders();
        return;
      }
      if (document.visibilityState === 'hidden') {
        const kinds = getSettings().reminderKinds;
        void sendSchedule(foreseeReminders(game, Date.now()).filter((r) => kinds[r.kind] !== false));
      } else {
        void clear();
      }
    };
    document.addEventListener('visibilitychange', changed);
    const timer = setInterval(() => {
      if (document.visibilityState !== 'hidden') void primeReminders();
    }, TOKEN_REFRESH_MS);
    return () => {
      document.removeEventListener('visibilitychange', changed);
      clearInterval(timer);
    };
  }, [game]);
}
