import { LEDGER_HOURS } from '../engine/state';
import { fmt } from './format';
import { useGame } from './useGame';

/**
 * Where the spirit stones went (O_foR_LiL_olD: "some time i lose million without knowing where"):
 * the last day of stones in and out, by where, from the ledger earnStones and spendStones keep
 * (engine/state.ts). On the Character page's Records tab.
 */
export function StoneLedger() {
  const s = useGame().state;
  const now = Math.floor(s.time.worldSec / 3600);
  const hours = (s.ledger ?? []).filter((h) => h.hour > now - LEDGER_HOURS);
  const total = (pick: 'earned' | 'spent') => {
    const by: Record<string, number> = {};
    for (const h of hours) for (const [k, v] of Object.entries(h[pick])) by[k] = (by[k] ?? 0) + v;
    return Object.entries(by)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1]);
  };
  const earned = total('earned');
  const spent = total('spent');
  const sum = (xs: [string, number][]) => xs.reduce((n, [, v]) => n + v, 0);
  const net = sum(earned) - sum(spent);
  return (
    <section className="panel col">
      <h2 className="h3">Spirit stones, the last day</h2>
      <span className="faint text-xs">Where your spirit stones came from and went in the last {LEDGER_HOURS} hours, away or not.</span>
      {!earned.length && !spent.length ? (
        <span className="faint">Nothing in or out yet.</span>
      ) : (
        <>
          <div className="spread wrap" style={{ alignItems: 'flex-start', gap: 16 }}>
            <Column title="In" rows={earned} className="jade" />
            <Column title="Out" rows={spent} className="warning-text" />
          </div>
          <span className={net >= 0 ? 'jade' : 'warning-text'}>
            {net >= 0 ? 'Up' : 'Down'} 💠 {fmt(Math.abs(net))} over the day
          </span>
        </>
      )}
    </section>
  );
}

function Column({ title, rows, className }: { title: string; rows: [string, number][]; className: string }) {
  return (
    <div className="col" style={{ gap: 2, flex: '1 1 220px', minWidth: 0 }}>
      <strong className="text-sm">{title}</strong>
      {rows.length === 0 && <span className="faint text-sm">Nothing</span>}
      {rows.map(([kind, v]) => (
        <span key={kind} className="spread text-sm item-row">
          <span>{kind}</span>
          <span className={className}>💠 {fmt(v)}</span>
        </span>
      ))}
    </div>
  );
}
