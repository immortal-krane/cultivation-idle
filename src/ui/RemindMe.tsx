import { OPENING_LIMIT, pushAvailable } from '../platform/push';
import { useSettings } from '../platform/settings';
import { pastOpeningLimit } from './remindMeNote';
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
  const over = !off && pastOpeningLimit(game.state.remindMe, id, at, Date.now());
  return (
    <>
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
      {over && (
        <span className="text-sm">
          {on ? ' Set' : ' It can be set'}, but only the soonest {OPENING_LIMIT} are sent.
        </span>
      )}
    </>
  );
}
