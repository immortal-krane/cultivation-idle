import { useState } from 'react';
import { REALMS } from '../../data/realms';
import { maxSlots } from '../../platform/cloudSaves';
import { NEWER_SAVE_NOTE, session } from '../../platform/session';
import type { SlotSummary } from '../../platform/cloudSaves';
import { BrandRoundel, RealmEmblem } from '../art/Art';
import { ConfirmButton } from '../components';
import { reloadToNewest } from '../pwa/reloadToNewest';
import { RankedSeasonCard } from './RankedSeason';
import { deleteQuestion } from '../saves/saveIdentity'; // the Foundations audit, 8 Dec 2026
import { useSession } from './useSession';

function duration(sec: number): string {
  const h = Math.floor(sec / 3600);
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  if (h >= 1) return `${h}h ${Math.floor((sec % 3600) / 60)}m`;
  return `${Math.floor(sec / 60)}m`;
}

function lastSeen(at: number): string {
  const days = Math.floor((Date.now() - at) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(at).toLocaleDateString();
}

/**
 * Choosing which life to live.
 *
 * Every row used to be the same grey card with the same grey text, so six cultivators were six
 * copies of one thing and the only way to tell them apart was to read. They are now told apart at
 * a glance, by the realm they reached: the emblem, the colour of the rule under the name, and how
 * far the rail beneath it has travelled. That is the one fact the account actually knows about a
 * character, and it happens to be the fact a player cares about.
 */
export function CharacterSelect() {
  const snap = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const full = snap.roster.length >= maxSlots();

  const run = async (fn: () => Promise<string | null | void>) => {
    setBusy(true);
    setError(null);
    const message = await fn();
    setBusy(false);
    if (typeof message === 'string') setError(message);
  };

  // Every slot the account has room for, so the empty ones are visibly an invitation rather than
  // an absence. A roster of one used to look like a bug.
  const filled = new Map(snap.roster.map((c) => [c.slot, c]));
  const slots = Array.from({ length: maxSlots() }, (_, i) => filled.get(i) ?? null);

  return (
    <div className="roster">
      <header className="roster-head backdrop-plate">
        <BrandRoundel size={56} />
        <button type="button" className="link-button roster-back" onClick={() => session.showMenu()}>
          ← Main menu
        </button>
        <h1>Your Cultivators</h1>
        <p className="roster-sub">
          {snap.email ? (
            <>
              Signed in as <span className="jade">{snap.email}</span>. These belong to your account, not to this device.
            </>
          ) : (
            'These belong to your account, not to this device.'
          )}
        </p>
      </header>

      {snap.rosterError && (
        <p className="warning-text text-sm roster-notice backdrop-plate">
          Could not reach the account: {snap.rosterError}. Only cultivators saved on this device are shown, and any changes will sync when the
          connection returns.
        </p>
      )}
      {(error ?? snap.message) && (
        <p className="danger-text text-sm roster-notice backdrop-plate">
          {error ?? snap.message}
          {(error ?? snap.message) === NEWER_SAVE_NOTE && (
            <>
              {' '}
              <button className="small" onClick={() => void reloadToNewest()}>
                Reload now
              </button>
            </>
          )}
        </p>
      )}

      <ul className="roster-grid">
        {slots.map((c, i) =>
          c ? (
            <li key={i}>
              <CultivatorCard c={c} busy={busy} run={run} />
            </li>
          ) : (
            <li key={i}>
              <button className="slot slot-empty" disabled={busy || full} onClick={() => void run(() => session.createCharacter())}>
                <span className="slot-empty-mark" aria-hidden="true">
                  ＋
                </span>
                <span className="slot-empty-label">Begin a new cultivator</span>
                <span className="faint text-xs">Slot {i + 1}</span>
              </button>
            </li>
          ),
        )}
      </ul>

      <RankedSeasonCard busy={busy} run={run} />

      <footer className="roster-foot">
        <span className="faint text-xs">
          {snap.roster.length} of {maxSlots()} slots used
        </span>
        <button className="link-button" onClick={() => void session.signOut()}>
          Sign out
        </button>
      </footer>
    </div>
  );
}

function CultivatorCard({ c, busy, run }: { c: SlotSummary; busy: boolean; run: (fn: () => Promise<string | null | void>) => void }) {
  const realm = REALMS[c.realm] ?? REALMS[0];
  const stages = realm.stageNames.length;
  const stage = realm.stageNames[Math.max(0, Math.min(c.stage, stages - 1))];
  // How far through this realm they are, as a rail. Not exact cultivation progress — the account
  // does not store that — but the stage, which is the thing a player would say out loud.
  const through = Math.min(100, ((c.stage + 1) / stages) * 100);

  return (
    <article className={`slot slot-filled realm-${c.realm}`}>
      <div className="slot-top">
        <RealmEmblem realm={c.realm} size={46} />
        <div className="slot-id">
          <h2 className="slot-name">{c.name}</h2>
          {/* Realm and stage on separate lines. Run together they overflow a card this wide and
              break after the word "Level", leaving the number stranded on its own. */}
          <span className="slot-realm">{realm?.name}</span>
          <span className="slot-stage">{stage}</span>
        </div>
      </div>

      <div className="slot-rail" role="presentation">
        <span style={{ width: `${through}%` }} />
      </div>

      <dl className="slot-facts">
        <div>
          <dt>Cultivated</dt>
          <dd>{duration(c.playSec)}</dd>
        </div>
        <div>
          <dt>Last seen</dt>
          <dd>{lastSeen(c.updatedAt)}</dd>
        </div>
      </dl>

      {c.localOnly && <span className="warning-text text-xs">On this device only — not yet on your account.</span>}

      <div className="slot-actions">
        <button className="primary" disabled={busy} onClick={() => void run(() => session.playSlot(c.slot))}>
          Continue
        </button>
        <ConfirmButton
          className="small danger"
          disabled={busy}
          // The Foundations audit, 8 Dec 2026: named by realm and when last played, with the way back.
          question={deleteQuestion({ name: c.name, realm: c.realm, stage: c.stage, at: c.updatedAt }, Date.now())}
          confirm={`Delete ${c.name}`}
          onConfirm={() => void run(() => session.deleteCharacter(c.slot))}
        >
          Delete
        </ConfirmButton>
      </div>
    </article>
  );
}
