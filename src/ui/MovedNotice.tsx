import { useState } from 'react';
import { useSession } from './auth/useSession';
import { NEW_HOME, onOldAddress } from './movedHome';

const DISMISS_KEY = 'ascendant-dao:moved-notice:v1';

function dismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function MovedNotice({ compact = false }: { compact?: boolean }) {
  const snap = useSession();
  const [hidden, setHidden] = useState(dismissed);
  if (!onOldAddress(window.location.hostname) || hidden) return null;
  const hide = () => {
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Storage blocked: it simply shows again next time.
    }
    setHidden(true);
  };
  return (
    <section className={`panel moved-notice${compact ? ' compact' : ''}`} aria-label="The game has a new address">
      <div className="col stack-1">
        <strong className="gold">
          Ascendant Dao now lives at <a href={NEW_HOME}>ascendantdao.com</a>
        </strong>
        {!compact && (
          <span className="muted text-sm">
            {snap.mode === 'cloud'
              ? 'Sign in there and your cultivator follows you.'
              : 'A save made without an account stays in this browser. To move it, export it under Settings here, then import it there.'}
          </span>
        )}
      </div>
      <div className="row">
        <button type="button" className="primary small" onClick={() => window.location.assign(NEW_HOME)}>
          Go there
        </button>
        <button type="button" className="small" onClick={hide}>
          Stay here
        </button>
      </div>
    </section>
  );
}
