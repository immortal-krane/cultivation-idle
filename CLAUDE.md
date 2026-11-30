# Ascendant Dao

A xianxia cultivation idle game (Melvor-style). Live at <https://ascendantdao.com>, also on
`ascendant-dao.pages.dev` (same build, kept for device-only saves) and itch.io
(kranerr.itch.io/ascendant-dao). TypeScript, React, Vite, Vitest, Playwright, Supabase,
react-three-fiber for the walk mode.

The owner's bar, in their words: "i want to make my game very well not some half baked AI game" and
"a long but enjoyable game... where you interact lots." A change that trivialises an hour of play is
wrong even if it works.

## Commands

| Command | Use |
| --- | --- |
| `npm run dev` | dev server on 5173 (`.claude/launch.json` has `game` and `game-offline`) |
| `npm run verify` | lint, typecheck, unit tests, contrast, build, Playwright. Run before claiming anything is healthy |
| `npm test` | Vitest only |
| `npx tsc -b --noEmit` | typecheck. Plain `tsc --noEmit` checks nothing (solution file) |
| `npm run deploy` then `npm run headers` | ship the web build to Cloudflare Pages, then prove the security headers arrived and every file comes back as itself |
| `npm run notfound` | serve `dist/` on Cloudflare's own local server: a missing file must answer 404, kept by nobody |
| `npm run itch-check` | build, zip and test the itch build. Writes `ascendant-dao-itch.zip` |
| `npm run balance` / `npm run pacing` / `npm run bodyroad` | progression reports into `docs/` (`bodyroad`: each body realm's time against its qi realm) |
| `npm run prompts` | write the art still to make: `art/MONSTER-PROMPTS.txt`, `art/TECHNIQUE-PROMPTS.txt`, and everything else in `art/OTHER-ART-PROMPTS.txt` |
| `npm run art` | ship the masters in `art/` (images to WebP, `art/models/*.glb` into `src/assets/models`) |

`/ship-game` runs the whole release (verify, commit, push, deploy, headers); `/ship-game itch` adds the zip.

**The machine is slow and often overloaded.** Timeouts under load are not failures. Rerun the
failing part with fewer workers before believing it: `npx vitest run --maxWorkers=4`,
`npx playwright test --workers=2 --last-failed`. Run long suites in the background.

**Browser-test ports.** Each checkout serves Playwright on its own ports (`scripts/e2e-port.mjs`: main
uses 4173-4175 and 4183, each worktree a block from its path), and only reuses a server it started
itself (`scripts/e2e-serve.mjs`). "Port already used" means something else holds it: find and stop
it, or run with `E2E_PORT_OFFSET=50`. A fresh worktree needs the ignored files copied from main
first: `e2e/.shot-save.json`, `.env.a11y`, `src/assets/art/` and `src/assets/models/`.
Rebuild the fixture save after unlocking a new page (`npx vitest run scripts/shot-save.test.ts --mode shots`),
or the "new page" popup covers every browser test.

## Layout

- `src/data/` all content as typed data. `src/engine/` pure TS simulation, no React
  (`systems/` one file per system, `save.ts` versioned saves). `src/ui/` React.
  `src/world3d/` walk and hunt, lazy-loaded. `src/platform/` Supabase session, roster, settings.
- `scripts/` build guards and generators. `e2e/`, `e2e-itch/`, `e2e-pages/`, `e2e-shots/` Playwright.
- Docs: `docs/SPEC.md` (everything: design, milestones, deploying, itch), `DESIGN.md` (UI rules and
  banned patterns), `GATES.md` (every quality gate with its command), `SECURITY.md`.
- Adding content usually needs no engine change: see "Adding content" in `README.md`.

## Rules

**Saves**
- Changing the shape of `GameState` means bumping `SAVE_VERSION` (in `src/engine/state.ts`) and adding a migration in
  `src/engine/save.ts`.
- Never hard-reset or overwrite the owner's real "xiao feng" save while testing.

**Secrets and accounts**
- Never put the Supabase `sb_secret_` key in the game or `.env.local`. Only the publishable key is public.
- Never type credentials into a browser, create accounts on the live site, or ask for passwords or
  API keys. The owner enters those. Ask them to sign in if a check needs an account.
- The `saves` table relies on row level security (`supabase/migrations/`). Keep it.
- Supabase passwords need a lower-case letter, a capital, a digit and a symbol. The form mirrors
  this in `src/platform/credentials.ts` (`REQUIRED_KINDS`). Change both together.

**Design and accessibility**
- WCAG 2.1 AA is enforced by `npm run contrast` and axe. Never dim text with `opacity`.
- Colours come from `src/data/palette.ts` (`rank()`, `VALENCE`). No raw hex outside `art/` and `fx/`.
- A new page needs an entry in `UNLOCKS` (`src/data/unlocks.ts`). Page reveals are permanent.
- Players found the game had too much information and too many colours. The answer is pacing and
  one palette. Never delete content to fix clutter.

**Art**
- 2D art (portraits, scenes, icons, covers) is made by the owner. Never generate or fetch images.
- 3D models may be generated with the Meshy MCP (`.mcp.json`) when the owner asks. Each
  generation spends the owner's credits, so say what will be made and roughly what it costs before
  starting. Don't use Meshy's image tools for 2D art.
- The owner's reference pictures for Meshy are in `art/model-refs/` (`player/`, `cast/`,
  `buildings/`), each named after the model it becomes; the 3D model part of `art/OTHER-ART-PROMPTS.txt`
  lists every model still to make, its file name under `art/models/`, and the settings to use. The art build does not ship them.
