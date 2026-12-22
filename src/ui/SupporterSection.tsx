import { useEffect, useState } from 'react';
import { MAX_SLOTS, SUPPORTER_SLOTS } from '../platform/cloudSaves';
import { session } from '../platform/session';
import { checkoutUrl, fetchSupporterList, LIST_NAME_MAX, refreshSupporter, updateSupporterShow, type SupporterRecord } from '../platform/supporter';
import { useSession } from './auth/useSession';
import { SlotCapacity } from './FoundationsReminders'; // the Foundations audit, 8 Dec 2026

/** What the pack opens, as the Settings page and the guide say it. It sells no power. */
const SUPPORTER_PERKS = [
  `${SUPPORTER_SLOTS} cultivators on your account instead of ${MAX_SLOTS}`,
  'Twice the room for gear sets, formation layouts and the queue',
  'The Plum Blossom theme',
  'A mark beside your name on the Heavenly Ranking, if you want it',
  'Your name on the supporters list below, if you want it',
];

/** The Supporter Pack in Settings: what it is, the way to buy it, and a supporter's own choices. */
export function SupporterSection() {
  const snap = useSession();
  const userId = snap.mode === 'cloud' ? session.account?.userId ?? null : null;
  const [record, setRecord] = useState<SupporterRecord | null | undefined>(undefined);
  const [checking, setChecking] = useState(false);
  const [names, setNames] = useState<string[] | null>(null);
  const [listName, setListName] = useState('');
  const [said, setSaid] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    if (userId) void refreshSupporter(userId).then((r) => live && (setRecord(r), setListName(r?.listName ?? '')));
    void fetchSupporterList().then((n) => live && setNames(n));
    return () => {
      live = false;
    };
  }, [userId]);

  const check = async () => {
    if (!userId) return;
    setChecking(true);
    const r = await refreshSupporter(userId);
    setRecord(r);
    setListName(r?.listName ?? '');
    setSaid(r ? 'Thank you. The pack is open.' : 'Nothing yet. A payment can take a minute to come through.');
    setChecking(false);
  };
  const change = async (c: { showMark?: boolean; listName?: string | null }) => {
    if (!userId || !record) return;
    try {
      await updateSupporterShow(userId, c);
      const r = await refreshSupporter(userId);
      setRecord(r);
      setListName(r?.listName ?? '');
      if (c.listName !== undefined) setNames(await fetchSupporterList());
      setSaid('Saved.');
    } catch {
      setSaid('That did not save. Try again in a moment.');
    }
  };

  const link = userId ? checkoutUrl(userId) : null;
  return (
    <section className="panel col">
      <h2 className="h3">Supporter Pack</h2>
      <p className="muted text-sm">
        A one-time purchase that keeps the game going. It sells no power: everything that makes you stronger is earned in the game, and
        always will be.
      </p>
      <ul className="mod-list text-sm">
        {SUPPORTER_PERKS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {/* The slots in use now, and how to free one without the pack (the Foundations audit, 8 Dec 2026). */}
      <SlotCapacity />

      {!userId ? (
        <span className="faint text-xs">The pack belongs to an account, so it needs you signed in on ascendantdao.com.</span>
      ) : record ? (
        <div className="col" style={{ gap: 8 }}>
          <span className="jade">Thank you for supporting Ascendant Dao.</span>
          <label className="row" style={{ gap: 6 }}>
            <input type="checkbox" checked={record.showMark} onChange={(e) => void change({ showMark: e.target.checked })} />
            Show the supporter mark beside my name on the Heavenly Ranking
          </label>
          <div className="row wrap" style={{ gap: 6 }}>
            <input
              aria-label="Your name on the supporters list"
              placeholder="Name on the list (leave empty for none)"
              maxLength={LIST_NAME_MAX}
              value={listName}
              onChange={(e) => setListName(e.target.value)}
            />
            <button className="small" onClick={() => void change({ listName })}>
              Save name
            </button>
          </div>
        </div>
      ) : record === null || record === undefined ? (
        <div className="row wrap" style={{ gap: 6 }}>
          {link ? (
            <a className="button-link" href={link} target="_blank" rel="noopener noreferrer">
              Get the Supporter Pack
            </a>
          ) : (
            <span className="faint text-xs">The pack is not on sale yet.</span>
          )}
          {link && (
            <button className="small" disabled={checking} onClick={() => void check()}>
              {checking ? 'Checking…' : 'I have paid: check again'}
            </button>
          )}
        </div>
      ) : null}
      {said && (
        <span aria-live="polite" className="text-sm">
          {said}
        </span>
      )}

      {names && names.length > 0 && (
        <details>
          <summary>Supporters ({names.length})</summary>
          <p className="text-sm">{names.join(' · ')}</p>
        </details>
      )}
    </section>
  );
}
