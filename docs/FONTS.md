# Fonts

The game ships **no font files**. Everything is set in faces the player's machine already has, which
is why the build is 0.4 MB and why there is no third-party request on any page. Two rules keep it
that way.

**Nothing may come from a font CDN.** The content security policy sets `font-src 'self'`, so a
Google Fonts link is not slow, it is *blocked*. Any face the game uses must be served from the
game's own origin. This is deliberate: it is what makes the "no third parties" line in the Policies
page true rather than aspirational.

**Body text is never decorative.** A brush or high-contrast face at 14px is how an interface becomes
unreadable, and `npm run contrast` and `npm run a11y` will fail it. The split is:

| Token | Used for | What it is |
| --- | --- | --- |
| `--font-display` | The wordmark, `h1`, `h2` | Song-style CJK serif first: the xianxia voice |
| `--font-title` | `h3`, panel headings | A plain, readable serif |
| `--font-body` | Everything else | The system sans stack |

## What it looks like today

`--font-display` leads with **Noto Serif SC**, then Songti SC / STSong / SimSun. Those are the
standard Song-style serifs, and a machine with any of them already renders the titles with the right
voice — vertical stress, sharp triangular serifs, high contrast. Chinese systems have one of them by
default; recent macOS has Songti SC; Windows has SimSun.

A Windows or Linux machine with none installed falls back to Georgia, which is fine but ordinary.

## Before you self-host anything: check whether you need to

The stack already leads with the Song-style serifs that most machines have. Check what yours has:

```powershell
(New-Object -ComObject Shell.Application).Namespace(0x14).Items() | Where-Object { $_.Name -like '*SimSun*' -or $_.Name -like '*Songti*' -or $_.Name -like '*Noto Serif*' }
```

- **Windows** usually has SimSun (part of the Chinese supplemental fonts, present on most installs).
- **macOS** has Songti SC by default.
- **Linux and Android** usually have neither, and fall back to Georgia or a generic serif.

So self-hosting buys consistency for *other people*, not for you. While you are the only player it is
worth roughly nothing, and "not yet" is a sound answer.

## Adding a self-hosted face

### 1. Install the tool

`pyftsubset` is not a program that exists by default. It ships inside `fonttools`, and `brotli` is
required separately for woff2 output:

```bash
pip install fonttools brotli
```

Without `brotli`, `--flavor=woff2` fails at the last step with an unhelpful error.

### 2. Get the font

Nothing here downloads it for you. Pick an **OFL-licensed** face — the Open Font License permits
bundling and commercial use, which matters because you are publishing:

- **Noto Serif SC** — the safe choice, matches the stack above exactly.
- **ZCOOL XiaoWei** — lighter, more calligraphic, still readable at title sizes.
- **Ma Shan Zheng** — a genuine brush script. Display only, short strings only; it is unreadable as
  a UI face and must never touch `--font-title` or `--font-body`.

From <https://fonts.google.com>, "Get font" gives you a zip. Note what is actually inside it:
Google now ships these as **variable** fonts named like `NotoSerifSC[wght].ttf`, not
`NotoSerifSC.ttf`. There is usually a `static/` folder in the same zip with fixed weights, and
subsetting a static `NotoSerifSC-Regular.ttf` is simpler and smaller than carrying a weight axis you
will not use.

Put the file somewhere outside `public/` — `art/fonts/` is a reasonable home for the master, the
same way `art/` holds image masters.

### 3. Subset it to Latin

This is not optional. Full Noto Serif SC is around 10 MB because it carries 20,000+ CJK glyphs; the
interface is in English and needs perhaps 200 of them. A Latin subset in woff2 is 30-60 KB.

```bash
pyftsubset "art/fonts/NotoSerifSC-Regular.ttf" --unicodes="U+0000-00FF,U+2000-206F,U+2190-21FF,U+2E00-2E7F" --flavor=woff2 --output-file=public/fonts/display.woff2
```

Quote the path: these filenames often contain brackets, and PowerShell treats `[` as a wildcard.

Add the CJK ranges back only if the interface starts showing Chinese characters, and then subset to
the exact characters used rather than to the whole language.

### 4. Declare it

At the top of `src/index.css`, above `:root`:

```css
@font-face {
  font-family: 'Ascendant Display';
  src: url('/fonts/display.woff2') format('woff2');
  font-weight: 400 700;
  font-display: swap;
  /* swap, not block: the title appearing late is better than the page appearing late. */
}
```

### 5. Put it at the front of the stack

Keep everything behind it as the fallback, so a failed load degrades instead of breaking:

```css
--font-display: 'Ascendant Display', 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', ui-serif, Georgia, serif;
```

### 6. Re-run the gates

Both care: a heavier or lighter face changes perceived contrast, and a display face with poor
hinting can fail at small sizes.

```bash
npm run contrast && npm run a11y
```

### 7. Check it actually loaded

A woff2 that 404s falls back silently, which is the whole failure mode of self-hosted fonts. After
`npm run build`, confirm the file is in `dist/fonts/`, and on the live site check the network panel
shows it fetched rather than missing.

## What not to do

- **Do not** add a `<link>` to fonts.googleapis.com. The CSP blocks it, silently, and the page
  falls back with no error in most browsers.
- **Do not** ship an unsubsetted CJK font. It is larger than the entire rest of the game by an order
  of magnitude.
- **Do not** set body copy in a brush face, however good the screenshot looks.
