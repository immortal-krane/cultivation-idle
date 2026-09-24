# Compliance and accessibility record

What has been done, what is left, and what only you can do. This is a record of engineering work, not legal advice. If
real money, real advertising or an audience in a regulated market ever enters the picture, have a solicitor read the
policies.

Policies live in the app under **Policies** in the sidebar, and are reachable before sign-in from the auth screen.
Their content lives in `src/data/legal.ts` and `src/ui/pages/LegalPage.tsx`.

## Your checklist

| Item | Status | Where |
|---|---|---|
| Check colour contrast | Done. Every token pair passes WCAG AA, enforced by `npm run contrast` | `scripts/check-contrast.mjs` |
| Alt text on images | Done. The game ships no bitmaps in the UI. Meaningful SVGs carry `role="img"` and a label, decorative ones are `aria-hidden` | `src/ui/art/`, `components.tsx` |
| Refund policy | Done. Nothing is sold, so there is nothing to refund, and the page says exactly that | Policies, Payments and refunds |
| Privacy policy page | Done, and it lists the real storage, not boilerplate | Policies, Privacy |
| Fix accessibility | Done, and enforced by `npm run a11y` (axe, WCAG A and AA, desktop and phone): keyboard, focus rings, skip link, focus-trapped dialogs, labelled controls, progress bar semantics, reduced motion | `src/App.tsx`, `src/ui/components.tsx`, `src/index.css` |
| Remove fake reviews | Nothing to remove. The game has never claimed a review, rating or user count | audited |
| Check third-party embeds | Done. Google Fonts removed, so the only third parties left are Supabase (accounts) and Cloudflare (hosting). A content security policy now blocks every other origin at the browser, so an embed cannot creep back in unnoticed | `src/index.css`, `public/_headers` |
| Check copyright on images | Done. All art is original SVG written for this project. Emoji are Unicode characters drawn by the player's own system font, not bundled images | `src/ui/art/` |
| Cookies policy | Done. The game sets no cookies; the page explains the three local storage keys it does use | Policies, Cookies and storage |
| Form consent | Done. Sign-up requires an explicit tick, with the terms and privacy policy readable in place | `src/ui/auth/AuthScreen.tsx` |
| Clear button labels | Done. Audited: every button has visible text or an `aria-label` | audited |
| Check for cookie consent | Not required, and explained in the policy. Only strictly necessary storage is used, and there is no tracking to consent to | Policies, Cookies and storage |
| Add real business details | Done. Operator: Kranerr, Canada, with a contact email. No postal address or company number, which is right for an individual rather than a registered business | `src/data/legal.ts` |
| Only collect necessary data | Done. Email, password hash, save, settings. No name, address, birth date, payment details, IP logging or profiling | `src/data/legal.ts` lists all of it |
| Keyboard friendly forms | Done. Labelled fields, real `<form>` submit, `autoComplete` on auth fields, Escape closes dialogs, drawer and chronicle | `AuthScreen.tsx`, `App.tsx` |
| Remove unsupported claims | Nothing to remove. Audited for "guaranteed", "100% safe", "trusted by", user counts and testimonials | audited |
| Terms and conditions page | Done | Policies, Terms |
| Check tracking | Done. No analytics, tag managers, pixels or session recording anywhere in the codebase, and `connect-src` in the content security policy permits only the game itself and Supabase | audited, `public/_headers` |
| Check local laws | Done for Canada. The policy follows PIPEDA: named organisation, purposes, consent, retention, access and correction, 30 day response, and the Office of the Privacy Commissioner as the complaint route. It also honours GDPR rights for UK and EU players, names cross-border storage, and states that only transactional email is sent (CASL) | Policies, Privacy |

## What only you can do

1. **Handle erasure requests.** Players delete their own cloud save in game. Deleting the account and its email needs
   you: Supabase dashboard, Authentication, Users, delete. The save row goes with it through the `on delete cascade`
   in `supabase/migrations/001_saves.sql`. PIPEDA expects an answer within 30 days, which the policy promises.
