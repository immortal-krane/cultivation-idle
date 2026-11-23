import { useState } from 'react';
import { AHEAD_KINDS } from '../engine/systems/ahead';
import { notificationPermission, requestNotificationPermission } from '../platform/notify';
import { alertWanted, updateSettings, useSettings, type AlertKind } from '../platform/settings';

/** The kinds a player can switch on and off (the roadmap's alerts you choose). */
const ALERTS: { id: AlertKind; label: string }[] = [
  { id: 'breakthrough', label: 'Ready to break through' },
  { id: 'seclusion', label: 'A seclusion ends' },
  { id: 'defeat', label: 'Driven out of a fight' },
  { id: 'secretRealm', label: 'A secret realm opens' },
  { id: 'queue', label: 'The queue finishes' },
  { id: 'invasion', label: 'Invaders march on a town' },
];

/**
 * The switch for notifications (platform/notify.ts). Turning it on asks the browser, which only
 * lets a page ask from the player's own click; and it says what it can and cannot do, since a web
 * page cannot reach anyone once it is closed.
 */
export function NotifyField() {
  const settings = useSettings();
  const [permission, setPermission] = useState(notificationPermission());

  if (permission === 'unsupported') {
    return <div className="faint text-xs">This browser cannot show notifications.</div>;
  }

  const on = settings.notify && permission === 'granted';
  const toggle = async (want: boolean) => {
    if (!want) {
      updateSettings({ notify: false });
      return;
    }
    const answer = await requestNotificationPermission();
    setPermission(answer);
    updateSettings({ notify: answer === 'granted' });
  };

  return (
    <>
      <label className="setting-row">
        <span>
          Notify me when something needs me
          <div className="faint text-xs">
            When your base is ready to break through, a seclusion ends, or you are driven out of a fight. Only while the game is open (in a tab or as the app) and
            you are looking at something else. For a closed game, see the reminders below.
          </div>
        </span>
        <input type="checkbox" checked={on} onChange={(e) => void toggle(e.target.checked)} />
      </label>
      {on && (
        <fieldset className="alert-choices">
          <legend className="faint text-xs">Which ones</legend>
          {ALERTS.map((a) => (
            <label key={a.id} className="row text-sm">
              <input
                type="checkbox"
                checked={alertWanted(settings, a.id)}
                onChange={(e) => updateSettings({ alerts: { ...settings.alerts, [a.id]: e.target.checked } })}
              />
              {a.label}
            </label>
          ))}
        </fieldset>
      )}
      <AheadField />
      {permission === 'denied' && (
        <div className="warning-text text-xs">Your browser has blocked notifications for this game. To allow them, change it in the browser’s settings for this site.</div>
      )}
    </>
  );
}

/**
 * Warnings ahead of time (roadmap stage 52): each its own switch, off until chosen. Said once in the
 * Chronicle as it comes into reach, while the game is open; nothing more.
 */
function AheadField() {
  const settings = useSettings();
  return (
    <fieldset className="alert-choices">
      <legend className="faint text-xs">Warn me ahead, in the Chronicle</legend>
      {AHEAD_KINDS.map((a) => (
        <label key={a.id} className="row text-sm">
          <input type="checkbox" checked={settings.ahead[a.id] === true} onChange={(e) => updateSettings({ ahead: { ...settings.ahead, [a.id]: e.target.checked } })} />
          {a.label}
        </label>
      ))}
    </fieldset>
  );
}
