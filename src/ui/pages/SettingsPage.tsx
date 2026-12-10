import { BugReportButton } from '../BugReport';
import { SupporterSection } from '../SupporterSection';
import { isSupporter } from '../../engine/supporter';
import { DISCORD_INVITE } from '../../data/links';
import { useEffect, useMemo, useRef, useState } from 'react';
import { playSfx } from '../../audio/engine';
import { AUTOSAVE_MS, CLOUD_SYNC_MS, session } from '../../platform/session';
import { DeviceSettingsFields } from '../DeviceSettingsFields';
import { NotifyField } from '../NotifyField';
import { ReminderField } from '../ReminderField';
import { StatsField } from '../StatsField';
import { emitFx } from '../fx/bus';
import { LEGAL_SECTIONS, type LegalSection } from '../../data/legal';
import { LegalBody } from './LegalPage';
import { OPERATOR, isPlaceholder } from '../../data/legal';
import { ConfirmButton, Modal, PageTabs } from '../components';
import { usePageTab } from '../usePageTab';
import { useSession } from '../auth/useSession';
import { PageHeader } from '../components';
import { offerUndo } from '../undo';
import { InstallButton } from '../pwa/InstallButton';
import { useGame } from '../useGame';
import { clearUnreadable, unreadableExport, unreadableParts, unreadableStatus } from '../../engine/save';
import { PageGlyph } from '../art/Art';
import { EarlierCopies, ExportTools, ImportTools, type SaveTarget } from '../saves/SaveTools';
import { keepBackup } from '../../platform/backups';
import { previewSave } from '../../platform/savePreview';
import { copyText, downloadText } from '../saves/fileText';
import { exportString } from '../../engine/save';
import { UNLOCKS } from '../../data/unlocks';
import { DETAIL_OPTIONS } from '../../data/detail';
import { ACCENTS, THEMES } from '../../data/themes';
import { markUpdatesRead, updateUnread, UPDATES } from '../updatesSeen';
import { CUE_SOUNDS, updateSettings, useSettings, type CueSound } from '../../platform/settings';
import { SOUND_CUES } from '../fx/soundCues';

/**
 * Where a setting lives (roadmap stage 39): this device only, the cultivator's own save, or your
 * account. A player moving to a phone should know which of these follow them.
 */
type Scope = 'device' | 'cultivator' | 'account';
const SCOPE_TEXT: Record<Scope, string> = {
  device: 'This device',
  cultivator: 'This cultivator',
  account: 'Your account',
};
const SCOPE_HINT: Record<Scope, string> = {
  device: 'Kept in this browser only. Another device or browser has its own.',
  cultivator: 'Saved with this cultivator, so it follows the save wherever it goes.',
  account: 'Belongs to your account, on every device you sign in on.',
};
function Scope({ of }: { of: Scope }) {
  return (
    <span className="tag" title={SCOPE_HINT[of]}>
      {SCOPE_TEXT[of]}
    </span>
  );
}
/** A section's heading, with where what is in it is kept. */
function Head({ title, scope, danger }: { title: string; scope?: Scope; danger?: boolean }) {
  return (
    <div className="spread wrap">
      <h3 className={danger ? 'danger-text' : undefined}>{title}</h3>
      {scope && <Scope of={scope} />}
    </div>
  );
}

