import { useState } from 'react';
import { REMINDER_HORIZON_SEC, REMINDER_KINDS, type ReminderKind } from '../engine/systems/reminders';
import { disableReminders, enableReminders, OPENING_LIMIT, primeReminders, pushAvailable } from '../platform/push';
import { updateSettings, useSettings } from '../platform/settings';
import { useSession } from './auth/useSession';
import { useGame } from './useGame';

/**
 * The switch for reminders when the game is closed (platform/push.ts), off until the player turns it
 * on. Each device is switched on by itself, and only a signed-in one: the server sends them.
 */
export function ReminderField() {
  const settings = useSettings();
  const snap = useSession();
  const game = useGame();
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [retry, setRetry] = useState<(() => Promise<void>) | null>(null);

  if (!pushAvailable()) return null;
  if (snap.mode !== 'cloud') {
    return <div className="faint text-xs">Sign in with a cloud save to have reminders sent when the game is closed.</div>;
  }

  // A change counts only once it has worked: nothing is saved before, and a failure says so and offers another go.
  const run = async (what: () => Promise<void>) => {
    setBusy(true);
    setSaid(null);
    setRetry(null);
    try {
      await what();
    } catch (e) {
      setSaid((e as Error).message);
      setRetry(() => () => run(what));
    }
    setBusy(false);
  };

  const toggle = (want: boolean) =>
    run(async () => {
      if (want) {
        await enableReminders(settings.reminderKinds);
        await primeReminders();
      } else {
        await disableReminders();
      }
      updateSettings({ reminders: want });
    });

  const choose = (kind: ReminderKind, want: boolean) =>
    run(async () => {
      const kinds = { ...settings.reminderKinds, [kind]: want };
      await enableReminders(kinds);
      updateSettings({ reminderKinds: kinds });
    });

  // The server keeps ten times at a time, three of them for queue, seclusion and breakthrough.
  const now = Date.now();
  const openings = game.state.remindMe.filter((r) => r.at - now >= 60_000 && (r.at - now) / 1000 <= REMINDER_HORIZON_SEC).length;

  return (
    <>
      <label className="setting-row">
        <span>
          Remind me when the game is closed
          <div className="faint text-xs">
            A notification on this device when your queue or seclusion ends, your base is steady for a breakthrough, a gift arrives, your sect’s party is back, or your
            sect is at war and you have not struck. What the game foresees is cleared while you play, and nothing about your account goes with any of them.
          </div>
        </span>
        <input type="checkbox" checked={settings.reminders} disabled={busy} onChange={(e) => void toggle(e.target.checked)} />
      </label>
      {settings.reminders && (
        <fieldset className="alert-choices">
          <legend className="faint text-xs">Which ones</legend>
          {REMINDER_KINDS.map((k) => (
            <label key={k.id} className="row text-sm">
              <input type="checkbox" disabled={busy} checked={settings.reminderKinds[k.id] !== false} onChange={(e) => void choose(k.id, e.target.checked)} />
              {k.label}
            </label>
          ))}
        </fieldset>
      )}
      {settings.reminders && settings.reminderKinds.opening !== false && openings > OPENING_LIMIT && (
        <div className="faint text-xs">
          You asked to be reminded of {openings} openings. Only the soonest {OPENING_LIMIT} are sent, so your queue, seclusion and breakthrough keep their place. The rest wait for room the next time you leave the game.
        </div>
      )}
      {said && (
        <div className="warning-text text-xs" role="alert">
          {said}{' '}
          {retry && (
            <button type="button" className="small" disabled={busy} onClick={() => void retry()}>
              Retry
            </button>
          )}
        </div>
      )}
    </>
  );
}
