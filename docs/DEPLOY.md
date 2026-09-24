# Deploying Ascendant Dao (web + phone)

The game is a static PWA: `npm run build` produces a `dist/` folder that any static host can serve.
It is hosted on **Cloudflare Pages**, which is free and does not charge per deploy. A Vercel config
(`vercel.json`) is kept as a spare.

**This page is about the web build only.** The build has three possible outputs, they look alike
from the outside, and only one of them belongs on Cloudflare:

| Folder | Built by | Goes to | Has cloud accounts |
| --- | --- | --- | --- |
| `dist` | `npm run build` | **Cloudflare Pages** | Yes |
| `dist-itch` | `npm run build:itch` | itch.io — see [ITCH.md](ITCH.md) | No, by design |
| `dist-a11y` | `npm run a11y` | nowhere; it is a test artifact | No |

Uploading the wrong one is the most expensive mistake available in this project, which is why each
build has a guard that refuses it rather than a note asking you to be careful.

> Your Supabase URL and **publishable** key are baked into the build from `.env.local`. That is expected — the
> publishable key is public and protected by row-level security. Never put the `sb_secret_…` key anywhere in the app.

**Netlify was retired on 16 September 2026.** Both sites read the same Supabase saves, and an older
build refuses a save written by a newer one, so a stale mirror is a broken game rather than a spare.

## The release, in order

```bash
npm run verify          # 1. lint, unit tests, contrast, BUILD, accessibility
npm run deploy          # 2. upload dist/ to Cloudflare Pages
npm run headers         # 3. did the deploy carry its security headers?
npm run itch-push       # 4. builds, proves the iframe build, pushes to itch
                        # 5. open BOTH pages and play each once
```

`npm run deploy` needs `npx wrangler login` once, by hand — it opens a browser and stores its own
credential, and no token is ever written into this repository. Without it the script says so and
tells you to drag the folder instead; dragging still works and is documented below.

Prefer the command when you can. Drag-and-drop is where this site once lost **every** security
header: the upload silently omitted `_headers` and `_redirects`, nothing said so, and the game ran
with no Content-Security-Policy and nothing stopping another site from framing it. `npm run headers`
exists because of that, and is worth running either way.

Three things about that order are easy to get wrong:

- **`verify` comes first, and it builds for you.** It runs `npm run build` on the way through, so
  when it finishes, `dist/` is the production folder ready to drag. There is no separate build step
  and running one afterwards only risks dragging a folder nothing checked.
- **`npm run headers` belongs immediately after the Cloudflare drag**, not at the end. It asks the
  live web site whether the deploy carried its headers, and it has nothing to do with itch. Checking
  it while the upload is fresh in mind is how the September 18th regression was caught; checking it
  last means finding out after you have moved on.
- **`itch-push` checks itself.** It runs the iframe harness before pushing, so a broken itch build
  never reaches the page.

Then open both. `npm run headers` proves the headers arrived, not that the game works, and the
harness reproduces itch's framing but is not itch. Two pages, thirty seconds.

Returning web players do not see the update immediately — the service worker offers them a "new
version available" toast, and they get it on their next visit or when they accept.

If the update is worth telling apart later, bump `version` in `package.json` first. It is what the
About panel on the title screen shows, and it is the difference between a bug report that names a
build and one that does not.

## Option A — Cloudflare Pages, drag and drop (no command line, no git)

1. Run a production build:

   ```bash
   npm run build
   ```

2. Open <https://dash.cloudflare.com> → **Workers & Pages** → your project → **Create deployment**.
3. Drag the `dist` folder onto the page.
   - The routing and caching rules ship inside `dist` as `_redirects` and `_headers`, copied from
     `public/` by the build. Cloudflare Pages reads both from the uploaded folder.
   - Unlike Netlify, deploys are unmetered. Build and upload as often as you like.
4. **After every deploy, check the headers actually arrived:**

   ```bash
   npm run headers
   ```

   This asks the live site for its security headers. It is not a formality — on 18 September 2026
   the live site was found serving **none** of them, which means no Content-Security-Policy and
   nothing stopping another site from putting the game in an invisible iframe. The page looks
   completely normal in a browser either way, so this command is the only way to notice.

   If it reports headers missing, the upload did not include `dist/_headers`:
   - drag the **`dist` folder itself**, not the files inside it;
   - confirm `dist/_headers` exists before dragging (`ls dist/_headers`);
   - in the Pages project, check **Settings → Build** has no *Build output directory* pointing at a
     subfolder of what you uploaded.

