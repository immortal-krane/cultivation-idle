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

/**
 * Reload onto the newest version of the game. A plain reload is not enough: a new version waits
 * behind the one running until every tab of the game is closed, so "reload to update" kept the old
 * page, which could not open a save the phone had written (InvisibleOP, PC and phone, 2026-12-04).
 * This asks for the newest version, lets it take over, then reloads.
 */
export async function reloadToNewest(): Promise<void> {
  const reload = () => window.location.reload();
  const reg = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  if (!reg) return reload();
  await reg.update().catch(() => undefined);
  const next = reg.waiting ?? (reg.installing ? await installed(reg.installing) : null);
  if (!next) return reload();
  navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
  // If the new version never takes over, reload anyway rather than leave the button doing nothing.
  window.setTimeout(reload, 5000);
  next.postMessage({ type: 'SKIP_WAITING' });
}
