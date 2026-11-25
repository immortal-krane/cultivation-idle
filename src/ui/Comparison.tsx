import { useState, type ReactNode } from 'react';
import { ITEMS } from '../data/items';
import { itemName } from '../data/itemNames';
import { compareEquip } from '../engine/systems/equipSets';
import { finalStatChanges, isGear, type FinalStatChange } from '../engine/systems/gearCompare';
import { describeModifier, fmt } from './format';
import { useGame } from './useGame';

/** What wearing this piece would change, against what is in its slot now, sets and runes counted. */
export function Comparison({ itemId }: { itemId: string }) {
  const game = useGame();
  const s = game.state;
  const slot = ITEMS[itemId]?.equip?.slot;
  const cmp = compareEquip(s, itemId);
  if (!slot || !cmp) return null;
  const current = s.equipment[slot];
  // Your real numbers before and after, from the calculation combat uses (review F10).
  const final = finalStatChanges(s, itemId);
  const show = (x: number, kind: FinalStatChange['kind']) => (kind === 'pct' ? `${Math.round(x * 10) / 10}%` : kind === 'perSec' ? (Math.round(x * 100) / 100).toString() : fmt(Math.round(x)));
  return (
    <div className="col" style={{ gap: 2, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
      <span className="muted text-sm">{current ? `Worn instead of your ${itemName(current)}:` : 'Worn in your empty slot:'}</span>
      {final.length === 0 ? (
        <span className="faint text-xs">Your combat numbers would not change.</span>
      ) : (
        <ul className="mod-list">
          {final.map((c) => (
            <li key={c.id} className={(c.after > c.before) === c.higherIsBetter ? 'jade' : 'danger-text'}>
              {c.label}: {show(c.before, c.kind)} → {show(c.after, c.kind)}
            </li>
          ))}
        </ul>
      )}
      {cmp.changes.length > 0 && (
        <details>
          <summary className="faint text-xs" style={{ cursor: 'pointer' }}>
            On the items themselves
          </summary>
          <ul className="mod-list">
            {cmp.changes.map((c) => (
              <li key={c.key} className={c.value < 0 ? 'danger-text' : 'jade'}>
                {describeModifier(c.key, c.value)}
              </li>
            ))}
          </ul>
        </details>
      )}
      {cmp.joins && cmp.joins.pieces >= 2 && <span className="jade text-xs">{cmp.joins.pieces >= 3 ? 'Completes' : 'Starts'} the {cmp.joins.set.name} set ({cmp.joins.pieces} of 3).</span>}
      {cmp.breaks && <span className="warning-text text-xs">Takes a piece from the {cmp.breaks.set.name} set ({cmp.breaks.pieces} of 3 left).</span>}
    </div>
  );
}

/**
 * A shop row's "Compare" button and the comparison it opens. Both are null for what cannot be worn.
 * Put the button beside the buy button and the panel as the last child of the row.
 */
export function WithCompare({ itemId, children }: { itemId: string; children: (button: ReactNode, panel: ReactNode) => ReactNode }) {
  const [open, setOpen] = useState(false);
  if (!isGear(itemId)) return <>{children(null, null)}</>;
  const button = (
    <button className="small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      {open ? 'Hide compare' : 'Compare'}
    </button>
  );
  const panel = open ? (
    <div style={{ flexBasis: '100%' }}>
      <Comparison itemId={itemId} />
    </div>
  ) : null;
  return <>{children(button, panel)}</>;
}
