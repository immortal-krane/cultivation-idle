import { useState } from 'react';
import { ITEMS } from '../../data/items';
import { TIERS, type DishEntry, type SettlementDef, type StallEntry, type TeaDef } from '../../data/settlements';
import { itemCount } from '../../engine/systems/inventory';
import { currentRegion, currentRegionId, isTravelling, regionHolder, regionName } from '../../engine/systems/map';
import { here, menuHere, stallsHere, teasHere } from '../../engine/systems/settlement';
import { regionDanger } from '../../data/map';
import { ModifierList } from '../components';
import { duration, fmt } from '../format';
import { useGame } from '../useGame';
import { regionArt } from '../art/gameArt';
import './world.css';

/**
 * Where you are standing, and who lives there.
 *
 * The venues are `<details>` rather than tabs on purpose: a market list is long, a menu is short,
 * and a player comparing a robe against their purse wants both open at once. Folded shut by
 * default, the whole settlement fits on one screen and opens only what you came for.
 */
export function SettlementPanel() {
  const game = useGame();
  const s = game.state;
  const town = here(s);
  const region = currentRegion(s);
  const holder = regionHolder(s);
  const travelling = isTravelling(s);

  return (
    <>
      <section className="panel col mb-4">
        <RegionBanner id={currentRegionId(s)} />
        <div className="spread wrap">
          <h3>{regionName(currentRegionId(s))}</h3>
          <span className={region.danger >= 4 ? 'danger-text text-sm' : 'muted text-sm'}>{regionDanger(region.danger)}</span>
        </div>
        <p className="muted">{region.atmosphere}</p>
        <div className="kv detail-2">
          <span>Terrain</span>
          <span>{region.terrain}</span>
          <span>Weather</span>
          <span>{region.weather}</span>
          <span>Held by</span>
          <span>{holder ?? 'Nobody, and that is the problem'}</span>
          <span>Grows here</span>
          <span>{region.natives.map((n) => ITEMS[n.itemId]?.name ?? n.itemId).join(', ')}</span>
        </div>
      </section>

      {travelling ? (
        <section className="panel col">
          <h3>Still walking</h3>
          <span className="muted">Nothing is open on the road. See the Travel tab for how far is left.</span>
        </section>
      ) : town ? (
        <Settlement town={town} />
      ) : (
        <Wilderness />
      )}
    </>
  );
}

function Wilderness() {
  const game = useGame();
  return (
    <section className="panel col">
      <h3>Nobody lives here</h3>
      <p className="muted">
        No market, no kitchen, no auctioneer. Whatever you are carrying, you carry until you reach somewhere with a
        roof on it. Places like this are worth standing in for what grows here, not for what can be bought.
      </p>
      <span className="faint text-sm">
        {game.state.map.visited.length} of the region&rsquo;s places seen so far.
      </span>
    </section>
  );
}

function Settlement({ town }: { town: SettlementDef }) {
  const rule = TIERS[town.tier];
  return (
    <>
      <section className="panel col mb-4">
        <div className="spread wrap">
          <h3>{town.name}</h3>
          <span className="tag">{rule.name}</span>
        </div>
        <p className="muted">{town.description}</p>
        <span className="gold text-sm">{town.specialtyNote}</span>
      </section>

      {town.venues.includes('market') && <Market town={town} />}
      {town.venues.includes('restaurant') && <Restaurant town={town} />}
      {town.venues.includes('teahouse') && <Teahouse />}
      {town.venues.includes('auction') ? (
        <div className="faint text-sm mt-3">
          There is an auction hall here. Its board is on the <strong>Auction</strong> tab.
        </div>
      ) : (
        <div className="faint text-sm mt-3">No auction hall in {town.name}. The nearest is in a bigger place.</div>
      )}
    </>
  );
}

// ── The market ───────────────────────────────────────────

type Side = 'buy' | 'sell';

function Market({ town }: { town: SettlementDef }) {
  const game = useGame();
  const s = game.state;
  const [side, setSide] = useState<Side>('buy');
  const stock = stallsHere(s);
  const rule = TIERS[town.tier];

  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">🏮 Market</span>
        <span className="faint text-xs">
          {stock.length} on the shelves · pays {Math.round(100 / rule.markup)}% of what it charges
        </span>
      </summary>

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
    </details>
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
  const carried = Object.entries(s.bank)
    .filter(([id, qty]) => qty > 0 && (ITEMS[id]?.sellPrice ?? 0) > 0)
    .sort((a, b) => (ITEMS[b[0]].sellPrice * b[1]) - (ITEMS[a[0]].sellPrice * a[1]));

  if (carried.length === 0) return <div className="faint text-sm">You are carrying nothing anyone here wants.</div>;

  return (
    <div className="col stack-1">
      {carried.map(([id, qty]) => {
        const item = ITEMS[id];
        return (
          <div key={id} className="spread wrap stall-row">
            <span title={item.description}>
              {item.icon} {item.name} <span className="faint text-xs">×{fmt(qty)}</span>
            </span>
            <span className="row">
              <span className="gold">💠 {fmt(item.sellPrice)} each</span>
              <button className="small" aria-label={`Sell one ${item.name}`} onClick={() => game.sellGoods(id, 1)}>
                Sell 1
              </button>
              <button className="small" aria-label={`Sell all ${item.name}`} onClick={() => game.sellGoods(id, qty)}>
                Sell all ({fmt(item.sellPrice * qty)})
              </button>
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ── The restaurant ───────────────────────────────────────

function Restaurant({ town }: { town: SettlementDef }) {
  const game = useGame();
  const menu = menuHere(game.state);
  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">🍜 Restaurant</span>
        <span className="faint text-xs">{menu.length} dishes · served at the table, not wrapped to take away</span>
      </summary>
      <div className="muted text-sm mb-3">
        The kitchen in {town.name} charges a great deal more than the ingredients are worth, because you are buying the
        part you did not have to do. Cooking it yourself is always cheaper, and always slower.
      </div>
      <div className="col stack-1">
        {menu.map((d) => (
          <Dish key={d.itemId} dish={d} />
        ))}
      </div>
    </details>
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

function Teahouse() {
  const game = useGame();
  const s = game.state;
  const teas = teasHere(s);
  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">🍵 Teahouse</span>
        <span className="faint text-xs">Cultivation, not combat — and it takes the same slot a meal does</span>
      </summary>
      <div className="muted text-sm mb-3">
        A pot sits with you for as long as it lasts. You can have eaten or you can have drunk, not both, so the cup is a
        decision about what the next hour is for.
      </div>
      <div className="col stack-1">
        {teas.map((t) => (
          <Tea key={t.id} tea={t} />
        ))}
      </div>
    </details>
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

/** The picture of a place, if `npm run art` has made one. */
function RegionBanner({ id }: { id: string }) {
  const src = regionArt(id);
  if (!src) return null;
  return <img src={src} alt="" className="region-banner tall" loading="lazy" decoding="async" />;
}
