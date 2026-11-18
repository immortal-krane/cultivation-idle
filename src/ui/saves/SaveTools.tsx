import { useEffect, useState } from 'react';
import { realmStageName } from '../../data/realms';
import { exportString } from '../../engine/save';
import type { GameState } from '../../engine/state';
import { backupData, BACKUPS_KEPT, keepBackup, listBackups, type BackupInfo } from '../../platform/backups';
import { previewSave, summarize, type SavePreview, type SaveSummary } from '../../platform/savePreview';
import { RealmEmblem } from '../art/Art';
import { ConfirmButton } from '../components';
import { duration } from '../format';
import './saves.css';

// One place for a cultivator's saves (roadmap stage 37): save it as a file, the earlier copies this
// browser keeps, and bringing a save in. The same tools sit in Settings, on the running game, and on
// the main menu, on the device's save with no game open. Nothing is replaced before the player has
// seen who is coming in beside who is there now, and what is there now is kept as an earlier copy
// first, so a wrong choice can be undone.

/** The save these tools work on: in the game, the one being played; on the menu, the device's. */
export interface SaveTarget {
  key: string;
  /** The cultivator there now, or null when there is none. */
  current: GameState | null;
  /** Put this one in place. Null when it worked, else what went wrong. */
  replace: (state: GameState) => string | null;
}

/** Keep what is there now as an earlier copy, then put the new one in its place. */
async function replaceKeepingCopy(target: SaveTarget, state: GameState): Promise<string | null> {
  // The confirmation promised this can be undone: if the earlier copy could not be kept (the browser
  // refused the storage), nothing is replaced. The cultivator stays as it is, ready to save as a file.
  if (target.current?.created && !(await keepBackup(target.key, target.current, true))) {
    return 'this browser would not keep a copy of the cultivator there now, so nothing was replaced. Save that one as a file first, then try again.';
  }
  return target.replace(state);
}

export function SaveCard({ summary, label }: { summary: SaveSummary; label: string }) {
  return (
    <div className="save-card">
      <RealmEmblem realm={summary.realm} size={32} />
      <div className="col" style={{ gap: 2, minWidth: 0 }}>
        <span className="faint text-xs">{label}</span>
        <strong className="save-card-name">{summary.name}</strong>
        <span className="text-sm muted">{realmStageName(summary.realm, summary.stage)}</span>
        <span className="text-xs faint">
          Life {summary.life} · {duration(summary.playSec)} played · saved {new Date(summary.savedAt).toLocaleString()}
          {summary.edited && ' · changed outside the game'}
        </span>
      </div>
    </div>
  );
}

/** Incoming beside current, and the one button that swaps them. */
function Compare({ incoming, target, question, confirm, onDone, onCancel }: {
  incoming: Extract<SavePreview, { ok: true }>;
  target: SaveTarget;
  question: string;
  confirm: string;
  onDone: (message: string) => void;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="col stack-2 save-compare">
      <div className="save-compare-cards">
        <SaveCard summary={incoming.summary} label="Coming in" />
        {target.current?.created ? <SaveCard summary={summarize(target.current)} label="Replaced" /> : <span className="faint text-sm">Nothing is there now.</span>}
      </div>
      {target.current?.created && <span className="faint text-xs">What is there now is kept under Earlier copies first, so this can be undone.</span>}
      <div className="row wrap">
        <ConfirmButton
          className="primary small"
          disabled={busy}
          question={question}
          confirm={confirm}
          onConfirm={() => {
            setBusy(true);
            void replaceKeepingCopy(target, incoming.state).then((err) => {
              setBusy(false);
              onDone(err ? `It could not be put in place: ${err}` : `${incoming.summary.name} is in place.`);
            });
          }}
        >
          {confirm}
        </ConfirmButton>
        <button className="small" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard) throw new Error('no clipboard API');
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // itch.io runs the game in a frame that is not allowed the clipboard API. The old way of copying,
    // from a selected text box, still works there.
    const box = document.createElement('textarea');
    box.value = text;
    box.setAttribute('readonly', '');
    box.style.position = 'fixed';
    box.style.left = '-9999px';
    document.body.appendChild(box);
    box.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    box.remove();
    return ok;
  }
}

