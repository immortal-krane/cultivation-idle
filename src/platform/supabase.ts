import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { localClockFetch } from './localClockFetch';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** True when the Supabase project URL and public (anon) key are provided via .env.local. */
export const cloudConfigured = Boolean(url && anonKey);

/**
 * The page opened on a link that signs in (an email's confirmation or reset link, or anyone's link
 * carrying tokens). Read before the client below takes the tokens out of the address. A link can
 * sign this browser into any account, so the game then shows which one (security audit 2026-12-01).
 */
export function isSignInLink(hash: string, search: string): boolean {
  return /(^|[#?&])(access_token|refresh_token|code|token_hash)=/.test(hash + search);
}
export const openedBySignInLink = typeof window !== 'undefined' && isSignInLink(window.location.hash, window.location.search);

export const supabase: SupabaseClient | null = cloudConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'ascendant-dao-auth',
      },
      // A device clock that runs fast must not make every sign-in token look spent (localClockFetch.ts).
      global: { fetch: localClockFetch },
    })
  : null;

/**
 * A fresh sign-in for one the account turned away (a device that slept past its hour, or whose
 * renewal was missed): whether one came. Only when this fails is the sign-in really lost.
 */
export async function renewSignIn(): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.auth.refreshSession();
    return !error;
  } catch {
    return false;
  }
}
