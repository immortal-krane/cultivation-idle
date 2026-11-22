# Stage 52, Release 1: finish the task where you see it

Roadmap stage 52 "Small things that save time" (public roadmap v67). This is Release 1 only:
six changes that each let a player finish a routine task from the screen where the need shows up.
Releases 2 to 4 are on the roadmap and get their own plan later.

Why: in the Discord poll, "too many clicks for routine things" was the top frustration (19), and
"small things that save time" the top wish (21). 21 voters play long active sessions and 11 make short
check-ins. A long session should keep its place, and a short check-in should say what finished and
what needs you.

Rules for the whole release:
- Nothing changes what anything costs, gives or takes to make. Only the number of steps changes.
- Choices that cost something or shape a build (natal binding, merging, breakthroughs, scarce pills)
  stay deliberate. Routine success is said inline; a real loss still asks first.
- No `GameState` shape change is planned, so no save bump. If one turns out to be needed (item 2's
  "put the feeder first"), bump `SAVE_VERSION` and migrate as usual.
- Mouse, keyboard and touch each get checked for every new control. WCAG AA as always.

## What is already there (not rebuilt)

- `engine/systems/batchPlan.ts`: `planBatch`, `projectQueue` (counts what the jobs ahead spend and
  surely make), `queueShortages`, `runsToHold`; `game.queueBatchPlan` queues all or nothing.
- `engine/systems/codex.ts` `itemSources(itemId)`: every source with `page`, `to` (exact region or
  town) and `focus` (the card to light). BatchPlan only uses the first source's `hint` text today.
- `ui/go.ts` `useGo()` and `ui/focus.ts` `focusNext`/`useFocusTarget`: go to a page and light a
  card (`recipe:`, `beast:`, `item:`, `dao:`, `daily:`).
- `engine/systems/activityQueue.ts`: a job that cannot start goes to the back with `job.waiting`,
  and a waiting queue retries every `QUEUE_RETRY_SEC` (60 s of play). Pause means meditate (the
  queue is no longer `queued`), so a paused queue never retries by itself.
- `ui/attention.ts` counts finished daily tasks (`claimable`); Overview shows a row that goes to the
  Almanac, where each task has its own Claim (`game.claimDaily(i)`). Every daily reward is the same
  fixed reward, with no choice.
- `ui/pages/TreasuresPage.tsx` `FeedList`: devour checklist with preview, cap warnings, confirm, and
  it stays open on the same eater after feeding.
- `ui/ActivityQueue.tsx`: drawer and panel with count, running/waiting/paused, total estimate, each
  job's `waiting` reason and shortages; `DefaultActivity` says what happens when nothing is scheduled.

## The six changes

### 1. A missing ingredient opens its exact source, and Back returns to the plan

Now: a line with no recipe says "Found: <hint>" as text. The player leaves, finds the source, comes
back, and the batch plan is folded again with the amount typed again.

Build:
- `bestSources(game, itemId)` in `codex.ts`: the sources the player can use now first (page unlocked,
  region reachable, shop in a town you can travel to), then locked ones with the reason.
- BatchPlan shortage line: "Go to <source>" (and "Other sources" folded when there are several),
  using `go(source.to ?? source.page, source.focus)`. It carries the item and the amount short.
- A return trip in `ui/returnTrip.ts` (memory only, not saved): `{ page, focus, label, restore }`,
  where `restore` for a craft is `{ actionId, mode, qty, keep, planOpen: true }`, plus the scroll
  position. While one is set, a small bar at the top of the page says "Back to your plan: Healing
  Pill ×20 · Spirit Herb 3 short" and updates to "you now hold enough" when the shortfall is met.
  Back restores the page, the recipe, the amount, the open plan and the scroll. Leaving any other
  way keeps the bar until it is dismissed or a new trip starts.
