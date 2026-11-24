/**
 * The human check on the account forms (Cloudflare Turnstile), added 2026-11-24 after 28 throwaway
 * accounts were made in half an hour.
 *
 * Only the SITE key lives in the game: it is public by design. The SECRET key goes only into
 * Supabase (Authentication → Attack Protection → CAPTCHA), which checks every token the forms send.
 * Unset, no check is shown and the forms work as before, so the order is: build and deploy with the
 * site key, then switch the check on in Supabase.
 *
 * Cloudflare's script is loaded only when an account form is on screen, never for a player who
 * plays on their device or as a guest. The site's security policy lets it in from that one address
 * (public/_headers).
 */

export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || null;

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export interface TurnstileApi {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

/** Load Cloudflare's script once, the first time a form asks for it. */
export function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT_URL;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile missing')));
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error('turnstile blocked'));
    };
    document.head.appendChild(s);
  });
  return loading;
}