export function downloadText(text: string, name: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `ascendant-dao-${name.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase() || 'save'}-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Save the cultivator as a file, or as text to copy. */
export function ExportTools({ state, onMessage }: { state: GameState; onMessage: (m: string) => void }) {
  const [text, setText] = useState('');
  return (
    <section className="panel col">
      <h3>Save as a file</h3>
      <span className="muted text-sm">A file of this cultivator to keep anywhere, and bring back here or on another device.</span>
      <div className="row wrap">
        <button onClick={() => downloadText(exportString(state), state.player.name)}>Save as a file</button>
        <button onClick={() => setText(exportString(state))}>Show it as text</button>
        {text && <button onClick={() => void copyText(text).then((ok) => onMessage(ok ? 'Copied to clipboard.' : 'Your browser would not let the game copy for you. Use "Save as a file" instead.'))}>Copy</button>}
      </div>
      {text && (
        <label className="col stack-1">
          <span className="muted text-sm">Your save as text</span>
          <textarea readOnly value={text} rows={4} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </section>
  );
}

/** The copies this browser keeps: looked at, then restored. */
export function EarlierCopies({ target, onMessage }: { target: SaveTarget; onMessage: (m: string) => void }) {
  const [copies, setCopies] = useState<BackupInfo[] | null>(null);
  const [looking, setLooking] = useState<{ id: string; preview: SavePreview } | null>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    void listBackups(target.key).then((list) => live && setCopies(list));
    return () => {
      live = false;
    };
  }, [target.key, version]);
  const look = async (id: string) => {
    const data = await backupData(id);
    setLooking({ id, preview: data ? previewSave(data) : { ok: false, reason: 'That copy could not be read.' } });
  };
  return (
    <section className="panel col">
      <h3>Earlier copies</h3>
      <div className="muted text-sm">
        This browser keeps a copy of your cultivator once an hour, the last {BACKUPS_KEPT}, one straight away if a save ever fails, and one
        of whatever is replaced here. They stay on this device.
      </div>
      {copies === null ? null : copies.length === 0 ? (
        <div className="faint text-sm">No copies yet. The first is kept within the hour.</div>
      ) : (
        copies.map((c) => (
          <div key={c.id} className="col stack-1">
            <div className="spread wrap">
              <span className="col" style={{ gap: 2, minWidth: 0 }}>
                <span>{new Date(c.at).toLocaleString()}</span>
                <span className="faint text-xs">
                  {c.name}
                  {c.where ? ` · ${c.where}` : ''}
                </span>
              </span>
              {looking?.id !== c.id && (
                <button className="small" onClick={() => void look(c.id)}>
                  Look
                </button>
              )}
            </div>
            {looking?.id === c.id &&
              (looking.preview.ok ? (
                <Compare
                  incoming={looking.preview}
                  target={target}
                  question={`Restore the copy kept ${new Date(c.at).toLocaleString()}? Anything played since then is replaced.`}
                  confirm="Restore this copy"
                  onCancel={() => setLooking(null)}
                  onDone={(m) => {
                    setLooking(null);
                    setVersion((v) => v + 1);
                    onMessage(m);
                  }}
                />
              ) : (
                <span className="danger-text text-sm">{looking.preview.reason}</span>
              ))}
          </div>
        ))
      )}
    </section>
  );
}

/** Bring a save in from a file or pasted text: read first, shown, then put in place. */
export function ImportTools({ target, onMessage }: { target: SaveTarget; onMessage: (m: string) => void }) {
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<SavePreview | null>(null);
  const read = (t: string) => {
    setText(t);
    setPreview(t.trim() ? previewSave(t) : null);
  };
  return (
    <section className="panel col">
      <h3>Bring a save in</h3>
      <label className="col stack-1">
        <span className="muted text-sm">Paste a save</span>
        <textarea rows={3} value={text} onChange={(e) => read(e.target.value)} />
      </label>
      <label className="row wrap text-sm" style={{ gap: 6, maxWidth: '100%' }}>
        <span className="muted">or open a saved file</span>
        <input
          type="file"
          accept=".txt,text/plain"
          aria-label="Open a saved file"
          style={{ maxWidth: '100%' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void file.text().then(read);
            e.target.value = '';
          }}
        />
      </label>
      {preview &&
        (preview.ok ? (
          <Compare
            incoming={preview}
            target={target}
            question={`Put ${preview.summary.name} in place of ${target.current?.created ? target.current.player.name || 'your cultivator' : 'nothing'}?`}
            confirm="Replace with this save"
            onCancel={() => read('')}
            onDone={(m) => {
              read('');
              onMessage(m);
            }}
          />
        ) : (
          <span className="danger-text text-sm" role="alert">
            {preview.reason}
          </span>
        ))}
    </section>
  );
}
