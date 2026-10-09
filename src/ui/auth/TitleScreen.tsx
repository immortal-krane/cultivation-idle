import { useState } from 'react';
import { LEGAL_SECTIONS, OPERATOR, isPlaceholder, type LegalSection } from '../../data/legal';
import { DISCORD_INVITE } from '../../data/links';
import { session } from '../../platform/session';
import { Modal } from '../components';
import { Wordmark } from '../art/Art';
import { DeviceSettingsFields } from '../DeviceSettingsFields';
import { LegalBody } from '../pages/LegalPage';
import { InstallButton } from '../pwa/InstallButton';
import { useSession } from './useSession';
import { MovedNotice } from '../MovedNotice';

/**
 * The front of the game.
 *
 * Every game opens on a title: a picture, a name, and a short list of the things you can do before
 * you are in. It exists to give the player a moment that is theirs — to turn the music down, read
 * the terms, install the thing — before the game starts asking them for an email address.
 *
 * It deliberately does no work. The session is already resolving behind it, so by the time anyone
 * has read the menu and clicked, signing in or listing the roster is usually instant.
 */
export function TitleScreen({ onEnter }: { onEnter: () => void }) {
  const snap = useSession();
  const [panel, setPanel] = useState<'settings' | 'about' | null>(null);
  const [policy, setPolicy] = useState<LegalSection | null>(null);

  // A player already signed in on this device is being let back in, not asked to arrive.
  const returning = snap.status === 'roster' || snap.status === 'ready' || snap.email !== null;

  return (
    <div className="title">
      <div className="title-inner backdrop-plate">
        <h1 className="title-lockup">
          <Wordmark size={112} />
        </h1>

        <p className="title-lede">Ten thousand years of cultivation, one breath at a time.</p>

        <nav className="title-menu" aria-label="Main menu">
          {snap.cloudConfigured ? (
            <button className="primary title-action" onClick={onEnter}>
              {returning ? 'Continue' : 'Enter the Path'}
            </button>
          ) : (
            // With no accounts configured there is only one way in, so there is only one button.
            // Offering "Enter the Path" as well would be two doors into the same room.
            <button
              className="primary title-action"
              onClick={() => {
                // Open the door first, or the loading frame this starts would be drawn behind it.
                onEnter();
                session.playLocally();
              }}
            >
              Play on this device
            </button>
          )}
          <button className="title-action" onClick={() => setPanel('settings')}>
            Settings
          </button>
          <button className="title-action" onClick={() => setPanel('about')}>
            About
          </button>
          {/* The wiki ships with the web build only (vite.config.ts); itch has the game alone. */}
          {import.meta.env.MODE !== 'itch' && (
            <a className="title-action title-link" href="/wiki/getting-started/">
              Beginner’s guide
            </a>
          )}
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

      {panel === 'settings' && (
        <Modal title="Settings" onClose={() => setPanel(null)}>
          <div className="col">
            <div className="faint text-xs">Saved on this device. Sound starts after your first tap or click.</div>
            <DeviceSettingsFields />
          </div>
        </Modal>
      )}

      {panel === 'about' && (
        <Modal title="About Ascendant Dao" onClose={() => setPanel(null)}>
          <div className="col about-body">
            <p>
              An idle xianxia cultivation game. Gather qi, temper the body, break through the realms, and see how far up the
              mountain one life gets you. It keeps running while you are away.
            </p>
            <p className="muted text-sm">
              Progress is saved on this device, and to your account as well if you make one — so a cultivator you began on a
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
              No advertising, no tracking, and nothing to buy. The full terms are linked at the foot of the title screen.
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
