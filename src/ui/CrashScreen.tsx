import { Component, type ErrorInfo, type ReactNode } from 'react';
import './auth/auth.css';

/**
 * What the player sees when something breaks, instead of nothing.
 *
 * Before this there was no error boundary at all: any error while drawing a page took the whole
 * tree down and left the dark background, and players reported "the site is just black" with no
 * way to say what had happened. Now the page says something went wrong, keeps the save untouched,
 * offers a reload, and shows the error so it can be sent to the Discord.
 *
 * One kind of error is not a bug at all: a tab still running the version before a release asks for
 * a piece of it (walk mode is downloaded only when somebody walks) that the release replaced. The
 * answer to that is the new version, so it reloads once by itself (`reloadForNewVersion`).
 */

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

interface State {
  error: Error | null;
}

export class CrashScreen extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Ascendant Dao stopped drawing:', error, info.componentStack);
    if (isStaleChunk(error)) reloadForNewVersion();
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const stale = isStaleChunk(error);
    const detail = `${error.name}: ${error.message}`;
    return (
      <div className="auth">
        <div className="auth-card panel col" role="alert">
          <h2>{stale ? 'A new version is here' : 'Something went wrong'}</h2>
          <div className="muted">
            {stale
              ? 'The game was updated while this page was open. Reload to play the new version.'
              : 'The game hit an error and stopped drawing. Your progress is saved. Reloading usually brings it back.'}
          </div>
          {!stale && (
            <div className="col stack-1">
              <span className="faint text-xs">If it keeps happening, please send this to the Discord:</span>
              <code className="text-xs" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {detail}
              </code>
            </div>
          )}
          <div className="row wrap">
            <button className="primary" onClick={() => window.location.reload()}>
              Reload
            </button>
            {!stale && (
              <button onClick={() => void navigator.clipboard?.writeText(`${detail}\n${error.stack ?? ''}`).catch(() => undefined)}>
                Copy the error
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
