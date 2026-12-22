# Security

Ascendant Dao is a browser game with optional cloud saves. For an account it holds an email address
and the save files. A player who chooses to can also put a cultivator on the Heavenly Ranking (a name,
a title, realm, combat power, wealth and the build a duel fights with), add friends by code and send
them small daily gifts, and found or join a sect hall with other players. A player who buys the
Supporter Pack is recorded as a supporter against their account; the payment itself is taken by
Stripe (merchant of record) on its own page, and the game never sees a card. There are no real names,
and the only third-party script is the human check on the account forms (Cloudflare Turnstile). The only statistics are an anonymous daily row of realm, life and hours
played (`supabase/migrations/003_play_stats.sql`), with no identifier of any kind, sent only if a
player agrees.
This describes what protects that, what deliberately does not, and how to report a problem.

## Reporting a problem

Email the address on the **Policies → Contact** page. Please give enough detail to reproduce it.
There is no bounty; there is a thank-you and a fix.

## What is enforced, and where

| Protection | Where it lives | Checked by |
| --- | --- | --- |
| A player can only ever read or write their own saves | Postgres row-level security | `supabase/migrations/001_saves.sql` |
| No third-party script can run in the game | `Content-Security-Policy: script-src 'self'` | gate G9, `scripts/check-dist.mjs` |
| The 3D models' decoders may run, and nothing else new | `script-src 'self' 'wasm-unsafe-eval'` and `worker-src 'self' blob:`: three.js's meshopt decoder is WebAssembly. `'wasm-unsafe-eval'` lets WebAssembly compile and does not allow JavaScript `eval`. Added 2026-11-17 for the owner's 3D pass (world3d/gltf.ts), with the owner's approval. The KTX2 texture transcoder that came with it needed `eval` and was blocked on the live site (no models loaded); it was removed rather than allow `'unsafe-eval'`. `worker-src blob:` was for that transcoder and nothing uses it now | `scripts/headers.test.ts` |
| Nothing can embed the game in a frame | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | gate G9 |
| HTTPS only | `Strict-Transport-Security`, `upgrade-insecure-requests` | `scripts/check-dist.mjs` |
| No camera, microphone, location or ad-topics access | `Permissions-Policy` | gate G9 |
| A ranking row, a friend, a gift or a sect hall can only be changed by its owner, and the shared tables only through functions that check who is calling | row-level security and `security definer` functions | `supabase/migrations/005` to `017` |
| A row on the two boards is written only by its own account, asked before anything else looks at it | trigger `a_own_row` | `supabase/migrations/050`, `src/engine/auditFixes.test.ts` |
| A Ranked Ascent season takes only commands the game's own pages send, with sensible values, replayed on the server with its own dice | `src/engine/rankedAscent.ts`, `rankedArgs.ts` (`npm run ranked-args`) | `src/engine/rankedArgs.test.ts`, `src/engine/loopholes.test.ts` |
| In a season, what is done by hand is worth the same for everyone, and play that reaches the server late is taken only up to a daily allowance | `SEASON_HAND` in `src/data/rankedStart.ts`, `LATE_PLAY_MS` in `src/engine/rankedAscent.ts` | `src/engine/seasonFair.test.ts` |
| Nobody can mark themselves a supporter | the `supporters` table is written only by the Stripe webhook, which checks Stripe's signature | `supabase/migrations/012`, `014`, `supabase/functions/supporter-webhook` |
| A ranking number too big for its realm, or reached too fast, is not written | ceilings and speed limits in the database; the owner can hide a row | `supabase/migrations/009`, `016`, `017` |
| A pasted save cannot crash the game | `repair()` in `src/engine/save.ts`: realm and stage clamped, numbers scrubbed, and every name it points at (manual, path, techniques, gear, beasts, the activity and the queue) checked against the game's data. On load a section of the wrong kind is replaced by a new game's, and a version that is not a whole number the game has had is refused | `src/engine/security.test.ts`, `src/engine/reliability.test.ts`, `src/engine/saveHardening.test.ts` |
| A save that cannot be written is never lost silently | `saveToStorage` reports failure, the game says so, and hourly copies are kept in IndexedDB | `src/engine/reliability.test.ts`, `src/platform/backups.ts` |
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
a server, which for an idle game means paying for infrastructure and adding latency to every action.
The Ranking Stele on the Martial Stage is generated locally and compares you against the game's own
NPCs.

The **Heavenly Ranking is the exception**, and it is the one place one player's numbers meet
another's. It is opt-in, and it is guarded, not proven: the database refuses numbers above a realm's
ceiling and numbers that rose faster than play allows, a build is checked again before anyone duels
it, and the owner can hide a row (`supabase/migrations/016`). None of that proves a number was earned
by playing, because the browser still decides progression. So the ranking carries no prizes of real
value, and must not until the state it ranks is decided on a server. The Supporter Pack sells no
power, so there is nothing a cheat can undercut there either. Sect halls and gifts exchange only
small, fixed rewards through database functions, and no player can change another's save.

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

A reward claimed online (a gift, the sect hall's weekly goal, a war's share) is marked claimed on the
server before the game applies it. If the answer is lost on the way back, that reward is lost with it.
The rewards are small, and receipts the game can fetch again would close it.

If trading, or prizes of real value on the ranking, are ever added, the reasoning above stops holding
and the affected state has to move to the server.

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

The game is a Pages project, served at `ascendantdao.com` and still at `ascendant-dao.pages.dev`.
What follows was written for the bare `*.pages.dev` address; with the custom domain, the zone
features below may be available, and it is worth checking.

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

It has been on since 2026-11-24, after 28 throwaway sign-ups: Cloudflare Turnstile, on the account
forms only (`src/platform/turnstile.ts`). The CSP is widened for exactly that origin.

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
