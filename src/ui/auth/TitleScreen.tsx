import { useEffect, useState } from 'react';
import { LEGAL_SECTIONS, OPERATOR, isPlaceholder, type LegalSection } from '../../data/legal';
import { DISCORD_INVITE } from '../../data/links';
import { realmStageName } from '../../data/realms';
import { maxSlots, type SaveMeta } from '../../platform/cloudSaves';
import { DEVICE_SAVE_KEY, deviceClaimedBy, deviceSave, guestSave, session, type SessionSnapshot } from '../../platform/session';
import { saveToStorage } from '../../engine/save';
import { EarlierCopies, ExportTools, ImportTools, SaveCard, type SaveTarget } from '../saves/SaveTools';
import { summarize } from '../../platform/savePreview';
import { useSettings } from '../../platform/settings';
import { localMeta } from '../../platform/cloudSaves';
import { ConfirmButton, Modal } from '../components';
import { RealmEmblem, Wordmark } from '../art/Art';
import { DeviceSettingsFields } from '../DeviceSettingsFields';
import { LegalBody } from '../pages/LegalPage';
import { UpdatesSection } from '../pages/SettingsPage';
import { updateUnread } from '../updatesSeen';
import { InstallButton } from '../pwa/InstallButton';
import { useSession } from './useSession';
import { MovedNotice } from '../MovedNotice';
import { RankedCountdown } from './RankedCountdown';

/**
 * The main menu (roadmap stage 37).
 *
 * The game opens here every time, and Return to main menu comes back here without signing out. It
 * used to show once and then step aside, so a returning player opened straight onto the sign-in
 * form or the roster: the account screens were the front door. Now they are one door among several.
 *
 * It does no work of its own. The session goes on resolving behind it (signing in, listing the
 * roster), so by the time anyone has read the menu and clicked, Continue is usually ready.
 */

/** What Continue does from here, said before it is pressed. */
interface ContinueTarget {
  label: string;
  /** The cultivator it opens, when the menu can know it. */
  meta: SaveMeta | null;
  /** Where that cultivator is kept, in words. */
  where: string | null;
  note: string | null;
  ready: boolean;
  go: () => void;
}