2. **Consider naming a province.** Governing law currently reads "Canada". A contract is usually clearer naming the
   province you live in, for example Ontario or British Columbia. Change `jurisdiction` in `src/data/legal.ts` if you
   want that.
3. **Revisit this if money ever changes hands.** Selling anything brings consumer law, refund rules and sales tax into
   scope, and the Payments page would need rewriting before the first sale.
4. **Keep the policy date current.** `lastUpdated` in `src/data/legal.ts` is shown to players.

## Data inventory

Nothing is collected that is not in this list. It is generated from the same file the privacy page reads, so the two
cannot drift apart.

| Data | Where it lives | Why | Deleted |
|---|---|---|---|
| Email address | Supabase auth | Sign-in and password reset | On account deletion |
| Password (hashed) | Supabase auth | Sign-in | On account deletion |
| Save: cultivator name, realm, stage, play time, full game state | Supabase `saves` row, and the player's browser | Cloud saves and offline play | Delete my cloud save, or account deletion |
| Session token | Player's browser, key `ascendant-dao-auth` | Staying signed in | Sign out, or clearing storage |
| Sound, music, motion settings | Player's browser only | Remembering preferences | Clearing storage |

## Re-running the checks

```bash
npm run contrast   # WCAG AA on every colour pair in the palette
npm run a11y       # axe against the running game, desktop and phone viewports
npm run test       # engine and pacing tests
npm run build      # type check and production build
```

## Security headers

Served on every response. `public/_headers` is the file that matters: Cloudflare Pages reads it out of
the uploaded folder, and the build copies it into `dist`. The same set is mirrored in `vercel.json` for
the spare host, and `scripts/check-dist.mjs` compares the two on every build so they cannot drift apart
unnoticed.

| Header | What it does here |
| --- | --- |
| `Content-Security-Policy` | Only the game's own origin may supply scripts, styles, images, fonts and workers. The single exception is `connect-src`, which also allows Supabase, because that is where saves live. `frame-src` and `object-src` are `none`, so nothing can be embedded in the page. |
| `frame-ancestors 'none'` and `X-Frame-Options` | Nobody can put the game in an iframe and pass it off as theirs, or clickjack the sign-in form. |
| `X-Content-Type-Options: nosniff` | A file is treated as the type it was served as, never guessed. |
| `Referrer-Policy: no-referrer` | Outbound links carry no record of where the player came from. |
| `Permissions-Policy` | Camera, microphone, geolocation, payment and the rest are switched off. The game needs none of them, so no script can ask. |
| `Cross-Origin-Opener-Policy: same-origin` | A window the game opens cannot reach back into it. |

`style-src` has to allow `'unsafe-inline'` because React writes inline `style` attributes. Scripts do not
get that exemption, which is the half that matters.

The policy was checked against a real build, served with these exact headers: the game loads, the service
worker registers, Supabase is reachable, and the browser reports no refusals.

## What the host adds, and what it does not

Cloudflare Pages serves the files and adds nothing to the HTML. Verified against the live site: the
page loads with **no console errors at all**, no injected script tags, and no meta tags that were not
in `dist`.

Two response headers do come from Cloudflare rather than from `public/_headers`:

- `Access-Control-Allow-Origin: *` — Pages sets this on static assets. Everything served here is
  public, there are no cookies, and the Supabase session lives in `localStorage`, which this header
  cannot expose. Nothing sensitive is reachable through it.
- `Report-To` / `NEL` — Cloudflare's own network-error reporting, which carries no player data.

`pages.dev` does not send `Strict-Transport-Security`, and it cannot be added there. On a custom
domain it can be switched on in the Cloudflare dashboard under **SSL/TLS → Edge Certificates**.

### The previous host, for the record

Netlify, used until 16 September 2026, injected a toolbar script (`/.netlify/scripts/hud`) into the
served HTML at their edge. The content security policy blocked it, so it never executed, and the
decision then was to leave it blocked rather than whitelist a hash Netlify could change without
telling us. That decision is moot now: the site is no longer served from Netlify, and the current host
injects nothing.

The principle it rested on still stands. The privacy policy tells players no third-party scripts run
in the game, and the content security policy is what makes that true rather than merely promised.