function AccountSection() {
  const snap = useSession();
  const sync = snap.sync;
  return (
    <section className="panel col">
      <Head title="Account" scope={snap.mode === 'cloud' ? 'account' : 'device'} />
      {snap.mode === 'cloud' ? (
        <div className="kv">
          <span>Signed in as</span>
          <span style={{ wordBreak: 'break-all' }}>{snap.email}</span>
          <span>Cloud save</span>
          <span className={sync.state === 'synced' ? 'jade' : sync.state === 'error' || sync.state === 'signIn' ? 'danger-text' : ''}>
            {sync.state === 'signIn' ? 'not reaching your account: sign in again' : sync.state}
          </span>
          <span>Last synced</span>
          <span>{sync.lastSyncedAt ? new Date(sync.lastSyncedAt).toLocaleString() : '·'}</span>
        </div>
      ) : snap.guest ? (
        <div className="muted text-sm">
          A guest cultivator: kept on this device only, never in your account{snap.email ? ` (${snap.email})` : ''}, and
          takes no part in anything online. Main menu brings you back to your account&apos;s cultivators; Start over
          there lets this one go.
        </div>
      ) : (
        <div className="muted text-sm">
          Playing without an account, this save lives only in this browser. Clearing your browsing data, a private
          window, or another browser or device starts over, so export your save now and then (below) and keep the string
          somewhere safe. On ascendantdao.com an account keeps your save online.
        </div>
      )}
      {sync.error && <div className="danger-text text-sm">{sync.error}</div>}
      <div className="row wrap">
        {snap.mode === 'cloud' && <button onClick={() => void session.syncNow()}>Sync now</button>}
        {/* Saves and puts the game down, still signed in (roadmap stage 37). */}
        <button onClick={() => void session.returnToMenu()}>Main menu</button>
        {snap.mode === 'cloud' && (
          <button onClick={() => void session.leaveCharacter()}>Switch cultivator</button>
        )}
        {snap.mode === 'cloud' && (
          <button className="danger" onClick={() => void session.signOut()}>
            Sign out
          </button>
        )}
        <InstallButton />
      </div>
      {snap.mode === 'cloud' && (
        <div className="faint text-xs">
          Your cultivators belong to this email, not to this device. Switching saves and syncs this one
          first.
        </div>
      )}
    </section>
  );
}

/**
 * The version, and what each update changed (the roadmap's version and update log), written from
 * the devlogs (npm run updates). The newest is open and marked when this device has not read it.
 */
export function UpdatesSection() {
  const [unread] = useState(updateUnread);
  useEffect(() => {
    markUpdatesRead();
  }, []);
  const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <section className="panel col">
      <div className="spread wrap">
        <h3>Version and updates</h3>
        <span className="faint text-xs">
          Version {__APP_VERSION__} · built {day(__BUILD_DATE__)}
        </span>
      </div>
      {UPDATES.slice(0, 12).map((u, i) => (
        <details key={`${u.date}-${u.title}`}>
          <summary style={{ cursor: 'pointer' }}>
            <strong>{u.title}</strong> <span className="faint text-xs">· {day(u.date)}</span>
            {i === 0 && unread && <span className="tag gold"> New</span>}
            {i === 0 && !unread && <span className="faint text-xs"> · the latest</span>}
          </summary>
          <div className="col stack-1 update-body">
            {u.intro && <span className="muted text-sm">{u.intro}</span>}
            {u.sections.map((sec) => (
              <div key={sec.heading} className="col" style={{ gap: 2 }}>
                <span className="text-sm gold">{sec.heading}</span>
                <ul className="update-items">
                  {sec.items.map((it, k) => (
                    <li key={k} className="text-sm">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {u.next && <span className="faint text-xs">Next up: {u.next}</span>}
          </div>
        </details>
      ))}
    </section>
  );
}

/**
 * The theme and the accent (data/themes.ts, src/themes.css). Each choice is drawn in its own
 * colours, so the player sees the theme before taking it rather than reading a name.
 */
const TEXT_SIZES = [
  { id: 'small', label: 'Smaller' },
  { id: 'normal', label: 'Normal' },
  { id: 'large', label: 'Larger' },
  { id: 'larger', label: 'Largest' },
] as const;

function LookSection() {
  const { theme, accent, textSize } = useSettings();
  return (
    <section className="panel col">
      <Head title="Look" scope="device" />
      <div className="faint text-xs">Ranks, elements and warnings keep their colours on every theme.</div>
      <div className="row wrap" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            className="theme-swatch"
            data-theme-preview={t.id}
            title={t.description}
            disabled={'supporter' in t && t.supporter && !isSupporter() && theme !== t.id}
            onClick={() => updateSettings({ theme: t.id })}
          >
            <strong className="text-sm">{t.name}</strong>
            {'supporter' in t && t.supporter && <span className="faint text-xs">Supporter Pack</span>}
            <span className="swatch-panel">A page of the game</span>
            <span className="swatch-accent" aria-hidden="true" />
          </button>
        ))}
      </div>
      <span className="muted text-sm">{THEMES.find((t) => t.id === theme)?.description}</span>
      <div className="col stack-1">
        <span>Accent</span>
        <div className="faint text-xs">The colour of buttons, progress and good news.</div>
      </div>
      <div className="row wrap" role="radiogroup" aria-label="Accent colour">
        {ACCENTS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={accent === a.id}
            className={`small row ${accent === a.id ? 'active' : ''}`}
            onClick={() => updateSettings({ accent: a.id })}
          >
            <span className="accent-dot" data-theme-preview={theme} data-accent-preview={a.id === 'theme' ? undefined : a.id} aria-hidden="true" />
            {a.name}
          </button>
        ))}
      </div>
      <div className="col stack-1">
        <span>Text size</span>
        <div className="faint text-xs">The size of every word in the game. The pictures stay as they are.</div>
      </div>
      <div className="row wrap" role="radiogroup" aria-label="Text size">
        {TEXT_SIZES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={textSize === t.id}
            className={`small ${textSize === t.id ? 'active' : ''}`}
            onClick={() => updateSettings({ textSize: t.id })}
          >
            {t.label}
          </button>
        ))}
      </div>
      <DeviceSettingsFields group="display" />
    </section>
  );
}

