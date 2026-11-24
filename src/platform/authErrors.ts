/**
 * What to tell a player when an account action fails, and what to offer them next.
 *
 * The sign-in screen used to show Supabase's own message. On 2026-10-01 a player on a phone made
 * an account, opened the confirmation link on another device, came back, and pressed "Create
 * account" thirty-three more times: each time Supabase answered that the email was taken, and
 * nothing said "so sign in instead". Each failure now says what happened in plain words, and
 * offers the one thing that would get the player in.
 */

/** A failed account action, as the session hands it on (platform/session.ts). */
export interface AuthFailure {
  message: string;
  code?: string;
  status?: number;
  /** Why a password was refused: 'length', 'characters' or 'pwned'. */
  reasons?: string[];
}

/** The next step a failure offers, as a button under the message. */
export type AuthNextStep = 'signIn' | 'reset' | 'resend';

export interface AuthAdvice {
  text: string;
  next?: AuthNextStep;
}

const PASSWORD_REASONS: Record<string, string> = {
  length: 'it is too short',
  characters: 'it needs a lower-case letter, a capital, a number and a symbol',
  pwned: 'it has turned up in a data breach somewhere, so it is among the first passwords anyone tries',
};

export function explainAuthError(f: AuthFailure): AuthAdvice {
  const code = f.code ?? '';
  if (code === 'user_already_exists' || code === 'email_exists' || /already registered/i.test(f.message)) {
    return { text: 'That email already has an account. Sign in with it instead, or reset the password if you have lost it.', next: 'signIn' };
  }
  if (code === 'email_not_confirmed' || /not confirmed/i.test(f.message)) {
    return { text: 'This account has not been confirmed yet. Open the link in the email we sent you, then sign in.', next: 'resend' };
  }
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(f.message)) {
    return { text: 'That email and password do not match. Check the password for a typo, or set a new one.', next: 'reset' };
  }
  if (code === 'weak_password') {
    const why = (f.reasons ?? []).map((r) => PASSWORD_REASONS[r]).filter(Boolean);
    return { text: why.length ? `That password is not accepted: ${why.join(', and ')}.` : 'That password is not accepted. Try a longer one, with a mix of characters.' };
  }
  if (f.status === 429 || code.startsWith('over_') || /rate limit/i.test(f.message)) {
    return { text: 'Too many attempts just now. Wait a few minutes and try again.' };
  }
  if (code === 'email_address_invalid' || /invalid format|email address .* is invalid/i.test(f.message)) {
    return { text: 'That email address does not look right. Check it for a typo.' };
  }
  if (code === 'email_address_not_authorized') {
    return { text: 'The game cannot send email to that address yet. Please try again later, or play on this device for now.' };
  }
  // The human check (platform/turnstile.ts) was missing, used up or refused by Supabase.
  if (code === 'captcha_failed' || /captcha/i.test(f.message)) {
    return { text: 'The check that you are a person did not go through. Wait for it to finish again, then try once more.' };
  }
  if (code === 'signup_disabled') {
    return { text: 'New accounts are closed for the moment. You can still play on this device.' };
  }
  if (code === 'same_password') {
    return { text: 'That is the password you already have. Choose a different one.' };
  }
  return { text: f.message || 'Something went wrong. Please try again.' };
}
