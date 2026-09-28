import { useState } from 'react';
import { notificationPermission, requestNotificationPermission } from '../platform/notify';
import { updateSettings, useSettings } from '../platform/settings';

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
            you are looking at something else: a closed game cannot send anything.
          </div>
        </span>
        <input type="checkbox" checked={on} onChange={(e) => void toggle(e.target.checked)} />
      </label>
      {permission === 'denied' && (
        <div className="warning-text text-xs">Your browser has blocked notifications for this game. To allow them, change it in the browser’s settings for this site.</div>
      )}
    </>
  );
}
