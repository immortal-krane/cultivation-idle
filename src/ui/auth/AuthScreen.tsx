import { useRef, useState, type FormEvent } from 'react';
import { LEGAL_SECTIONS, type LegalSection } from '../../data/legal';
import { LegalBody } from '../pages/LegalPage';
import { Modal } from '../components';
import { REALMS } from '../../data/realms';
import { explainAuthError, type AuthAdvice } from '../../platform/authErrors';
import { deviceClaimedBy, session } from '../../platform/session';
import { Wordmark } from '../art/Art';
import { duration } from '../format';
import { InstallButton } from '../pwa/InstallButton';
import { useSession } from './useSession';
import { HumanCheck, type HumanCheckHandle } from './HumanCheck';
import { TURNSTILE_SITE_KEY } from '../../platform/turnstile';
import { lifeWarning, type CopyDetail } from '../../platform/conflictDetail';
import { playedAgo, savedStamp } from '../saves/saveIdentity'; // the Foundations audit, 8 Dec 2026
import './auth.css';

type Tab = 'signIn' | 'signUp' | 'reset';

import {
  judgePassword,
  MIN_PASSWORD,
  newThrottle,
  noteFailure,
  noteSuccess,
  REQUIRED_KINDS,
  retryAfterMs,
  type ThrottleState,
} from '../../platform/credentials';

const NEXT_STEP_LABEL: Record<NonNullable<AuthAdvice['next']>, string> = {
  signIn: 'Sign in instead',
  reset: 'Forgot your password? Set a new one',
  resend: 'Send the confirmation email again',
};

