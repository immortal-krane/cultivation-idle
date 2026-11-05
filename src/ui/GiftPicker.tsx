import { useState } from 'react';
import { ITEMS } from '../data/items';
import { nurtureItems } from '../engine/systems/nurture';
import { SteadySelect } from './components';
import { fmt } from './format';
import { useGame } from './useGame';

/**
 * Give a child or a disciple a pill, a Dao catalyst or a scroll (systems/nurture.ts): what you hold
 * that could help them, the dearest first. `blocker` says why not for the item chosen; shown only when
 * you hold something to give, so the card stays quiet until then.
 */
export function GiftPicker({ who, blocker, onGive }: { who: string; blocker: (itemId: string) => string | null; onGive: (itemId: string) => boolean }) {
  const s = useGame().state;
  const [choice, setChoice] = useState('');
  const items = nurtureItems(s);
  if (!items.length) return null;
  const chosen = items.includes(choice) ? choice : '';
  const why = chosen ? blocker(chosen) : null;
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      <SteadySelect aria-label={`Gift for ${who}`} value={chosen} onChange={(e) => setChoice(e.target.value)} style={{ flex: '1 1 140px', minWidth: 0 }}>
        <option value="">Give them…</option>
        {items.map((id) => (
          <option key={id} value={id}>
            {ITEMS[id].name} ({fmt(s.bank[id])})
          </option>
        ))}
      </SteadySelect>
      <button
        className="small"
        disabled={!chosen || !!why}
        title={why ?? 'Once a day. It helps them on, and they will remember it.'}
        onClick={() => {
          if (onGive(chosen)) setChoice('');
        }}
      >
        Give
      </button>
      {why && <span className="faint text-xs">{why}</span>}
    </div>
  );
}