function SoundSection() {
  return (
    <section className="panel col">
      <Head title="Sound" scope="device" />
      <div className="faint text-xs">Sound starts after your first tap or click.</div>
      <DeviceSettingsFields group="sound" />
      <SoundsField />
      <div className="row wrap">
        <button className="small" onClick={() => playSfx('levelUp')}>Test sound</button>
      </div>
    </section>
  );
}

function MotionSection() {
  return (
    <section className="panel col">
      <Head title="Motion and effects" scope="device" />
      <DeviceSettingsFields group="motion" />
      <div className="row wrap">
        {/* The preview obeys the switches above: with effects off it shows nothing, as the game would. */}
        <button className="small" onClick={() => emitFx({ type: 'breakthrough', title: 'Foundation Establishment', subtitle: 'A preview of heaven’s notice' })}>
          Preview effect
        </button>
      </div>
    </section>
  );
}

function StartSection() {
  return (
    <section className="panel col">
      <Head title="Starting the game" scope="device" />
      <DeviceSettingsFields group="start" />
    </section>
  );
}

function NoticesSection() {
  return (
    <section className="panel col">
      <Head title="Notifications" scope="device" />
      <NotifyField />
      <ReminderField />
    </section>
  );
}

const SOUND_NAMES: Record<CueSound, string> = {
  gong: 'Gong',
  chime: 'Chime',
  levelUp: 'Rising notes',
  success: 'Bright note',
  danger: 'Low warning',
  thunder: 'Thunder',
  none: 'Silent',
};

/** A sound of your own for each kind of event in the Chronicle (a player's ask). */
function SoundsField() {
  const { sounds } = useSettings();
  return (
    <details>
      <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
        Sounds for each kind of event
      </summary>
      <div className="col stack-1" style={{ marginTop: 6 }}>
        {SOUND_CUES.map((c) => {
          const pick = sounds[c.id] ?? c.sound;
          return (
            <label key={c.id} className="spread wrap">
              <span>{c.label}</span>
              <span className="row">
                <select
                  aria-label={`Sound for ${c.label.toLowerCase()}`}
                  value={pick}
                  onChange={(e) => {
                    const v = e.target.value as CueSound;
                    const next = { ...sounds, [c.id]: v };
                    if (v === c.sound) delete next[c.id];
                    updateSettings({ sounds: next });
                    if (v !== 'none') playSfx(v);
                  }}
                >
                  {CUE_SOUNDS.map((x) => (
                    <option key={x} value={x}>
                      {SOUND_NAMES[x]}
                      {x === c.sound ? ' (its own)' : ''}
                    </option>
                  ))}
                </select>
                <button type="button" className="small" aria-label={`Play the sound for ${c.label.toLowerCase()}`} disabled={pick === 'none'} onClick={() => pick !== 'none' && playSfx(pick)}>
                  ▶
                </button>
              </span>
            </label>
          );
        })}
        {Object.keys(sounds).length > 0 && (
          <button type="button" className="small" style={{ alignSelf: 'flex-start' }} onClick={() => updateSettings({ sounds: {} })}>
            Every kind its own sound again
          </button>
        )}
      </div>
    </details>
  );
}

