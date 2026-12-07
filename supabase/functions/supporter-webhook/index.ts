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
//   supabase secrets set SUPPORTER_PAYMENT_LINK=plink_...   (the pack's Payment Link id, from Stripe)
//
// (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are given to every Edge Function by Supabase itself.)
// In Stripe, send the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
// `charge.refunded` and `charge.dispute.closed` to this function's URL. The game's Payment Link carries
// the buyer's account id as `client_reference_id`, which comes back here on the checkout session.
// What each event means is decided in decide.ts (fair-play audit F4): only the pack's own link opens it.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { decide, type StripeEvent } from './decide.ts';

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

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Not here.', { status: 405 });
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  // Without the pack's link nothing could be told apart: refuse, so Stripe keeps the event and tries again.
  const link = Deno.env.get('SUPPORTER_PAYMENT_LINK');
  if (!secret || !link) return new Response('Not set up.', { status: 500 });

  const body = await req.text();
  if (!(await signatureOk(body, req.headers.get('Stripe-Signature'), secret))) return new Response('Bad signature.', { status: 401 });

  let event: StripeEvent;
  try {
    event = JSON.parse(body);
  } catch {
    return new Response('Not JSON.', { status: 400 });
  }
  const decision = decide(event, link);
  if (decision.kind === 'none') return new Response(decision.why === 'ignored' ? 'Ignored.' : 'Nothing to record.', { status: 200 });
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  if (decision.kind === 'purchase') {
    const { data: recorded, error } = await admin.rpc('record_supporter_purchase', { buyer: decision.buyer, paid_order: decision.order });
    if (error) return new Response('Could not record it.', { status: 500 });
    // No such account: nothing to record, and Stripe should not keep retrying.
    return new Response(recorded ? 'Recorded.' : 'Nothing to record.', { status: 200 });
  }

  // A whole refund, or a dispute the seller lost. Kept even when its purchase has not arrived yet, so
  // the purchase cannot open the pack afterwards.
  const { error } = await admin.rpc('record_supporter_refund', { refunded_order: decision.order });
  if (error) return new Response('Could not record it.', { status: 500 });
  return new Response('Recorded.', { status: 200 });
});
