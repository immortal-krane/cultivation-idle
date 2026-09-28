# Publishing on itch.io


> **Status, 22 September 2026: PARKED. The live itch embed still does not load.**
>
> A real bug was found and fixed — the bundle shipped as an ES module, which is fetched in CORS mode
> by specification and is therefore refused from the opaque origin a sandboxed iframe can give it.
> That fix is verified locally against an opaque-origin frame (gate G29), and it is the cause of a
> blank embed that the itch desktop app would not show.
>
> **It has not been confirmed on the real page**, so it is not known whether it was the only cause.
> The fixed zip may never have been uploaded. Anyone picking this up should start by confirming
> which build is actually live, then read the browser console on the embed — no amount of local
> testing substitutes for that, and two rounds were already spent guessing without it.
>
> None of this blocks anything. The game is published and playable at ascendant-dao.pages.dev; itch
> is a second shopfront, not the shop.

Kept separate from [DEPLOY.md](DEPLOY.md) on purpose. The itch build and the web build have
**opposite** requirements, and there are now three output folders that look alike from the outside.
Uploading the wrong one is this project's most expensive recurring mistake — it once nearly wiped
every cloud save — so the two procedures do not share a page.

| Folder | Built by | Goes to | Has cloud accounts |
| --- | --- | --- | --- |
| `dist` | `npm run build` | Cloudflare Pages | **Yes** |
| `dist-itch` | `npm run build:itch` | itch.io | No, by design |
| `dist-a11y` | `npm run a11y` | **nowhere** — it is a test artifact | No |

## Why itch needs its own build

itch runs an HTML5 game in an iframe, served from a subdirectory of `html-classic.itch.zone`. Three
things about the ordinary web build are wrong there, and **each one produces the same symptom** — a
black rectangle where the game should be — so the symptom tells you nothing about the cause:

- **Absolute asset paths.** `/assets/index-x.js` resolves to the root of itch's own domain and
  404s. The itch build sets `base: './'`.
- **The service worker.** A worker scoped to `/` cannot control a page served from a subdirectory,
  and there is nothing to install inside an iframe. `VitePWA` is disabled for this mode.
- **Cloud accounts.** Sign-in redirects into a third-party iframe are awkward, and the browser may
  partition or evict the storage the session lives in. The itch build keeps saves on the device.

`scripts/check-itch.mjs` checks all three after every itch build, so the failure happens on your
machine with a sentence explaining it rather than on the page with a black rectangle.

## Build it

```bash
npm run build:itch
```

That writes `dist-itch/`, checks it, and packs `ascendant-dao-itch.zip` with `index.html` at the
**root of the zip**, which is what itch requires — a zip with the game one folder down is not
recognised as playable.

## Upload it

1. itch dashboard → your project → **Uploads** → upload `ascendant-dao-itch.zip`.
2. Tick **This file will be played in the browser**.
3. Kind of project: **HTML**.
4. Embed size around **1280 × 800**, with **fullscreen button** enabled. The game is responsive and
   works down to phone width, so a smaller frame is survivable, but it is a dense interface.
5. Set **Mobile friendly** on — the layout has a phone mode.

## Say what the itch build is

The local-saves split is deliberate, and it is worth one line on the page so nobody feels misled:

> Saves in the browser version here stay on your device. For cloud saves that follow you between
> machines, play at ascendant-dao.pages.dev.

## Page art

```bash
npm run shots
```

Seeds a save, drives the real game with Playwright, and writes six screenshots plus an animated
630 × 500 cover into `screenshots/`. Re-run it whenever the interface changes and the page pictures
can never drift out of date with the build.

`npm run icons` additionally renders the title lockup to `screenshots/wordmark-1800x600.png`
(transparent) for laying over cover art.

For generated art, the prompts are in [`art/`](../art/README.md): MONSTER-, PORTRAIT- and
WORLD-PROMPTS.txt, each written by `npm run prompts` with the filename every result must be saved
as. (The cover, background and header prompts lived in a file since retired; the finished images
are in art/.)

| Asset | Size |
| --- | --- |
| Cover | 630 × 500 (shown at 315 × 250) |
| Screenshots | any; 1440 × 900 here |
| Background | 1920 × 1080 or larger, kept very dark |

## AI disclosure

itch has an AI-disclosure setting on the project page. If any of the art is generated, say so. It
costs nothing, and misrepresenting it is the kind of thing that gets a page taken down.

## Release checklist

Everything a command can answer is now answered by a command. Run these two, then do the four
things below that only a person with the itch dashboard open can do.

```bash
npm run verify      # lint, 303 unit tests, contrast, build, 26 accessibility tests
npm run itch-check  # builds the zip, then plays it nested in a real iframe
```

- [x] `npm run verify` passes — lint, tests, contrast, build, a11y
- [x] `npm run build:itch` ends with **check-itch: dist-itch is ready to upload**
- [x] **Played nested and framed**, which is what itch actually does to it (gate G29): the game
      loads from a numbered subdirectory inside an iframe, a character can be made, no asset escapes
      the game folder and no service worker is registered
- [x] **Made a character, reloaded, and the save came back** — checked in the frame, where storage
      is most likely to be blocked
