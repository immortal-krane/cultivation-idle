import { useState } from 'react';
import { ITEMS } from '../../data/items';
import { TIERS, type DishEntry, type SettlementDef, type StallEntry, type TeaDef } from '../../data/settlements';
import { itemCount } from '../../engine/systems/inventory';
import { isJunk, junkForSale, menuHere, stallsHere, teasHere } from '../../engine/systems/settlement';
import { AmountSlider, ModifierList } from '../components';
import { duration, fmt } from '../format';
import { useGame } from '../useGame';
import { MerchantStalls } from '../Merchants';
import './world.css';

/**
 * What is inside a town: its market, its kitchen and its teahouse.
 *
 * These used to be folds on a tab of the World page. The World page is now its map, and a town
 * opens in a sheet in front of it (PlaceSheet.tsx) with one tab per venue — so each venue here is
 * just its contents, with no fold or frame of its own. The sheet decides how they are laid out.
 */

// ── The market ───────────────────────────────────────────

type Side = 'buy' | 'sell';

export function MarketVenue({ town }: { town: SettlementDef }) {
  const game = useGame();
  const s = game.state;
  const [side, setSide] = useState<Side>('buy');
  const stock = stallsHere(s);
  const rule = TIERS[town.tier];

  return (
    <div className="col stack-3">
      {/* A travelling merchant in town lays out their goods beside the stalls (data/merchants.ts). */}
      <MerchantStalls />
      <span className="faint text-xs">
        {stock.length} on the shelves · pays {Math.round(100 / rule.markup)}% of what it charges
      </span>

      <div className="tabs" role="tablist" aria-label="Market side">
        {(
          [
            ['buy', 'Buy'],
            ['sell', 'Sell what you carry'],
          ] as [Side, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={side === id} className={side === id ? 'active' : ''} onClick={() => setSide(id)}>
            {label}
          </button>
        ))}
      </div>

      {side === 'buy' ? <BuyList stock={stock} /> : <SellList />}
    </div>
  );
}

const BUY_AMOUNTS = [1, 10, 100];

