import { useEffect } from 'react';
import { foreseeReminders } from '../engine/systems/reminders';
import { primeReminders, pushAvailable, sendSchedule } from '../platform/push';
import { session } from '../platform/session';
import { getSettings } from '../platform/settings';
import { useGame } from './useGame';

/**
 * Reminders when the game is closed (platform/push.ts): as the game goes out of sight, the times it
 * can foresee go to the server, by the kinds switched on; coming back into sight clears them, since a
 * player looking at the game needs no reminder.
 */
export function useReminderSchedule(): void {
  const game = useGame();
  useEffect(() => {
    if (!pushAvailable()) return;
    void primeReminders();
    const on = () => getSettings().reminders && !!session.account;
    const changed = () => {
      if (!on()) return;
      if (document.visibilityState === 'hidden') {
        const kinds = getSettings().reminderKinds;
        sendSchedule(foreseeReminders(game, Date.now()).filter((r) => kinds[r.kind] !== false));
      } else {
        sendSchedule([]);
        // The sign-in may have been refreshed while away.
        void primeReminders();
      }
    };
    document.addEventListener('visibilitychange', changed);
    return () => document.removeEventListener('visibilitychange', changed);
  }, [game]);
}
