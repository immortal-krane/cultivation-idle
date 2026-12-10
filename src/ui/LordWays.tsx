import { useState } from 'react';
import { ITEMS } from '../data/items';
import { giftBlocker, giftPieces, LORD_GIFT_PIECES, LORD_WORD_DAYS, lordAsked, lordBeatenThisLife, lordNod, vouchers, wordBlocker } from '../engine/systems/lordNod';
import { ConfirmButton } from './components';
import { useGame } from './useGame';

/**
 * Many ways to one goal (roadmap stage 46): beside the "defeat a lord" requirement, the two other
 * ways to a lord's acknowledgement, a gift of your crafts or a word on your behalf. Shown only while
 * the requirement waits, and folded, so the fight stays the plain first answer.
 */
export function LordWays() {
  const game = useGame();
  const s = game.state;
  const [voucher, setVoucher] = useState<string | null>(null);
  if (!lordAsked(s)) return null;
  const beaten = lordBeatenThisLife(s);
  const nod = lordNod(s);
  if (beaten || nod) return null;
  const gift = giftBlocker(s);
  const pieces = giftPieces(s);
  const word = wordBlocker(s);
  const who = vouchers(s);
  const chosen = voucher && who.some((v) => v.id === voucher) ? voucher : (who[0]?.id ?? null);
  return (
    <details className="art-fold">
      {/* The other ways and their price on the fold itself, under the requirement they answer (the Foundations audit, 8 Dec 2026). */}
      <summary>
        Or without the fight: a gift of {LORD_GIFT_PIECES} of your finest crafts{gift ? ' (not enough yet)' : ''}, or a word on your behalf, answered in{' '}
        {LORD_WORD_DAYS} days{word ? ' (nobody can vouch yet)' : ''}
      </summary>
      <div className="col" style={{ gap: 8 }}>
        <span className="text-sm">
          <strong>A gift.</strong> {LORD_GIFT_PIECES} pieces of your finest crafted work, from the best recipes you can make. Nothing locked or starred is offered.
        </span>
        {!gift && (
          <span className="faint text-xs">
            Would offer: {pieces.map((p) => `${p.qty}× ${ITEMS[p.itemId]?.name ?? p.itemId}`).join(', ')}
          </span>
        )}
        <ConfirmButton
          className="small"
          disabled={!!gift}
          title={gift ?? undefined}
          question={`Give these ${LORD_GIFT_PIECES} pieces to the lords of your realm? They are gone for good.`}
          confirm="Give them"
          onConfirm={() => game.offerLordGift()}
        >
          {gift ?? 'Offer the gift'}
        </ConfirmButton>
        <span className="text-sm">
          <strong>A word.</strong> Someone close vouches for you, and the lords answer in {LORD_WORD_DAYS} days.
        </span>
        {who.length > 1 && (
          <select aria-label="Who vouches for you" value={chosen ?? ''} onChange={(e) => setVoucher(e.target.value)}>
            {who.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        )}
        <button className="small" disabled={!!word || !chosen} title={word ?? undefined} onClick={() => chosen && game.askLordWord(chosen)}>
          {word ?? `Ask ${who.find((v) => v.id === chosen)?.name ?? 'them'} to vouch for you`}
        </button>
      </div>
    </details>
  );
}