function BuyList({ stock }: { stock: StallEntry[] }) {
  const game = useGame();
  const s = game.state;
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const shown = needle ? stock.filter((e) => ITEMS[e.itemId].name.toLowerCase().includes(needle)) : stock;

  return (
    <>
      <label className="col stack-1 mb-3">
        <span className="faint text-xs">Find on the shelves</span>
        <input type="search" value={filter} placeholder="Name of a thing" onChange={(e) => setFilter(e.target.value)} />
      </label>
      {shown.length === 0 && <div className="faint text-sm">Nothing here by that name.</div>}
      <div className="col stack-1">
        {shown.map((e) => {
          const item = ITEMS[e.itemId];
          const own = itemCount(s, e.itemId);
          return (
            <div key={e.itemId} className="spread wrap stall-row">
              <span title={item.description}>
                {item.icon} {item.name}
                {e.local && <span className="jade text-xs"> · local</span>}
                {own > 0 && <span className="faint text-xs"> (own {fmt(own)})</span>}
              </span>
              <span className="row">
                <span className="gold">💠 {fmt(e.price)}</span>
                {BUY_AMOUNTS.map((n) => (
                  <button
                    key={n}
                    className="small"
                    disabled={s.spiritStones < e.price * n}
                    aria-label={`Buy ${n} ${item.name}`}
                    onClick={() => game.buyGoods(e.itemId, n)}
                  >
                    ×{n}
                  </button>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

function SellList() {
  const game = useGame();
  const s = game.state;
  // One row open at a time, with its amount: pressing Sell on another row moves the slider there.
  const [open, setOpen] = useState<{ id: string; qty: number } | null>(null);
  const carried = Object.entries(s.bank)
    .filter(([id, qty]) => qty > 0 && (ITEMS[id]?.sellPrice ?? 0) > 0)
    .sort((a, b) => (ITEMS[b[0]].sellPrice * b[1]) - (ITEMS[a[0]].sellPrice * a[1]));

  const junk = junkForSale(s);
  const junkPays = junk.reduce((sum, j) => sum + j.paid, 0);

  if (carried.length === 0) return <div className="faint text-sm">You are carrying nothing anyone here wants.</div>;

  return (
    <div className="col stack-1">
      {junk.length > 0 ? (
        <button className="primary" onClick={() => game.sellJunk()}>
          🗑 Sell all junk: {junk.length} {junk.length === 1 ? 'kind' : 'kinds'} for 💠 {fmt(junkPays)}
        </button>
      ) : (
        <span className="faint text-xs">Mark things as junk in your storage ring, and they can all be sold here at once.</span>
      )}
      {carried.map(([id, qty]) => {
        const item = ITEMS[id];
        const isOpen = open?.id === id;
        const amount = open && open.id === id ? Math.min(open.qty, qty) : 1;
        return (
          <div key={id} className="stall-row">
            <div className="spread wrap">
              <span title={item.description}>
                {item.icon} {item.name} <span className="faint text-xs">×{fmt(qty)}</span>
                {isJunk(s, id) && <span className="faint text-xs"> · junk</span>}
              </span>
              <span className="row">
                <span className="gold">💠 {fmt(item.sellPrice)} each</span>
                <button
                  className="small"
                  aria-expanded={isOpen}
                  aria-label={`Sell ${item.name}: choose how many`}
                  onClick={() => setOpen(isOpen ? null : { id, qty: 1 })}
                >
                  {isOpen ? 'Close' : 'Sell…'}
                </button>
              </span>
            </div>
            {/* How many, on a slider: from one to everything you carry. It starts at one, so a
                valuable stack is never sold whole by a slip. */}
            {isOpen && (
              <div className="sell-amount">
                <AmountSlider value={amount} max={qty} onChange={(n) => setOpen({ id, qty: n })} label={`How many ${item.name} to sell`} />
                <button
                  className="primary small"
                  onClick={() => {
                    game.sellGoods(id, amount);
                    setOpen(amount >= qty ? null : { id, qty: 1 });
                  }}
                >
                  Sell {fmt(amount)} for 💠 {fmt(item.sellPrice * amount)}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── The restaurant ───────────────────────────────────────

export function RestaurantVenue({ town }: { town: SettlementDef }) {
  const game = useGame();
  const menu = menuHere(game.state);
  return (
    <div className="col stack-3">
      <span className="faint text-xs">{menu.length} dishes · served at the table, not wrapped to take away</span>
      <div className="muted text-sm detail-2">
        The kitchen in {town.name} charges a great deal more than the ingredients are worth, because you are buying the
        part you did not have to do. Cooking it yourself is always cheaper, and always slower.
      </div>
      <div className="col stack-1">
        {menu.map((d) => (
          <Dish key={d.itemId} dish={d} />
        ))}
      </div>
    </div>
  );
}

function Dish({ dish }: { dish: DishEntry }) {
  const game = useGame();
  const s = game.state;
  const item = ITEMS[dish.itemId];
  const food = item.food!;
  return (
    <div className="spread wrap stall-row">
      <span className="col" style={{ gap: 2 }}>
        <span>
          {item.icon} {item.name}
        </span>
        <span className="faint text-xs">
          Restores {fmt(food.heal)} vitality
          {food.buff && ` · ${food.buff.name} for ${duration(food.buff.durationSec)}`}
        </span>
        {food.buff && <ModifierList modifiers={food.buff.modifiers} />}
      </span>
      <span className="row">
        <span className="gold">💠 {fmt(dish.price)}</span>
        <button className="small primary" disabled={s.spiritStones < dish.price} onClick={() => game.eatOut(dish.itemId)}>
          Order
        </button>
      </span>
    </div>
  );
}

// ── The teahouse ─────────────────────────────────────────

export function TeahouseVenue() {
  const game = useGame();
  const s = game.state;
  const teas = teasHere(s);
  return (
    <div className="col stack-3">
      <span className="faint text-xs">Cultivation, not combat — and it takes the same slot a meal does</span>
      <div className="muted text-sm detail-2">
        A pot sits with you for as long as it lasts. You can have eaten or you can have drunk, not both, so the cup is a
        decision about what the next hour is for.
      </div>
      <div className="col stack-1">
        {teas.map((t) => (
          <Tea key={t.id} tea={t} />
        ))}
      </div>
    </div>
  );
}

function Tea({ tea }: { tea: TeaDef }) {
  const game = useGame();
  const s = game.state;
  return (
    <div className="spread wrap stall-row">
      <span className="col" style={{ gap: 2 }}>
        <strong>{tea.name}</strong>
        <span className="muted text-xs">{tea.description}</span>
        <span className="faint text-xs">Lasts {duration(tea.durationSec)}</span>
        <ModifierList modifiers={tea.modifiers} />
      </span>
      <span className="row">
        <span className="gold">💠 {fmt(tea.price)}</span>
        <button className="small primary" disabled={s.spiritStones < tea.price} onClick={() => game.takeTea(tea.id)}>
          Sit down
        </button>
      </span>
    </div>
  );
}
