import { getSettings } from './settings';

/**
 * Notifications, for the moments the game needs you back: your base is ready to break through, a
 * seclusion has ended, you were driven out of a fight.
 *
 * Only while the game is open - in a background tab, or as the installed app. A web page cannot
 * wake itself once it is closed; that would take a push server, which this game does not have, and
 * the setting says so plainly rather than promising what it cannot do. And only while the game is
 * out of sight: a notification about something already on your screen is noise.
 */

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationPermission(): NotificationPermission | 'unsupported' {
  return notificationsSupported() ? Notification.permission : 'unsupported';
}

/** Ask the browser. Must be called from a click, or the browser refuses without asking. */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!notificationsSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/** Whether a notification would be shown now. Pure, so the rule can be tested. */
export function shouldNotify(o: { enabled: boolean; permission: string; hidden: boolean }): boolean {
  return o.enabled && o.permission === 'granted' && o.hidden;
}

/**
 * Show one, if the player asked for them and is not looking. `tag` replaces an earlier notification
 * about the same thing rather than stacking another beside it.
 */
export function notify(title: string, body: string, tag: string): void {
  if (!shouldNotify({ enabled: getSettings().notify, permission: notificationPermission(), hidden: document.hidden })) return;
  const options: NotificationOptions = { body, tag, icon: `${import.meta.env.BASE_URL}pwa-192x192.png` };
  // An installed app on Android can only show one through its service worker; a desktop tab can
  // show one directly. Try the worker first, and fall back.
  const direct = () => {
    try {
      new Notification(title, options);
    } catch {
      // Not allowed here either: nothing more to do.
    }
  };
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.ready.then((r) => r.showNotification(title, options)).catch(direct);
  } else {
    direct();
  }
}
