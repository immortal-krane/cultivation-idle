/** A worker that has finished installing, or null if it fails or takes too long. */
function installed(sw: ServiceWorker): Promise<ServiceWorker | null> {
  if (sw.state === 'installed') return Promise.resolve(sw);
  return new Promise((done) => {
    const timer = window.setTimeout(() => done(null), 15_000);
    sw.addEventListener('statechange', () => {
      if (sw.state === 'installed' || sw.state === 'redundant') {
        window.clearTimeout(timer);
        done(sw.state === 'installed' ? sw : null);
      }
    });
  });
}

/** Set when the game last let a new version take over by itself, so the page it reloads to does not try again. */
const AUTO_KEY = 'ascendant-dao:auto-update-at';
const AUTO_GAP_MS = 10 * 60 * 1000;

/** True at most once in ten minutes per tab. Without session storage there is no guard, so never. */
function mayUpdateByItself(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(AUTO_KEY) ?? 0) < AUTO_GAP_MS) return false;
    sessionStorage.setItem(AUTO_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

/**
 * Reload onto the newest version of the game. A plain reload is not enough: a new version waits
 * behind the one running until every tab of the game is closed, so "reload to update" kept the old
 * page, which could not open a save the phone had written (InvisibleOP, PC and phone, 2026-12-04).
 * This asks for the newest version, lets it take over, then reloads.
 *
 * `auto` is the menu taking a new version by itself (UpdateToast.tsx), which nobody asked for, so it
 * reloads only when a new version really takes over, and tries once. It used to reload whatever
 * happened, and a version Firefox left waiting reloaded the title screen every three seconds, for
 * good (Greenu, 2026-12-06). True when a new version was asked to take over.
 */
export async function reloadToNewest({ auto = false } = {}): Promise<boolean> {
  const reload = () => window.location.reload();
  // Nothing newer to move to: a pressed button still reloads, the menu by itself does not.
  const plain = () => {
    if (!auto) reload();
    return !auto;
  };
  const reg = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  if (!reg) return plain();
  await reg.update().catch(() => undefined);
  const next = reg.waiting ?? (reg.installing ? await installed(reg.installing) : null);
  if (!next) return plain();
  if (auto && !mayUpdateByItself()) return false;
  navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
  // If the new version never takes over, a button the player pressed reloads anyway rather than do nothing.
  if (!auto) window.setTimeout(reload, 5000);
  next.postMessage({ type: 'SKIP_WAITING' });
  return true;
}