- `SkillPage` reads `restore` once on mount (chosen recipe, mode, qty, keep, plan open).
- Where the source page can light the exact card it does already (`recipe:`, `beast:`, `item:`);
  gathering actions and shop stock need `data-focus` added where missing (`gather:<action>`,
  `stock:<item>`). Audit in step 1 of the build.

### 2. A stuck queue job explains and repairs itself

Now: the row says "Waiting: <reason>" and the queue tries again only after 60 s of play, even right
after the player bought what was missing.

Build:
- Engine: `jobNeeds(state, job)`: what the job lacks, as items and amounts, a reserve it is keeping,
  or a requirement (level, realm). The `waiting` text stays as it is for logs.
- Wake promptly: in `tickQueue`, while the queue waits, compare the counts of the items its jobs
  need with the last tick's counts; if any rose, run `runQueue` now instead of waiting out the
  minute. The 60 s retry stays for everything else (levels, realms, time). A paused queue is never
  `queueWaiting`, so it stays paused; a test pins that.
- No double start or double spend: `runQueue` already starts one job and returns; the wake only calls
  it from the tick, never from the UI, and the waiting clock resets on any start.
- Row actions, only where they apply:
  - "Plan the missing <n>": queues the crafts that make it, placed before the stuck job
    (`queueBatchPlan` with an insert position). All or nothing, as now.
  - "Go to the source": item 1's jump, with the return trip pointing at the queue.
  - "Try now": runs the queue once, now, only when something changed since the last try.
- Owner question A below: should gathering or crafting by hand from "Go to the source" still pause the
  queue, as any manual start does today?

### 3. Tracked goals you can act on

Now: the sidebar shows "12 / 20 Healing Pill" and a ✕.

