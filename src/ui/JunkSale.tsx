import { useState, type ReactNode } from 'react';
import { ITEMS } from '../data/items';
import { itemName } from '../data/itemNames';
import { alreadyKnows } from '../engine/systems/inventory';
import { junkForSale } from '../engine/systems/settlement';
import { junkSnapshot, sameJunk, sellOnlyListed, type JunkLine } from './junkList';
import { Modal } from './components';
import { fmt } from './format';
import { useGame } from './useGame';

/**
 * Selling all your junk at once, at a market or to a pedlar (2026-11-25 review of bulk selling).
 *
 * The press asks first, and the question lists what will go, as it stood when you pressed: every kind,
 * how many, and what it fetches. Confirming sells exactly that list. If the ring changed while the
 * question was open (a hunt dropped more of something marked junk, a goal now keeps some back), the
 * market sells only what was listed, never more; a pedlar, who can only take the whole pile, asks
 * again with the new list instead.
 */

const SHOWN = 8;

export function JunkSaleButton(props: { who: 'market' | 'pedlar'; className?: string; disabled?: boolean; title?: string; children: ReactNode }) {
  const game = useGame();
  const { who } = props;
  const [asked, setAsked] = useState<{ lines: JunkLine[]; changed: boolean } | null>(null);
  const ask = (changed = false) => setAsked({ lines: junkSnapshot(game.state, who).sort((a, b) => b.paid - a.paid), changed });
  const total = asked ? asked.lines.reduce((n, j) => n + j.paid, 0) : 0;
  const confirm = () => {
    if (!asked) return;
    const now = junkForSale(game.state);
    if (sameJunk(asked.lines, now)) {
      setAsked(null);
      if (who === 'pedlar') game.sellJunkToPedlar();
      else game.sellJunk();
      return;
    }
    if (who === 'pedlar') {
      // A pedlar takes the whole pile or nothing: say what it is now, and ask again.
      ask(true);
      return;
    }
    setAsked(null);
    for (const j of sellOnlyListed(asked.lines, now)) game.sellGoods(j.itemId, j.qty);
  };
  return (
    <>
      <button className={props.className} disabled={props.disabled} title={props.title} onClick={() => ask()}>
        {props.children}
      </button>
      {asked && (
        <Modal title={who === 'pedlar' ? 'Sell your junk to a pedlar?' : 'Sell all your junk here?'} onClose={() => setAsked(null)}>
          {asked.changed && <p className="warning-text text-sm">Your junk changed while you were deciding. This is what it is now.</p>}
          {asked.lines.length === 0 ? (
            <p className="text-sm">Nothing is marked as junk now.</p>
          ) : (
            <>
              <p className="text-sm">
                {asked.lines.length} {asked.lines.length === 1 ? 'kind' : 'kinds'} for 💠 {fmt(total)}
                {who === 'pedlar' ? ', half what a market pays' : ''}:
              </p>
              <ul className="junk-sale-list text-sm">
                {asked.lines.slice(0, SHOWN).map((j) => (
                  <li key={j.itemId}>
                    <span>
                      {ITEMS[j.itemId]?.icon} {itemName(j.itemId)} <span className="junk-sale-n">×{fmt(j.qty, 0)}</span>
                      {alreadyKnows(game.state, j.itemId) && <span className="faint text-xs"> · already comprehended</span>}
                    </span>
                    <span className="junk-sale-n">💠 {fmt(j.paid)}</span>
                  </li>
                ))}
              </ul>
              {asked.lines.length > SHOWN && (
                <p className="faint text-xs">
                  and {asked.lines.length - SHOWN} more {asked.lines.length - SHOWN === 1 ? 'kind' : 'kinds'} worth less.
                </p>
              )}
              <p className="faint text-xs">Only what is listed is sold. What a goal, a suggestion or the queue needs is kept back.</p>
            </>
          )}
          <div className="row wrap confirm-row">
            <button data-autofocus onClick={() => setAsked(null)}>
              Cancel
            </button>
            {asked.lines.length > 0 && (
              <button className="primary" onClick={confirm}>
                Sell {asked.lines.length === 1 ? 'it' : `these ${asked.lines.length}`} for 💠 {fmt(total)}
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
