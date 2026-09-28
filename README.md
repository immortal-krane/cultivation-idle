# Ascendant Dao

A xianxia cultivation idle game inspired by Melvor Idle. Circulate qi, stabilise a foundation, take
a master, refine Gu, walk to the far regions, and survive the tribulations of heaven from Body
Tempering to Immortal Ascension.

- **Live:** <https://ascendant-dao.pages.dev>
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
| `npm run icons` | app icons and the title lockup from the SVG masters |
| `npm run headers` | check the deployed site's security headers |
| `npm run build:itch` | the separate itch.io build, guarded and zipped |
| `npm run shots` | store screenshots and an animated cover, from the real game |
| `npm run cover` | crop cover art to itch's 630×500 and lay the title over it |
| `npm run art` | compress the masters in `art/` into the WebP the game ships |

## Documentation

**Start here**

| Doc | What it covers |
| --- | --- |
| [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) | The design document and the milestone roadmap |
| [DESIGN.md](DESIGN.md) | Interface house rules, and the patterns banned on sight |
| [GATES.md](GATES.md) | Every quality gate, with the command that proves each one |

**Shipping it**

| Doc | What it covers |
| --- | --- |
| [docs/DEPLOY.md](docs/DEPLOY.md) | The web build, Cloudflare Pages, Supabase URLs, custom domains |
| [docs/ITCH.md](docs/ITCH.md) | The separate itch.io build and page |
| [docs/ACCOUNTS_SETUP.md](docs/ACCOUNTS_SETUP.md) | One-time Supabase setup |
| [docs/COMPLIANCE.md](docs/COMPLIANCE.md) | Privacy, security headers, accessibility posture |
| [docs/FONTS.md](docs/FONTS.md) | The font stack, and how to self-host one if you want to |
| [art/](art/README.md) | The image prompts (MONSTER-, PORTRAIT- and WORLD-PROMPTS.txt, written by `npm run prompts`) and the art masters |

**What was built, and why**

[docs/IDEAS.md](docs/IDEAS.md) holds the researched genre ideas and where each one came from — all of
them are now built. The specs below are the record of each milestone.

| | |
| --- | --- |
| [M1](docs/M1_SPEC.md) · [M1.5](docs/M1_5_SPEC.md) | Qi circulation, stages, tribulations, Dao, acupoints, opportunities |
| [M2](docs/M2_SPEC.md) · [M3](docs/M3_SPEC.md) | The artisan skills; the combat paths, techniques and dungeons |
| [M4](docs/M4_SPEC.md) · [M5](docs/M5_SPEC.md) | Sects, rivals and karma; secret realms, world bosses, sect wars |
| [M6](docs/M6_SPEC.md) · [M7](docs/M7_SPEC.md) | Cave abode, beasts, puppets, divination; lifespan, rebirth, balance |
| [M8](docs/M8_SPEC.md) · [M9](docs/M9_SPEC.md) | Art, audio, phone layout, release; treasures and founding a sect |
| [M10](docs/M10_SPEC.md) · [M11](docs/M11_SPEC.md) | The auction house; seclusion, spiritual sense, master and disciple |
| [M12](docs/M12_SPEC.md) · [M13](docs/M13_SPEC.md) | Several cultivators per account; pill resistance, the stele, duels, heart demons, spirit veins |
| [M14](docs/M14_SPEC.md) · [M15](docs/M15_SPEC.md) | The Dao percentage rework and modifications; the region map and Gu |
| [M16](docs/M16_SPEC.md) · [M17](docs/M17_SPEC.md) | Weapon styles and capped-skill banking; the martial paths becoming the styles |
| [M18](docs/M18_SPEC.md) | The title screen and its backdrop, choosing a cultivator, and two paths that were not working |

## Releasing

Two independent targets. Neither updates the other, and the itch build's saves cannot touch the web
build's, so they can sit at different versions indefinitely.

| | Web (Cloudflare Pages) | itch.io |
| --- | --- | --- |
| Ship | `npm run deploy` (or drag `dist`) | `npm run itch-push` |
| Verify after | `npm run headers` | open the page and play it |
| Guide | [DEPLOY.md](docs/DEPLOY.md) | [ITCH.md](docs/ITCH.md) |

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
  platform/    Supabase session, the character roster, device settings
art/           Image masters. Never generated; never shipped directly
scripts/       Build guards, checks and generators
e2e/           Accessibility suite      e2e-shots/  Screenshot capture
```

## Adding content

Most content needs no engine changes:

- **Item:** add to `src/data/items.ts`.
- **Gathering / crafting recipe:** add a `SkillActionDef` to `src/data/skills.ts`.
- **Monster / region:** add to `src/data/combat.ts`; map layers onto it in `src/data/map.ts`.
- **Technique:** add a `TechniqueDef` to `src/data/combat.ts` and a scroll item that `teaches` it.
- **Cultivation manual:** add to `src/data/manuals.ts` and a scroll item.
- **Weapon art:** add a `TechniqueDef` with `innate: true` to `src/data/combat.ts`, on a martial path.

Changing the shape of `GameState` means bumping `SAVE_VERSION` and adding a migration in
`src/engine/save.ts`. `npm test` covers the round trip.

## Status

All milestones **M0 through M17** are built, and every idea in `docs/IDEAS.md` is implemented.
Save version **19**.

The quality bar is not a matter of opinion: `GATES.md` lists every gate with the command that proves
it, and all of them are currently met. Run `npm run verify` before believing otherwise.
