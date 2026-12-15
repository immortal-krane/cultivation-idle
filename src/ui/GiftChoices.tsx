import { useState } from 'react';
import type { CompanionDef } from '../data/companions';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { giftableQty, giftTaste } from '../engine/systems/companions';
import { natalSpares } from '../engine/systems/natal';
import { useGame } from './useGame';

const TASTE_ICON = { loved: '❤️', liked: '👍', neutral: '·', disliked: '👎' } as const;
const TASTE_ORDER = ['loved', 'liked', 'neutral', 'disliked'] as const;
const SHOWN = 40;

/**
 * Everything you hold that could be given to someone, with a search. Put it on the page only while the
 * picker is open: the ring can hold thousands of items, and listing them all on every card froze the
 * Fellow Daoists page and then the Martial Stage's Rivals. What they love comes first once their tastes
 * are known, then the rest in name order. A spare of a natal treasure is counted without the copy that stays.
 */
export function GiftChoices({ def, revealed, chosen, onChoose }: { def: CompanionDef; revealed: boolean; chosen: string; onChoose: (itemId: string) => void }) {
  const s = useGame().state;
  const [search, setSearch] = useState('');
  const wanted = search.trim().toLowerCase();
  const options = Object.keys(s.bank)
    .filter((id) => ITEMS[id] && giftableQty(s, id) > 0 && itemName(id).toLowerCase().includes(wanted))
    .map((id) => ({ id, taste: giftTaste(def, id) }))
    .sort((a, b) => (revealed ? TASTE_ORDER.indexOf(a.taste) - TASTE_ORDER.indexOf(b.taste) : 0) || compareItems(a.id, b.id));
  return (
    <div className="col" style={{ gap: 4 }}>
      <input type="search" aria-label={`Search gifts for ${def.name}`} placeholder="Search your gifts" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus />
      <div className="col" style={{ gap: 2, maxHeight: 220, overflowY: 'auto' }} role="listbox" aria-label={`Gifts for ${def.name}`}>
        {options.length === 0 && <span className="muted text-xs">{wanted ? 'Nothing matches.' : 'You hold nothing to give.'}</span>}
        {options.slice(0, SHOWN).map((o) => (
          <button key={o.id} className="small" role="option" aria-selected={o.id === chosen} style={{ textAlign: 'left' }} onClick={() => onChoose(o.id)}>
            {revealed ? `${TASTE_ICON[o.taste]} ` : ''}
            {itemName(o.id)} ({natalSpares(s, o.id)})
          </button>
        ))}
        {options.length > SHOWN && <span className="faint text-xs">{options.length - SHOWN} more: type to narrow the list.</span>}
      </div>
    </div>
  );
}
