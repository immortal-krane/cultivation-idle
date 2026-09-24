# Milestone 8 — Release (Web + Phone)

The release target is the installable web app (PWA), hosted publicly so it installs on phones and PCs from a link.
Tauri/Steam stay out of scope unless requested later.

## 1. Phone & tablet layout

- **Up to 760 px wide** (phones):
  - The sidebar becomes a slide-out drawer, opened with the ☰ button in the top bar.
  - The top bar stacks name, vitals, time and current action.
  - A floating 📜 button opens the Chronicle as a bottom sheet.
- **761–1200 px** (tablets): sidebar and main area; the Chronicle opens as the same sheet.
- Safe-area insets are respected for notched phones. Touch targets are at least 40 px.

## 2. Art

All art is hand-built inline SVG (no image files), coloured from the theme tokens.

| Art | Where it appears |
|---|---|
| New seal logo and app icon | Replaces the yin-yang mark: jade Dao seal in a gold ring with cloud scrolls |
| **Realm emblems** (6) | Cultivation page and the rebirth screen |
| **Skill glyphs** (12) | Sidebar, skill pages |
| **Path glyphs** (6) | Sidebar, skill pages |
| **Ornaments** | Cloud-scroll divider under page headers; corner flourishes on the creation, rebirth and modal panels |

| Realm | Emblem |
|---|---|
| Body Tempering | Fist |
| Qi Refining | Swirl |
| Foundation Establishment | Pillar |
| Core Formation | Golden orb |
| Nascent Soul | Lotus child |
| Spirit Severing | Split blade |

## 3. Audio

Everything is synthesized with the Web Audio API at runtime, so there are no files to download. The audio context
unlocks on the first tap or click, as browsers require.

### Sound effects

| Sound | Trigger |
|---|---|
| Gong | Realm breakthrough and other realm events |
| Thunder | Tribulation bolts, synced to the tribulation modal |
| Bell arpeggio | Skill, path and Dao level-ups, achievements |
| Chime | Rare loot |
| Soft success | Other successes |
| Low fall | Danger: failure, defeat, deviation |
| Click | UI buttons |

- **Source:** triggers come from new Chronicle entries (log kind and text), so every engine event is covered without
  touching the systems.
- **Rate limit:** each sound has its own, so offline catch-up or fast combat never floods.

### Music

Generative ambient guqin music:

- **Base layer:** a drone (root and fifth), plucked notes walking a pentatonic scale in phrases with rests, and a
  generated reverb.
- **Day:** D major pentatonic, brighter and busier.
- **Night:** D minor pentatonic, an octave lower, sparser, with more reverb.
- **Tribulation:** the drone swells and plucks pause while the tribulation modal is open.

## 4. Visual effects

| Effect | Trigger |
|---|---|
| **Breakthrough** | Full-screen golden ripple with rising motes, and the realm name in calligraphy type |
| **Level-up / achievement** | Toast with a gold shimmer (top-right, or top-centre on phones) |
| **Tribulation** | White flash and a jagged lightning SVG on each bolt; a crimson tint if you fail |
| **Loot** | Short sparkle burst on the toast stack |
| **Body map** | Qi particles trail the pulse; opened acupoints glow softly |

Reduced motion (the OS setting or the in-game toggle) replaces all motion with brief fades.

## 5. Settings

Audio & effects settings are stored per device in localStorage, not in the save:

| Setting | Options |
|---|---|
| Master volume | Slider |
| Effects volume | Slider |
| Music volume | Slider |
| Mute | On/off |
| Visual effects | On/off |
| Reduced motion | On/off |

## 6. Hosting & release checklist

See [DEPLOY.md](DEPLOY.md). The live host is Cloudflare Pages, configured by `public/_headers`
and `public/_redirects`; `vercel.json` is kept as a spare. Each provides:

- SPA fallback;
- `sw.js` never cached, so updates reach players;
- immutable caching for hashed assets.

**Release checklist:**

1. `npm run test`
2. `npm run build`
3. Deploy the `dist` folder.
4. Add the production URL to Supabase Auth → URL Configuration: Site URL plus redirect URLs.
5. Open the site on a phone and install it:
   - **Android:** Install app.
   - **iOS:** Share → Add to Home Screen.
6. Sign in and confirm the cloud save syncs.
