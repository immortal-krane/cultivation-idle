import { useState } from 'react';
import { ITEMS } from '../data/items';
import { RESTOCK_MAX, restockDue } from '../engine/systems/routines';
import { GoalAction } from './GoalAction';
import { useGame } from './useGame';

/**
 * A low-stock suggestion for one item, set from the Storage Ring (the roadmap's stage 52): below so
 * many, offer to plan back to so many. Only ever a suggestion: nothing is bought or queued by itself.
 */
export function RestockRuleEditor({ itemId }: { itemId: string }) {
  const game = useGame();
  const s = game.state;
  const base = ITEMS[itemId]?.baseId ?? itemId;
  const rule = s.restock.find((r) => r.itemId === base);
  const [below, setBelow] = useState(rule?.below ?? 5);
  const [to, setTo] = useState(rule?.to ?? 20);
  const full = !rule && s.restock.length >= RESTOCK_MAX;
  return (
    <div className="row wrap text-sm" style={{ gap: 6 }}>
      <span className="muted">Suggest restocking below</span>
      <input type="number" min={1} aria-label="Suggest restocking below" value={below} onChange={(e) => setBelow(Math.max(1, Math.floor(Number(e.target.value)) || 1))} style={{ width: '5em' }} />
      <span className="muted">back to</span>
      <input type="number" min={2} aria-label="Restock back to" value={to} onChange={(e) => setTo(Math.max(2, Math.floor(Number(e.target.value)) || 2))} style={{ width: '5em' }} />
      <button className="small" disabled={full || to <= below} title={full ? `${RESTOCK_MAX} suggestions already. Remove one first.` : to <= below ? 'Back to must be more than below' : undefined} onClick={() => game.setRestock(base, below, to)}>
        {rule ? 'Change' : 'Suggest it'}
      </button>
      {rule && (
        <button className="small" onClick={() => game.removeRestock(base)}>
          Stop suggesting
        </button>
      )}
    </div>
  );
}

/** The suggestions due now: "Healing Pill: 3 left. Plan back to 20", each with its one press. */
export function RestockDue() {
  const game = useGame();
  const due = restockDue(game.state);
  if (due.length === 0) return null;
  return (
    <ul className="overview-list restock-due">
      {due.map((r) => (
        <li key={r.itemId} className="spread wrap">
          <span className="text-sm">
            {ITEMS[r.itemId]?.icon} {ITEMS[r.itemId]?.name}: {r.have.toLocaleString()} left. Back to {r.to.toLocaleString()}?
          </span>
          <GoalAction itemId={r.itemId} qty={r.to} />
        </li>
      ))}
    </ul>
  );
}
