import { SupporterSection } from '../SupporterSection';
import { isSupporter } from '../../engine/supporter';
import { DISCORD_INVITE } from '../../data/links';
import { useEffect, useState } from 'react';
import { playSfx } from '../../audio/engine';
import { AUTOSAVE_MS, CLOUD_SYNC_MS, session } from '../../platform/session';
import { backupData, BACKUPS_KEPT, listBackups, type BackupInfo } from '../../platform/backups';
import { DeviceSettingsFields } from '../DeviceSettingsFields';
import { NotifyField } from '../NotifyField';
import { StatsField } from '../StatsField';
import { emitFx } from '../fx/bus';
import { LEGAL_SECTIONS, type LegalSection } from '../../data/legal';
import { LegalBody } from './LegalPage';
import { OPERATOR, isPlaceholder } from '../../data/legal';
import { ConfirmButton, Modal } from '../components';
import { useSession } from '../auth/useSession';
import { PageHeader } from '../components';
import { InstallButton } from '../pwa/InstallButton';
import { useGame } from '../useGame';
import { clearUnreadable, unreadableExport, unreadableStatus } from '../../engine/save';
import { PageGlyph } from '../art/Art';
import { UNLOCKS } from '../../data/unlocks';
import { DETAIL_OPTIONS } from '../../data/detail';
import { ACCENTS, THEMES } from '../../data/themes';
import { markUpdatesRead, updateUnread, UPDATES } from '../updatesSeen';
import { CUE_SOUNDS, updateSettings, useSettings, type CueSound } from '../../platform/settings';
import { SOUND_CUES } from '../fx/soundCues';

