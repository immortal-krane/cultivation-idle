import { describe, expect, it } from 'vitest';
import { isSignInLink } from './supabase';

// A sign-in link can open anyone's account, so the game shows whose it is (security audit 2026-12-01).
describe('a page opened by a sign-in link', () => {
  it('is recognised from the tokens an email link or anyone else’s link carries', () => {
    expect(isSignInLink('#access_token=a&refresh_token=b&expires_in=3600&token_type=bearer', '')).toBe(true);
    expect(isSignInLink('#access_token=a&type=recovery', '')).toBe(true);
    expect(isSignInLink('', '?code=abc')).toBe(true);
    expect(isSignInLink('', '?token_hash=abc&type=email')).toBe(true);
  });

  it('is not an ordinary visit', () => {
    expect(isSignInLink('', '')).toBe(false);
    expect(isSignInLink('#settings', '?ref=discord')).toBe(false);
    expect(isSignInLink('', '?barcode=1')).toBe(false);
  });
});
