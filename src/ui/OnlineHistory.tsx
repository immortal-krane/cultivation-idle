import { useState } from 'react';
import { GIFT_KINDS } from '../data/gifts';
import { CALAMITY_BY_ID } from '../data/heavenBoss';
import { expeditionScoreText, ORDER_BY_KIND, PLACE_BY_ID } from '../data/sectWork';
import { onlineHistory, type HistoryEntry } from '../platform/receipts';

/**
 * What you gave, received and claimed with other players in the last 90 days
 * (platform/receipts.ts): gifts to friends and whether they were opened, gifts and sect shares
 * received and whether your save has them yet, and gifts to your sect hall. Read when unfolded.
 */
export function OnlineHistory() {
  const [rows, setRows] = useState<HistoryEntry[] | null | 'missing'>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      setRows((await onlineHistory()) ?? 'missing');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <details className="panel" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && rows === null && void load()}>
      <summary>
        <strong>History</strong> <span className="muted text-sm">what you gave, received and claimed</span>
      </summary>
      <div className="col" style={{ gap: 4, marginTop: 8 }}>
        {error ? (
          <span className="warning-text text-sm">{error}</span>
        ) : rows === null ? (
          <span className="muted text-sm">Reading your history…</span>
        ) : rows === 'missing' ? (
          <span className="muted text-sm">The history begins with the next update to the server.</span>
        ) : rows.length === 0 ? (
          <span className="muted text-sm">Nothing given or received in the last 90 days.</span>
        ) : (
          <ul className="col" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
            {rows.map((r, i) => {
              const [line, state] = historyLine(r);
              return (
                <li key={`${r.at}-${i}`} className="spread text-sm" style={{ gap: 8 }}>
                  <span>
                    <span className="muted">{when(r.at)}</span> {line}
                  </span>
                  {state && <span className={`text-xs ${state.done ? 'jade' : 'muted'}`}>{state.says}</span>}
                </li>
              );
            })}
          </ul>
        )}
        <span className="faint text-xs">Kept for 90 days. A reward claimed but not yet in your save arrives the next time this cultivator opens.</span>
      </div>
    </details>
  );
}

const when = (at: string) => new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const giftName = (kind: HistoryEntry['gift_kind']) => {
  const k = GIFT_KINDS.find((g) => g.id === kind);
  return k ? `${k.icon} ${k.name.toLowerCase()}` : 'a gift';
};

/** What a history row says, and where it stands. */
function historyLine(r: HistoryEntry): [string, { says: string; done: boolean } | null] {
  const who = r.name || 'a friend';
  switch (r.what) {
    case 'sent':
      return [`You sent ${giftName(r.gift_kind)} to ${who}.`, r.opened ? { says: 'Opened', done: true } : { says: 'Not opened yet', done: false }];
    case 'gift':
      return [`${who} sent you ${giftName(r.gift_kind)}.`, settled(r)];
    case 'sect_goal':
      return ['Your share of the sect’s weekly goal.', settled(r)];
    case 'sect_war':
      return [`Your share of the sect war (${r.outcome === 'won' ? 'won' : r.outcome === 'draw' ? 'a draw' : 'lost'}).`, settled(r)];
    case 'sect_gift':
      return [`You gave a gift to ${who}.`, null];
    case 'expedition':
      return [`Your share of the expedition to ${r.place ? PLACE_BY_ID[r.place].name : 'the wilds'} (${expeditionScoreText(r.score ?? 0)}).`, settled(r)];
    case 'calamity':
      return [`Your share of ${r.form ? CALAMITY_BY_ID[r.form].name : 'Heaven’s Calamity'} (${(r.points ?? 0).toFixed(1)} points${r.outcome === 'won' ? ', it fell' : ''}).`, settled(r)];
    case 'sect_order':
      return [`Your share of the week’s order${r.order_kind ? ` of ${ORDER_BY_KIND[r.order_kind].name}` : ''}.`, settled(r)];
  }
}

const settled = (r: HistoryEntry) => (r.settled ? { says: 'In your save', done: true } : { says: 'Arrives next time you open', done: false });
