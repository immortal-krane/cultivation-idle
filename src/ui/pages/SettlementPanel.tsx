import { queueShortOf, queueUses, readQueue, removalHoldsUp } from '../../engine/systems/queueProjection';
import { Fragment, useRef, useState } from 'react';
import { SpendableNote } from '../PlanningClarity'; // the Foundations audit, 8 Dec 2026
import { lastMeal, rememberMeal } from '../recentPlaces';
import { ITEMS } from '../../data/items';
import { compareItems, itemMatches, itemName } from '../../data/itemNames';
import { WithCompare } from '../Comparison';
import { TIERS, type DishEntry, type SettlementDef, type StallEntry, type TeaDef } from '../../data/settlements';
import { itemCount } from '../../engine/systems/inventory';
import { activeMeal, mealDuration, mealOutcome } from '../../engine/systems/inventory';
import { isJunk, isLocked, junkForSale, menuHere, spareToSell, stallsHere, teasHere } from '../../engine/systems/settlement';
import { NATAL_KEPT, natalSpares } from '../../engine/systems/natal';
import { courtesyHere } from '../../engine/systems/recognition';
import { AmountSlider, ModifierList } from '../components';
import { stillNeeded } from '../stillNeeded';
import { useReturnTrip } from '../returnTrip';
import { duration, fmt } from '../format';
import { useGame } from '../useGame';
import { sellValue } from '../../engine/systems/unions';
import { PurseBar } from '../Purse';
import { CodexTick, ItemName, UpgradeTag } from '../ItemTip';
import { Num } from '../Num';
import { useRecordSpend } from '../purseTally';
import { ITEM_GROUPS, itemGroup, NOT_GEAR } from '../itemGroups';
import { MerchantStalls } from '../Merchants';
import { TeahouseTalk } from '../Wilds';
import { RoughStoneTable } from '../Finds';
import './world.css';
import { FavStar } from '../FavStar';
import { favouritesFirst, isFavourite } from '../../engine/systems/presets';
import { JunkSaleButton } from '../JunkSale';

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
      <PurseBar>
      {/* A travelling merchant in town lays out their goods beside the stalls (data/merchants.ts). */}
      <MerchantStalls />
      {/* Stone gambling (roadmap stage 57, Release 3). */}
      <RoughStoneTable />
      <span className="faint text-xs">
        {stock.length} on the shelves · pays {Math.round(100 / rule.markup)}% of what it charges
        {courtesyHere(s) > 0 && <span className="jade"> · a courtesy price for you: {Math.round(courtesyHere(s) * 100)}% off its goods</span>}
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
      </PurseBar>
    </div>
  );
}

const BUY_AMOUNTS = [1, 10, 100];
/** The most an amount of your own can be, at one press (a player hit the old million cap late on). */
const BUY_MAX = 1_000_000_000_000;

// The market's shelves in kinds, as the auction has them, and in order of price (a player asked).
export type Order = 'cheap' | 'dear' | 'name' | 'stack';
const ORDERS: { id: Order; label: string; sell?: boolean }[] = [
  { id: 'stack', label: 'Worth of what you carry', sell: true },
  { id: 'cheap', label: 'Price, low to high' },
  { id: 'dear', label: 'Price, high to low' },
  { id: 'name', label: 'Name' },
];