/** Where the players are: the Discord, for updates, help, bug reports and ideas. */
function CommunitySection() {
  if (!DISCORD_INVITE) return null;
  return (
    <section className="panel col">
      <Head title="Community" />
      <span className="muted text-sm">Updates, help, bug reports and ideas. Many of the game's features started as a player's suggestion.</span>
      <div className="row wrap">
        <a className="button-link" href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer">
          💬 Join the Discord
        </a>
        <BugReportButton className="" />
      </div>
    </section>
  );
}

/**
 * The guidance switch.
 *
 * Turning it off stops the explaining and nothing else: every page you have earned stays earned,
 * and a page that has not opened yet still opens on its own terms. See src/data/unlocks.ts.
 */
function GuidanceSection() {
  const game = useGame();
  const s = game.state;
  const { detail, readyList } = useSettings();
  // Only keys the table lists: a stale or renamed key in the save must not make it "46 of 45".
  const opened = new Set(s.tutorial.announced.filter((k) => UNLOCKS.some((u) => u.key === k))).size;
  return (
    <section className="panel col">
      <Head title="Guidance" />

      {/* The same three choices the opening offers, because a player who picked Simple in their
          first minute should be able to find the rest of the game the moment they want it. */}
      <div className="col stack-1">
        <span className="spread wrap">
          How much do you want to see? <Scope of="device" />
        </span>
        <div className="faint text-xs">Changing this hides or reveals numbers. It never changes what the game does.</div>
      </div>
      <div className="detail-choices">
        {DETAIL_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`card detail-choice ${detail === o.level ? 'active' : ''}`}
            aria-pressed={detail === o.level}
            onClick={() => {
              const was = detail;
              updateSettings({ detail: o.level, detailChosen: true });
              // It changes every page at once, so it says so, with the way back (roadmap stage 55).
              if (was !== o.level) offerUndo(`Every page now shows ${o.name} detail.`, () => updateSettings({ detail: was }));
            }}
          >
            <strong>{o.name}</strong>
            <span className="muted text-sm">{o.blurb}</span>
          </button>
        ))}
      </div>

      <label className="setting-row">
        <span>
          Explain pages as they open <Scope of="cultivator" />
          <div className="faint text-xs">
            A short card when something new becomes available, and one paragraph the first time you stand on a page.
          </div>
        </span>
        <input type="checkbox" checked={!s.tutorial.off} onChange={(e) => game.setGuidance(e.target.checked)} />
      </label>
      {/* Roadmap stage 59: one short list before a step you cannot take back. */}
      <label className="setting-row">
        <span>
          Say what is not ready, before you go <Scope of="device" />
          <div className="faint text-xs">
            Before a breakthrough, a seclusion or leaving a secret realm, a short list of what is not ready yet and what going anyway costs. Off, the step goes ahead at once.
          </div>
        </span>
        <input type="checkbox" checked={readyList} onChange={(e) => updateSettings({ readyList: e.target.checked })} />
      </label>
      <div className="faint text-xs">
        {opened} of {UNLOCKS.length} parts of the game have opened to you so far. Nothing here can close one again.
      </div>
      <div className="row wrap">
        <button className="small" onClick={() => game.replayIntros()}>
          Show page introductions again
        </button>
      </div>
    </section>
  );
}

