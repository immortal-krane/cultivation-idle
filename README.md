# Ascendant Dao

A xianxia cultivation idle game inspired by Melvor Idle. Circulate qi, stabilise a foundation, take
a master, refine Gu, walk to the far regions, and survive the tribulations of heaven from Body
Tempering to Immortal Ascension.

- **Live:** <https://ascendantdao.com> (also still at <https://ascendant-dao.pages.dev>)
- **Stack:** TypeScript · React · Vite · Vitest · Playwright · Supabase

## Running

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine and content test suite
npm run build      # type-check, production build, and the deploy guard
npm run preview    # serve the production build locally
npm run verify     # everything: lint, tests, contrast, build, accessibility
```

`npm run verify` is the one to run before believing the project is healthy. It is the same chain the
quality gates check, in the order that fails fastest.

In development the engine is exposed as `window.game` for debugging.

### The other scripts

| Command | What it does |
| --- | --- |
| `npm run lint` | oxlint over the source |
| `npm run contrast` | WCAG AA check on every colour pair in the palette |
| `npm run a11y` | axe against a real build, desktop and phone |
| `npm run balance` | headless progression sim → `docs/BALANCE_REPORT.md` |
| `npm run pacing` | a newcomer bot's first six hours → `docs/PACING_REPORT.md` |
| `npm run auction` | sixty auction boards a realm, and what a lot comes to → `docs/AUCTION_REPORT.md` |
| `npm run prompts` | write the art prompts in `art/` from the game's data |
| `npm run fonts` | cut the brush face to the Chinese characters the game uses |
| `npm run icons` | app icons and the title lockup from the SVG masters |
| `npm run headers` | check the deployed site's security headers, then that every file it needs comes back as itself |
| `npm run notfound` | serve `dist/` on Cloudflare's local server and check a missing file is answered as missing |
| `npm run build:itch` | the separate itch.io build, guarded and zipped |
| `npm run shots` | store screenshots and an animated cover, from the real game |
| `npm run cover` | crop cover art to itch's 630×500 and lay the title over it |
| `npm run art` | compress the masters in `art/` into the WebP the game ships |

## Documentation

| Doc | What it covers |
| --- | --- |
| [docs/SPEC.md](docs/SPEC.md) | Everything written about the game, in one file: the design, every milestone (M1 to M19), the redesign, deploying, cloud accounts, fonts, compliance, itch.io, and the ideas not built yet |
| [DESIGN.md](DESIGN.md) | Interface house rules, and the patterns banned on sight |
| [GATES.md](GATES.md) | Every quality gate, with the command that proves each one |
| [SECURITY.md](SECURITY.md) | What protects the account and the save |
| [art/](art/README.md) | The art masters, and the prompts for the art still to make (written by `npm run prompts`) |

`docs/BALANCE_REPORT.md` and `docs/PACING_REPORT.md` are written by `npm run balance` and `npm run pacing`.

## Releasing

Two independent targets. Neither updates the other, and the itch build's saves cannot touch the web
build's, so they can sit at different versions indefinitely.

| | Web (Cloudflare Pages) | itch.io |
| --- | --- | --- |
| Ship | `npm run deploy` (or drag `dist`) | `npm run itch-push` |
| Verify after | `npm run headers` | open the page and play it |
| Guide | docs/SPEC.md, "Deploying" | docs/SPEC.md, "Publishing on itch.io" |

Run `npm run verify` before either.

## Security

What protects the account and the save, what deliberately does not, and the Supabase settings this
repository cannot enforce: [SECURITY.md](SECURITY.md). After every deploy, run `npm run headers` —
it asks the live site whether its security headers actually arrived.

## Project layout

```
src/
  data/        All content as typed data: realms, roots, items, skills, manuals,
               techniques, monsters, treasures, Gu, regions, weapon styles
  engine/      Pure TypeScript simulation (no React)
    game.ts      Game loop, commands, offline catch-up
    state.ts     Serializable save state
    modifiers.ts Every bonus aggregated by source
    stats.ts     Derived combat stats
    systems/     One file per system
    save.ts      Versioned saves, migrations, import/export
  ui/          React pages and components
  world3d/     The third-person walk and hunt (react-three-fiber), lazy-loaded
  platform/    Supabase session, the character roster, device settings
art/           Image masters. Never generated; never shipped directly
scripts/       Build guards, checks and generators
e2e/           Accessibility suite      e2e-shots/  Screenshot capture
```

## Adding content

Most content needs no engine changes. One thing to know about arts: a strike or flurry that hits softer per second than an earlier realm's art in its family is raised to match it when the game loads, and its written figures with it (`src/data/chapterFloor.ts`).


- **Item:** add to `src/data/items.ts`.
- **Gathering / crafting recipe:** add a `SkillActionDef` to `src/data/skills.ts`.
- **Monster / region:** add to `src/data/combat.ts`; map layers onto it in `src/data/map.ts`.
- **Technique:** add a `TechniqueDef` to `src/data/combat.ts` and a scroll item that `teaches` it.
- **Cultivation manual:** add to `src/data/manuals.ts` and a scroll item.
- **Weapon art:** add a `TechniqueDef` with `innate: true` to `src/data/combat.ts`, on a martial path.

Changing the shape of `GameState` means bumping `SAVE_VERSION` and adding a migration in
`src/engine/save.ts`. `npm test` covers the round trip.

## Status

All milestones **M1 through M19** are built, including the third-person walking mode, and the ink-wash
redesign has been rolled out across every page. Every tier of `docs/SPEC.md ("Ideas from the genre")`
is implemented. Save version **22**.

The quality bar is not a matter of opinion: `GATES.md` lists every gate with the command that proves
it, and all of them are currently met. Run `npm run verify` before believing otherwise.
