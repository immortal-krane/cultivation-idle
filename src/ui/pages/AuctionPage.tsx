import { isLocked } from '../../engine/systems/settlement';
import { SpendableNote } from '../PlanningClarity'; // the Foundations audit, 8 Dec 2026
import { chancePct } from '../oddsText';
import { useState } from 'react';
import {
  AUCTION_INTERVAL_DAYS,
  HOUSE_TASTES,
  CONSIGNMENT_FEE_PCT,
  consignmentValue,
  CONSIGN_SLOTS,
  minimumRaise,
} from '../../data/auction';
import { ITEMS } from '../../data/items';
import { compareItems, itemMatches, itemName } from '../../data/itemNames';
import { WithCompare } from '../Comparison';
import { SETTLEMENT_BY_ID } from '../../data/settlements';
import { TREASURE_BY_ID } from '../../data/treasures';
import { ELEMENT_INFO } from '../../data/roots';
import {
  auctionAmbushChance,
  auctionBlocker,
  nearestHall,
  auctionOpen,
  bidderName,
  consignBlocker,
  daysUntilAuction,
} from '../../engine/systems/auction';
import type { AuctionLotState } from '../../engine/state';
import { natalSpares } from '../../engine/systems/natal';
import { AmountSlider, ModifierList } from '../components';
import { itemGroup } from '../itemGroups';
import { Shelves, type Order } from './SettlementPanel';
import { fmt, purseText, fmtInt } from '../format';
import { useGame } from '../useGame';
import { CodexTick, UpgradeTag } from '../ItemTip';

export function AuctionHall() {
  const game = useGame();
  const s = game.state;
  const open = auctionOpen(s);
  const away = auctionBlocker(s);
  // Which hall holds this board, and which would hold the next if it opened now (HOUSE_TASTES).
  const hall = s.auction.townId ? SETTLEMENT_BY_ID[s.auction.townId] : null;
  const nextId = nearestHall(s);
  const next = nextId ? SETTLEMENT_BY_ID[nextId] : null;
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div>
      {/* The hall is a building in a town. Saying so before the board, rather than after a bid is
          refused, is the difference between a rule and a bug. */}
      {away && (
        <section className="panel col mb-4" style={{ borderColor: 'var(--gold)' }}>
          <h2 className="h3">You are not in the hall</h2>
          <span className="muted">{away} The board below is what the criers are calling. You can read it from here, but bid only in the hall.</span>
        </section>
      )}
      <div className="two-col mb-4">
        <section className="panel col">
          <h2 className="h3">{open ? 'The hall is open' : 'The hall is shut'}</h2>
          {open ? (
            <span className="muted">
              {hall ? <>The board is called in {hall.name}. </> : null}It closes at the end of the day. Anything you have not settled by then goes to
              whoever is standing highest.
            </span>
          ) : (
            <span className="muted">
              The auctioneer opens the doors every {AUCTION_INTERVAL_DAYS} days, in the hall nearest you
              {next ? <> (now {next.name})</> : null}. <strong>{daysUntilAuction(s)}</strong> {daysUntilAuction(s) === 1 ? 'day' : 'days'} to wait.
            </span>
          )}
          {(open ? hall : next) && HOUSE_TASTES[(open ? hall : next)!.id] && (
            <span className="faint text-sm detail-2">{HOUSE_TASTES[(open ? hall : next)!.id].note}</span>
          )}
          <div className="kv detail-2">
            <span>Spirit stones</span>
            <span>{purseText(s.spiritStones)}</span>
            <span>Auctions held</span>
            <span>{s.auction.number}</span>
            <span>Lots won</span>
            <span>{s.auction.lotsWon}</span>
            <span>Spent here</span>
            <span>{s.auction.totalSpent.toLocaleString()}</span>
          </div>
        </section>

        <section className="panel col">
          <h2 className="h3">Renown</h2>
          <span className="muted text-sm detail-2">
            Every lot you win in front of a full room is remembered. A name worth robbing is a name worth
            following home.
          </span>
          <span className="faint text-xs">
            Unwanted attention is the chance, after each lot you win, that somebody follows you. A sharp spiritual sense sees them
            coming; otherwise you fight them, for their purse or a tenth of what you paid. The lot is never taken, and each
            ambush cools your renown.
          </span>
          <div className="kv detail-3">
            <span>Renown</span>
            <span>{s.auction.renown}</span>
            <span>Unwanted attention</span>
            <span className={auctionAmbushChance(s) > 0.2 ? 'danger-text' : 'muted'}>
              {chancePct(auctionAmbushChance(s))}
            </span>
          </div>
        </section>
      </div>

      {message && (
        <section className="panel col mb-4">
          <span>{message}</span>
        </section>
      )}

      {open && s.auction.lots.length > 0 && (
        <>
          <h2 className="section-title">Tonight's board</h2>
          <div className="grid">
            {s.auction.lots.map((lot) => (
              <Lot key={lot.uid} lot={lot} onMessage={setMessage} />
            ))}
          </div>
        </>
      )}

      <h2 className="section-title">Consignment</h2>
      <Consignment onMessage={setMessage} />
    </div>
  );
}

