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
| `npm run verify` | lint, typecheck, unit tests, contrast, build, Playwright. Only inside `/ship-game` (see "Testing a change") |
| `npm test -- <file> -t "<case>"` | Vitest, one file and case. Unfiltered only inside `/ship-game` |
| `npm run a11y -- <spec> --grep "<case>" --project=<project>` | Playwright, one spec and case. Projects: `desktop`, `phone`, `desktop-walk`, `phone-walk` |
| `npx tsc -b --noEmit` | typecheck, only inside `/ship-game`. Plain `tsc --noEmit` checks nothing (solution file) |
| `npm run deploy` then `npm run headers` | ship the web build to Cloudflare Pages, then prove the security headers arrived and every file comes back as itself |
| `npm run notfound` | serve `dist/` on Cloudflare's own local server: a missing file must answer 404, kept by nobody |
| `npm run itch-check` | build, zip and test the itch build. Writes `ascendant-dao-itch.zip` |
| `npm run balance` / `npm run pacing` / `npm run bodyroad` | progression reports into `docs/` (`bodyroad`: each body realm's time against its qi realm) |
| `npm run prompts` | write the art still to make: `art/MONSTER-PROMPTS.txt`, `art/TECHNIQUE-PROMPTS.txt`, and everything else in `art/OTHER-ART-PROMPTS.txt` |
| `npm run art` | ship the masters in `art/` (images to WebP, `art/models/*.glb` into `src/assets/models`) |

`/ship-game` runs the whole release (verify, commit, push, deploy, headers); `/ship-game itch` adds the zip.

## Testing a change

After adding, changing, fixing or removing game behaviour, run only the tests that directly cover
that change.

- If the owner names test files, stay within those files.
- If one case proves the change, run that case and stop. Run several cases only when they cover
  distinct parts of the change.
- Game logic: `npm test -- <test-file> -t "<case name>"`. UI behaviour:
  `npm run a11y -- <spec-file> --grep "<case name>" --project=<affected-project>`. Example: a change to
  the beast-feeding purity cap alone runs
  `npm test -- src/engine/beastEvolution.test.ts -t "beast cores raise purity"`.
- Reuse an existing test when it covers the behaviour. If coverage is missing, add a focused test to
  the normal suite (`src/**/*.test.ts`, `e2e/`), so it also runs at release.
- A bug: reproduce the failure before fixing it, when practical. A removal: test what the player
  should experience afterwards.
- Confirm the intended cases actually ran. If the filter selects zero cases or skips them all, correct
  the filter. If a case fails, investigate and rerun the same selection.
- Once the relevant cases pass, report the exact command and its result, then stop.

Full verification runs only when the owner invokes `/ship-game`; never invoke it on their behalf.
During ordinary coding, skip unfiltered test suites, project-wide lint and type checks, standalone
production builds and `npm run verify`. When the owner runs `/ship-game`, it uses its full release checks.

**The machine is slow and often overloaded.** Timeouts under load are not failures. Rerun the same
selection with fewer workers before believing it: add `--maxWorkers=4` (Vitest) or `--workers=2`
(Playwright). Run long suites in the background.

**Browser-test ports.** Each checkout serves Playwright on its own ports (`scripts/e2e-port.mjs`: main
uses 4173-4175 and 4183, each worktree a block from its path), and only reuses a server it started
itself (`scripts/e2e-serve.mjs`). "Port already used" means something else holds it: find and stop
it, or run with `E2E_PORT_OFFSET=50`. A fresh worktree needs the ignored files copied from main
first: `e2e/.shot-save.json`, `.env.a11y`, `src/assets/art/` and `src/assets/models/`. Copy
`.env.local` too before any build to ship: without it the game goes live with no sign-in.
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

**The Steam game (Unity, on the main PC)** is where most work goes now.
- `unity/AscendantDaoSteam/` is the project, `unity/README.md` explains it and
  `docs/STEAM-UNITY-PLAN.md` is the plan. Kit models are built by code in `art/blender/steamkit/`.
- Before working on it, read `unity/out/handover/world-overhaul/SESSION-HANDOVER.md`, then
  `PRIORITIES.md` beside it.
- Start the editor (6000.6.7f1 only) with `-projectPath <repo>\unity\AscendantDaoSteam -executeMethod
  AscendantDao.EditorTools.ConnectClaude.Run`, or the Unity tools do not connect. Edit no script while
  it is opening. One session uses the editor at a time.

## Rules

**Project rules beat skills**
- Where a skill asks for something these rules forbid or skip (a sign-off on every test boundary, a
  scan after every change, an unasked commit or branch, a made or fetched picture), these rules win.

**Anti-sabotage**
- Preserve work already in the checkout, including uncommitted edits and untracked assets. Read the
  current file and its diff before editing over someone else's changes. If the task requires
  discarding their work, identify what would be lost and get the owner's approval first.
- Preserve working features, player progress and save compatibility outside the requested change.
  If a fix would reset saves or disable another feature, explain the impact before taking that step.
- Fix the cause of a failure. Never make a check pass by skipping it, weakening an assertion,
  hard-coding a fixture result, hiding an error or bypassing a security check. When the owner
  changes a requirement, update the test to prove the new behaviour.
- Review your diff before reporting completion. Correct unintended changes you introduced while
  preserving other edits. Report which checks actually ran, what failed and what remains unverified.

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
- Buildings and props are built in Blender by code (`art/blender/`). People and creatures may be
  generated with Meshy (its plugin or MCP server, where the session has one) when the owner asks. Each
  generation spends the owner's credits, so say what will be made and roughly what it costs before
  starting. Don't use Meshy's image tools for 2D art.
- Making or shipping a 3D model: use the `3d-models` skill (references, settings, size limit, where
  the game loads each model).

**Releasing**
- The web build and the itch build are separate (itch: `base: './'`, no service worker, no accounts).
- Uploading to itch is the owner's job. Build and test the zip, never run `npm run itch-push`.
- Commit or push only when the owner asks. One standing yes (owner, 2026-12-19): in the Unity
  overhaul, commit and push after each major finished piece, staging files by name. Deploying
  still needs the owner. Commit titles are plain sentences that say what changed
  for the player (for example "Phones: itch scrolls, the drawer keeps its colour, walk clears the
  notch"), with a short body of what and why.

**The story**
- A story is being planned outside the repo (`../story/ascendant-dao-story-outline.md`,
  not on the main PC). Do not
  add any of it to the game until the owner says it is ready.

## Subagents

Routine work goes to the project agents in `.claude/agents/` without being asked:
- `check-runner` (haiku): running the focused test cases for a change ("Testing a change"), or one
  stage of the full checks when `/ship-game` asks. Never the whole `npm run verify`: it runs out of turns.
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

Two PCs share the notes through the private repo `ascendant-dao-notes`, cloned
beside this one: the laptop (deploys and releases) and the main PC (builds the Unity game). Run
`node ../ascendant-dao-notes/sync.mjs` before reading `Home.md` at the start of a session, and again
after updating the notes at the end. If it stops on a conflict, settle it in that repo before going on.

- Start of a session: read `Home.md` (status, what is not committed, open threads). Open another
  note or document only when the task needs it.
- Finding a plan, report or past decision: `obsidian search query="<words>" limit=5` (add
  `path=docs` to stay in one folder), then read only the file it names. If Obsidian is closed, grep
  `docs/` instead. Game code goes through graphify where it is installed.
- End of a task: update `Home.md`, add to `Sessions/<date>.md`, and put each decision in
  `Decisions.md` as one line. Keep `Home.md` under about 40 lines.
- Memory: Claude's memories are kept online and reached with the memory tools. The local `MEMORY.md`
  is an old copy from 2026-12-17: do not add to it. When an item ships or is answered, correct its
  memory, its one-line description included.
- Mistakes: read `Reference/Mistakes.md` at the start of a session. The moment a mistake is found
  (yours, a sub agent's, or one the owner points out), add one line there: what went wrong and what
  to do instead. Put the file's path in every sub agent and session brief. A mistake made twice gets
  a stronger rule, here in `CLAUDE.md` if every session needs it.
- Never stage or commit the notes (`Home.md`, `Decisions.md`, `Projects/`, `Sessions/`,
  `Reference/`, `Templates/`).

## graphify

Where graphify is installed (`graphify` on the path), this project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships. Where it is not, skip this section and search normally.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- graphify-out/ is ignored by git: each PC builds its own.
