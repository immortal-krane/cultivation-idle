import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { loadTurnstile, TURNSTILE_SITE_KEY, type TurnstileApi } from '../../platform/turnstile';

/** What the form can do with the check: each token is good for one try, so it asks for a new one. */
export interface HumanCheckHandle {
  reset(): void;
}

/**
 * Cloudflare Turnstile on the account forms (platform/turnstile.ts). Most people never see a puzzle:
 * it passes on its own and hands the form a token. Renders nothing when no site key is set.
 */
export const HumanCheck = forwardRef<HumanCheckHandle, { onToken: (token: string | null) => void }>(function HumanCheck({ onToken }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const api = useRef<TurnstileApi | null>(null);
  const widget = useRef<string | null>(null);
  const tokenFn = useRef(onToken);
  tokenFn.current = onToken;
  const [failed, setFailed] = useState(false);

  useImperativeHandle(ref, () => ({
    reset() {
      tokenFn.current(null);
      if (api.current && widget.current) api.current.reset(widget.current);
    },
  }));

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let gone = false;
    loadTurnstile()
      .then((t) => {
        if (gone || !box.current) return;
        api.current = t;
        widget.current = t.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          size: 'flexible',
          theme: 'auto',
          callback: (token: string) => tokenFn.current(token),
          'expired-callback': () => tokenFn.current(null),
          'error-callback': () => {
            tokenFn.current(null);
            return true;
          },
        });
      })
      .catch(() => !gone && setFailed(true));
    return () => {
      gone = true;
      if (api.current && widget.current) api.current.remove(widget.current);
      widget.current = null;
      tokenFn.current(null);
    };
  }, []);

  if (!TURNSTILE_SITE_KEY) return null;
  return (
    <div className="col auth-human">
      <div ref={box} />
      {failed && (
        <span className="danger-text text-sm" role="alert">
          The check that you are a person could not load. A blocker may be stopping challenges.cloudflare.com. Allow it, or reload the page.
        </span>
      )}
    </div>
  );
});
