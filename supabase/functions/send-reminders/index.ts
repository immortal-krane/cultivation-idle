// Ascendant Dao: reminders when the game is closed (2026-11-16, stage 44 release 4). A Supabase Edge
// Function (Deno).
//
// Called every five minutes by a pg_cron job (docs/SPEC.md, "Stage 44, release 4"). It takes what is due
// from the database (take_due_reminders, migration 022, which marks it sent) and sends each as a web
// push signed with the game's VAPID key. A subscription the push service says is gone (404 or 410) is
// dropped. Its secrets live on the server and never in the game:
//
//   supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:... REMINDERS_SECRET=...
//   supabase functions deploy send-reminders --no-verify-jwt
//
// (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are given to every Edge Function by Supabase itself.) The
// cron job sends REMINDERS_SECRET in the `x-reminders-secret` header; any other caller is refused.

import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

interface Due {
  endpoint: string;
  p256dh: string;
  auth: string;
  title: string;
  body: string;
  tag: string;
}

/** The push services browsers use (the same list as public.push_endpoint_ok, migration 029). */
const PUSH_SERVICE = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;

/** Compared in full whatever the first difference, so the time taken says nothing. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  const secret = Deno.env.get('REMINDERS_SECRET') ?? '';
  if (!secret || !same(req.headers.get('x-reminders-secret') ?? '', secret)) return new Response('refused', { status: 401 });

  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') ?? '', Deno.env.get('VAPID_PUBLIC_KEY') ?? '', Deno.env.get('VAPID_PRIVATE_KEY') ?? '');
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  const { data, error } = await db.rpc('take_due_reminders');
  if (error) return new Response(`could not read: ${error.message}`, { status: 500 });
  // Only to a real push service: the server never posts to an address a player chose.
  const due = ((data ?? []) as Due[]).filter((d) => PUSH_SERVICE.test(d.endpoint));

  const gone: string[] = [];
  let sent = 0;
  await Promise.all(
    due.map(async (d) => {
      try {
        await webpush.sendNotification(
          { endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } },
          JSON.stringify({ title: d.title, body: d.body, tag: d.tag }),
          // A reminder an hour late is no reminder. A push service that has not answered in ten
          // seconds is given up on, so one slow address cannot hold up the run.
          { TTL: 3600, urgency: 'normal', timeout: 10_000 },
        );
        sent++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) gone.push(d.endpoint);
      }
    }),
  );
  if (gone.length) await db.rpc('drop_push_endpoints', { gone });
  return Response.json({ due: due.length, sent, gone: gone.length });
});
