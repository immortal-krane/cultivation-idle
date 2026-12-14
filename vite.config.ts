import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'
import pkg from './package.json' with { type: 'json' }

/**
 * The live site's security policy, read from public/_headers, for the browser tests' preview: the
 * built game is tested under the same rules the players get. Without it, the 3D pass's texture
 * decoder passed every test and broke every model on the live site (docs/SPEC.md, "The models that
 * never arrived"). upgrade-insecure-requests is left out: the preview is plain http on localhost.
 */
function livePolicy(): string {
  const line = readFileSync('public/_headers', 'utf8').split(/\r?\n/).find((l) => /^\s*Content-Security-Policy:/.test(l))
  if (!line) throw new Error('public/_headers has no Content-Security-Policy')
  return line.replace(/^\s*Content-Security-Policy:\s*/, '').split(';').map((d) => d.trim()).filter((d) => d && d !== 'upgrade-insecure-requests').join('; ')
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // itch.io serves an HTML5 game from a subdirectory on html-classic.itch.zone, inside an iframe.
  // Two things follow from that, and each of them renders a black rectangle if you get it wrong:
  //   - every asset path must be RELATIVE, because an absolute /assets/... resolves to the root of
  //     itch's own domain and 404s;
  //   - the service worker has to go, because a worker scoped to "/" cannot control a page served
  //     from a subdirectory, and there is nothing to install inside an iframe anyway.
  const itch = mode === 'itch'

  // The plugin stays loaded even for itch, because src/ui/pwa/updates.ts imports the virtual
  // module it provides. `disable` makes it emit nothing and hand back a no-op registration, which
  // is what we want: no service worker, no manifest, and no code change in the app.
  const pwa = VitePWA({
    disable: itch,
    registerType: 'prompt',
    includeAssets: ['icon.svg', 'apple-touch-icon.png'],
    manifest: {
      name: 'Ascendant Dao',
      short_name: 'Ascendant Dao',
      description: 'A xianxia cultivation idle game — circulate qi, stabilize your foundation, survive the tribulations of heaven.',
      theme_color: '#0e1113',
      background_color: '#0e1113',
      display: 'standalone',
      orientation: 'any',
      start_url: '/',
      scope: '/',
      categories: ['games'],
      icons: [
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      // The game itself passed the default 2 MiB (2026-10-23, the getting-around features), and a
      // file over the limit is silently left out of the offline copy: the installed game would not
      // start without a connection. 3 MiB left room until 2026-12-06, when the bundler stopped
      // splitting the start-up code into two files (main + components, both loaded at start anyway) and
      // made one of 4.4 MB: 5 MiB holds it. The walking mode stays out (below).
      maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      // The walking mode (src/world3d) is its own download for those who walk, and precaching it
      // would fetch it in the background for everybody who installs the game. It is cached the
      // first time it is used instead, so it still works offline after that.
      // 404.html is the host's answer for a missing address (public/404.html), never a page the
      // game opens, so the offline copy leaves it out.
      globIgnores: ['**/WalkMode-*', '404.html'],
      navigateFallback: '/index.html',
      // The wiki is its own pages (wiki/, written by `npm run wiki`). Handed the game instead, a
      // returning player would never see them.
      navigateFallbackDenylist: [/^\/wiki(\/|$)/],
      // Reminders when the game is closed (roadmap stage 44, release 4): the push and click handlers.
      importScripts: ['push-sw.js'],
      // A new version takes over as soon as it is downloaded, not once every tab of the game is closed.
      // Waiting, it never came: a device left open stayed on a version days old, its "Reload" reloaded
      // that version, and it could not open a save its owner's phone had written (InvisibleOP,
      // 2026-12-04; a dozen players were still writing saves from versions 137-152). An open game
      // keeps running and is told a new version is ready (ui/pwa/updates.ts); a piece of the old one
      // it asks for later reloads it (ui/staleChunk.ts). The browser fetches this file afresh on every
      // visit, so this reaches devices still on an old version too.
      skipWaiting: true,
      clientsClaim: true,
      runtimeCaching: [
        {
          urlPattern: ({ url }) => /\/assets\/WalkMode-/.test(url.pathname),
          handler: 'CacheFirst',
          options: { cacheName: 'walking-mode', expiration: { maxEntries: 4 } },
        },
        {
          // Accounts and cloud saves must always hit the network.
          urlPattern: ({ url }) => url.hostname.endsWith('.supabase.co'),
          handler: 'NetworkOnly',
        },
      ],
    },
  })

  /**
   * Make the itch build's entry a plain, classic <script>.
   *
   * Vite adds it by default. It puts both requests into CORS mode, which is harmless when the page
   * has a real origin — and fatal when it does not. itch runs the game in a sandboxed iframe, and a
   * sandbox without `allow-same-origin` gives the document an OPAQUE origin: every request it makes
   * then counts as cross-origin, including ones to its own folder, so the bundle and the stylesheet
   * both need `Access-Control-Allow-Origin` headers coming back. A static host does not send them,
   * the browser discards both files, and what is left is an empty <div id="root"> on a transparent
   * body — which renders as the colour of itch's page, not as the game.
   *
   * It looks exactly like a build that failed to upload. The measured symptom:
   *   with allow-same-origin:    rootChildren=2, bodyBg=rgb(14,17,19)
   *   without allow-same-origin: rootChildren=0, bodyBg=rgba(0,0,0,0), both requests ERR_FAILED
   *
   * Nothing here needs CORS: every asset is same-folder and relative. The attribute is pure risk.
   */
  const classicScript = {
    name: 'itch-classic-script',
    transformIndexHtml(html: string) {
      return html
        .replace(/\s+crossorigin(?==|\s|>)(="[^"]*")?/g, '')
        // Vite writes type="module" from the build target, not from the output format, so the tag
        // still says module even though rollup emitted an IIFE. Left alone it would keep the file
        // in CORS mode and undo the whole point.
        // `defer` is not optional. A module script is deferred by the spec; a classic one runs the
        // instant the parser reaches it, which in <head> is before <body> exists — React then dies
        // with "target container is not a DOM element" and the page is blank in every browser,
        // sandbox or no sandbox. Swapping the type without this trades one blank page for another.
        .replace(/<script\s+type="module"/g, '<script defer')
        // itch embeds the game in a frame that its "Enable scrollbars" setting can stop scrolling,
        // and on a phone that left character creation stuck on its first screen. Marked, the page
        // scrolls a box of its own instead (index.css, .itch-frame), whatever itch sets.
        .replace(/<html(\s|>)/, '<html class="itch-frame"$1');
    },
  }

  /**
   * itch.io takes at most 1,000 files in a browser game's zip, and the monster portraits alone had
   * grown to 251 (the owner, 2026-11-19: "have the monster images only go up to 100"). Only the
   * hundred a player meets first go in; scripts/itch-art.test.ts writes which, and `npm run
   * build:itch` runs it before building. Every other portrait resolves to nothing here, so its file is
   * never emitted, and ui/art/gameArt.ts drops it: that monster shows its emoji, as before it had art.
   */
  const itchArtCap = {
    name: 'itch-monster-art-cap',
    enforce: 'pre' as const,
    buildStart() {
      try {
        itchMonsters = new Set(JSON.parse(readFileSync('src/assets/art/itch-monsters.json', 'utf8')))
      } catch {
        throw new Error('src/assets/art/itch-monsters.json is missing: build the itch zip with `npm run build:itch`, which writes it first.')
      }
    },
    resolveId(source: string) {
      const m = /assets\/art\/monsters\/([^/?]+)\.webp\?url$/.exec(source)
      if (m && !itchMonsters.has(m[1])) return '\0itch-no-portrait'
      // itch walks only the cave abode (stage 62 edition rules), so the outdoor models stay out too:
      // with them the zip passed 1,000 files (2026-12-07). The cave keeps its furniture, the cauldron,
      // the player, cast, beasts and gear. A model left out reads as "no model" in world3d's lookups.
      const glb = /assets\/models\/(monsters|townsfolk|trees|nature|buildings)\/([^/?]+)\.glb\?url$/.exec(source)
      return glb && !(glb[1] === 'buildings' && glb[2] === 'cauldron') ? '\0itch-no-portrait' : null
    },
    load(id: string) {
      return id === '\0itch-no-portrait' ? 'export default undefined' : null
    },
  }
  let itchMonsters = new Set<string>()

  return {
    base: itch ? './' : '/',
    // The browser tests serve their build with `vite preview --mode a11y` (playwright.config.ts).
    preview: mode === 'a11y' ? { headers: { 'Content-Security-Policy': livePolicy() } } : undefined,
    // The dev server leaves the builds and generated folders alone: a browser test's build writing
    // dist-a11y/index.html reloaded every open dev tab in the middle of play.
    server: { watch: { ignored: ['**/dist*/**', '**/graphify-out/**', '**/meshy_output/**', '**/test-results/**', '**/playwright-report/**', '**/unity/**', '**/Galaxy/**'] } },
    // The itch build is one classic script, and vite works out an asset's address from that script as
    // the code that needs it first runs. For anything opened later, like the walk, document.currentScript
    // is gone by then, it fell back to the page's folder, and every 3D model was asked for in the wrong
    // place: on itch the game quietly drew its plain stand-ins instead. The page is beside assets/, always.
    experimental: itch
      ? { renderBuiltUrl: (file: string, { hostType }: { hostType: string }) => (hostType === 'js' ? { runtime: `new URL(${JSON.stringify(file)},document.baseURI).href` } : undefined) }
      : undefined,
    // The build's own version number, so the About panel and any bug report agree on which
    // build is being played.
    define: { __APP_VERSION__: JSON.stringify(pkg.version), __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
    // Generated art must stay as separate files. Vite inlines assets under 4 KB as base64 by
    // default, which would push the icons into the JS bundle at a third more weight and make them
    // blocking rather than lazily fetched.
    build: {
      // Except, on itch, the fonts. A browser fetches every web font in CORS mode, whatever the
      // markup says, so from a sandboxed frame with an opaque origin all nine were refused and the
      // game fell back to system type (e2e-itch/opaque.spec.ts). Written into the stylesheet, there
      // is nothing to fetch.
      assetsInlineLimit: itch ? (file: string, content: Buffer) => /\.woff2?$/.test(file) || content.length < 1024 : 1024,
      /**
       * The itch build ships as a CLASSIC script, not an ES module.
       *
       * Stripping `crossorigin` above is not enough on its own: a `type="module"` script is ALWAYS
       * fetched in CORS mode, by specification, whatever attributes it carries. From the opaque
       * origin a sandboxed iframe without `allow-same-origin` gives it, that means the bundle needs
       * `Access-Control-Allow-Origin` coming back from a plain static host, which never arrives —
       * so the browser discards it and the page stays empty. Measured, with the attribute already
       * removed: the stylesheet loaded and `index.js :: net::ERR_FAILED`.
       *
       * A classic script is fetched in no-CORS mode and simply works. The app has one chunk and its
       * only globs are eager, so there are no dynamic imports to lose by giving up modules.
       *
       * The web build keeps modules: it is served from its own origin, where none of this applies.
       */
      modulePreload: itch ? false : undefined,
      // The web build also carries the wiki (src/wiki/pages.tsx, written out by `npm run wiki`). The
      // itch build is the game alone: one page, inside itch's frame.
      rollupOptions: itch
        ? {
            // A classic script has no `import.meta`; the bundler puts an empty object in its place,
            // which is what the itch build wants (the lazy pages are inlined, and the preload helper
            // falls back to plain paths). Said here so the build stops warning about it.
            checks: { emptyImportMeta: false },
            output: { format: 'iife', inlineDynamicImports: true },
          }
        : {
            input: {
              main: 'index.html',
              wiki: 'wiki/index.html',
              wikiGettingStarted: 'wiki/getting-started/index.html',
              wikiQuestions: 'wiki/questions/index.html',
              wikiStats: 'wiki/stats/index.html',
              wikiCultivation: 'wiki/cultivation/index.html',
              wikiDomain: 'wiki/domain/index.html',
              wikiCombat: 'wiki/combat/index.html',
              wikiFortune: 'wiki/fortune/index.html',
              wikiTheWorld: 'wiki/the-world/index.html',
              wikiProfessions: 'wiki/professions/index.html',
              wikiLegacy: 'wiki/legacy/index.html',
              wikiWorld: 'wiki/world/index.html',
              wikiCast: 'wiki/cast/index.html',
            },
          },
    },
    // Playwright owns e2e/ and e2e-shots/, vitest owns src/ and scripts/.
    test: { exclude: ['e2e/**', 'e2e-shots/**', 'e2e-redesign/**', 'e2e-pages/**', 'e2e-itch/**', 'e2e-frametime/**', 'unity/**', 'node_modules/**', 'dist/**', 'dist-itch/**', 'dist-itch-nest/**', '.claude/**'] },
    plugins: [react(), pwa, ...(itch ? [classicScript, itchArtCap] : [])],
  }
})
