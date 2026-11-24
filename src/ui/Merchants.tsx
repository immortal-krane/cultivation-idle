import { ITEMS } from '../data/items';
import { WithCompare } from './Comparison';
import { allMerchants, merchantBlocker, merchantsHere, merchantStock, type MerchantWhere } from '../engine/systems/merchants';
import { duration, fmtInt } from './format';
import { useGame } from './useGame';
import { CodexTick } from './ItemTip';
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
          <section key={m.id} className="col stack-1 merchant-stall" aria-label={`${m.name}, ${m.title}`}>
            <div className="spread wrap">
              <strong>
                {m.icon} {m.name}, {m.title}
              </strong>
              <span className="faint text-sm">In town for {duration(w.secondsLeft)} more</span>
            </div>
            <span className="muted text-sm">“{m.greeting}”</span>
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
    </div>
  );
}

/** One line for a town's sheet: who is trading there now. */
export function MerchantsInTown({ settlementId }: { settlementId: string }) {
  const s = useGame().state;
  const here = allMerchants(s).filter((w) => w.here && w.town.id === settlementId);
  if (!here.length) return null;
  return (
    <span className="jade text-sm">
      {here.map((w) => `${w.merchant.icon} ${w.merchant.name}, ${w.merchant.title}, is trading here for ${duration(w.secondsLeft)} more.`).join(' ')}
    </span>
  );
}