export function AuthScreen() {
  const snap = useSession();
  const [tab, setTab] = useState<Tab>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [policy, setPolicy] = useState<LegalSection | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthAdvice | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Held in component state rather than storage on purpose: this is a courtesy to a person who has
  // mistyped their password, not a lock. Anything that pretends to be a lock here is a lie, because
  // the attacker never loads this page. See platform/credentials.ts.
  const [throttle, setThrottle] = useState<ThrottleState>(newThrottle);
  // The human check (platform/turnstile.ts). Each token is good for one try, so every attempt asks for a fresh one.
  const [captcha, setCaptcha] = useState<string | null>(null);
  const human = useRef<HumanCheckHandle>(null);
  const needsHuman = TURNSTILE_SITE_KEY !== null;
  const humanFirst = () => say('Please wait for the check that you are a person to finish, just above the button.');

  const verdict = judgePassword(password, email);

  const switchTab = (t: Tab) => {
    setTab(t);
    setError(null);
    setNotice(null);
  };

  /** A message the screen itself gives (a mismatch, a missing tick), with no next step. */
  const say = (text: string) => setError({ text });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const wait = retryAfterMs(throttle, Date.now());
    if (tab === 'signIn' && wait > 0) {
      return say(`Too many attempts. Try again in ${Math.ceil(wait / 1000)} seconds.`);
    }
    if (tab === 'signUp' && !verdict.acceptable) return say(verdict.advice ?? 'Choose a stronger password.');
    if (tab === 'signUp' && password !== confirm) return say('Passwords do not match.');
    if (tab === 'signUp' && !agreed) return say('Please agree to the terms and the privacy policy before creating an account.');
    if (needsHuman && !captcha) return humanFirst();
    const token = captcha ?? undefined;
    setBusy(true);
    try {
      if (tab === 'signIn') {
        const err = await session.signIn(email.trim(), password, token);
        if (err) {
          setThrottle((t) => noteFailure(t, Date.now()));
          setError(explainAuthError(err));
        } else {
          setThrottle(noteSuccess());
        }
      } else if (tab === 'signUp') {
        const res = await session.signUp(email.trim(), password, token);
        if (res.error) setError(explainAuthError(res.error));
        else if (res.needsConfirmation) {
          // The account exists from here on, so the screen stops offering to make it. The next
          // thing to do is sign in, once the link is clicked, so that is where it waits.
          setTab('signIn');
          setConfirm('');
          setNotice(`Account created. We sent a confirmation link to ${email.trim()}. Open it (on any device), then sign in here.`);
        }
      } else {
        const err = await session.requestPasswordReset(email.trim(), token);
        if (err) setError(explainAuthError(err));
        else setNotice('If that email has an account, a password reset link is on its way.');
      }
    } finally {
      setBusy(false);
      human.current?.reset();
    }
  };

  /** The button under a failure: the one step that would get the player in. */
  const takeStep = async (next: NonNullable<AuthAdvice['next']>) => {
    if (next === 'signIn') return switchTab('signIn');
    if (next === 'reset') return switchTab('reset');
    if (needsHuman && !captcha) return humanFirst();
    const token = captcha ?? undefined;
    setBusy(true);
    try {
      const err = await session.resendConfirmation(email.trim(), token);
      setError(err ? explainAuthError(err) : null);
      if (!err) setNotice(`Confirmation email sent again to ${email.trim()}. Check your spam folder too.`);
    } finally {
      setBusy(false);
      human.current?.reset();
    }
  };

  return (
    <div className="auth">
      <div className="auth-card panel">
        <h1 className="auth-title">
          <Wordmark size={76} />
        </h1>
        <p className="muted auth-lede">The road to immortality begins with a single breath.</p>

        {snap.status !== 'recovery' && (
          // The account forms are one door off the main menu, not the front of the game (stage 37).
          <div className="row wrap auth-back">
            <button type="button" className="link-button" onClick={() => session.showMenu()}>
              ← Main menu
            </button>
            {snap.cloudConfigured && !deviceClaimedBy() && (
              <button type="button" className="link-button" onClick={() => session.playLocally()}>
                Play on this device without an account
              </button>
            )}
          </div>
        )}
        {snap.status === 'recovery' ? (
          <NewPasswordForm />
        ) : !snap.cloudConfigured ? (
          <div className="col">
            <div className="warning-text">Cloud accounts are not set up yet.</div>
            <div className="muted text-sm">
              Follow <code>docs/SPEC.md ("Cloud accounts")</code> to connect a Supabase project, then restart the game. Until then you can play with a save stored on this
              device only.
            </div>
            <button className="primary" onClick={() => session.playLocally()}>
              Play on this device
            </button>
          </div>
        ) : (
          <>
            <div className="tabs">
              <button className={tab === 'signIn' ? 'active' : ''} onClick={() => switchTab('signIn')}>
                Sign in
              </button>
              <button className={tab === 'signUp' ? 'active' : ''} onClick={() => switchTab('signUp')}>
                Create account
              </button>
            </div>
            <form className="col" onSubmit={submit}>
              <label className="col auth-field">
                <span>Email</span>
                <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              {tab !== 'reset' && (
                <label className="col auth-field">
                  <span>Password</span>
                  <input
                    type="password"
                    autoComplete={tab === 'signUp' ? 'new-password' : 'current-password'}
                    required
                    minLength={tab === 'signUp' ? MIN_PASSWORD : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  {tab === 'signUp' && <PasswordKinds password={password} />}
                  {tab === 'signUp' && password.length > 0 && <StrengthMeter verdict={verdict} />}
                </label>
              )}
              {tab === 'signUp' && (
                <label className="col auth-field">
                  <span>Confirm password</span>
                  <input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                </label>
              )}
              {tab === 'signUp' && (
                <label className="row auth-consent">
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                  <span className="text-sm">
                    I have read and agree to the{' '}
                    <button type="button" className="link-button" onClick={() => setPolicy('terms')}>
                      terms
                    </button>{' '}
                    and the{' '}
                    <button type="button" className="link-button" onClick={() => setPolicy('privacy')}>
                      privacy policy
                    </button>
                    .
                  </span>
                </label>
              )}
              {error && (
                <div className="col auth-msg" role="alert">
                  <span className="danger-text">{error.text}</span>
                  {error.next && (
                    <button type="button" className="link-button auth-next" disabled={busy} onClick={() => void takeStep(error.next!)}>
                      {NEXT_STEP_LABEL[error.next]}
                    </button>
                  )}
                </div>
              )}
              {notice && <div className="jade auth-msg">{notice}</div>}
              <HumanCheck ref={human} onToken={setCaptcha} />
              <button className="primary" type="submit" disabled={busy}>
                {busy ? 'Please wait…' : tab === 'signIn' ? 'Sign in' : tab === 'signUp' ? 'Create account' : 'Send reset link'}
              </button>
            </form>
            {tab === 'signIn' && (
              <button className="link-button" onClick={() => switchTab('reset')}>
                Forgot your password?
              </button>
            )}
            {tab === 'reset' && (
              <button className="link-button" onClick={() => switchTab('signIn')}>
                Back to sign in
              </button>
            )}
          </>
        )}

        <div className="auth-footer col stack-2">
          <InstallButton />
          <div className="legal-links">
            {LEGAL_SECTIONS.map((sec) => (
              <button key={sec.id} type="button" className="link-button" onClick={() => setPolicy(sec.id)}>
                {sec.label}
              </button>
            ))}
          </div>
        </div>

        {policy && (
          <Modal title={LEGAL_SECTIONS.find((sec) => sec.id === policy)!.label} onClose={() => setPolicy(null)}>
            <LegalBody section={policy} />
          </Modal>
        )}
      </div>
    </div>
  );
}

