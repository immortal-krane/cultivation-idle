// A tab on the version before a release that asks for a piece the release replaced (walk mode is
// downloaded only when somebody walks). The answer is the new version: reload, once.

const RELOADED_KEY = 'ascendant-dao:reloaded-for-version';
const RELOAD_GAP_MS = 60_000;

/** A piece of an older version that is no longer on the server. */
export function isStaleChunk(error: unknown): boolean {
  const text = String((error as Error)?.message ?? error);
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to fetch dynamically|MIME type|ChunkLoadError|Loading chunk/i.test(text);
}

/** Reload to the new version, at most once a minute, so a real fault cannot loop. True if it did. */
export function reloadForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOADED_KEY) ?? 0);
    if (Date.now() - last < RELOAD_GAP_MS) return false;
    sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
  } catch {
    // Without session storage there is no guard against a loop, so do not reload by ourselves.
    return false;
  }
  window.location.reload();
  return true;
}