Build:
- One `GoalAction` component used in the sidebar goal, the Storage Ring's Track panel and a recipe's
  card: when the item is made by a recipe the player has, "Plan 8" (BatchPlan with `hold = 20`,
  opened in place or on the recipe's page with the return trip); when it is not, "Go to the source".
- Counted against what the queue will make (`projectQueue`): "The queue already makes the last 8"
  instead of a button when it does.
- Sidebar space is tight: one small button per goal, text on hover/focus and in its accessible name.

### 4. Claim every finished daily task at once

Now: one Claim per task on the Almanac (Character page); Overview only links there.

Build:
- Engine: `claimDailyTasks(g)` claims every finished, unclaimed task through the existing
  `claimDailyTask` and returns what was given in total.
- Almanac: "Claim all (3)" above the tasks when two or more are ready; single Claim stays.
- Overview's daily row: the same button inline, with one combined receipt line ("Claimed 3 tasks:
  💠 900 spirit stones, 3× Qi Pill"). One toast and one Chronicle line, not three.
- No daily reward has a choice today. If one is added later it is skipped by Claim all and named.

### 5. Pages keep your place after routine work

Audit first, fix what is actually lost. Each journey is tried on a real save:
- Devour five treasures (`FeedList`): already stays on the eater. Add "Tick the best that fit": ticks
  the highest-worth edible treasures in order until the next one would fall past the cap
  (`previewFeed().pastCap`), never attuned or protected ones. Confirm stays.
- Read several scrolls in a row (Storage Ring / Techniques): the selection should move to the next
  scroll in the list when the read one is gone, with filters and scroll kept.
- Change gear (Storage Ring): the selected slot and the list position stay after equipping.
- Buy ingredients (merchant): the item stays selected and the list stays where it was after a buy.
- Compare arts (Techniques): comparing does not reset search, filters or the selected card.
- Rule for every list where an item can disappear: focus moves to the next row (or the previous one at
  the end), never to the top of the page. A shared `useKeepPlace(listRef, keyOfSelected)` hook if two
  or more pages need the same fix.

### 6. Know when you can log off

Now: the queue summary says "4 of 20 jobs · running · about 2 h and more".

Build:
- Engine `queueOutlook(game)`: the job now and its time left, the next job, the first thing that will
  stop the queue, and what the default activity does after (with its blocker, if any). The first stop
  is one of three kinds, kept apart in words:
  - "Done in about 12 min": the work simply finishes.
  - "Runs out in about 12 min: Spirit Herb": a supply runs out first (from `projectQueue` and the
    job's time per run; for tempering, its food use per session where the game knows it).
  - "Needs you": a job that will wait on a level, realm or choice. Only this one asks the player back.
- The summary line and the top-bar drawer lead with that one line; the jobs follow as now.
- Estimates are labelled as estimates (as the queue already does). Chance outputs are not counted.

## Build order

1. Item 4 (claim all): smallest, ships the pattern for one receipt.
2. Item 2 engine part (prompt wake) with its tests.
3. Item 1 (sources + return trip), then item 2's row actions on top of it.
4. Item 3 (goal actions), reusing 1 and BatchPlan.
5. Item 6 (outlook).
6. Item 5 audit and fixes.
7. Whole-release check: `npm run verify`, the journeys below on desktop and the phone size.

## Tests

Unit (Vitest, engine):
- Projection unchanged: 5 Spirit Copper, two items costing 15 each queued: the plan schedules 10 more
  Copper for the first and 15 for the second (pins current `projectQueue` behaviour).
- Wake: a waiting job missing 3 herbs starts on the first tick after 3 herbs are added, not 60 s
  later; a paused queue with the herbs added stays paused; two wakes never start two jobs or spend
  twice.
- `claimDailyTasks`: claims only finished, unclaimed tasks, gives the same total as claiming each, and
  is a no-op the second time.
- `bestSources`: usable sources before locked ones; a locked one says why.
- `queueOutlook`: the three stop kinds on small hand-made queues.

Browser (Playwright, new `e2e/save-time.spec.ts`, fixture save):
- Plan pills short one herb, Go to the source, get it, Back: same recipe, amount, open plan.
- Supply a stuck queue by hand: productive work resumes within a few seconds.
- Claim three finished daily tasks from Overview with one receipt.
- Feed five treasures without reopening the menu or losing the eater.
- Set Body tempering with the queue, read the drawer's outlook line.

## Journeys: before and after

Counts before are read from the code (no playtest yet). Each is measured again in the game before and
after the build, and the "before" column corrected if play shows otherwise.

| Journey | Before (from the code) | Target |
| --- | --- | --- |
| Short one herb: get it, back to the same batch | ~7-9 clicks, 2-3 page changes, amount retyped, plan refolded | 2 clicks (Go, Back), nothing retyped |
| Stuck queue supplied by hand | up to 60 s of play idle after supplying | under 2 s; paused stays paused |
| Tracked goal 12/20 to a queued plan | sidebar → search or page → recipe → amount → plan → queue, ~6 steps | 2 clicks (Plan 8, Queue) |
| Claim 3 daily tasks | Overview row → Almanac + 3 Claims = 4-5 clicks | 1 click |
| Feed 5 treasures to one eater | 5 ticks + Feed + Confirm = 7, eater kept | 3 (Tick the best, Feed, Confirm); already one sensible flow, so covered except the tick shortcut |
| Short check-in: "can I leave?" | open drawer, add up job times, guess supplies | read one line |

Marked for playtest (not reproduced yet): losing place after reading scrolls, gear changes, buying, and
comparing arts; how the outlook line reads on a phone.

## Questions for the owner

A. "Go to the source" from a stuck queue job: gathering by hand pauses the queue today (any manual
   start does). Proposal: the row offers "Queue the gathering first" instead, so the queue never
   stops; going there by hand still pauses as now.
B. "Plan the missing amount" puts the feeder crafts before the stuck job (jumping the order), rather
   than at the end where they would wait behind everything. Proposal: before it.
C. Claim all on Overview claims in place with a receipt, rather than opening the Almanac. Proposal:
   in place.