function DataSection() {
  const snap = useSession();
  const [policy, setPolicy] = useState<LegalSection | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const deleteCloud = async () => {
    setBusy(true);
    const error = await session.deleteCloudSave();
    setBusy(false);
    setMessage(error ? `Could not delete it: ${error}` : 'Your cloud save has been deleted.');
  };

  return (
    <section className="panel col">
      <Head title="Your data" />
      <div className="muted text-sm">
        The game stores your email, your save and your settings, and, only if you agreed, an anonymous daily count of realm and hours played (the switch below). No advertising, no tracking.
      </div>
      <StatsField />
      <div className="row wrap">
        {LEGAL_SECTIONS.map((sec) => (
          <button key={sec.id} className="small" onClick={() => setPolicy(sec.id)}>
            {sec.label}
          </button>
        ))}
      </div>
      {snap.mode === 'cloud' && (
        <ConfirmButton
          className="danger"
          disabled={busy}
          question="Delete the cloud copy of your save? Your save on this device stays as it is, and will sync again the next time it changes."
          confirm="Delete it"
          onConfirm={() => void deleteCloud()}
        >
          {busy ? 'Deleting…' : 'Delete my cloud save'}
        </ConfirmButton>
      )}
      <div className="faint text-xs">
        To erase your account and email as well, write to{' '}
        {isPlaceholder(OPERATOR.email) ? (
          <span className="warning-text">{OPERATOR.email}</span>
        ) : (
          <a href={`mailto:${OPERATOR.email}?subject=Account%20deletion%20request`}>{OPERATOR.email}</a>
        )}
        . Export your save first if you want to keep it.
      </div>
      {message && <div className="jade text-sm">{message}</div>}
      {policy && (
        <Modal title={LEGAL_SECTIONS.find((sec) => sec.id === policy)!.label} onClose={() => setPolicy(null)}>
          <LegalBody section={policy} />
        </Modal>
      )}
    </section>
  );
}

const NOT_SAVED = 'Save it as a file below so nothing is lost.';

/** How often the game saves, from the session's own timers, so the page cannot drift from them. */
function saveCadence(cloud: boolean): string {
  const local = `The game saves on this device every ${AUTOSAVE_MS / 1000} seconds`;
  return cloud ? `${local} and syncs to your account every ${CLOUD_SYNC_MS / 60_000} minutes, and when you leave.` : `${local}.`;
}

/** The groups (roadmap stage 39), one at a time; the last one open is remembered on this device. */
const SETTINGS_TABS = [
  ['look', 'Appearance'],
  ['sound', 'Sound and motion'],
  ['guidance', 'Guidance'],
  ['saves', 'Saves'],
  ['account', 'Account'],
] as const;
type SettingsTab = (typeof SETTINGS_TABS)[number][0];
const SETTINGS_TAB_IDS = SETTINGS_TABS.map(([id]) => id);

/** Every entry in the Chronicle this life, kept in a fold so it never sits beside the settings. */
function ChronicleSection() {
  const game = useGame();
  return (
    <details className="panel col">
      <summary style={{ cursor: 'pointer' }}>
        <strong>Full Chronicle</strong> <span className="faint text-xs">· {game.state.log.length} entries</span>
      </summary>
      {/* On parchment, as the Chronicle beside every page is. Focusable, because it scrolls. */}
      <div className="on-paper" tabIndex={0} role="region" aria-label="Every entry" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        {[...game.state.log].reverse().map((e) => (
          <div key={e.id} className={`log-entry ${e.kind}`}>
            <span className="faint">{new Date(e.time).toLocaleTimeString()} </span>
            {e.text}
          </div>
        ))}
      </div>
    </details>
  );
}