5. **To update later:** run `npm run build` again and drag the new `dist` folder, then re-run
   `npm run headers`.

   Players see the "new version available" toast.

## Option B — Cloudflare Pages or Vercel from a Git repository

Use this if you want every push to deploy automatically.

1. Put the project in a GitHub repository.
   - `.env.local` is git-ignored, so the keys stay off GitHub.
2. Connect the repository in Cloudflare Pages (build command `npm run build`, output directory
   `dist`) or import it in Vercel, which reads `vercel.json`.
3. In the host's environment variables, add the same two values as `.env.local`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.

## Required: tell Supabase about the new address

Sign-up confirmation and password-reset emails link back to the site. Supabase only allows addresses you list,
and an address left on that list is one more place an auth token can be sent. Keep it short and current.

1. In the Supabase dashboard, go to **Authentication → URL Configuration**.
2. Set **Site URL** to your production URL, e.g. `https://ascendant-dao.pages.dev`.
3. Under **Redirect URLs**, keep only:
   - `https://ascendant-dao.pages.dev/**`
   - your custom domain, once it is live
   - `http://localhost:5173/**` (keeps local development working)
4. **Remove** any address you no longer deploy to, including the old `netlify.app` one.
5. Save.

## A custom domain

`ascendant-dao.pages.dev` works forever and costs nothing. A custom domain buys you a name that is
yours, that survives changing host, and that looks like a real game rather than a preview build.

### Getting the name

**Cloudflare Registrar** sells domains at cost — Cloudflare adds no markup and no first-year discount
that doubles later, which most registrars do. A `.com` is roughly £9–11 a year, a `.net` or `.org`
similar, and the fancier endings (`.io`, `.gg`, `.game`) run considerably more. You must pay for it
yourself; nobody should ever be entering your card details on your behalf.

Dashboard → **Domain Registration → Register Domains** → search → buy. Because it is registered inside
Cloudflare, the DNS zone is created for you and step two below is already done.

**If you already own the domain elsewhere**, you have two ways in:

- *Move the DNS to Cloudflare* (recommended). Dashboard → **Add a site** → enter the domain →
  Cloudflare scans your existing records → it gives you two nameservers → set those at your current
  registrar. Propagation is usually under an hour. You keep the registration where it is; only DNS
  moves. This is free.
- *Leave DNS where it is* and add a `CNAME` record pointing at `ascendant-dao.pages.dev`. This works
  for a subdomain such as `play.yourdomain.com`, but most DNS providers cannot put a CNAME on the bare
  apex domain, so you would lose `yourdomain.com` itself. Prefer the first option.

### Pointing it at the game

1. Cloudflare dashboard → **Workers & Pages** → your Pages project → **Custom domains** → **Set up a
   domain**.
2. Enter the apex, `yourdomain.com`. If the DNS zone is on Cloudflare, it creates the record itself
   (Cloudflare flattens a CNAME at the apex, which ordinary DNS cannot do).
3. Repeat for `www.yourdomain.com`.
4. Wait for the certificate. It normally takes a few minutes and the status goes to **Active**.

### Harden it while you are there

These are only available on a custom domain, not on `pages.dev`:

- **SSL/TLS → Overview**: set the encryption mode to **Full (strict)**.
- **SSL/TLS → Edge Certificates**: turn on **Always Use HTTPS**, and turn on **HTTP Strict Transport
  Security (HSTS)**. Read the warning first — HSTS tells browsers to refuse plain HTTP for this
  domain for the max-age you set, and it cannot be taken back quickly. Start with six months.
- **Rules → Redirect Rules**: send `www` to the apex (or the other way) so the game has one canonical
  address instead of two that split the PWA install and the browser storage.

The content security policy needs no change. Every directive is `'self'` plus Supabase, and `'self'`
means whatever origin is serving the page, so it follows the domain automatically.

### Then, and this is the step that breaks sign-in if skipped

1. Supabase → **Authentication → URL Configuration**.
2. **Site URL** → `https://yourdomain.com`.
3. **Redirect URLs** → add `https://yourdomain.com/**` and `https://www.yourdomain.com/**`.
4. Keep `https://ascendant-dao.pages.dev/**` only while you are still testing the move, then remove it.
5. Sign in on the new address and confirm your cultivator loads from the cloud.

Then update the repository so the checks point at the real address:

