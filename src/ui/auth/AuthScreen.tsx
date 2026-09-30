import { useState, type FormEvent } from 'react';
import { LEGAL_SECTIONS, type LegalSection } from '../../data/legal';
import { LegalBody } from '../pages/LegalPage';
import { Modal } from '../components';
import { REALMS } from '../../data/realms';
import { session } from '../../platform/session';
import { Wordmark } from '../art/Art';
import { duration } from '../format';
import { InstallButton } from '../pwa/InstallButton';
import { useSession } from './useSession';
import './auth.css';

type Tab = 'signIn' | 'signUp' | 'reset';

import {
  judgePassword,
  MIN_PASSWORD,
  newThrottle,
  noteFailure,
  noteSuccess,
  retryAfterMs,
  type ThrottleState,
} from '../../platform/credentials';

export function AuthScreen() {
  const snap = useSession();
  const [tab, setTab] = useState<Tab>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [policy, setPolicy] = useState<LegalSection | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Held in component state rather than storage on purpose: this is a courtesy to a person who has
  // mistyped their password, not a lock. Anything that pretends to be a lock here is a lie, because
  // the attacker never loads this page. See platform/credentials.ts.
  const [throttle, setThrottle] = useState<ThrottleState>(newThrottle);

  const verdict = judgePassword(password, email);

  const switchTab = (t: Tab) => {
    setTab(t);
    setError(null);
    setNotice(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const wait = retryAfterMs(throttle, Date.now());
    if (tab === 'signIn' && wait > 0) {
      return setError(`Too many attempts. Try again in ${Math.ceil(wait / 1000)} seconds.`);
    }
    if (tab === 'signUp' && !verdict.acceptable) return setError(verdict.advice ?? 'Choose a stronger password.');
    if (tab === 'signUp' && password !== confirm) return setError('Passwords do not match.');
    if (tab === 'signUp' && !agreed) return setError('Please agree to the terms and the privacy policy before creating an account.');
    setBusy(true);
    try {
      if (tab === 'signIn') {
        const err = await session.signIn(email.trim(), password);
        if (err) {
          setThrottle((t) => noteFailure(t, Date.now()));
          setError(err);
        } else {
          setThrottle(noteSuccess());
        }
      } else if (tab === 'signUp') {
        const res = await session.signUp(email.trim(), password);
        if (res.error) setError(res.error);
        else if (res.needsConfirmation) setNotice('Account created. Check your email and click the confirmation link, then sign in.');
      } else {
        const err = await session.requestPasswordReset(email.trim());
        if (err) setError(err);
        else setNotice('If that email has an account, a password reset link is on its way.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-card panel">
        <h1 className="auth-title">
          <Wordmark size={76} />
        </h1>
        <p className="muted auth-lede">The road to immortality begins with a single breath.</p>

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
              {error && <div className="danger-text auth-msg">{error}</div>}
              {notice && <div className="jade auth-msg">{notice}</div>}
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
        setError(await session.updatePassword(password));
        setBusy(false);
      }}
    >
      <div className="muted">Choose a new password.</div>
      <label className="col auth-field">
        <span>New password</span>
        <input type="password" autoComplete="new-password" required minLength={MIN_PASSWORD} value={password} onChange={(e) => setPassword(e.target.value)} />
        {password.length > 0 && <StrengthMeter verdict={verdict} />}
      </label>
      {error && <div className="danger-text auth-msg">{error}</div>}
      <button className="primary" type="submit" disabled={busy}>
        Save password
      </button>
    </form>
  );
}



function SaveSummary({ label, meta }: { label: string; meta: { name: string; realm: number; stage: number; playSec: number; updatedAt: number } }) {
  return (
    <div className="card">
      <strong>{label}</strong>
      <div>{meta.name}</div>
      <div className="muted text-sm">
        {REALMS[meta.realm]?.name}, {REALMS[meta.realm]?.stageNames[meta.stage]}
      </div>
      <div className="faint text-xs">
        {duration(meta.playSec)} played · saved {new Date(meta.updatedAt).toLocaleString()}
      </div>
    </div>
  );
}

export function ConflictScreen() {
  const snap = useSession();
  const c = snap.conflict!;
  return (
    <div className="auth">
      <div className="auth-card panel col">
        <h2>Two paths diverge</h2>
        <div className="muted">This device and the cloud both hold progress the other doesn’t. Choose which cultivator to keep, the other will be replaced.</div>
        <div className="grid">
          <SaveSummary label="📱 This device" meta={c.local} />
          <SaveSummary label="☁️ Cloud" meta={c.cloud} />
        </div>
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

export function ClaimScreen() {
  const snap = useSession();
  return (
    <div className="auth">
      <div className="auth-card panel col">
        <h2>A cultivator awaits on this device</h2>
        <div className="muted">This device has a save from before you had an account. Bring it into your account?</div>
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
        <div className={`strength-fill ${tone}`} style={{ width: `${(verdict.score / 4) * 100}%` }} />
      </div>
      <span className={`${tone} text-xs`} role="status">
        {verdict.strength[0].toUpperCase()}{verdict.strength.slice(1)}
        {verdict.advice ? ` — ${verdict.advice}` : ''}
      </span>
    </div>
  );
}