function Lot({ lot, onMessage }: { lot: AuctionLotState; onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const floor = lot.leader === null ? lot.bid : minimumRaise(lot.bid);
  const [bid, setBid] = useState<number>(floor);
  const leading = lot.leader === 'you';
  const stillIn = lot.rivals.filter((r) => !r.out).length;

  const treasure = lot.kind === 'treasure' ? TREASURE_BY_ID[lot.defId] : null;
  const item = lot.kind === 'item' ? ITEMS[lot.defId] : null;

  if (lot.settled) {
    return (
      <section className="card locked">
        <strong>
          {treasure ? `${treasure.icon} ${treasure.name}` : `${item?.icon} ${lot.qty > 1 ? `${lot.qty}× ` : ''}${item?.name}`}
          {!treasure && item && <CodexTick id={lot.defId} />}
          {!treasure && item && <UpgradeTag id={lot.defId} />}
        </strong>
        <span className="muted text-sm">{lot.outcome}</span>
      </section>
    );
  }

  return (
    <section className={`card${leading ? ' active' : ''}`}>
      <div className="spread">
        <strong>
          {treasure ? `${treasure.icon} ${treasure.name}` : `${item?.icon} ${lot.qty > 1 ? `${lot.qty}× ` : ''}${item?.name}`}
          {!treasure && item && <CodexTick id={lot.defId} />}
          {!treasure && item && <UpgradeTag id={lot.defId} />}
        </strong>
        {treasure && (
          <span className="text-sm" style={{ color: ELEMENT_INFO[treasure.element].color }}>
            Rank {treasure.rank}
          </span>
        )}
      </div>
      <span className="muted text-sm">{treasure ? treasure.description : item?.description}</span>
      {treasure && <ModifierList modifiers={treasure.modifiers} />}

      <div className="kv">
        <span>Standing bid</span>
        <span>{fmtInt(lot.bid)}</span>
        <span>Held by</span>
        <span className={leading ? 'jade' : ''}>{lot.leader ? bidderName(lot.leader) : 'Nobody yet'}</span>
        <span>Still bidding</span>
        <span>{stillIn === 0 ? 'Nobody but you' : `${stillIn} against you`}</span>
      </div>

      <label className="col stack-1">
        <span className="muted text-sm">Your bid (at least {fmtInt(floor)})</span>
        <input
          type="number"
          min={floor}
          step={Math.max(1, Math.round(floor / 20))}
          value={bid}
          onChange={(e) => setBid(Math.floor(Number(e.target.value)) || 0)}
        />
      </label>

      <WithCompare itemId={lot.kind === 'item' ? lot.defId : ''}>
        {(compareButton, comparePanel) => (
          <>
          <div className="row wrap">
            <button
              className={(bid < floor || bid > s.spiritStones) ? '' : 'primary'}
              disabled={bid < floor || bid > s.spiritStones}
              onClick={() => {
                const r = game.bidOnLot(lot.uid, bid);
                if (r) onMessage(r.text);
                const next = game.state.auction.lots.find((l) => l.uid === lot.uid);
                if (next && !next.settled) setBid(minimumRaise(next.bid));
              }}
            >
              Bid {fmtInt(bid)}
            </button>
            <button
              onClick={() => {
                const r = game.passOnLot(lot.uid);
                if (r) onMessage(r);
              }}
            >
              Let it go
            </button>
            {compareButton}
          </div>
          {comparePanel}
          </>
        )}
      </WithCompare>
      {bid > s.spiritStones && <span className="danger-text text-sm">More than you have.</span>}
      {/* The Foundations audit, 8 Dec 2026: what of your stones your other leads already promise. */}
      <SpendableNote exceptLot={lot.uid} />
    </section>
  );
}

function Consignment({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const sellable = Object.keys(s.bank)
    // Locked things cannot be consigned, so they are left out (Legion, 2026-11-29).
    .filter((id) => (s.bank[id] ?? 0) > 0 && ITEMS[id]?.sellPrice && !isLocked(s, id))
    .sort((a, b) => (ITEMS[b].sellPrice ?? 0) - (ITEMS[a].sellPrice ?? 0) || compareItems(a, b));
  const [itemId, setItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [find, setFind] = useState('');
  const [kind, setKind] = useState('All');
  const [order, setOrder] = useState<Order>('stack');
  const needle = find.trim().toLowerCase();
  const shown = sellable
    .filter((id) => !needle || itemMatches(id, needle))
    .filter((id) => kind === 'All' || itemGroup(id) === kind)
    .sort((a, b) => {
      const pa = ITEMS[a].sellPrice;
      const pb = ITEMS[b].sellPrice;
      if (order === 'name') return compareItems(a, b);
      if (order === 'cheap') return pa - pb || compareItems(a, b);
      if (order === 'dear') return pb - pa || compareItems(a, b);
      return pb * (s.bank[b] ?? 0) - pa * (s.bank[a] ?? 0) || compareItems(a, b);
    });
  const blocked = itemId ? consignBlocker(s, itemId, qty) : 'Choose something first.';

  return (
    <div className="two-col">
      <section className="panel col">
        <h2 className="h3">Hand something to the house</h2>
        <p className="muted text-sm detail-2">
          The auctioneer sells it at the next auction and keeps {CONSIGNMENT_FEE_PCT}%. Even after the
          cut it beats a shop, but you wait for your stones.
        </p>
        {/* Found as the market's Sell side finds things (roadmap stage 40, Haru: "the auction house
            consignment should be like the market where I can easily find the thing I want"): a name,
            the kinds as tabs, an order, and a list to pick from. It was one long drop-down. */}
        <input type="search" placeholder="Name of a thing" aria-label="Find something to consign" value={find} onChange={(e) => setFind(e.target.value)} />
        <Shelves ids={sellable} kind={kind} setKind={setKind} order={order} setOrder={setOrder} sell />
        <div className="col consign-list" role="listbox" aria-label="Things you can consign">
          {shown.length === 0 && <span className="faint text-sm">Nothing you carry matches.</span>}
          {shown.map((id) => (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={itemId === id}
              className={`spread consign-row ${itemId === id ? 'active' : ''}`}
              onClick={() => {
                setItemId(id);
                setQty(1);
              }}
            >
              <span>
                {ITEMS[id].icon} {itemName(id)} <span className="faint text-xs">· you hold {fmt(s.bank[id] ?? 0)}</span>
              </span>
              <span className="text-xs">💠 {fmt(ITEMS[id].sellPrice)} each</span>
            </button>
          ))}
        </div>
        {/* How many, on the same slider as the market's Sell side: one to everything held. */}
        {itemId && (
          <div className="col stack-1">
            <span className="muted text-sm">
              How many (you hold {(s.bank[itemId] ?? 0).toLocaleString()}
              {natalSpares(s, itemId) < (s.bank[itemId] ?? 0) ? '; one is your natal treasure and stays' : ''})
            </span>
            {/* A natal treasure's spares only: the copy its bond lives in stays (systems/natal.ts). */}
            <AmountSlider value={qty} max={Math.max(1, natalSpares(s, itemId))} onChange={setQty} label={`How many ${itemName(itemId)} to consign`} />
          </div>
        )}
        {itemId && (
          <div className="kv">
            <span>You receive</span>
            <span>💠 {fmt(consignmentValue(ITEMS[itemId].sellPrice, Math.max(1, Math.min(qty, Math.floor(s.bank[itemId] ?? 0)))))}</span>
            <span>A shop would pay</span>
            <span className="muted">💠 {fmt(ITEMS[itemId].sellPrice * Math.max(1, Math.min(qty, Math.floor(s.bank[itemId] ?? 0))))}</span>
          </div>
        )}
        {blocked ? (
          <span className="muted text-sm">{blocked}</span>
        ) : (
          <button
            className="primary"
            onClick={() => {
              // What the slider shows: no more than is held now, if the stack shrank since it was set.
              const n = Math.max(1, Math.min(qty, Math.floor(s.bank[itemId] ?? 0)));
              if (game.consignItem(itemId, n)) {
                onMessage(`${n}× ${itemName(itemId)} handed over. It sells at the next auction.`);
                setItemId('');
                setQty(1);
              }
            }}
          >
            Consign
          </button>
        )}
      </section>

      <section className="panel col">
        <h2 className="h3">
          With the house ({s.auction.consignments.length}/{CONSIGN_SLOTS})
        </h2>
        {s.auction.consignments.length ? (
          s.auction.consignments.map((c, i) => (
            <div key={`${c.itemId}-${i}`} className="spread">
              <span>
                {ITEMS[c.itemId]?.icon} {c.qty}× {itemName(c.itemId)}
              </span>
              <span>{c.payout.toLocaleString()}</span>
            </div>
          ))
        ) : (
          <span className="muted">Nothing with the house.</span>
        )}
        <span className="faint text-xs">Consignments pay out when the hall next opens.</span>
      </section>
    </div>
  );
}
