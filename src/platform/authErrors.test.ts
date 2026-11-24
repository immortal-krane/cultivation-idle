import { describe, expect, it } from 'vitest';
import { explainAuthError } from './authErrors';

// What a player is told when an account action fails (platform/authErrors.ts). On 2026-10-01 a
// player pressed "Create account" thirty-three times on an email that already had one, because the
// screen only repeated Supabase's message and never said to sign in instead.

describe('what a failed account action tells the player', () => {
  it('sends an email that already has an account to sign in', () => {
    expect(explainAuthError({ message: 'User already registered', code: 'user_already_exists', status: 422 })).toMatchObject({ next: 'signIn' });
    // Older servers say it only in words.
    expect(explainAuthError({ message: 'User already registered', status: 422 }).next).toBe('signIn');
  });

  it('offers to send the confirmation again when the account is not confirmed', () => {
    expect(explainAuthError({ message: 'Email not confirmed', code: 'email_not_confirmed', status: 400 }).next).toBe('resend');
  });

  it('offers a new password when the email and password do not match', () => {
    expect(explainAuthError({ message: 'Invalid login credentials', code: 'invalid_credentials', status: 400 }).next).toBe('reset');
  });

  it('says why a password was refused, in words', () => {
    const advice = explainAuthError({ message: 'Password should contain…', code: 'weak_password', status: 422, reasons: ['characters'] });
    expect(advice.text).toContain('capital');
    expect(advice.next).toBeUndefined();
  });

  it('asks the player to wait, not to read a rate limit', () => {
    expect(explainAuthError({ message: 'email rate limit exceeded', code: 'over_email_send_rate_limit', status: 429 }).text).toMatch(/wait a few minutes/i);
    expect(explainAuthError({ message: 'Too many requests', status: 429 }).text).toMatch(/wait a few minutes/i);
  });

  it('never shows a code, and falls back to the message for anything unknown', () => {
    for (const code of ['user_already_exists', 'email_not_confirmed', 'invalid_credentials', 'weak_password', 'over_request_rate_limit', 'email_address_invalid']) {
      expect(explainAuthError({ message: 'x', code }).text).not.toContain(code);
    }
    expect(explainAuthError({ message: 'Something odd happened', code: 'unexpected_failure' }).text).toBe('Something odd happened');
  });

  it('says the human check did not go through, in plain words (platform/turnstile.ts)', () => {
    const advice = explainAuthError({ message: 'captcha protection: request disallowed (no captcha response)', code: 'captcha_failed', status: 400 });
    expect(advice.text).toMatch(/check that you are a person/);
    expect(advice.text).not.toMatch(/captcha/i);
  });
});
