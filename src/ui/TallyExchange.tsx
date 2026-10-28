import { TALLY } from '../data/caches';
import { ITEMS } from '../data/items';
import { daysToNewShelf, exchangeBlocker, exchangeOffer } from '../engine/systems/caches';
import { itemCount } from '../engine/systems/inventory';
import { ItemName } from './ItemTip';
import { useGame } from './useGame';

/**
 * The Tally Exchange (data/caches.ts): what the Jade Tallies dug from buried caches buy. Its shelf
 * changes each week, one of each thing on it, so there is always a reason to go out walking again.
 */
export function TallyExchange() {
  const game = useGame();
  const s = game.state;
  const held = itemCount(s, TALLY);
  const shelf = exchangeOffer(s);
  const days = daysToNewShelf(s);
  return (
    <div className="col stack-2">
      <span className="muted text-sm">
        Jade Tallies are dug up from the caches buried in every land each day: walk a land, and the top bar says which way the
        nearest lies. You hold <strong>{held.toLocaleString()}</strong>.
      </span>
      <span className="faint text-xs">
        One of each, this week. The shelf changes in {days === 1 ? 'a day' : `${days} days`}.
      </span>
      {shelf.length === 0 && <span className="faint">Nothing on the shelf for your realm this week.</span>}
      {shelf.map((e) => {
        const why = exchangeBlocker(s, e.itemId);
        return (
          <div key={e.itemId} className="exchange-row">
            <span className="col" style={{ gap: 2, flex: '1 1 200px', minWidth: 0 }}>
              <span>
                {ITEMS[e.itemId]?.icon} <ItemName id={e.itemId} />
              </span>
              <span className="faint text-xs">{ITEMS[e.itemId]?.description}</span>
            </span>
            <button className="small primary" disabled={!!why} title={why ?? undefined} onClick={() => game.buyFromExchange(e.itemId)}>
              {e.bought ? 'Taken' : `🀄 ${e.price}`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