function lastPlayed(at: number): string {
  const days = Math.floor((Date.now() - at) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(at).toLocaleDateString();
}

function continueTarget(snap: SessionSnapshot): ContinueTarget {
  const enter = (then?: () => void) => () => {
    session.closeMenu();
    then?.();
  };
  const waiting: ContinueTarget = { label: 'Continue', meta: null, where: null, note: 'Finding your cultivator…', ready: false, go: () => {} };
  switch (snap.status) {
    case 'loading':
    case 'resolving':
      return waiting;
    case 'roster': {
      // Signed in: the cultivator played last on the account, which the roster knows.
      const last = [...snap.roster].sort((a, b) => b.updatedAt - a.updatedAt)[0];
      if (!last) return { label: 'Begin your journey', meta: null, where: null, note: `Your first cultivator on ${snap.email ?? 'your account'}.`, ready: true, go: enter(() => void session.createCharacter()) };
      return { label: 'Continue', meta: last, where: last.localOnly ? 'On this device, not yet in your account' : 'In your account', note: null, ready: true, go: enter(() => void session.playSlot(last.slot)) };
    }
    case 'claim':
    case 'conflict':
    case 'elsewhere':
    case 'recovery':
      // Each of these has a question to answer first, on its own screen.
      return { label: 'Continue', meta: snap.claim, where: null, note: null, ready: true, go: enter() };
    case 'ready':
      return { label: 'Continue', meta: null, where: null, note: null, ready: true, go: enter() };
    case 'signedOut': {
      const claimedBy = snap.cloudConfigured ? deviceClaimedBy() : null;
      if (claimedBy) {
        // The device's cultivator went into an account: never open the stale copy left behind.
        return { label: 'Continue', meta: null, where: null, note: `Your cultivator is in the account ${claimedBy}. Sign in to carry on.`, ready: true, go: enter() };
      }
      const device = deviceSave();
      if (device) return { label: 'Continue', meta: localMeta(device), where: 'On this device', note: null, ready: true, go: enter(() => session.playLocally()) };
      return {
        label: 'Begin your journey',
        meta: null,
        where: null,
        note: snap.cloudConfigured ? 'Saved on this device. Make an account whenever you like to keep it online too.' : 'Saved on this device.',
        ready: true,
        go: enter(() => session.playLocally()),
      };
    }
  }
}

/** Open straight into the game once per page load, when the player asked for that in Settings. */
let autoTried = false;

export function TitleScreen() {
  const snap = useSession();
  const settings = useSettings();
  const [panel, setPanel] = useState<'settings' | 'about' | 'updates' | 'account' | 'saves' | 'guest' | null>(null);
  const [policy, setPolicy] = useState<LegalSection | null>(null);
  const [unread] = useState(updateUnread);
  const target = continueTarget(snap);
  const signedIn = snap.status === 'roster' && snap.email !== null;

  // Signed in by a link (an email's, or anyone's): the Account panel stays open until it is closed,
  // so the player sees whose account this is (security audit 2026-12-01).
  const shown = snap.linkSignIn && signedIn ? 'account' : panel;

  useEffect(() => {
    if (autoTried || !target.ready || snap.linkSignIn) return;
    autoTried = true;
    if (settings.skipMenu && target.meta) target.go();
  }, [target, settings.skipMenu, snap.linkSignIn]);

  return (
    <div className="title">
      <div className="title-inner backdrop-plate">
        <h1 className="title-lockup">
          <Wordmark size={112} />
        </h1>

        <p className="title-lede">Ten thousand years of cultivation, one breath at a time.</p>

        {target.meta && (
          <div className="title-continue" aria-live="polite">
            <RealmEmblem realm={target.meta.realm} size={40} />
            <div className="title-continue-text">
              <strong>{target.meta.name || 'Your cultivator'}</strong>
              <span className="text-sm muted">{realmStageName(target.meta.realm, target.meta.stage)}</span>
              <span className="text-xs faint">
                Last played {lastPlayed(target.meta.updatedAt)}
                {target.where && ` · ${target.where}`}
              </span>
            </div>
          </div>
        )}

        {/* A season counting down, or open now (web only: itch has no accounts). */}
        {snap.cloudConfigured && (
          <RankedCountdown signedIn={signedIn} onGo={() => (signedIn ? session.closeMenu() : snap.status === 'signedOut' ? session.closeMenu() : setPanel('account'))} />
        )}

        <nav className="title-menu" aria-label="Main menu">
          {/* Focused on arrival, so a returning player carries on with one key. */}
          <button className="primary title-action" disabled={!target.ready} onClick={target.go} autoFocus>
            {target.label}
          </button>
          {target.note && <span className="text-sm muted title-note">{target.note}</span>}
          {signedIn && snap.roster.length > 0 && snap.roster.length < maxSlots() && (
            <button className="title-action" onClick={() => {
              session.closeMenu();
              void session.createCharacter();
            }}>
              New cultivator
            </button>
          )}
          {/* Signed in, the account's roster; otherwise the one cultivator this device keeps. */}
          {(signedIn || snap.status === 'signedOut') && (
            <button className="title-action" onClick={() => (signedIn ? session.closeMenu() : setPanel('saves'))}>
              Cultivators &amp; saves
            </button>
          )}
          {/* A throwaway cultivator on this device, to try things without touching the account's own. */}
          {signedIn && (
            <button className="title-action" onClick={() => setPanel('guest')}>
              Guest cultivator
            </button>
          )}
          {snap.cloudConfigured && (
            <button
              className="title-action"
              onClick={() => (signedIn ? setPanel('account') : snap.status === 'signedOut' ? session.closeMenu() : setPanel('account'))}
            >
              Account
            </button>
          )}
          {/* The wiki ships with the web build only (vite.config.ts); itch has the game alone. */}
          {import.meta.env.MODE !== 'itch' && (
            <a className="title-action title-link" href="/wiki/getting-started/">
              Guide
            </a>
          )}
          <button className="title-action" onClick={() => setPanel('settings')}>
            Settings
          </button>
          <button className="title-action" onClick={() => setPanel('updates')}>
            Updates{unread && <span className="tag gold title-new">New</span>}
          </button>
          <button className="title-action" onClick={() => setPanel('about')}>
            About
          </button>
          {/* The community, on the itch build too: a new tab, so the game stays where it was. */}
          {DISCORD_INVITE && (
            <a className="title-action title-link" href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer">
              Join the Discord
            </a>
          )}
          <InstallButton />
        </nav>

        <MovedNotice compact />

        <div className="title-legal">
          {LEGAL_SECTIONS.map((sec) => (
            <button key={sec.id} type="button" className="link-button" onClick={() => setPolicy(sec.id)}>
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {shown === 'settings' && (
        <Modal title="Settings" onClose={() => setPanel(null)}>
          <div className="col">
            <div className="faint text-xs">Saved on this device. Sound starts after your first tap or click.</div>
            <DeviceSettingsFields />
          </div>
        </Modal>
      )}

      {shown === 'saves' && (
        <Modal title="Cultivators & saves" onClose={() => setPanel(null)}>
          <DeviceSaves />
        </Modal>
      )}

      {shown === 'guest' && (
        <Modal title="Guest cultivator" onClose={() => setPanel(null)}>
          <GuestCultivator onPlay={() => setPanel(null)} />
        </Modal>
      )}

      {shown === 'updates' && (
        <Modal title="Updates" onClose={() => setPanel(null)}>
          <UpdatesSection />
        </Modal>
      )}

      {shown === 'account' && (
        <Modal
          title="Account"
          onClose={() => {
            setPanel(null);
            session.seenLinkSignIn();
          }}
        >
          <div className="col">
            {snap.email ? (
              <>
                <div className="faint text-xs">Signed in as</div>
                <div style={{ wordBreak: 'break-all' }}>{snap.email}</div>
                {snap.linkSignIn && (
                  <div className="muted text-sm">You were signed in by a link. If this is not your account, sign out now.</div>
                )}
                <div className="muted text-sm">Your cultivators are kept in this account, on every device you sign in on.</div>
                <button className="danger" onClick={() => void session.signOut().then(() => setPanel(null))}>
                  Sign out
                </button>
              </>
            ) : (
              <div className="muted text-sm">Still checking your account…</div>
            )}
          </div>
        </Modal>
      )}

      {shown === 'about' && (
        <Modal title="About Ascendant Dao" onClose={() => setPanel(null)}>
          <div className="col about-body">
            <p>
              An idle xianxia cultivation game. Gather qi, temper the body, break through the realms, and see how far up the
              mountain one life gets you. It keeps running while you are away.
            </p>
            <p className="muted text-sm">
              Progress is saved on this device, and to your account as well if you make one, so a cultivator you began on a
              phone is waiting on a desktop.
            </p>
            <dl className="about-facts">
              <div>
                <dt>Version</dt>
                <dd>{__APP_VERSION__}</dd>
              </div>
              <div>
                <dt>Made by</dt>
                <dd>{isPlaceholder(OPERATOR.name) ? 'An independent developer' : OPERATOR.name}</dd>
              </div>
            </dl>
            <p className="faint text-xs">
              No advertising and no tracking. The optional Supporter Pack sells no power. The full terms are linked at the foot
              of the main menu.
            </p>
          </div>
        </Modal>
      )}

      {policy && (
        <Modal title={LEGAL_SECTIONS.find((sec) => sec.id === policy)!.label} onClose={() => setPolicy(null)}>
          <LegalBody section={policy} />
        </Modal>
      )}
    </div>
  );
}

/**
 * The cultivator this device keeps, from the main menu, with no game open (roadmap stage 37): save
 * it as a file, look at and restore its earlier copies, or bring a save in from another device.
 */
function DeviceSaves() {
  const [, setVersion] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const current = deviceSave();
  const claimedBy = deviceClaimedBy();
  const target: SaveTarget = {
    key: DEVICE_SAVE_KEY,
    current,
    replace: (state) => (saveToStorage({ ...state, lastUpdate: Date.now() }, DEVICE_SAVE_KEY) ? null : 'this device would not keep it'),
  };
  const say = (m: string) => {
    setMessage(m);
    setVersion((v) => v + 1);
  };
  return (
    <div className="col stack-3">
      {current ? <SaveCard summary={summarize(current)} label="On this device" /> : <span className="muted text-sm">No cultivator is kept on this device yet.</span>}
      {claimedBy && <span className="warning-text text-sm">This device's cultivator was brought into the account {claimedBy}. Sign in to play it there.</span>}
      {current && <ExportTools state={current} onMessage={setMessage} />}
      {current && <EarlierCopies target={target} onMessage={say} />}
      <ImportTools target={target} onMessage={say} />
      {message && (
        <span className="jade text-sm" role="status">
          {message}
        </span>
      )}
    </div>
  );
}

/**
 * A guest cultivator, signed in (a player's idea, Discord 2026-11-17): a throwaway cultivator kept on
 * this device alone, to try a path or a build without touching the account's own. It never goes to
 * the account, the ranking or anything online, and Start over lets it go for a fresh one.
 */
function GuestCultivator({ onPlay }: { onPlay: () => void }) {
  const [, setVersion] = useState(0);
  const guest = guestSave();
  const play = () => {
    onPlay();
    session.closeMenu();
    session.playGuest();
  };
  return (
    <div className="col stack-3">
      <span className="muted text-sm">
        A cultivator to try things with, kept on this device only. It is not in your account, never syncs, and takes
        no part in the ranking, gifts or anything online. Your account&apos;s cultivators are not touched. Main menu
        brings you back to them.
      </span>
      {guest ? <SaveCard summary={summarize(guest)} label="Guest, on this device" /> : <span className="faint text-sm">No guest yet.</span>}
      <div className="row wrap">
        <button className="primary" onClick={play}>
          {guest ? 'Play the guest' : 'Begin a guest'}
        </button>
        {guest && (
          <ConfirmButton
            className="danger"
            question="Let this guest cultivator go? It is kept nowhere else, so it cannot be brought back. Your account's cultivators are not touched."
            confirm="Let it go"
            onConfirm={() => {
              session.forgetGuest();
              setVersion((v) => v + 1);
            }}
          >
            Start over
          </ConfirmButton>
        )}
      </div>
    </div>
  );
}
