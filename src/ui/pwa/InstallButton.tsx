import { useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Captured at module load (imported from main.tsx) so the event is never missed.
let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    notify();
  });
}

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}

function isIOS(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

let version = 0;
listeners.add(() => version++);

function useInstallState() {
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => version,
  );
  return { canPrompt: !!deferred, installed: installed || isStandalone(), ios: isIOS() };
}

async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  await deferred.prompt();
  const { outcome } = await deferred.userChoice;
  deferred = null;
  notify();
  return outcome === 'accepted';
}

export function InstallButton() {
  const { canPrompt, installed, ios } = useInstallState();
  if (installed) return null;
  if (canPrompt) {
    return (
      <button className="small" onClick={() => void promptInstall()}>
        ⬇️ Install Ascendant Dao
      </button>
    );
  }
  if (ios) {
    return <span className="faint text-xs">To install: tap Share, then “Add to Home Screen”.</span>;
  }
  return null;
}
