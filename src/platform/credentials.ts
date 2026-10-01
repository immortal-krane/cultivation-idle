/**
 * What a password has to be, and how often somebody may guess one.
 *
 * Both of these are client-side, and it matters to be honest about what that is worth.
 *
 * The strength check is a USER-EXPERIENCE control, not a security boundary. It stops somebody
 * choosing "password1" for an account that holds three hundred hours of cultivation; it stops
 * nothing at all for an attacker, who never loads this code. The boundary that matters is
 * Supabase's own password policy, set in the dashboard, which is applied on the server.
 *
 * The throttle is the same kind of thing. A script pointed at the Supabase auth endpoint does not
 * go through this file. What this does is stop a real person hammering Sign In on a bad password
 * and firing twenty requests into a server-side rate limiter that will then lock them out for
 * longer than the pause here would have. The real protection is Supabase's rate limits, which are
 * also a dashboard setting.
 *
 * Neither is security theatre as long as nobody mistakes it for the wall. It is the doormat.
 */

export const MIN_PASSWORD = 10;

/** Passwords that appear at the top of every breach corpus. Short list on purpose: it is a nudge. */
const OBVIOUS = new Set([
  'password', 'password1', 'password123', '12345678', '123456789', '1234567890',
  'qwertyuiop', 'letmein', 'iloveyou', 'admin123', 'welcome1', 'abc12345',
  'cultivation', 'ascendantdao', 'dragon123', 'monkey123', 'football',
]);

export type Strength = 'too short' | 'weak' | 'fair' | 'strong';

export interface PasswordVerdict {
  strength: Strength;
  /** True when the account may be created with this. */
  acceptable: boolean;
  /** What to tell the person, or null when there is nothing to say. */
  advice: string | null;
  /** 0–4, for the meter. */
  score: number;
}

const CLASSES = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/];

/**
 * The kinds of character the account server insists on, one of each (SECURITY.md, "Password
 * settings": lowercase, uppercase, digits and symbols). The server decides, so the form asks for the
 * same four before it sends anything: on 2026-10-01 a player's password was called Strong here and
 * refused there thirty-five times, with Supabase's list of every allowed symbol as the only
 * explanation. The symbols are exactly the server's list; a space or a £ does not count there.
 */
export const REQUIRED_KINDS: { label: string; test: RegExp }[] = [
  { label: 'a lower-case letter', test: /[a-z]/ },
  { label: 'a capital letter', test: /[A-Z]/ },
  { label: 'a number', test: /[0-9]/ },
  { label: 'a symbol such as ! ? # or -', test: /[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/ },
];

/** The required kinds this password still lacks, in the order they are listed. */
export function missingKinds(pw: string): string[] {
  return REQUIRED_KINDS.filter((k) => !k.test.test(pw)).map((k) => k.label);
}

function listed(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Three or more of the same character, or a straight run like "abcd" or "4321". */
function hasRun(pw: string): boolean {
  const lower = pw.toLowerCase();
  for (let i = 2; i < lower.length; i++) {
    const [a, b, c] = [lower.charCodeAt(i - 2), lower.charCodeAt(i - 1), lower.charCodeAt(i)];
    if (a === b && b === c) return true;
    if (b - a === 1 && c - b === 1) return true;
    if (a - b === 1 && b - c === 1) return true;
  }
  return false;
}

/**
 * Judge a password. Length carries most of the score, because in practice it carries most of the
 * entropy; but nothing is acceptable that the account server would refuse, so one of each required
 * kind of character comes first (REQUIRED_KINDS).
 */
export function judgePassword(pw: string, email = ''): PasswordVerdict {
  if (pw.length < MIN_PASSWORD) {
    return {
      strength: 'too short',
      acceptable: false,
      score: 0,
      advice: `At least ${MIN_PASSWORD} characters. A short sentence you will remember works well, with a capital, a number and a symbol in it.`,
    };
  }

  const missing = missingKinds(pw);
  if (missing.length) {
    return { strength: 'weak', acceptable: false, score: 1, advice: `Add ${listed(missing)}: the account server asks for one of each.` };
  }

  const stripped = pw.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (OBVIOUS.has(stripped)) {
    return { strength: 'weak', acceptable: false, score: 0, advice: 'That is one of the first passwords anyone tries.' };
  }

  const local = email.split('@')[0]?.toLowerCase() ?? '';
  if (local.length >= 4 && stripped.includes(local)) {
    return { strength: 'weak', acceptable: false, score: 1, advice: 'Your password should not contain your email address.' };
  }

  // Length carries most of the weight, because in practice it carries most of the entropy.
  let score = 1;
  if (pw.length >= 12) score++;
  if (pw.length >= 16) score++;
  const classes = CLASSES.filter((re) => re.test(pw)).length;
  if (classes >= 3) score++;
  if (hasRun(pw)) score--;

  score = Math.max(0, Math.min(4, score));
  if (score <= 1) {
    return { strength: 'weak', acceptable: false, score, advice: 'Too predictable. Make it longer, or mix in another kind of character.' };
  }
  if (score === 2) {
    return { strength: 'fair', acceptable: true, score, advice: 'Fair. A few more characters would make it much harder to guess.' };
  }
  return { strength: 'strong', acceptable: true, score, advice: null };
}

// ── Throttling the sign-in form ──────────────────────────────────────

/** Attempts allowed before the form makes you wait. */
export const ATTEMPT_LIMIT = 5;
/** How long the pause is once you have used them up. */
export const LOCKOUT_MS = 60_000;
/** Failures older than this are forgotten, so an occasional typo never accumulates. */
export const ATTEMPT_WINDOW_MS = 15 * 60_000;

export interface ThrottleState {
  failures: number[];
}

export function newThrottle(): ThrottleState {
  return { failures: [] };
}

/** Milliseconds you must wait before trying again, or 0 when the form is open. */
export function retryAfterMs(state: ThrottleState, now: number): number {
  const recent = state.failures.filter((t) => now - t < ATTEMPT_WINDOW_MS);
  if (recent.length < ATTEMPT_LIMIT) return 0;
  const newest = recent[recent.length - 1];
  return Math.max(0, LOCKOUT_MS - (now - newest));
}

/** Record a failed sign-in. Only failures count: getting it right is not suspicious. */
export function noteFailure(state: ThrottleState, now: number): ThrottleState {
  return { failures: [...state.failures.filter((t) => now - t < ATTEMPT_WINDOW_MS), now] };
}

/** A success clears the slate. */
export function noteSuccess(): ThrottleState {
  return newThrottle();
}