/** The kinds on offer as tabs (only those with something in them), and the order to list them in. */
export function Shelves({ ids, kind, setKind, order, setOrder, sell = false, notGear = false }: { ids: string[]; kind: string; setKind: (k: string) => void; order: Order; setOrder: (o: Order) => void; sell?: boolean; notGear?: boolean }) {
  const present = new Set(ids.map(itemGroup));
  // 'All but gear' where it is asked for and means something: gear and something else on the shelves.
  const butGear = notGear && present.has('Gear') && present.size > 1 ? [NOT_GEAR] : [];
  const kinds = ['All', ...butGear, ...ITEM_GROUPS.map(([label]) => label).filter((l) => present.has(l)), ...(present.has('Other') ? ['Other'] : [])];
  return (
    <div className="col stack-2 mb-3">
      <div className="tabs" role="tablist" aria-label="Kinds of goods">
        {kinds.map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? 'active' : ''} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>
      <label className="row">
        <span className="faint text-xs">Order by</span>
        <select value={order} onChange={(e) => setOrder(e.target.value as Order)}>
          {ORDERS.filter((o) => sell || !o.sell).map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function BuyList({ stock }: { stock: StallEntry[] }) {
  const game = useGame();
  const s = game.state;
  const record = useRecordSpend();
  // Sent here for something a plan is short of (ui/returnTrip.ts): the shelves open on it (roadmap stage 52).
  const tripFor = useReturnTrip();
  const [filter, setFilter] = useState(() => {
    const base = tripFor ? (ITEMS[tripFor.itemId]?.baseId ?? tripFor.itemId) : null;
    // Only when these shelves carry it: otherwise the list would open empty.
    return base && stock.some((e) => (ITEMS[e.itemId]?.baseId ?? e.itemId) === base) ? ITEMS[base].name : '';
  });
  const [kind, setKind] = useState('All');
  const [order, setOrder] = useState<Order>('cheap');
  // An amount of your own beside ×1, ×10 and ×100 (ElOP: entering a purchase quantity by hand).
  const [own, setOwn] = useState('');
  const mine = Math.min(BUY_MAX, Math.floor(Number(own)));
  const amounts = mine >= 1 && !BUY_AMOUNTS.includes(mine) ? [...BUY_AMOUNTS, mine] : BUY_AMOUNTS;
  const offered = new Set(amounts);
  const trip = useReturnTrip();
  const needle = filter.trim().toLowerCase();
  const price = new Map(stock.map((e) => [e.itemId, e.price]));
  const base = (id: string) => `item:${ITEMS[id]?.baseId ?? id}`;
  const listed = stock
    .filter((e) => !needle || itemMatches(e.itemId, needle))
    .filter((e) => kind === 'All' || itemGroup(e.itemId) === kind)
    .sort(
      (a, b) =>
        (order === 'name' ? 0 : order === 'dear' ? price.get(b.itemId)! - price.get(a.itemId)! : price.get(a.itemId)! - price.get(b.itemId)!) || compareItems(a.itemId, b.itemId),
    );
  // Favourites first (roadmap stage 40, Haru).
  const starred = favouritesFirst(s, listed, (e) => base(e.itemId));
  // What is made here stands in its own section at the top, whatever the order chosen (Chaim, 2026-12-05).
  const madeHere = starred.filter((e) => e.local);
  const shown = [...madeHere, ...starred.filter((e) => !e.local)];
  const sectioned = madeHere.length > 0 && madeHere.length < shown.length;

  return (
    <>
      <div className="row wrap mb-3" style={{ gap: 12, alignItems: 'flex-end' }}>
        <label className="col stack-1" style={{ flex: '1 1 200px' }}>
          <span className="faint text-xs">Find on the shelves</span>
          <input type="search" value={filter} placeholder="Name of a thing" onChange={(e) => setFilter(e.target.value)} />
        </label>
        <label className="col stack-1" style={{ width: 130 }}>
          <span className="faint text-xs">Your own amount</span>
          <input type="number" min={1} max={BUY_MAX} inputMode="numeric" value={own} placeholder="e.g. 250" onChange={(e) => setOwn(e.target.value)} />
        </label>
        {/* The purse beside the prices (the UI review, 2026-12-09); each press says its whole price. */}
        <span className="col stack-1 text-sm">
          <span className="faint text-xs">Your purse</span>
          <span className="gold">💠 <Num n={s.spiritStones} /></span>
        </span>
        {/* The Foundations audit, 8 Dec 2026: what of the purse is already promised. */}
        <SpendableNote />
      </div>
      <Shelves ids={stock.map((e) => e.itemId)} kind={kind} setKind={setKind} order={order} setOrder={setOrder} />
      {shown.length === 0 && <div className="faint text-sm">{needle ? 'Nothing here by that name.' : 'Nothing of that kind on these shelves.'}</div>}
      <div className="col stack-1">
        {shown.map((e, at) => {
          const item = ITEMS[e.itemId];
          const own = itemCount(s, e.itemId);
          const heading = !sectioned ? null : at === 0 ? 'Made here' : at === madeHere.length ? 'Everything else' : null;
          return (
            <Fragment key={e.itemId}>
            {heading && <h4 className="faint text-xs" style={{ margin: at === 0 ? 0 : '8px 0 0' }}>{heading}</h4>}
            <WithCompare itemId={e.itemId}>
              {(compareButton, comparePanel) => (
            <div className="spread wrap stall-row">
              <span>
                <FavStar fav={base(e.itemId)} name={itemName(e.itemId)} />
                {item.icon} <ItemName id={e.itemId} />
                <CodexTick id={e.itemId} />
                <UpgradeTag id={e.itemId} />
                {e.local && <span className="jade text-xs"> · local</span>}
                {own > 0 && <span className="faint text-xs"> (own <Num n={own} />)</span>}
              </span>
              <span className="row">
                {compareButton}
                <span className="gold">💠 <Num n={e.price} /></span>
                {amounts.map((n) => (
                  <button
                    key={n}
                    className="small"
                    disabled={s.spiritStones < e.price * n}
                    aria-label={`Buy ${n} ${itemName(e.itemId)} for ${fmt(e.price * n)} spirit stones`}
                    title={`💠 ${fmt(e.price * n)} in all`}
                    onClick={() => game.buyGoods(e.itemId, n) && record(e.price * n)}
                  >
                    ×{n}
                  </button>
                ))}
                {(() => {
                  // What a tracked goal or the plan you left still needs (roadmap stage 52).
                  const want = stillNeeded(s, e.itemId, trip);
                  if (!want || offered.has(want.n) || want.n > BUY_MAX) return null;
                  return (
                    <button
                      className="small primary"
                      disabled={s.spiritStones < e.price * want.n}
                      aria-label={`Buy ${want.n} ${itemName(e.itemId)}, ${want.why}`}
                      title={`${want.n.toLocaleString()} ${want.why}: 💠 ${fmt(e.price * want.n)}`}
                      onClick={() => game.buyGoods(e.itemId, want.n) && record(e.price * want.n)}
                    >
                      ×{want.n.toLocaleString()} {want.why}
                    </button>
                  );
                })()}
              </span>
              {comparePanel}
            </div>
              )}
            </WithCompare>
            </Fragment>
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
  // What has been sold from the open row since it opened, said on a line kept for it, and the amount
  // the Sell button showed at that press (the guard below).
  const [sold, setSold] = useState<{ id: string; n: number; paid: number; at: number; shown: number } | null>(null);
  const [kind, setKind] = useState('All');
  const [order, setOrder] = useState<Order>('stack');
  // Locked things are left out: they cannot be sold, and they filled the list (Legion, 2026-11-29).
  const priced = Object.entries(s.bank).filter(([id, qty]) => qty > 0 && (ITEMS[id]?.sellPrice ?? 0) > 0);
  const sellable = priced.filter(([id]) => !isLocked(s, id));
  const lockedOut = priced.length - sellable.length;
  const sorted = sellable
    .filter(([id]) => kind === 'All' || itemGroup(id) === kind)
    .sort(
      (a, b) =>
        (order === 'name'
          ? 0
          : order === 'cheap'
            ? ITEMS[a[0]].sellPrice - ITEMS[b[0]].sellPrice
            : order === 'dear'
              ? ITEMS[b[0]].sellPrice - ITEMS[a[0]].sellPrice
              : ITEMS[b[0]].sellPrice * b[1] - ITEMS[a[0]].sellPrice * a[1]) || compareItems(a[0], b[0]),
    );
  const fresh = favouritesFirst(s, sorted, ([id]) => `item:${ITEMS[id]?.baseId ?? id}`).map(([id]) => id);

  // Rows hold their places while you sell (Atyi, 2026-11-25: "text repeatedly readjusts while selling
  // manually"). Ordered by the worth of each stack, a row sank past its neighbours as you sold from
  // it, and the next press landed on another row. The order is taken when the list opens, or when the
  // kind, the order or a favourite changes; after that a row only leaves when nothing of it is left,
  // and the row you are selling from stays, saying none are left, until you choose another.
  const key = `${kind}|${order}|${fresh.filter((id) => isFavourite(s, `item:${ITEMS[id]?.baseId ?? id}`)).join(',')}`;
  const placed = useRef<{ key: string; ids: string[] } | null>(null);
  let ids = fresh;
  if (placed.current && placed.current.key === key) {
    const now = new Set(fresh);
    const before = placed.current.ids;
    ids = [...before.filter((id) => now.has(id) || id === open?.id), ...fresh.filter((id) => !before.includes(id))];
  }
  placed.current = { key, ids };
  const junk = junkForSale(s);
  // What the queue will use of each, and what can go without holding it up (stage 67): read once for
  // the whole list, each stack worked out only when a craft could take from it.
  const plan = readQueue(s);

  if (sellable.length === 0 && !open) return <div className="faint text-sm">You are carrying nothing anyone here wants.</div>;

  return (
    <div className="col stack-1 sell-list">
      {junk.length > 0 ? (
        // Asks first, listing what goes, and sells exactly that list (JunkSale.tsx).
        <JunkSaleButton who="market" className="primary">
          🗑 Sell all junk: {junk.length} {junk.length === 1 ? 'kind' : 'kinds'} for 💠 {fmt(junk.reduce((n, j) => n + j.paid, 0))}…
        </JunkSaleButton>
      ) : (
        <span className="faint text-xs">Mark things as junk in your storage ring, and they can all be sold here at once.</span>
      )}
      <Shelves ids={sellable.map(([id]) => id)} kind={kind} setKind={setKind} order={order} setOrder={setOrder} sell />
      {lockedOut > 0 && (
        <span className="faint text-xs">
          {lockedOut} locked {lockedOut === 1 ? 'thing is' : 'things are'} not shown. Unlock in your storage ring to sell.
        </span>
      )}
      {ids.map((id) => {
        const item = ITEMS[id];
        const qty = s.bank[id] ?? 0;
        const gone = qty <= 0;
        const isOpen = open?.id === id;
        // The copy a natal bond lives in is not for sale; a spare of it is (systems/natal.ts). For
        // anything else, every one held can go.
        const spare = natalSpares(s, id);
        const kept = qty > 0 && spare < 1;
        const amount = isOpen ? Math.max(1, Math.min(open.qty, spare)) : 1;
        const locked = isLocked(s, id);
        const said = sold && sold.id === id ? sold : null;
        const wanted = queueUses(s, id, plan);
        const spareNow = isOpen ? spareToSell(s, id, plan) : 0;
        const holdsUp = isOpen && removalHoldsUp(s, id, amount, plan);
        const alreadyShort = isOpen && !holdsUp && queueShortOf(s, id, plan);
        return (
          <div key={id} className={`stall-row sell-row${gone ? ' sold-out' : ''}`}>
            {/* The name on a line of its own: what changes as you sell (how many are left) sits on
                the line below in a column of its own width, so it never pushes the name to wrap. */}
            <div className="sell-row-name">
              <FavStar fav={`item:${item.baseId ?? id}`} name={itemName(id)} />
              {item.icon} <ItemName id={id} />
              {isJunk(s, id) && <span className="faint text-xs"> · junk</span>}
              {locked && <span className="faint text-xs"> · 🔒 locked</span>}
              {kept && <span className="faint text-xs"> · your natal treasure, and it stays</span>}
              {!kept && spare < qty && <span className="faint text-xs"> · one is your natal treasure and stays</span>}
              {wanted > 0 && <span className="warning-text text-xs"> · your queue will use {fmt(wanted)}</span>}
            </div>
            <div className="sell-row-line">
              <span className="sell-held faint text-xs">{gone ? 'none left' : `×${fmt(qty)} held`}</span>
              <span className="gold sell-each">💠 {fmt(sellValue(s, id))} each</span>
              <button
                className="small sell-toggle"
                aria-expanded={isOpen}
                aria-label={`Sell ${itemName(id)}: choose how many`}
                disabled={locked || kept || (gone && !isOpen)}
                title={locked ? 'Locked in your ring. Unlock it there to sell it.' : kept ? NATAL_KEPT : undefined}
                onClick={() => {
                  setOpen(isOpen ? null : { id, qty: 1 });
                  if (!isOpen) setSold(null);
                }}
              >
                {isOpen ? 'Close' : 'Sell…'}
              </button>
            </div>
            {/* How many, on a slider: from one to everything you carry. It starts at one, so a
                valuable stack is never sold whole by a slip. */}
            {isOpen && (
              <div className="sell-amount">
                <fieldset className="sell-slider" disabled={gone || kept}>
                  <AmountSlider value={amount} max={Math.max(1, spare)} onChange={(n) => setOpen({ id, qty: n })} label={`How many ${itemName(id)} to sell`} />
                </fieldset>
                {/* Fills in what can go and nothing more; the Sell button still sells it. */}
                <button
                  className="small sell-spare"
                  disabled={gone || locked || kept || spareNow < 1}
                  title={spareNow < 1 ? 'None spare: your queue, a goal or a low-stock suggestion counts on all of these' : 'Fill in how many can go without holding up your queue or a goal'}
                  onClick={() => setOpen({ id, qty: spareNow })}
                >
                  Sell spare{spareNow > 0 ? ` (${fmt(spareNow)})` : ''}
                </button>
                <button
                  className="primary small sell-go"
                  disabled={gone || locked || kept}
                  onClick={() => {
                    // A press that follows the last one at once, on a button that now says another
                    // amount (it goes back to one after each sale), is the same press twice: ignored.
                    if (said && Date.now() - said.at < 450 && said.shown !== amount) return;
                    const before = game.state.spiritStones;
                    if (!game.sellGoods(id, amount)) return;
                    const paid = game.state.spiritStones - before;
                    setSold({ id, n: (said?.n ?? 0) + amount, paid: (said?.paid ?? 0) + paid, at: Date.now(), shown: amount });
                    setOpen({ id, qty: 1 });
                  }}
                >
                  {gone ? (
                    'None left'
                  ) : kept ? (
                    'Your natal treasure stays'
                  ) : (
                    <>
                      Sell {fmt(amount)} for 💠 {fmt(item.sellPrice * amount)}
                    </>
                  )}
                </button>
                {/* Room kept for what was sold, so the line appearing moves nothing. */}
                {holdsUp && <span className="warning-text text-xs">Selling {fmt(amount)} makes a queued craft wait.</span>}
                {alreadyShort && <span className="faint text-xs">A queued craft is already short of this; selling {fmt(amount)} does not make it wait longer.</span>}
                <span className="sell-feedback text-xs" role="status">
                  {said ? `Sold ${fmt(said.n)} for 💠 ${fmt(said.paid)}${gone ? ', the last of them' : ''}.` : ''}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── The meal you have (a player, 2026-11-21) ──

/** The meal's blessing holding now, what it gives and how long it has left, and the one-meal rule. */
function CurrentMeal() {
  const game = useGame();
  const meal = activeMeal(game.state);
  return (
    <div className="panel col stack-1" style={{ padding: 8 }}>
      {meal ? (
        <>
          <span className="text-sm">
            Your meal now: <strong>{meal.name}</strong>, {duration(meal.remainingSec)} left
          </span>
          <ModifierList modifiers={meal.modifiers} />
        </>
      ) : (
        <span className="text-sm muted">No meal's blessing holds on you now.</span>
      )}
      <span className="faint text-xs">
        One meal at a time, food or tea alike. Ordering the same again starts its time afresh; anything else takes its place, and what is left of
        the old one is lost.
      </span>
    </div>
  );
}

/** What ordering this would do to the meal you have, said beside its price. */
function MealEffect({ name, durationSec }: { name: string; durationSec: number }) {
  const game = useGame();
  const o = mealOutcome(game.state, name, durationSec);
  if (o.kind === 'new') return null;
  return o.kind === 'refresh' ? (
    <span className="jade text-xs">Refreshes it: {duration(o.leftSec)} left becomes {duration(o.newSec)}</span>
  ) : (
    <span className="warning-text text-xs">
      Replaces {o.current} ({duration(o.leftSec)} left)
    </span>
  );
}

// ── The restaurant ───────────────────────────────────────

export function RestaurantVenue({ town }: { town: SettlementDef }) {
  const game = useGame();
  // Favourite dishes first (roadmap stage 40, Haru).
  const menu = favouritesFirst(game.state, menuHere(game.state), (d) => `item:${ITEMS[d.itemId]?.baseId ?? d.itemId}`);
  return (
    <div className="col stack-3">
      <PurseBar>
      <span className="faint text-xs">{menu.length} dishes · served at the table, not wrapped to take away</span>
      <div className="muted text-sm detail-2">
        The kitchen in {town.name} charges a great deal more than the ingredients are worth, because you are buying the
        part you did not have to do. Cooking it yourself is always cheaper, and always slower.
      </div>
      <CurrentMeal />
      {(() => {
        // Order again (roadmap stage 52): your last dish first, when this kitchen serves it, with what
        // it would do to the meal you have now said on it as on every dish.
        const again = lastMeal();
        const dish = again ? menu.find((d) => d.itemId === again) : undefined;
        return dish ? (
          <div className="col stack-1" aria-label="Order again">
            <span className="muted text-xs">Order again</span>
            <Dish dish={dish} />
          </div>
        ) : null;
      })()}
      <div className="col stack-1">
        {menu.map((d) => (
          <Dish key={d.itemId} dish={d} />
        ))}
      </div>
      </PurseBar>
    </div>
  );
}

function Dish({ dish }: { dish: DishEntry }) {
  const game = useGame();
  const s = game.state;
  const record = useRecordSpend();
  const item = ITEMS[dish.itemId];
  const food = item.food!;
  return (
    <div className="spread wrap stall-row">
      <span className="col" style={{ gap: 2 }}>
        <span>
          <FavStar fav={`item:${item.baseId ?? dish.itemId}`} name={item.name} />
          {item.icon} {item.name}
          <CodexTick id={dish.itemId} />
        </span>
        <span className="faint text-xs">
          Restores {fmt(food.heal)} vitality
          {food.buff && ` · ${food.buff.name} for ${duration(mealDuration(s, food.buff.durationSec))}`}
        </span>
        {food.buff && <ModifierList modifiers={food.buff.modifiers} />}
        {food.buff && <MealEffect name={food.buff.name} durationSec={mealDuration(s, food.buff.durationSec)} />}
      </span>
      <span className="row">
        <span>💠 {fmt(dish.price)}</span>
        <button className="small" disabled={s.spiritStones < dish.price} onClick={() => game.eatOut(dish.itemId) && (rememberMeal(dish.itemId), record(dish.price))}>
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
      <PurseBar>
      <span className="faint text-xs">Cultivation, not combat — and it takes the same slot a meal does</span>
      <div className="muted text-sm detail-2">
        A pot sits with you for as long as it lasts. You can have eaten or you can have drunk, not both, so the cup is a
        decision about what the next hour is for.
      </div>
      <CurrentMeal />
      {/* Rumours over the cups (roadmap stage 57, systems/wilds.ts). */}
      <TeahouseTalk />
      <div className="col stack-1">
        {teas.map((t) => (
          <Tea key={t.id} tea={t} />
        ))}
      </div>
      </PurseBar>
    </div>
  );
}

function Tea({ tea }: { tea: TeaDef }) {
  const game = useGame();
  const s = game.state;
  const record = useRecordSpend();
  return (
    <div className="spread wrap stall-row">
      <span className="col" style={{ gap: 2 }}>
        <strong>{tea.name}</strong>
        <span className="muted text-xs">{tea.description}</span>
        <span className="faint text-xs">Lasts {duration(tea.durationSec)}</span>
        <ModifierList modifiers={tea.modifiers} />
        <MealEffect name={tea.name} durationSec={tea.durationSec} />
      </span>
      <span className="row">
        <span>💠 {fmt(tea.price)}</span>
        <button className="small" disabled={s.spiritStones < tea.price} onClick={() => game.takeTea(tea.id) && record(tea.price)}>
          Sit down
        </button>
      </span>
    </div>
  );
}
