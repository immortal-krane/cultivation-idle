// Ascendant Dao: the Supporter Pack's payment webhook (2026-11-07). A Supabase Edge Function (Deno).
//
// Stripe, which sells the pack (Managed Payments: Stripe is the merchant of record and handles the tax),
// calls this when a checkout is paid or a payment refunded. It proves the call is Stripe's with the
// webhook's signing secret, then writes the purchase to `supporters` (migration 012) with the service
// role key. Both secrets live on the server and never in the game:
//
//   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
//   supabase functions deploy supporter-webhook --no-verify-jwt
//
// (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are given to every Edge Function by Supabase itself.)
// In Stripe, send the events `checkout.session.completed` and `charge.refunded` to this function's URL.
// The game's Payment Link carries the buyer's account id as `client_reference_id`, which comes back here
// on the checkout session.

import { createClient } from 'npm:@supabase/supabase-js@2';

const encoder = new TextEncoder();
/** How old a signed call may be, in seconds, before it is refused as a replay. */
const TOLERANCE_SEC = 300;

async function hmacHex(secret: string, text: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)));
  return Array.from(mac, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compared in full whatever the first difference, so the time taken says nothing. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Stripe's `Stripe-Signature`: `t=<seconds>,v1=<hex>[,v1=...]`, an HMAC of `<t>.<body>`. */
async function signatureOk(body: string, header: string | null, secret: string): Promise<boolean> {
  if (!header) return false;
  const parts = header.split(',').map((p) => p.split('='));
  const t = parts.find(([k]) => k === 't')?.[1];
  const sigs = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > TOLERANCE_SEC) return false;
  const expected = await hmacHex(secret, `${t}.${body}`);
  return sigs.some((s) => same(s, expected));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type StripeEvent = {
  type?: string;
  data?: { object?: { id?: string; client_reference_id?: string | null; payment_status?: string; payment_intent?: string | null; refunded?: boolean } };
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Not here.', { status: 405 });
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  if (!secret) return new Response('Not set up.', { status: 500 });

  const body = await req.text();
  if (!(await signatureOk(body, req.headers.get('Stripe-Signature'), secret))) return new Response('Bad signature.', { status: 401 });

  let event: StripeEvent;
  try {
    event = JSON.parse(body);
  } catch {
    return new Response('Not JSON.', { status: 400 });
  }
  const obj = event.data?.object;
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  if (event.type === 'checkout.session.completed') {
    const userId = obj?.client_reference_id;
    // A payment that clears later (a bank transfer) is not paid yet; the card payments this sells are.
    if (!userId || !UUID.test(userId) || obj?.payment_status !== 'paid') return new Response('Nothing to record.', { status: 200 });
    // The payment's id, which a refund names; the session's when there is none. Each payment is its own
    // order (migration 029), so a second payment for an account, or a refund of it, leaves the first alone.
    const orderId = String(obj.payment_intent ?? obj.id);
    const { data: recorded, error } = await admin.rpc('record_supporter_purchase', { buyer: userId, paid_order: orderId });
    if (error) return new Response('Could not record it.', { status: 500 });
    // No such account: nothing to record, and Stripe should not keep retrying.
    return new Response(recorded ? 'Recorded.' : 'Nothing to record.', { status: 200 });
  }

  if (event.type === 'charge.refunded') {
    // Only a refund of the whole payment closes the pack. Kept even when its purchase has not arrived
    // yet, so the purchase cannot open the pack afterwards.
    if (!obj?.refunded || !obj.payment_intent) return new Response('Nothing to record.', { status: 200 });
    const { error } = await admin.rpc('record_supporter_refund', { refunded_order: String(obj.payment_intent) });
    if (error) return new Response('Could not record it.', { status: 500 });
    return new Response('Recorded.', { status: 200 });
  }

  // Anything else Stripe sends is acknowledged and ignored, so it does not keep retrying.
  return new Response('Ignored.', { status: 200 });
});
