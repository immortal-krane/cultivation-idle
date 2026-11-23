import { pushAvailable } from '../platform/push';
import { useSettings } from '../platform/settings';
import { useGame } from './useGame';

/**
 * Ask to be reminded when something opens (the roadmap's stage 52), so you can leave the screen
 * instead of watching a countdown. Uses the reminders you switch on in Settings (web, opt-in, and the
 * "something you asked to be reminded of" kind); says so when they are off.
 */
export function RemindMe({ id, title, at }: { id: string; title: string; at: number }) {
  const game = useGame();
  const settings = useSettings();
  if (!pushAvailable() || at <= Date.now()) return null;
  const on = game.state.remindMe.some((r) => r.key === id);
  const off = !settings.reminders || settings.reminderKinds.opening === false;
  return (
    <button
      type="button"
      className={`small${on ? ' active' : ''}`}
      aria-pressed={on}
      disabled={off && !on}
      title={off ? 'Turn reminders on in Settings, with "Something you asked to be reminded of"' : on ? 'Take the reminder back' : 'A reminder on this device when it opens'}
      onClick={() => game.toggleRemindMe(id, title, at)}
    >
      {on ? 'Reminder set' : 'Remind me'}
    </button>
  );
}