- [x] Cover and screenshots generated by `npm run shots` into `screenshots/`
- [ ] `ascendant-dao-itch.zip` uploaded and marked playable in the browser
- [ ] Cover, screenshots and description pasted into the page
- [ ] AI disclosure set honestly
- [ ] The page says saves are local, and links to `ascendant-dao.pages.dev`
- [ ] Opened the **published** page and played it there — the harness reproduces itch's nesting and
      framing, but it is not itch, and only the real page proves the real page

## Updating the game later

**itch and Cloudflare are completely separate.** Nothing links itch to this repository or to
`ascendant-dao.pages.dev`; itch hosts the zip that was uploaded to it and nothing else. Deploying
the web build does not touch the itch page, and updating the itch page does not touch the web build.
Every game update therefore needs the zip sent again.

Everything on the *page* is set once and stays set: the description, tags, cover, screenshots, embed
size, mobile-friendly and fullscreen flags, AI disclosure, pricing.

The exception, and the one that quietly publishes an unplayable game:

> **"This file will be played in the browser" belongs to the FILE, not to the page.**

Drag a new zip in and it arrives as a new upload with that box unticked, so visitors get a download
link for a zip they cannot run. It looks exactly like a successful update. If you upload by hand,
re-tick it every time and then load the page once to confirm the game appears rather than a
download button.

### The whole release, as two commands

```bash
npm run verify     # lint, unit tests, contrast, build, accessibility
npm run itch-push  # builds, proves it works nested in an iframe, then pushes with butler
```

`itch-push` uses [butler](https://itch.io/docs/butler/installing.html), itch's own upload tool. It
pushes to a *channel* — the same slot every time — so the browser-playable tick and every other
setting survive the update. That is the real reason to use it rather than the bandwidth.

Butler needs installing once and `butler login` once; it stores its own credential and this
repository never sees a key. Until it is installed, `npm run itch-push` says so and tells you what
to do by hand instead.

### What cannot go wrong

The itch build has no cloud accounts, so its saves live only in that browser, on that origin. It
cannot read, write or damage a save belonging to the web build, and the two can be different
versions indefinitely without either noticing. A stale itch build is merely old, not broken — which
is not true of two web deployments sharing one Supabase project, where an older build refuses a save
written by a newer one.

## What the frame harness covers

`npm run itch-check` stages `dist-itch` into `dist-itch-nest/html-classic/2847361/` and loads it in
an iframe that is **cross-origin** (the page on `localhost`, the game on `127.0.0.1` — same machine,
different origins, so the browser applies its third-party storage rules) and carries **itch's own
sandbox allow-list**. A same-origin plain iframe proves much less than it looks like it does.

It exists because all the ways this build can fail look identical from the outside — a black
rectangle — and none of them reproduce on a dev server at the root of localhost:

- an absolute asset path resolves against itch's domain instead of the game folder and 404s;
- a service worker scoped to `/` cannot control a page served from a subdirectory;
- anything waiting on a cloud sign-in never finishes, because this build has no accounts at all;
- storage is partitioned or refused outright for third-party frames, which is why every
  `localStorage` call in the game is wrapped in try/catch and none of them are load-bearing.

## Why the itch build is not an ES module

The web build ships a `<script type="module">`, which is what Vite emits and what every modern
tutorial assumes. The itch build ships a plain `<script defer>` instead, and both halves of that are
load-bearing.

**Not a module**, because a `type="module"` script is fetched in CORS mode *by specification*,
whatever attributes it carries. itch runs the game in a sandboxed iframe, and a sandbox without
`allow-same-origin` gives the document an **opaque origin** — at which point requests to its own
folder count as cross-origin and need `Access-Control-Allow-Origin` headers that a static host never
sends. The browser discards the bundle and leaves an empty `<div id="root">` on a transparent body,
which renders as the colour of itch's page. It looks exactly like a failed upload. Vite's
`crossorigin` attribute is stripped for the same reason; removing it fixes the stylesheet but not
the script, because the script's CORS mode comes from being a module, not from the attribute.

**`defer`**, because a module is deferred by the spec and a classic script is not: without it the
bundle runs in `<head>` before `<body>` exists, React dies with "target container is not a DOM
element", and the page is blank in every browser, sandbox or not. Swapping the type without adding
`defer` trades one blank page for another.

The build also inlines its CSS into that one bundle, which falls out of the IIFE output and is a
small bonus: one request fewer, and no stylesheet to be refused either.

This cost a published page that showed nothing while the same zip ran perfectly in the itch desktop
app — which has no sandbox, and so has none of this. Gate G29 now loads the bundle from an opaque
origin, which is the only configuration that catches it.

## When the frame is blank on the real page

The harness passing means the *build* is good, so a blank frame on itch is the page or the upload.
Right-click the black area → **This Frame → Open Frame in New Tab**. If the game runs there, the
build is fine and the problem is the embed. If it fails there too, open the console: the first red
line names it, and it is usually a 404 for an asset (wrong file uploaded) or a blocked request
(a privacy extension blocking `html-classic.itch.zone`, which is common and not your fault).