- `scripts/check-live-headers.mjs` — the default URL.
- `docs/DEPLOY.md` and this file — the addresses in the examples.
- `npm run headers -- https://yourdomain.com` should come back `ALL_HEADERS_PRESENT`.

### Two things that will surprise you

**Browser storage does not follow the domain.** Settings, audio preferences and the local save cache
are keyed to the origin, so on the new address the game starts as though it were a fresh browser.
Characters themselves are safe: they live in Supabase against your account, so they reappear the
moment you sign in. Tell anyone else playing to sign in rather than panic.

**An installed app keeps pointing at the old address.** A PWA installed from `pages.dev` stays a
`pages.dev` app forever. Once the domain is live, delete the installed icon and install again from the
new address, or it will quietly keep running the old origin.

## Installing on a phone

- **Android (Chrome):** open the site → menu ⋮ → **Install app**, or tap the in-game **Install** button under Account &
  Saves.
- **iPhone / iPad (Safari):** open the site → **Share** → **Add to Home Screen**.
- **Desktop (Chrome/Edge):** the install icon in the address bar, or the in-game **Install** button.

The installed app runs full-screen and offline. Cloud saves sync whenever you're online.

## Never deploy the accessibility build

`npm run a11y` also makes a production build, but with cloud accounts switched off, so the suite can get
past the sign-in screen. Deploying that build would take cloud saves away from every player without any
error to warn you.

Two things stop this. The accessibility build goes to `dist-a11y`, so it never touches `dist`. And
`npm run build` finishes by running `scripts/check-dist.mjs`, which refuses the build unless the bundle
actually contains your Supabase project and `_headers` and `_redirects` are in place. If you ever see
**check-dist FAILED**, do not upload `dist`; run `npm run build` again and read what it says.

## Two live sites share one set of saves

This applies to anywhere the game runs **with cloud accounts on** — so Cloudflare, and Vercel if you
ever use it. The itch build has accounts off and keeps its saves on the device, so it is outside
this problem entirely.

Every such deployment reads the same Supabase database, so a site left behind on an old build is not
harmless. A save written by a newer build is **refused** by an older one — `upgradeRaw` throws
"This save is from a newer version of the game." rather than loading it, which protects the save but
leaves that site broken for anyone who has it bookmarked.

So either keep every live address on the current build, or take the old ones down. Do not leave a
stale mirror running.

## Release checklist — web

Publishing to itch instead? Use the checklist in [ITCH.md](ITCH.md); this one is for Cloudflare.

- [ ] `npm run test` passes
- [ ] `npm run lint` is clean
- [ ] `npm run contrast` passes
- [ ] `npm run a11y` passes
- [ ] `npm run build` succeeds, ending with **check-dist: dist is deployable**
- [ ] Deployed and the URL loads
- [ ] `npm run headers` comes back **ALL_HEADERS_PRESENT**
- [ ] The live bundle hash matches `dist/index.html` (see below)
- [ ] Supabase Site URL + Redirect URLs updated
- [ ] Signed in on the deployed site; the cloud save appears
- [ ] Installed on a phone; the game plays in portrait
- [ ] Sound and music play after the first tap (Account & Saves → Audio & Effects)

## Checking the headers went live

Cloudflare Pages reads `public/_headers` from inside the uploaded folder, so the file has to be in
`dist` (the build copies it there, and `check-dist` verifies it). After deploying:

```bash
npm run headers
```

That checks all six headers on `https://ascendant-dao.pages.dev`. Pass a URL to check somewhere else:

```bash
npm run headers -- https://your-domain.example
```

Six headers should come back: `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. If nothing comes back, the
upload was missing `_headers`.

`pages.dev` does **not** send `Strict-Transport-Security`, and you cannot add it there. You can on a
custom domain: Cloudflare dashboard → **SSL/TLS → Edge Certificates → HTTP Strict Transport Security**.

### Checking the right build actually went live

A deploy that succeeds can still serve an older bundle if the wrong folder was dragged. Compare the
hashed bundle name on the live site with the one you just built:

```bash
curl -s https://ascendant-dao.pages.dev/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js'
grep -o 'assets/index-[A-Za-z0-9_-]*\.js' dist/index.html
```

The two must match. On Windows use Git Bash for this — PowerShell's `curl` is an alias for
`Invoke-WebRequest`, not the real curl, and PowerShell has no `grep`. Copying a Linux one-liner into
PowerShell fails with "The term 'grep' is not recognized".
