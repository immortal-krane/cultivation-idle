import { registerSW } from 'virtual:pwa-register';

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
