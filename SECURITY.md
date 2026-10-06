# Security

Ascendant Dao is a browser game with optional cloud saves. It holds an email address and a save
file, and nothing else — no payment details, no real names, no third-party scripts. The only statistics are an anonymous daily row of realm, life and hours played (`supabase/migrations/003_play_stats.sql`), with no identifier of any kind, sent only if a player agrees.
This describes what protects that, what deliberately does not, and how to report a problem.

## Reporting a problem

Email the address on the **Policies → Contact** page. Please give enough detail to reproduce it.
There is no bounty; there is a thank-you and a fix.

## What is enforced, and where

| Protection | Where it lives | Checked by |
| --- | --- | --- |
| A player can only ever read or write their own saves | Postgres row-level security | `supabase/migrations/001_saves.sql` |
| No third-party script can run in the game | `Content-Security-Policy: script-src 'self'` | gate G9, `scripts/check-dist.mjs` |
| Nothing can embed the game in a frame | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | gate G9 |
| HTTPS only | `Strict-Transport-Security`, `upgrade-insecure-requests` | `scripts/check-dist.mjs` |
| No camera, microphone, location or ad-topics access | `Permissions-Policy` | gate G9 |
| A pasted save cannot crash the game | `repair()` in `src/engine/save.ts` | `src/engine/security.test.ts` |
| An edited save is detectable | checksum in `src/engine/save.ts` | `src/engine/security.test.ts` |
| The secret Supabase key is never shipped | it is never referenced in `src/` | `scripts/check-dist.mjs` |
| Sign-in requires a confirmed email, and no unused auth route is open | Supabase project settings | gate G27, `npm run auth-check` |

The headers live in `public/_headers`, which Cloudflare Pages reads from inside the uploaded
folder, and are mirrored in `vercel.json`. `check-dist.mjs` fails the build if the two disagree or
if any required header is missing, so the site cannot ship without them.

## Row-level security

The `saves` table has four separate policies — select, insert, update, delete — each restricted to
`authenticated` and each requiring `auth.uid() = user_id`. The update policy carries both `using`
and `with check`, so a row cannot be moved to another account on the way through. A row is capped
at 2 MB and `slot` is constrained to 0–9.

The publishable (anon) key in the built site is *designed* to be public; it is the row-level
security above, not the key, that keeps one player out of another's saves. The `service_role` /
`sb_secret_…` key bypasses all of it and must never appear in the app, in `.env.local`, or in this
repository.

## What is NOT protected, on purpose

**The save is not authoritative and cheating is not prevented.** The game runs entirely in the
browser: the save is JSON in `localStorage`, and the cloud stores whatever the client sends. Anyone
willing to open devtools can give themselves any realm, any item, any amount of anything.

This is a deliberate choice, not an oversight. Stopping it would mean simulating the whole game on
a server, which for a single-player idle game means paying for infrastructure and adding latency to
every action in order to protect nobody — there is no competitive ladder, no trading, and no
purchase to undercut. The Ranking Stele is generated locally and compares you against the game's
own NPCs, not against other players.

What *is* protected is that a save from somewhere else cannot **break** anything: `repair()` clamps
the realm and stage into range and scrubs non-finite numbers on every load, so "paste this string
for free levels" cannot be used to brick a stranger's game.

Editing is also *detectable*. Every save carries a checksum over its own contents, and a save whose
contents no longer match is marked `edited` — permanently, because the mark is inside the checksum
too. Nothing in the game behaves differently; the Account & Saves page simply says so. The function
that computes the checksum ships inside the game, so anyone determined can recompute it, and that
is fine: the point is to make editing a deliberate act rather than something you do by accident with
devtools open, and to give an honest answer when the question is asked. Cloud rows are stored as
`jsonb`, which does not preserve key order, so the checksum is carried on the local copy and the
export string only.

### Known gap

`updated_at` on a cloud save decides which copy survives when a device and the cloud have both moved
on. It used to be whatever the browser thought the time was, so a device with a wrong clock could
lose a conflict it should have won — and the losing copy is the one overwritten.
`supabase/migrations/002_server_updated_at.sql` moves it to a database trigger, and `pushCloudSave`
reads the server's value back. **Run 002 on the Supabase project**; the client is written to be safe
both before and after it, but only correct after.

If a competitive feature is ever added — a real leaderboard, trading, anything where one player's
numbers affect another — that reasoning stops holding and the affected state has to move to the
server.

## Dashboard settings