- Ask for low-poly, game-ready models (`smart-topology`, a set polycount). A model must be a `.glb`
  under 6 MB or `npm run art` refuses it. Meshy downloads to `meshy_output/` (ignored by git); the
  chosen model is copied into `art/models/`, then `npm run art` ships it.
- The game loads the player models, the cast (`art/models/cast/`), the buildings
  (`art/models/buildings/`) and the monsters (`art/models/monsters/<monsterId>.glb`), each used as
  soon as it ships (`src/world3d/playerModel.ts`, `buildingModels.ts`, `HuntScene.tsx`). Until then
  the game draws its own. Monsters without bones are moved in code (`beastMotion.ts`).

**Releasing**
- The web build and the itch build are separate (itch: `base: './'`, no service worker, no accounts).
- Uploading to itch is the owner's job. Build and test the zip, never run `npm run itch-push`.
- Commit or push only when the owner asks. Commit titles are plain sentences that say what changed
  for the player (for example "Phones: itch scrolls, the drawer keeps its colour, walk clears the
  notch"), with a short body of what and why.

**The story**
- A story is being planned outside the repo (`../story/ascendant-dao-story-outline.md`). Do not
  add any of it to the game until the owner says it is ready.

## Subagents

Routine work goes to the project agents in `.claude/agents/` without being asked:
- `check-runner` (haiku): running verify, tests, lint, typecheck or builds.
- `itch-packager` (haiku): building and testing the itch zip. It never uploads.
- `small-fix` (sonnet): a clearly scoped bug. It hands back anything unclear, security, save-shape
  or balance work.

Give each a focused task and take back its short summary, not logs. Run each check once: don't
rerun what an agent just reported, and don't spawn an agent for a single quick command. Releases
still go through `/ship-game`, which keeps its own checks.

## Writing for the owner

Plain words, short answers. Explain what changed for the player, not the code. Draft replies to
players in a friendly, direct voice.

## The notes vault

This folder is also an Obsidian vault. Its notes carry the project's state between sessions, so a
new session does not rebuild it by reading files.

- Start of a session: read `Home.md` (status, what is not committed, open threads). Open another
  note or document only when the task needs it.
- Finding a plan, report or past decision: `obsidian search query="<words>" limit=5` (add
  `path=docs` to stay in one folder), then read only the file it names. If Obsidian is closed, grep
  `docs/` instead. Game code still goes through graphify.
- End of a task: update `Home.md`, add to `Sessions/<date>.md`, and put each decision in
  `Decisions.md` as one line. Keep `Home.md` under about 40 lines.
- Memory (`MEMORY.md`) holds only standing rules and open items. When an item ships or is answered,
  move its line to `Reference/Memory archive.md`.
- Never stage or commit the notes (`Home.md`, `Decisions.md`, `Projects/`, `Sessions/`,
  `Reference/`, `Templates/`).

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
