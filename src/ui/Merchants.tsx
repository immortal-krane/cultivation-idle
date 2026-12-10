import { useState } from 'react';
import { ITEMS } from '../data/items';
import { ORDER_MONTH_DAYS, ORDER_REALM } from '../data/merchants';
import { DAY_REAL_SEC } from '../data/time';
import { orderBlocker, orderFee, orderMaterials, orderPerDay } from '../engine/systems/standingOrder';
import { ConfirmButton, SteadySelect } from './components';
import { WithCompare } from './Comparison';
import { allMerchants, merchantBlocker, merchantsHere, merchantStock, type MerchantWhere, introduced } from '../engine/systems/merchants';
import { duration, fmtInt } from './format';
// The Foundations audit, 8 Dec 2026: a standing order's terms in plain numbers.
import { OrderQuoteLine } from './FoundationsClarity';
import { SpendableNote } from './PlanningClarity';
import { useGame } from './useGame';
import { CodexTick, UpgradeTag } from './ItemTip';
import { useRecordSpend } from './purseTally';

/**
 * Travelling merchants (data/merchants.ts). In a town's market, the ones in town with their goods;
 * on the World page, where each of them is and where they are going.
 */

/** The merchants in the town where you stand, and what they have laid out. Nothing if none is here. */
export function MerchantStalls() {
  const game = useGame();
  const s = game.state;
  const here = merchantsHere(s);
  const record = useRecordSpend();
  if (!here.length) return null;
  return (
    <>
      {here.map((w) => {
        const m = w.merchant;
        const stock = merchantStock(s, m, w.visit);
        return (
          <section key={m.id} className="col stack-1 merchant-stall" aria-label={`${m.name}, ${m.title}`} data-focus={`merchant:${m.id}`}>
            <div className="spread wrap">
              <strong>
                {m.icon} {m.name}, {m.title}
              </strong>
              <span className="faint text-sm">In town for {duration(w.secondsLeft)} more</span>
            </div>
            <span className="muted text-sm">“{m.greeting}”</span>
            {/* The Foundations audit, 8 Dec 2026: what of your stones is already promised. */}
            <SpendableNote />
            {introduced(s) && <span className="jade text-sm">Your letter of introduction: 15% off your next purchase, already in these prices.</span>}
            {stock.length ? (
              stock.map((o) => {
                const blocked = o.sold ? null : merchantBlocker(s, m.id, o.itemId);
                return (
                  <WithCompare key={o.itemId} itemId={o.itemId}>
                    {(compareButton, comparePanel) => (
                  <div className="spread wrap item-row">
                    <span>
                      {ITEMS[o.itemId].icon} {o.qty > 1 ? `${o.qty} ` : ''}
                      {ITEMS[o.itemId].name}
                      <CodexTick id={o.itemId} />
                      <UpgradeTag id={o.itemId} />
                    </span>
                    <span className="row">
                    {compareButton}
                    {o.sold ? (
                      <span className="faint text-sm">Yours</span>
                    ) : (
                      <button className="small" disabled={!!blocked} onClick={() => game.buyFromMerchant(m.id, o.itemId) && record(o.price)}>
                        Buy · {fmtInt(o.price)} stones
                      </button>
                    )}
                    </span>
                    {comparePanel}
                  </div>
                    )}
                  </WithCompare>
                );
              })
            ) : (
              <span className="faint text-sm">Nothing on the cart for somebody of your standing this time.</span>
            )}
          </section>
        );
      })}
    </>
  );
}

function line(w: MerchantWhere): string {
  return w.here ? `in ${w.town.name} for ${duration(w.secondsLeft)} more` : `on the road to ${w.town.name}, there in ${duration(w.secondsLeft)}`;
}

/** Where each of the merchants is, for the World page. */
export function MerchantRounds() {
  const s = useGame().state;
  return (
    <div className="col stack-2">
      <span className="muted text-sm">
        Three traders go round every town of the mortal lands, a few days in each and a few on the road, with goods no market stocks. Find them in a
        town’s market while they are there. What they lay out is picked for your standing, and a lot bought is gone until they come
        round again.
      </span>
      {allMerchants(s).map((w) => (
        <div key={w.merchant.id} className="spread wrap">
          <strong>
            {w.merchant.icon} {w.merchant.name}, {w.merchant.title}
          </strong>
          <span className={w.here ? 'jade text-sm' : 'faint text-sm'}>{line(w)}</span>
        </div>
      ))}
      <StandingOrder />
    </div>
  );
}