Auth configuration lives in the Supabase dashboard, not in this repository, which means it can be
changed by accident and nothing here would notice. Part of it is readable without credentials:

```bash
npm run auth-check
```

That is gate **G27**. It verifies that email sign-in is on, that email confirmation is **required**,
that anonymous sign-in is off, and that no unused OAuth or phone provider is switched on — an unused
sign-in route is an unwatched one, and its redirect handling is covered by nothing here.

The rest is not exposed by any API and has to be looked at by hand:

- **Password settings**: minimum length **8** or more. The sign-up form already refuses shorter,
  but that check lives in the browser and the API can be called directly, so the server has to agree
  with it. The composition requirement is set to lowercase, uppercase, digits and symbols.
  The sign-up form asks for exactly the same four, with a checklist under the password box
  (`REQUIRED_KINDS`, src/platform/credentials.ts). If this setting is ever changed, change that list
  with it: on 2026-10-01 the form called a password Strong that the server refused, and a player tried
  thirty-five times before giving up.
- **Leaked password protection is not available.** Supabase gates the HaveIBeenPwned check behind
  the Pro plan, and this project is on the free tier, so it is off and cannot be turned on. That is
  worth knowing rather than forgetting, because reused passwords — not guessed ones — are how game
  accounts are actually taken, and this is the defence against them. What stands in for it: the
  password length and composition rules above, the sign-in rate limits, and the fact that an account
  here holds an email address and a save file and nothing else. If the project ever moves to Pro,
  turn it on that day.

  Doing the check in the browser instead is possible — HaveIBeenPwned's range API takes the first
  five characters of a SHA-1 hash and never sees the password — but it means a request to a third
  party, which the Policies page currently promises the game never makes, and adding it to
  `connect-src` widens the CSP. Not done, deliberately; it is a real trade and would need the
  privacy policy changed to match.
- **Rate limits**: keep the defaults unless there is a reason. They are what stands between the
  sign-in form and somebody trying passwords in a loop.
- **URL Configuration**: **Site URL** should be the live site. Remove `http://localhost:5173` from
  **Redirect URLs** once you stop needing it. This list is the entire defence for password-reset
  and confirmation links — anything on it is somewhere a link carrying a session can be sent.
- **Project Settings → API**: if the `service_role` / `sb_secret_…` key has ever been pasted
  anywhere outside the dashboard, rotate it. It bypasses every policy in `001_saves.sql`.

## Cloudflare

The game is a Pages project on a bare `*.pages.dev` address, and that decides what is available.

What Cloudflare does automatically, with nothing to configure: TLS, a 301 from plain HTTP to HTTPS
(checked by `npm run headers`), and network-level DDoS absorption.

What is **not** available: the WAF, rate-limiting rules, Bot Fight Mode and the managed-challenge
settings are all **zone** features, and a zone is a domain you have added to Cloudflare. A
`*.pages.dev` subdomain sits on Cloudflare's own zone, not yours, so the Security tab does not apply
to this site. Attaching a custom domain would make those controls available.

It is worth being clear that they would have very little to do. A WAF inspects requests for SQL
injection, path traversal and the like; this origin serves static files and runs no server-side code,
so there is nothing for those rules to protect. **The part of the game that can actually be abused is
not behind Cloudflare at all** — sign-up, sign-in and password reset go straight from the player's
browser to Supabase. No Cloudflare setting reaches them.

The control that *would* reach them is Supabase's own CAPTCHA (Authentication → Attack Protection),
which supports Cloudflare Turnstile and hCaptcha and is on the free plan. It is the answer to
someone scripting sign-ups — which on the free tier matters less for the rows created than for the
shared email quota they would burn, leaving real players unable to confirm their address.

It has not been turned on, because it means a third-party script and frame in the page: `script-src`
and `frame-src` in the CSP would have to be widened, and the Policies page promises the game loads
nothing third-party. That promise is worth more than the protection until sign-up abuse actually
happens. If it does, the order is: turn on Supabase CAPTCHA, widen the CSP for exactly that origin,
and update the privacy policy to say so.

## Verifying the live site

The headers only exist if the host actually applies them, and a site with none of them looks
completely normal in a browser. After every deploy:

```bash
npm run headers
```

It checks all eight headers and that plain HTTP redirects to HTTPS — HSTS only protects a browser
that has been here before, so the redirect is what covers a first visit.

On 18 September 2026 this found the live site serving **none** of its security headers, and
`_redirects` missing too: the deployed folder had not included either file. Re-deploying the whole
`dist` folder fixed it, and the check is the only reason anyone noticed.