function NewPasswordForm() {
  const snap = useSession();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A reset is a password being chosen, so it answers to the same rule as sign-up.
  const verdict = judgePassword(password);
  return (
    <form
      className="col"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!verdict.acceptable) return setError(verdict.advice ?? 'Choose a stronger password.');
        setBusy(true);
        const err = await session.updatePassword(password);
        setError(err ? explainAuthError(err).text : null);
        setBusy(false);
      }}
    >
      {/* Whose password this sets: the reset link may not be yours (security audit 2026-12-01). */}
      {snap.email && (
        <div>
          <div className="faint text-xs">Signed in as</div>
          <div style={{ wordBreak: 'break-all' }}>{snap.email}</div>
        </div>
      )}
      <div className="muted">Choose a new password.</div>
      <label className="col auth-field">
        <span>New password</span>
        <input type="password" autoComplete="new-password" required minLength={MIN_PASSWORD} value={password} onChange={(e) => setPassword(e.target.value)} />
        <PasswordKinds password={password} />
        {password.length > 0 && <StrengthMeter verdict={verdict} />}
      </label>
      {error && <div className="danger-text auth-msg">{error}</div>}
      <button className="primary" type="submit" disabled={busy}>
        Save password
      </button>
    </form>
  );
}



function SaveSummary({ label, meta, detail }: { label: string; meta: { name: string; realm: number; stage: number; playSec: number; updatedAt: number }; detail?: CopyDetail }) {
  return (
    <div className="card">
      <strong>{label}</strong>
      <div>{meta.name}</div>
      <div className="muted text-sm">
        {detail ? `Life ${detail.life}: ` : ''}
        {REALMS[meta.realm]?.name}, {REALMS[meta.realm]?.stageNames[meta.stage]}
      </div>
      {detail && (
        <div className="muted text-xs">
          {detail.imprints.toLocaleString('en')} imprints · {detail.perks} Imprint Tree perks · {detail.namedRoots} named roots · {detail.races} races ·{' '}
          {detail.achievements} achievements · {detail.codex} Codex items
        </div>
      )}
      <div className="faint text-xs">
        {/* The Foundations audit, 8 Dec 2026: how long ago, so the two copies are told apart at a glance. */}
        {duration(meta.playSec)} played · last played {playedAgo(meta.updatedAt, Date.now())} ({savedStamp(meta.updatedAt)})
      </div>
    </div>
  );
}

