import { describe, expect, it } from 'vitest';
import {
  ATTEMPT_LIMIT,
  judgePassword,
  missingKinds,
  LOCKOUT_MS,
  MIN_PASSWORD,
  newThrottle,
  noteFailure,
  noteSuccess,
  retryAfterMs,
} from './credentials';

// These are user-experience controls rather than security boundaries — see the file they test. The
// rules worth holding are that they never accept something the account server would refuse, never
// accept something on the first page of a breach list, and say plainly what to change.

describe('judging a password', () => {
  it('refuses the ones everybody tries first', () => {
    for (const pw of ['password123', 'qwertyuiop', '1234567890', 'iloveyou12', 'AscendantDao']) {
      expect(judgePassword(pw).acceptable, `${pw} was accepted`).toBe(false);
    }
  });

  it('refuses a password that is the email with decoration', () => {
    // Every required kind is there, so it is the email that refuses it.
    const v = judgePassword('Keifergrainger1!', 'keifergrainger@example.com');
    expect(v.acceptable).toBe(false);
    expect(v.advice).toMatch(/email/i);
  });

  it('refuses anything too short, whatever else it does', () => {
    const v = judgePassword('aA1!bB2@');
    expect(v.strength).toBe('too short');
    expect(v.acceptable).toBe(false);
    expect('aA1!bB2@'.length).toBeLessThan(MIN_PASSWORD);
  });

  it('refuses what the account server would refuse, and says what to add', () => {
    // It used to call this Strong. The server asks for one of each kind (SECURITY.md), refused it,
    // and a player tried thirty-five times with nothing but Supabase's list of symbols to go on.
    const v = judgePassword('the bells still ring on the hour');
    expect(v.acceptable).toBe(false);
    expect(v.advice).toMatch(/capital/);
    expect(v.advice).toMatch(/number/);
    expect(v.advice).toMatch(/symbol/);
    expect(missingKinds('the bells still ring on the hour')).toHaveLength(3);
  });

  it('still lets length do the work once every kind is there', () => {
    const v = judgePassword('The bells still ring at 9!');
    expect(v.acceptable).toBe(true);
    expect(v.strength).toBe('strong');
  });

  it('counts only the symbols the server counts', () => {
    // A space and a pound sign are not on Supabase's list, so they do not make a password pass.
    expect(missingKinds('Plain words 9 £')).toEqual(['a symbol such as ! ? # or -']);
    expect(missingKinds('Plain words 9 #')).toEqual([]);
    // Supabase's list includes the backslash, so it counts here too.
    expect(missingKinds('Plain words 9 \\')).toEqual([]);
  });

  it('accepts a shorter mixed password, and says it could be better', () => {
    const v = judgePassword('Qi7-severs!');
    expect(v.acceptable).toBe(true);
    expect(['fair', 'strong']).toContain(v.strength);
  });

  it('marks down runs and repeats rather than waving them through on length', () => {
    const run = judgePassword('Abcdefghijk1!');
    const varied = judgePassword('Thornfield_gate7');
    expect(run.score).toBeLessThan(varied.score);
  });

  it('always gives advice when it refuses, and none when it is happy', () => {
    expect(judgePassword('short').advice).toBeTruthy();
    expect(judgePassword('password123').advice).toBeTruthy();
    expect(judgePassword('A quiet monk counts 9 stones!').advice).toBeNull();
  });

  it('scores between 0 and 4, always', () => {
    for (const pw of ['', 'a', 'aaaaaaaaaaaaaaaaaaaa', 'Zq9!Zq9!Zq9!Zq9!Zq9!', 'the bells still ring']) {
      const v = judgePassword(pw);
      expect(v.score).toBeGreaterThanOrEqual(0);
      expect(v.score).toBeLessThanOrEqual(4);
    }
  });
});

describe('throttling the sign-in form', () => {
  const T0 = 1_700_000_000_000;

  it('lets a few typos through without complaint', () => {
    let t = newThrottle();
    for (let i = 0; i < ATTEMPT_LIMIT - 1; i++) t = noteFailure(t, T0 + i * 1000);
    expect(retryAfterMs(t, T0 + 10_000)).toBe(0);
  });

  it('pauses once the attempts are used up', () => {
    let t = newThrottle();
    for (let i = 0; i < ATTEMPT_LIMIT; i++) t = noteFailure(t, T0 + i * 1000);
    const wait = retryAfterMs(t, T0 + ATTEMPT_LIMIT * 1000);
    expect(wait).toBeGreaterThan(0);
    expect(wait).toBeLessThanOrEqual(LOCKOUT_MS);
  });

  it('opens again once the pause is over', () => {
    let t = newThrottle();
    for (let i = 0; i < ATTEMPT_LIMIT; i++) t = noteFailure(t, T0);
    expect(retryAfterMs(t, T0 + LOCKOUT_MS + 1)).toBe(0);
  });

  it('forgets old failures, so one bad day does not follow you around', () => {
    let t = newThrottle();
    for (let i = 0; i < ATTEMPT_LIMIT; i++) t = noteFailure(t, T0);
    // An hour later those attempts are outside the window entirely.
    expect(retryAfterMs(t, T0 + 60 * 60_000)).toBe(0);
  });

  it('counts only failures, and a success clears the slate', () => {
    let t = newThrottle();
    for (let i = 0; i < ATTEMPT_LIMIT - 1; i++) t = noteFailure(t, T0);
    t = noteSuccess();
    expect(t.failures).toEqual([]);
    expect(retryAfterMs(t, T0)).toBe(0);
  });
});
