// Ascendant Dao: what a Stripe event means for the Supporter Pack (fair-play audit F4, 2026-12-07,
// docs/LOOPHOLE-AUDIT-2026-12-07.md). Plain TypeScript with no Deno or network, so the game's tests
// read it too (src/platform/supporterWebhook.test.ts); index.ts proves the call is Stripe's and acts.
//
// - A paid checkout opens the pack only when it came from the pack's own Payment Link
//   (`SUPPORTER_PAYMENT_LINK`). Before, any paid checkout on the Stripe account did, whatever it sold.
// - A delayed payment (a bank debit) opens it when it clears: `checkout.session.async_payment_succeeded`.
//   Before, its `completed` arrived unpaid and nothing ever opened the pack.
// - A whole refund closes it, and so does a dispute the buyer won (`charge.dispute.closed`, lost by
//   the seller): the money went back without a refund event.

/** The parts of a Stripe event read here. */
export type StripeEvent = {
  type?: string;
  data?: {
    object?: {
      id?: string;
      client_reference_id?: string | null;
      payment_status?: string;
      payment_intent?: string | null;
      payment_link?: string | null;
      refunded?: boolean;
      status?: string;
    };
  };
};

export type Decision =
  | { kind: 'purchase'; buyer: string; order: string }
  | { kind: 'refund'; order: string }
  | { kind: 'none'; why: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** What to record for this event, given the pack's Payment Link id (plink_...). */
export function decide(event: StripeEvent, packLink: string): Decision {
  const obj = event.data?.object;
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const buyer = obj?.client_reference_id;
      if (!buyer || !UUID.test(buyer)) return { kind: 'none', why: 'no account' };
      if (!obj?.payment_link || obj.payment_link !== packLink) return { kind: 'none', why: 'not the pack' };
      // A delayed payment's checkout completes unpaid; it is recorded when it clears.
      if (obj.payment_status !== 'paid') return { kind: 'none', why: 'not paid yet' };
      // The payment's id, which a refund or dispute names; the session's when there is none. Each
      // payment is its own order (migration 029).
      return { kind: 'purchase', buyer, order: String(obj.payment_intent ?? obj.id) };
    }
    case 'charge.refunded':
      // Only a refund of the whole payment closes the pack.
      if (!obj?.refunded || !obj.payment_intent) return { kind: 'none', why: 'not a whole refund' };
      return { kind: 'refund', order: String(obj.payment_intent) };
    case 'charge.dispute.closed':
      if (obj?.status !== 'lost' || !obj.payment_intent) return { kind: 'none', why: 'dispute not lost' };
      return { kind: 'refund', order: String(obj.payment_intent) };
    default:
      return { kind: 'none', why: 'ignored' };
  }
}