export function ConflictScreen() {
  const snap = useSession();
  const c = snap.conflict!;
  const warning = c.localDetail && c.cloudDetail ? lifeWarning(c.localDetail, c.cloudDetail) : null;
  return (
    <div className="auth">
      <div className="auth-card panel col">
        <h2>Two paths diverge</h2>
        <div className="muted">
          This cultivator was played here and on another device since they last synced. Choose which to keep; the other is kept on
          this device under Settings, Earlier copies, then replaced.
        </div>
        <div className="grid">
          <SaveSummary label="📱 This device" meta={c.local} detail={c.localDetail} />
          <SaveSummary label="☁️ Cloud" meta={c.cloud} detail={c.cloudDetail} />
        </div>
        {warning && <div className="warning-text text-sm">{warning}</div>}
        <div className="row wrap">
          <button className="primary" onClick={() => session.resolveConflict('local')}>
            Keep this device’s save
          </button>
          <button onClick={() => session.resolveConflict('cloud')}>Keep the cloud save</button>
        </div>
      </div>
    </div>
  );
}

/** This cultivator was opened in another tab of this browser, which plays it now (platform/session.ts). */
export function ElsewhereScreen() {
  return (
    <div className="auth">
      <div className="auth-card panel col">
        <h2>Open in another tab</h2>
        <div className="muted">
          This cultivator was opened in another tab, so this one saved and stepped aside. Two tabs playing one cultivator would each
          write over the other&rsquo;s progress.
        </div>
        <div className="row wrap">
          <button className="primary" onClick={() => session.playHere()}>
            Play here instead
          </button>
        </div>
      </div>
    </div>
  );
}

export function ClaimScreen() {
  const snap = useSession();
  return (
    <div className="auth">
      <div className="auth-card panel col">
        <h2>A cultivator awaits on this device</h2>
        <div className="muted">This device has a cultivator played without an account. Bring it into your account, to keep it online and on every device?</div>
        {/* Whose account it goes into: a sign-in link can open anyone's (security audit 2026-12-01). */}
        <div>
          <div className="faint text-xs">Signed in as</div>
          <div style={{ wordBreak: 'break-all' }}>{snap.email ?? 'your account'}</div>
        </div>
        <SaveSummary label="📱 Device save" meta={snap.claim!} />
        <div className="row wrap">
          <button className="primary" onClick={() => session.resolveClaim(true)}>
            Claim this cultivator
          </button>
          <button onClick={() => session.resolveClaim(false)}>Start fresh</button>
        </div>
      </div>
    </div>
  );
}

/**
 * What the account server asks of a password, ticked off as it is typed: before this the rules
 * were met only by finding them out, one refusal at a time. A tick and a word as well as a colour.
 */
function PasswordKinds({ password }: { password: string }) {
  const rules = [{ label: `${MIN_PASSWORD} characters or more`, ok: password.length >= MIN_PASSWORD }, ...REQUIRED_KINDS.map((k) => ({ label: k.label, ok: k.test.test(password) }))];
  return (
    <ul className="pw-kinds text-xs" aria-label="What your password needs">
      {rules.map((r) => (
        <li key={r.label} className={r.ok ? 'jade' : 'muted'}>
          <span aria-hidden="true">{r.ok ? '✓' : '○'}</span> {r.label}
          <span className="sr-only">{r.ok ? ', done' : ', still needed'}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * How strong the password is, said in words as well as in colour.
 *
 * The bar is decoration: `aria-hidden`, with the actual verdict in text beside it, because a
 * meter that only speaks in colour says nothing to a screen reader and nothing to the eight per
 * cent of men who would see those three bars as the same bar.
 */
function StrengthMeter({ verdict }: { verdict: ReturnType<typeof judgePassword> }) {
  const tone = verdict.acceptable ? (verdict.strength === 'strong' ? 'jade' : 'gold') : 'warning-text';
  return (
    <div className="col strength" style={{ gap: 4 }}>
      <div className="strength-track" aria-hidden="true">
        <div className={`strength-fill ${tone}`} style={{ transform: `scaleX(${verdict.score / 4})` }} />
      </div>
      <span className={`${tone} text-xs`} role="status">
        {verdict.strength[0].toUpperCase()}{verdict.strength.slice(1)}
        {verdict.advice ? `. ${verdict.advice}` : ''}
      </span>
    </div>
  );
}