/**
 * The merchants' standing order (stage 66, systems/standingOrder.ts): from Earth Immortal, one
 * immortal material each world day, paid a world month ahead. Nothing shows before then.
 */
function StandingOrder() {
  const game = useGame();
  const s = game.state;
  const materials = orderMaterials(s);
  const order = s.standingOrder;
  const [choice, setChoice] = useState('');
  if (s.player.realm < ORDER_REALM || (!materials.length && !order)) return null;
  const pick = choice || order?.itemId || materials[0]?.outputs[0].itemId || '';
  const why = pick ? orderBlocker(s, pick) : null;
  const untilDay = (d: number) => Math.max(0, d * DAY_REAL_SEC - s.time.worldSec);
  return (
    <section className="panel col stack-1" aria-label="Standing order">
      <strong>📦 A standing order</strong>
      <span className="muted text-sm">
        From Earth Immortal the merchants will bring one immortal material every day, paid a month ({ORDER_MONTH_DAYS} days) ahead. It saves a trip:
        an hour of it is a third of what an hour gathering it gives, at three times its worth.
      </span>
      {order && (
        <div className="col text-sm" style={{ gap: 2 }}>
          <span>
            {ITEMS[order.itemId].icon} {orderPerDay(order.itemId)} {ITEMS[order.itemId].name} a day · {fmtInt(orderFee(order.itemId))} stones a month
          </span>
          <OrderQuoteLine itemId={order.itemId} />
          {order.lapsed ? (
            <span className="warning-text">Lapsed: a month’s fee could not be paid. Nothing comes until you take it up again.</span>
          ) : order.ends ? (
            <span className="faint">Cancelled: the paid days come for {duration(untilDay(order.paidTo))} more, then it ends. Nothing more is charged.</span>
          ) : (
            <span className="faint">
              Next delivery in {duration(untilDay(order.deliveredTo))} · next charge in {duration(untilDay(order.paidTo))}. A month you cannot pay lapses the order;
              days you are away are brought when you return, each once.
            </span>
          )}
          <span className="row wrap" style={{ gap: 6 }}>
            {order.lapsed && (
              <button className="small" disabled={s.spiritStones < orderFee(order.itemId)} onClick={() => game.resumeStandingOrder()}>
                Take it up again · {fmtInt(orderFee(order.itemId))} stones
              </button>
            )}
            {!order.ends && (
              <ConfirmButton className="small" question="Cancel the order? The days already paid for still come; nothing more is charged." confirm="Cancel it" onConfirm={() => game.cancelStandingOrder()}>
                {order.lapsed ? 'Drop the order' : 'Cancel the order'}
              </ConfirmButton>
            )}
          </span>
        </div>
      )}
      {!order && materials.length > 0 && (
        <div className="row wrap" style={{ gap: 6 }}>
          <SteadySelect aria-label="Material for the standing order" value={pick} onChange={(e) => setChoice(e.target.value)}>
            {materials.map((a) => {
              const id = a.outputs[0].itemId;
              return (
                <option key={id} value={id}>
                  {ITEMS[id].name}: {orderPerDay(id)} a day, {fmtInt(orderFee(id))} a month
                </option>
              );
            })}
          </SteadySelect>
          <button className="small primary" disabled={!!why} title={why ?? 'The first month is paid now; the first delivery comes tomorrow'} onClick={() => game.placeStandingOrder(pick)}>
            Place the order
          </button>
          {why && <span className="faint text-xs">{why}</span>}
          {pick && <OrderQuoteLine itemId={pick} />}
        </div>
      )}
    </section>
  );
}

/** One line for a town's sheet: who is trading there now. */
export function MerchantsInTown({ settlementId }: { settlementId: string }) {
  const s = useGame().state;
  const here = allMerchants(s).filter((w) => w.here && w.town.id === settlementId);
  if (!here.length) return null;
  return (
    <span className="col" style={{ gap: 2 }}>
      {here.map((w) => (
        // Found by "Comes from" (systems/codex.ts): a Go to this town lights the merchant it named.
        <span key={w.merchant.id} className="jade text-sm" data-focus={`merchant:${w.merchant.id}`}>
          {`${w.merchant.icon} ${w.merchant.name}, ${w.merchant.title}, is trading here for ${duration(w.secondsLeft)} more.`}
        </span>
      ))}
    </span>
  );
}
