import { Component, type ErrorInfo, type ReactNode } from 'react';
import { session } from '../platform/session';
import './auth/auth.css';
import { isStaleChunk, reloadForNewVersion } from './staleChunk';

/**
 * What the player sees when something breaks, instead of nothing.
 *
 * Before this there was no error boundary at all: any error while drawing a page took the whole
 * tree down and left the dark background, and players reported "the site is just black" with no
 * way to say what had happened. Now the page says something went wrong, offers a reload, and shows
 * the error so it can be sent to the Discord.
 *
 * One kind of error is not a bug at all: a tab still running the version before a release asks for
 * a piece of it (walk mode is downloaded only when somebody walks) that the release replaced. The
 * answer to that is the new version, so it reloads once by itself (ui/staleChunk.ts).
 *
 * The save is told as it is (the interface review, 2026-11-24, finding 7): the game is saved once
 * more as the screen comes up, and the page says when the last save that went through was, or that
 * it did not, instead of promising it always. Copy says whether it copied, and when the browser will
 * not, the whole report is there to select.
 */

interface State {
  error: Error | null;
  /** The last save known to have gone through, and whether the one just tried failed. Null with no game. */
  save: { at: number | null; failed: boolean } | null;
  copy: 'idle' | 'copied' | 'failed';
}

/** Save the running game once more, and say how that went. Never throws: this is already the error screen. */
function saveOnceMore(): State['save'] {
  try {
    const game = session.getSnapshot().game;
    if (!game) return null;
    const ok = game.saveNow();
    return { at: game.lastSavedAt, failed: !ok && game.state.created };
  } catch {
    return null;
  }
}

const clock = (at: number) => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export class CrashScreen extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, save: null, copy: 'idle' };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Ascendant Dao stopped drawing:', error, info.componentStack);
    if (isStaleChunk(error)) {
      reloadForNewVersion();
      return;
    }
    this.setState({ save: saveOnceMore() });
  }

  private copy(report: string) {
    const clip = navigator.clipboard;
    if (!clip) return this.setState({ copy: 'failed' });
    clip.writeText(report).then(
      () => this.setState({ copy: 'copied' }),
      () => this.setState({ copy: 'failed' }),
    );
  }

  render() {
    const { error, save, copy } = this.state;
    if (!error) return this.props.children;
    const stale = isStaleChunk(error);
    const detail = `${error.name}: ${error.message}`;
    const report = `${detail}\n${error.stack ?? ''}`.trim();
    const saved = save?.failed ? (
      <span className="warning-text">
        Your progress could not be saved just now{save.at ? `; the last save that went through was at ${clock(save.at)}` : ''}. Reloading may lose what came after it.
      </span>
    ) : save?.at ? (
      `Your progress was saved at ${clock(save.at)}. Reloading usually brings it back.`
    ) : (
      'Reloading usually brings it back.'
    );
    return (
      <div className="auth">
        <div className="auth-card panel col" role="alert">
          <h2>{stale ? 'A new version is here' : 'Something went wrong'}</h2>
          <div className="muted">
            {stale ? (
              'The game was updated while this page was open. Reload to play the new version.'
            ) : (
              <>The game hit an error and stopped drawing. {saved}</>
            )}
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
            {!stale && <button onClick={() => this.copy(report)}>Copy the error report</button>}
            {copy === 'copied' && (
              <span className="jade text-sm" role="status">
                Copied.
              </span>
            )}
          </div>
          {copy === 'failed' && (
            <label className="col stack-1">
              <span className="text-sm" role="status">
                This browser would not copy it. Select the report and copy it from here:
              </span>
              <textarea readOnly rows={6} value={report} onFocus={(e) => e.currentTarget.select()} />
            </label>
          )}
        </div>
      </div>
    );
  }
}
