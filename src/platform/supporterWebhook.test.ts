import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decide } from '../../supabase/functions/supporter-webhook/decide';

// What the Supporter Pack's payment webhook does with each event Stripe sends (fair-play audit F4,
// docs/LOOPHOLE-AUDIT-2026-12-07.md). It opened the pack for any paid checkout on the Stripe account,
// whatever was bought; it never opened it for a bank transfer that cleared later; and a chargeback the
// buyer won kept the pack open. Now only the pack's own Payment Link opens it, a delayed payment opens
// it when it clears, and a lost dispute closes it as a refund does.

const LINK = 'plink_pack';
const BUYER = '0b8f6b1e-3c4d-4e5f-8a9b-0c1d2e3f4a5b';

const session = (over: Record<string, unknown> = {}) => ({ id: 'cs_1', client_reference_id: BUYER, payment_status: 'paid', payment_intent: 'pi_1', payment_link: LINK, ...over });
const event = (type: string, object: Record<string, unknown>) => ({ type, data: { object } });

describe('the Supporter Pack webhook', () => {
  it('opens the pack for a paid checkout of the pack’s own link, named by its payment', () => {
    expect(decide(event('checkout.session.completed', session()), LINK)).toEqual({ kind: 'purchase', buyer: BUYER, order: 'pi_1' });
  });

  it('opens nothing for a checkout of any other link, or none', () => {
    expect(decide(event('checkout.session.completed', session({ payment_link: 'plink_other' })), LINK).kind).toBe('none');
    expect(decide(event('checkout.session.completed', session({ payment_link: null })), LINK).kind).toBe('none');
  });

  it('opens the pack when a delayed payment clears, and not while it is still on its way', () => {
    expect(decide(event('checkout.session.completed', session({ payment_status: 'unpaid' })), LINK).kind).toBe('none');
    expect(decide(event('checkout.session.async_payment_succeeded', session()), LINK)).toEqual({ kind: 'purchase', buyer: BUYER, order: 'pi_1' });
    expect(decide(event('checkout.session.async_payment_failed', session({ payment_status: 'unpaid' })), LINK).kind).toBe('none');
  });

  it('opens nothing without an account id it can trust', () => {
    expect(decide(event('checkout.session.completed', session({ client_reference_id: null })), LINK).kind).toBe('none');
    expect(decide(event('checkout.session.completed', session({ client_reference_id: 'not-a-uuid' })), LINK).kind).toBe('none');
  });

  it('closes the pack for a whole refund, and for a dispute the buyer won, but not one still open or won by the seller', () => {
    expect(decide(event('charge.refunded', { refunded: true, payment_intent: 'pi_1' }), LINK)).toEqual({ kind: 'refund', order: 'pi_1' });
    expect(decide(event('charge.refunded', { refunded: false, payment_intent: 'pi_1' }), LINK).kind).toBe('none');
    expect(decide(event('charge.dispute.closed', { status: 'lost', payment_intent: 'pi_1' }), LINK)).toEqual({ kind: 'refund', order: 'pi_1' });
    expect(decide(event('charge.dispute.closed', { status: 'won', payment_intent: 'pi_1' }), LINK).kind).toBe('none');
    expect(decide(event('charge.dispute.created', { status: 'needs_response', payment_intent: 'pi_1' }), LINK).kind).toBe('none');
  });

  it('ignores anything else', () => {
    expect(decide(event('customer.created', {}), LINK).kind).toBe('none');
    expect(decide({}, LINK).kind).toBe('none');
  });

  it('refuses to run without the pack’s link set, so Stripe keeps the payment and tries again', () => {
    const src = readFileSync('supabase/functions/supporter-webhook/index.ts', 'utf8');
    expect(src).toContain("Deno.env.get('SUPPORTER_PAYMENT_LINK')");
    expect(src).toMatch(/if \(!secret \|\| !link\) return new Response\('Not set up\.', \{ status: 500 \}\)/);
  });
});