function AccountSection() {
  const snap = useSession();
  const sync = snap.sync;
  return (
    <section className="panel col">
      <h3>Account</h3>
      {snap.mode === 'cloud' ? (
        <div className="kv">
          <span>Signed in as</span>
          <span style={{ wordBreak: 'break-all' }}>{snap.email}</span>
          <span>Cloud save</span>
          <span className={sync.state === 'synced' ? 'jade' : sync.state === 'error' ? 'danger-text' : ''}>{sync.state}</span>
          <span>Last synced</span>
          <span>{sync.lastSyncedAt ? new Date(sync.lastSyncedAt).toLocaleString() : '·'}</span>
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
        {snap.mode === 'cloud' && (
          <button onClick={() => void session.leaveCharacter()}>Switch cultivator</button>
        )}
        <button className="danger" onClick={() => void session.signOut()}>
          {snap.mode === 'cloud' ? 'Sign out' : 'Leave game'}
        </button>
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
function UpdatesSection() {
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
      <h3>Look</h3>
      <div className="faint text-xs">Saved on this device. Ranks, elements and warnings keep their colours on every theme.</div>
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
    </section>
  );
}

function AudioSection() {
  return (
    <section className="panel col">
      <h3>Audio &amp; Effects</h3>
      <div className="faint text-xs">Saved on this device. Sound starts after your first tap or click.</div>
      <DeviceSettingsFields />
      <NotifyField />
      <SoundsField />
      <StatsField />
      <div className="row wrap">
        <button className="small" onClick={() => playSfx('levelUp')}>Test sound</button>
        <button className="small" onClick={() => emitFx({ type: 'breakthrough', title: 'Foundation Establishment', subtitle: 'A preview of heaven’s notice' })}>
          Preview effect
        </button>
      </div>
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
      <h3>Community</h3>
      <span className="muted text-sm">Updates, help, bug reports and ideas. Many of the game's features started as a player's suggestion.</span>
      <div className="row wrap">
        <a className="button-link" href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer">
          💬 Join the Discord
        </a>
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
  const detail = useSettings().detail;
  const opened = s.tutorial.announced.length;
  return (
    <section className="panel col">
      <h3>Guidance</h3>

      {/* The same three choices the opening offers, because a player who picked Simple in their
          first minute should be able to find the rest of the game the moment they want it. */}
      <div className="col stack-1">
        <span>How much do you want to see?</span>
        <div className="faint text-xs">Changing this hides or reveals numbers. It never changes what the game does.</div>
      </div>
      <div className="detail-choices">
        {DETAIL_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`card detail-choice ${detail === o.level ? 'active' : ''}`}
            aria-pressed={detail === o.level}
            onClick={() => updateSettings({ detail: o.level, detailChosen: true })}
          >
            <strong>{o.name}</strong>
            <span className="muted text-sm">{o.blurb}</span>
          </button>
        ))}
      </div>

      <label className="setting-row">
        <span>
          Explain pages as they open
          <div className="faint text-xs">
            A short card when something new becomes available, and one paragraph the first time you stand on a page.
          </div>
        </span>
        <input type="checkbox" checked={!s.tutorial.off} onChange={(e) => game.setGuidance(e.target.checked)} />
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
      <h3>Your data</h3>
      <div className="muted text-sm">
        The game stores your email, your save and your settings, and, only if you agreed, an anonymous daily count of realm and hours played (switch under Audio &amp; Effects). No advertising, no tracking.
      </div>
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

/**
 * Copying can fail quietly in more ways than it succeeds: navigator.clipboard is undefined outside a
 * secure context, and writeText rejects if permission is refused or the document is not focused.
 * This is the button a player reaches for when they are worried about losing a save, so it must
 * always say what happened rather than appear to do nothing.
 */
async function copyExport(text: string, setMessage: (m: string) => void): Promise<void> {
  try {
    if (!navigator.clipboard) throw new Error('no clipboard API');
    await navigator.clipboard.writeText(text);
    setMessage('Copied to clipboard.');
  } catch {
    // itch.io runs the game in a frame that is not allowed the clipboard API. The old way of copying,
    // from a selected text box, still works there.
    if (copyBySelection(text)) setMessage('Copied to clipboard.');
    else setMessage('Your browser would not let the game copy for you. Use "Save as a file" instead.');
  }
}

function copyBySelection(text: string): boolean {
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.position = 'fixed';
  box.style.left = '-9999px';
  document.body.appendChild(box);
  try {
    box.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    box.remove();
  }
}

/**
 * The save as a file. A long life's export is hundreds of thousands of characters, and copying that
 * out of a text box is where players got stuck (Zacksterkills, on itch, 2026-11-12).
 */
function downloadExport(text: string, name: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `ascendant-dao-${name.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase() || 'save'}-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Earlier copies of this cultivator kept in this browser (platform/backups.ts): one an hour, the last
 * three, and one at once whenever a save could not be written. Restoring one replaces the game now.
 */
function BackupsSection({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const [copies, setCopies] = useState<BackupInfo[] | null>(null);
  useEffect(() => {
    let live = true;
    void listBackups(game.storageKey).then((list) => live && setCopies(list));
    return () => {
      live = false;
    };
  }, [game.storageKey]);
  const restore = async (id: string) => {
    const data = await backupData(id);
    if (!data) return onMessage('That copy could not be read.');
    try {
      game.importSave(data);
      onMessage('The earlier copy is restored.');
    } catch (e) {
      onMessage(`It could not be restored: ${(e as Error).message}`);
    }
  };
  return (
    <section className="panel col">
      <h3>Earlier copies</h3>
      <div className="muted text-sm">
        This browser keeps a copy of your cultivator once an hour, the last {BACKUPS_KEPT}, and one straight away if a save ever fails.
        They stay on this device.
      </div>
      {copies === null ? null : copies.length === 0 ? (
        <div className="faint text-sm">No copies yet. The first is kept within the hour.</div>
      ) : (
        copies.map((c) => (
          <div key={c.id} className="spread wrap">
            <span className="col" style={{ gap: 2, minWidth: 0 }}>
              <span>{new Date(c.at).toLocaleString()}</span>
              <span className="faint text-xs">
                {c.name}
                {c.where ? ` · ${c.where}` : ''}
              </span>
            </span>
            <ConfirmButton
              className="small"
              question="Replace the game you are playing now with this copy? Anything since it was kept is lost."
              confirm="Restore it"
              onConfirm={() => void restore(c.id)}
            >
              Restore
            </ConfirmButton>
          </div>
        ))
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

export function SettingsPage() {
  const game = useGame();
  const snap = useSession();
  const s = game.state;
  const [exported, setExported] = useState('');
  const [lost, setLost] = useState(() => unreadableExport(game.storageKey));
  const [lostStatus] = useState(() => unreadableStatus(game.storageKey));
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const doImport = (text = importText) => {
    try {
      game.importSave(text);
      setMessage(game.saveNow() ? 'Save imported.' : `Save imported, but this device could not keep it. ${NOT_SAVED}`);
      setImportText('');
    } catch (e) {
      setMessage(`Import failed: ${(e as Error).message}`);
    }
  };
  const importFile = async (file: File | undefined) => {
    if (!file) return;
    doImport((await file.text()).trim());
  };
  const restoreLost = () => {
    if (!lost) return;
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

      <div className="two-col">
        <div className="col stack-4">
          <AccountSection />
          <SupporterSection />
          <UpdatesSection />
          <LookSection />
          <AudioSection />
          <GuidanceSection />
          <CommunitySection />
          <DataSection />

          {s.edited && (
            <section className="panel col">
              <h3>This save has been edited</h3>
              <div className="muted text-sm">
                Its contents did not match its checksum when it was loaded, which means it was changed outside the game
                at some point — by hand, by a tool, or by a save string from somewhere else.
              </div>
              <div className="faint text-xs">
                Nothing is disabled and nothing is being withheld. It is your game and your save, and the mark is only
                here so the answer to “was this modified?” is an honest one. It cannot be removed.
              </div>
            </section>
          )}

          {lost && (
            <section className="panel col">
              <h3 className="danger-text">A save this browser could not read</h3>
              <div className="muted text-sm">
                When the game was opened here, the save already in this browser could not be read, so a new one began.
                The old one was kept.
              </div>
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
                {lostStatus === 'readable' &&
                  (confirmRestore ? (
                    <>
                      <button className="danger" onClick={restoreLost}>Yes, replace the cultivator I have now</button>
                      <button onClick={() => setConfirmRestore(false)}>Keep this one</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirmRestore(true)}>Restore it</button>
                  ))}
                <button onClick={() => downloadExport(lost, 'earlier-save')}>Save it as a file</button>
                <button onClick={() => setExported(lost)}>Show it as text</button>
              </div>
            </section>
          )}

          <section className="panel col">
            <h3>Export save</h3>
            <div className="row wrap">
              <button onClick={() => setMessage(game.saveNow() ? (snap.mode === 'cloud' ? 'Saved on this device. Sync now sends it to your account at once.' : 'Saved on this device.') : `Not saved: this device refused it. ${NOT_SAVED}`)}>Save now</button>
              <button onClick={() => downloadExport(game.exportSave(), s.player.name)}>Save as a file</button>
              <button onClick={() => setExported(game.exportSave())}>Generate export string</button>
              {exported && (
                <button onClick={() => void copyExport(exported, setMessage)}>Copy</button>
              )}
            </div>
            {exported && (
              <label className="col stack-1">
                <span className="muted text-sm">Your export string</span>
                <textarea readOnly value={exported} rows={4} onFocus={(e) => e.target.select()} />
              </label>
            )}
          </section>

          <BackupsSection onMessage={setMessage} />

          <section className="panel col">
            <h3>Import save</h3>
            <label className="col stack-1">
              <span className="muted text-sm">Paste an export string</span>
              <textarea rows={4} value={importText} onChange={(e) => setImportText(e.target.value)} />
            </label>
            <div className="row wrap">
              <button disabled={!importText.trim()} onClick={() => doImport()}>
                Import (replaces current game)
              </button>
              <label className="row wrap text-sm" style={{ gap: 6, maxWidth: '100%' }}>
                <span className="muted">or load a saved file</span>
                <input type="file" accept=".txt,text/plain" aria-label="Load a saved file (replaces current game)" style={{ maxWidth: '100%' }} onChange={(e) => void importFile(e.target.files?.[0])} />
              </label>
            </div>
          </section>

          <section className="panel col">
            <h3 className="danger-text">Hard reset</h3>
            <div className="muted">Deletes your cultivator permanently. Export first if you may want it back.</div>
            {!confirmReset ? (
              <button className="danger" onClick={() => setConfirmReset(true)}>
                Reset game…
              </button>
            ) : (
              <div className="row">
                <button className="danger" onClick={() => game.hardReset()}>
                  Yes, erase everything
                </button>
                <button onClick={() => setConfirmReset(false)}>Cancel</button>
              </div>
            )}
          </section>
          {message && <div className="jade">{message}</div>}
        </div>

        <section className="panel col">
          <h3>Full Chronicle</h3>
          {/* On parchment, as the Chronicle beside every page is. Focusable, because it scrolls. */}
          <div className="on-paper" tabIndex={0} role="region" aria-label="Every entry" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            {[...game.state.log].reverse().map((e) => (
              <div key={e.id} className={`log-entry ${e.kind}`}>
                <span className="faint">{new Date(e.time).toLocaleTimeString()} </span>
                {e.text}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