export function SettingsPage() {
  const game = useGame();
  const snap = useSession();
  const s = game.state;
  const [tab, setTab] = usePageTab<SettingsTab>('settings', SETTINGS_TAB_IDS, 'look');
  const [lost, setLost] = useState(() => unreadableExport(game.storageKey));
  const [lostStatus] = useState(() => unreadableStatus(game.storageKey));
  // A save that loaded with parts started afresh ("partly"): which parts, in words.
  const [lostParts] = useState(() => unreadableParts(game.storageKey));
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  // Which cultivator the erase dialog was opened for (its createdAt); null once used.
  const resetOf = useRef<number | null>(null);

  // The game being played, as the save tools see it (ui/saves/SaveTools.tsx).
  const target: SaveTarget = {
    key: game.storageKey,
    current: s,
    replace: (state) => {
      try {
        game.importSave(exportString(state));
      } catch (e) {
        return (e as Error).message;
      }
      return game.saveNow() ? null : 'this device would not keep it';
    },
  };
  // The earlier save by name where it can be read, so each question says who it is about.
  const lostPreview = useMemo(() => (lost && lostStatus === 'readable' ? previewSave(lost) : null), [lost, lostStatus]);
  // "partly": it is the save being played, as it was before parts were started afresh, so not an "old" one.
  const lostName = lostPreview?.ok ? lostPreview.summary.name : lostStatus === 'partly' ? 'the kept save' : 'the old save';
  const [restoring, setRestoring] = useState(false);
  const restoreLost = async () => {
    if (!lost || restoring) return;
    setRestoring(true);
    // What is there now is kept as an earlier copy first, as every other replace here does; if this
    // browser will not keep it, nothing is replaced.
    const kept = !s.created || (await keepBackup(game.storageKey, s, true));
    setRestoring(false);
    setConfirmRestore(false);
    if (!kept) {
      setMessage(`Nothing was replaced: this browser would not keep a copy of ${s.player.name || 'the cultivator you have now'}. ${NOT_SAVED}`);
      return;
    }
    try {
      game.importSave(lost);
      if (!game.saveNow()) {
        setMessage(`Your earlier cultivator is back for now, but this device could not keep it. ${NOT_SAVED}`);
        return;
      }
      clearUnreadable(game.storageKey);
      setLost(null);
      setMessage('Your earlier cultivator is back.');
    } catch (e) {
      setMessage(`It could not be restored: ${(e as Error).message}`);
    }
  };

  return (
    <div>
      <PageHeader icon={<PageGlyph name="settings" size={32} />} title="Settings" subtitle={saveCadence(snap.mode === 'cloud')} />
      <PageTabs
        label="Settings groups"
        // A save this browser could not read waits on the Saves tab, so the tab says so from anywhere.
        tabs={SETTINGS_TABS.map(([id, text]) => [id, id === 'saves' && lost ? `${text} ⚠` : text] as const)}
        value={tab}
        onChange={setTab}
      />

      <div className="col stack-4 settings-group">
        {tab === 'look' && <LookSection />}
        {tab === 'sound' && (
          <>
            <SoundSection />
            <MotionSection />
          </>
        )}
        {tab === 'guidance' && (
          <>
            <GuidanceSection />
            <NoticesSection />
            <StartSection />
          </>
        )}
        {tab === 'saves' && (
          <>
            {lost && (
              <section className="panel col">
                {/* "partly": the save loaded, with parts of it started afresh. No new game began, and restoring the
                    kept copy would only repair it the same way and forget it, so it is one to send in, not to restore. */}
                <h3 className="danger-text">{lostStatus === 'partly' ? 'Parts of your save could not be read' : 'A save this browser could not read'}</h3>
                {lostStatus === 'partly' ? (
                  <>
                    <div className="muted text-sm">
                      When the game was opened here, {lostParts ? `these parts of your save could not be read: ${lostParts}` : 'parts of your save could not be read'}.
                      The game carried on without them, and your save as it was is kept here.
                    </div>
                    <div className="muted text-sm">Save it as a file and send it to the developer, who may be able to recover them.</div>
                  </>
                ) : (
                  <div className="muted text-sm">
                    When the game was opened here, the save already in this browser could not be read, so a new one began.
                    The old one was kept.
                  </div>
                )}
                {lostStatus === 'readable' && (
                  <div className="jade text-sm">This version of the game can read it now. Restore it to carry on where you were.</div>
                )}
                {lostStatus === 'newer' && (
                  <div className="muted text-sm">
                    It was made by a newer version of the game than this page is running. Reload the page to get the newest
                    version, and it can be restored here.
                  </div>
                )}
                {lostStatus === 'broken' && <div className="muted text-sm">Save it as a file and send it to the developer, who can recover it.</div>}
                <div className="row wrap">
                  {lostStatus === 'readable' && <button onClick={() => setConfirmRestore(true)}>Restore it…</button>}
                  <button onClick={() => downloadText(lost, 'earlier-save')}>Save it as a file</button>
                  <button onClick={() => void copyText(lost).then((ok) => setMessage(ok ? 'Copied to clipboard.' : 'Your browser would not let the game copy for you. Use "Save it as a file" instead.'))}>Copy it as text</button>
                  {/* A player asked how to be rid of it: the old save goes, the cultivator you play now stays. */}
                  <button onClick={() => setConfirmDiscard(true)}>Throw it away…</button>
                </div>
                {/* Both asked in a dialog, Cancel first and focused, never in the button's own place (DESIGN.md:
                    the yes used to appear exactly where the button that asked had been). */}
                {confirmRestore && lostStatus === 'readable' && (
                  <Modal title="Restore the earlier save?" onClose={() => setConfirmRestore(false)}>
                    <div>
                      {lostName} comes back in place of {s.player.name || 'the cultivator you have now'}. {s.player.name || 'That one'} is kept under
                      Earlier copies first, so this can be undone.
                    </div>
                    <div className="row wrap confirm-row">
                      <button data-autofocus onClick={() => setConfirmRestore(false)}>
                        Keep {s.player.name || 'this one'}
                      </button>
                      <button className="danger" disabled={restoring} onClick={() => void restoreLost()}>
                        Restore {lostName}
                      </button>
                    </div>
                  </Modal>
                )}
                {confirmDiscard && (
                  <Modal title={lostStatus === 'partly' ? 'Throw the kept save away?' : 'Throw the old save away?'} onClose={() => setConfirmDiscard(false)}>
                    <div>
                      {lostStatus === 'partly' ? 'The kept save' : lostName} is deleted from this browser and cannot be brought back. Save it as a file first if you might want it. The cultivator you
                      play now is untouched.
                    </div>
                    <div className="row wrap confirm-row">
                      <button data-autofocus onClick={() => setConfirmDiscard(false)}>
                        Keep it
                      </button>
                      <button
                        className="danger"
                        onClick={() => {
                          clearUnreadable(game.storageKey);
                          setLost(null);
                          setConfirmDiscard(false);
                          setMessage(`${lostStatus === 'partly' ? 'The kept save' : 'The old save'} is gone. The cultivator you have now is untouched.`);
                        }}
                      >
                        Throw away {lostName}
                      </button>
                    </div>
                  </Modal>
                )}
              </section>
            )}

            <section className="panel col">
              <Head title="Your save" scope={snap.mode === 'cloud' ? 'account' : 'device'} />
              {/* Saved here is not the same as in your account (the review's save manager): each said apart. */}
              <div className="kv">
                <span>On this device</span>
                <span className={game.saveFailed ? 'danger-text' : 'jade'}>
                  {game.saveFailed ? 'Not saving: this device refuses it' : game.lastSavedAt ? `Saved ${new Date(game.lastSavedAt).toLocaleTimeString()}` : 'Saved'}
                </span>
                {snap.mode === 'cloud' && (
                  <>
                    <span>In your account</span>
                    <span className={snap.sync.state === 'synced' ? 'jade' : snap.sync.state === 'error' || snap.sync.state === 'signIn' ? 'danger-text' : ''}>
                      {snap.sync.state === 'synced'
                        ? 'Up to date'
                        : snap.sync.state === 'offline'
                          ? 'Offline: syncs when you are back online'
                          : snap.sync.state === 'signIn'
                            ? 'Not reaching it: sign out and sign in again'
                            : snap.sync.state === 'error'
                              ? 'Sync failed'
                              : 'Syncs soon'}
                      {snap.sync.lastSyncedAt ? ` · last ${new Date(snap.sync.lastSyncedAt).toLocaleTimeString()}` : ''}
                    </span>
                  </>
                )}
              </div>
              <div className="row wrap">
                <button onClick={() => setMessage(game.saveNow() ? (snap.mode === 'cloud' ? 'Saved on this device. Sync now sends it to your account at once.' : 'Saved on this device.') : `Not saved: this device refused it. ${NOT_SAVED}`)}>Save now</button>
                {/* The player's own call when another device has the progress (slotherer, 2026-12-10). */}
                {snap.mode === 'cloud' && (
                  <ConfirmButton
                    question="Play the copy in your account instead of this device's? This device's copy is kept under Earlier copies first, so this can be undone."
                    confirm="Load the account's copy"
                    onConfirm={() => void session.loadAccountCopy().then((note) => note && setMessage(note))}
                  >
                    Load my account&apos;s copy
                  </ConfirmButton>
                )}
              </div>
            </section>

            <ExportTools state={s} onMessage={setMessage} />
            <EarlierCopies target={target} onMessage={setMessage} />
            <ImportTools target={target} onMessage={setMessage} />

            {s.edited && (
              <section className="panel col">
                <h3>This save has been edited</h3>
                <div className="muted text-sm">
                  Its contents did not match its checksum when it was loaded, which means it was changed outside the game
                  at some point — by hand, by a tool, or by a save string from somewhere else.
                </div>
                <div className="faint text-xs">
                  You can keep playing, saving and restoring it as before. The one thing it changes: this cultivator is
                  ineligible for the public Heavenly Ranking and the sects’ board, so the boards stay fair to everyone on
                  them. Your other cultivators are not affected. The mark cannot be removed.
                </div>
              </section>
            )}

            <ChronicleSection />

            <section className="panel col">
              <Head title="Hard reset" danger />
              <div className="muted">Deletes your cultivator permanently. Export first if you may want it back.</div>
              <button
                className="danger"
                onClick={() => {
                  resetOf.current = s.createdAt;
                  setConfirmReset(true);
                }}
              >
                Reset game…
              </button>
              {/* Asked in a dialog, never in the button's own place: the erase used to appear exactly
                  where Reset was, under the finger that had just pressed it (the interface review,
                  2026-11-24, finding 1). Cancel comes first and holds the focus; erasing is on the far
                  side, named for the cultivator it erases, and the two keep that order when they wrap. */}
              {confirmReset && (
                <Modal title="Erase this cultivator?" onClose={() => setConfirmReset(false)}>
                  <div>
                    {game.state.player.name || 'This cultivator'} and everything they have done is erased from this device now.
                    {snap.mode === 'cloud' && ' The copy in your account is replaced when the next cultivator in this slot saves.'} Copies already under
                    Earlier copies stay there. Save them as a file first if you might want them back.
                  </div>
                  <div className="row wrap confirm-row">
                    <button data-autofocus onClick={() => setConfirmReset(false)}>
                      Cancel
                    </button>
                    <button
                      className="danger"
                      onClick={() => {
                        // Once, and only the cultivator the dialog named: one loaded in its place since
                        // (a sync, a restore) is not erased by a question asked about another.
                        if (resetOf.current === null || resetOf.current !== game.state.createdAt) return setConfirmReset(false);
                        resetOf.current = null;
                        game.hardReset();
                      }}
                    >
                      Erase {game.state.player.name || 'this cultivator'}
                    </button>
                  </div>
                </Modal>
              )}
            </section>
          </>
        )}
        {tab === 'account' && (
          <>
            <AccountSection />
            <SupporterSection />
            <DataSection />
            <CommunitySection />
            <UpdatesSection />
          </>
        )}
        {message && <div className="jade">{message}</div>}
      </div>
    </div>
  );
}
