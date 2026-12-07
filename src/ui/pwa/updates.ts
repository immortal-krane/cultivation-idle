import { registerSW } from 'virtual:pwa-register';
import { reloadToNewest } from './reloadToNewest';

/** How often an open game looks for a new version. */
const UPDATE_CHECK_MS = 60 * 60 * 1000;

let needRefresh = false;
let offlineReady = false;
const listeners = new Set<() => void>();
let version = 0;
const notify = () => {
  version++;
  listeners.forEach((fn) => fn());
};

export function registerUpdates(): void {
  // The new version takes over by itself (vite.config.ts, skipWaiting): a page that was running the
  // old one sees its worker change, and the prompt says a new version is ready.
  const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
  if (sw?.controller) {
    sw.addEventListener('controllerchange', () => {
      needRefresh = true;
      notify();
    });
  }
  registerSW({
    immediate: true,
    onNeedRefresh() {
      needRefresh = true;
      notify();
    },
    // The plugin reloads by itself when a new version takes over, which would pull an open game
    // out from under the player. The game says a new version is ready instead.
    onNeedReload() {
      needRefresh = true;
      notify();
    },
    onOfflineReady() {
      offlineReady = true;
      notify();
    },
    // A game left open for hours only looked for a new version when it was first opened, so a fix
    // shipped meanwhile never reached it (a player's Dao Confusion that would not count down, fixed
    // an hour before). It looks again every hour, and the update prompt appears when there is one.
    onRegisteredSW(_url, registration) {
      if (registration) setInterval(() => void registration.update(), UPDATE_CHECK_MS);
    },
  });
}

export const updateStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getVersion: () => version,
  get needRefresh() {
    return needRefresh;
  },
  get offlineReady() {
    return offlineReady;
  },
  dismiss() {
    needRefresh = false;
    offlineReady = false;
    notify();
  },
  async apply() {
    await reloadToNewest();
  },
  /** Out of the game: a new version takes over by itself, once, and never reloads to the same one. */
  async applyQuietly() {
    await reloadToNewest({ auto: true });
  },
};
