import { registerSW } from 'virtual:pwa-register';

/** How often an open game looks for a new version. */
const UPDATE_CHECK_MS = 60 * 60 * 1000;

let needRefresh = false;
let offlineReady = false;
let update: ((reload?: boolean) => Promise<void>) | null = null;
const listeners = new Set<() => void>();
let version = 0;
const notify = () => {
  version++;
  listeners.forEach((fn) => fn());
};

export function registerUpdates(): void {
  update = registerSW({
    immediate: true,
    onNeedRefresh() {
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
    await update?.(true);
  },
};
