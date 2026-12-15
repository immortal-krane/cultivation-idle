# A faster game: the performance plan

Written 2026-12-11 at the owner's request: the "Smoother" part of the walk stage (now stage 67) made into "a whole
performance thing for the game". **Begun 2026-12-14: the main script is split (part 3, below). The rest is a proposal.** It covers the
website and the itch build; the Steam edition keeps its own targets (`docs/STEAM-UNITY-PLAN.md`,
"Measurements"), and what is learned here about the game's own code carries over to it.

## The machines it is judged on

- **The test laptop:** AMD Radeon 780M, shared memory, often busy. Every target is met here.
- **A mid-range phone** in the lighter drawing.
- **The itch build** in a browser tab, which has no service worker to cache it.

A change that is fast only on the main PC (RX 9060 XT) does not count.

## Where it stands (measured 2026-12-09 to 12-11)

- **The walk:** Red Dust about 98 frames a second in the fuller drawing, Azure Foothills about 80, but
  the slowest 1% of frames take 28 to 45 ms: short hitches, not a low average
  (`docs/FRAME_TIME_REPORT.md`). The first seconds of a walk stutter while models and shaders load.
- **Loading the game:** the main script is about 4.9 MB, and the walk adds about 1.6 MB more
  (`dist/assets/`, 2026-12-11 build). Every page of the game loads before the menu shows.
- **Coming back after time away:** the catch-up runs in slices with a progress screen; how long a week
  away takes has not been measured since November.
- **The pages:** never measured as a whole. Players have reported slow lists before (a full Storage Ring
  answered about ten times faster after an earlier fix).

## What it covers, in four parts

### 1. Measure everything first

Nothing is changed until each part has a number, taken the same way each time, so a fix can be shown to
help and a later change cannot quietly undo it.

- **Walk:** the frame-time test already in place (`playwright.frametime.config.ts`), extended from two
  lands to all sixteen, fuller and lighter, plus the first 10 seconds of a walk on its own.
- **Loading:** time to the main menu and to the first page, on a cold start and a warm one, on the
  laptop and with a phone's speed simulated; the size of each script.
- **Catch-up:** an hour, a day and a week away, for an early save and a late one.
- **Pages:** time for each page to open and for its heaviest action (filtering the Storage Ring,
  opening the Imprint Tree, the queue with twenty jobs, the World map), with a late-game save.
- **Saving:** how long a save takes and how big it is, for an early and a late cultivator.

The numbers go in one report, `docs/PERFORMANCE-REPORT.md`, with a line per run like the frame-time
report.

### 2. The walk: smoother

- **No stutter at the start:** load and prepare the models and shaders a land needs before the walk
  appears, behind the loading screen, instead of in the first seconds of walking.
- **No hitches:** find what makes the slowest frames (grass, shadows, people, the water's reflection,
  the ink outlines) with the test's "without" runs, and spread or cache that work.
- **Smoother edges** on everything drawn, at a cost the laptop can pay.
- **Every land within target,** each checked by the test, the larger cities and the marsh first.

### 3. Loading and the pages

- **Done 2026-12-14 (not released).** Split the main script so the menu and the first page arrive first
  and the rest of the game loads behind them, page by page (`src/ui/lazyPart.tsx`; stylesheets stay in
  one file, `src/ui/styles.ts`). Medians of five cold starts on the laptop, gzipped, from a local server;
  the phone is simulated (4 times slower, 9 Mb/s, 85 ms):

  | | Menu before | Menu after | In the game before | In the game after |
  | --- | --- | --- | --- | --- |
  | Laptop, new player | 553 ms | 471 ms | 2,018 ms | 1,930 ms |
  | Laptop, mid save | 572 ms | 449 ms | 2,866 ms | 2,774 ms |
  | Phone on 4G, new player | 3,887 ms | 2,839 ms | 5,197 ms | 4,138 ms |
  | Phone on 4G, mid save | 3,665 ms | 2,860 ms | 6,412 ms | 5,598 ms |

  What the menu still waits for is about 1.1 MB, nearly all the game's data and rules, which the
  session needs to read a save. Going lower means the session fetching those itself.
- Pictures and models fetched when a page needs them, at the right size.
- The slow pages from the measurements fixed one at a time: long lists drawn only where they show, work
  done once a tick instead of on every redraw.

### 4. Catch-up and saving

- A week away caught up quickly enough that the progress screen is a moment, not a wait.
- Saves that stay small as a cultivator grows, and never stall the page.

**Measured 2026-12-14** (laptop, the game's own code run outside the browser, machine at about 12%
load; a phone will be slower). Time away is capped at a day (`MAX_OFFLINE_SEC`), so a week away
costs the same as a day. Steps are half a second calm, a quarter second fighting.

| Cultivator | Doing | 1 h away | 8 h away | A day away |
| --- | --- | ---: | ---: | ---: |
| Mid game (e2e fixture, realm 5) | meditating | 0.4 s | 1.5 s | 4.3 s |
| Mid game | fighting | 0.3 s | 1.7 s | 4.4 s |
| Late game (dev-save-maxed, realm 41) | meditating | 0.7 s | 4.0 s | **16 s** |
| Late game | fighting (Demon Ancestor Abyss) | 4.3 s | 22 s | **59 s** |

| Cultivator | Save size | Writing it | Reading it |
| --- | ---: | ---: | ---: |
| Mid game | 54 KB | 0.3 ms | 2 ms |
| Late game | 318 KB | 2.5 ms | 10 ms |

- Saving is well inside its target (under 50 ms). Catch-up is not: a late cultivator who was
  fighting waits about a minute for a day away, six times the 10-second target.
- Profile of two hours late game: `enlightenedDao` (systems/imprintDao.ts) and `abilityAwake` /
  `abilityTier` (systems/daoAbilities.ts) take about a quarter of the time between them, fighting
  or meditating. They are asked many times every step and answer the same thing until a Dao level,
  a slot or a pin changes. Next: the Dao totals (`tickDaos`, `canLearn`, `daoCategory`), then
  `cultivationRate` and the modifier totals.
- The season server replays with the same engine, so the same work is what put long absences past
  its CPU limit (2026-12-12).
- **Built 2026-12-14 (not released):** answers asked many times a step are remembered for that
  step only (`engine/stepMemo.ts`; outside a step, and after `invalidate`, they are worked out
  afresh), Enlightened Soul is asked only when a past life went further, and the step takes the
  cultivation total without building the page's breakdown (`cultivationTotal`). The same absences,
  with randomness and the clock pinned, leave byte-for-byte the same save as before (mid and late,
  meditating and fighting). Tests: `src/engine/stepMemo.test.ts`.

| After the change | 1 h away | 8 h away | A day away |
| --- | ---: | ---: | ---: |
| Mid game, meditating | 0.3 s | 1.1 s | 2.6 s |
| Mid game, fighting | 0.2 s | 1.1 s | 3.7 s |
| Late game, meditating | 0.5 s | 2.1 s | **5.5 s** (was 16) |
| Late game, fighting | 1.3 s | 9.8 s | 26 s (was 59) |

- **Second pass, same day:** the best Dao to learn is found in one pass instead of a sort, the
  surplus check is one pass, and a mastered profession's insight (every kill) no longer writes out
  where it went (`giveInsightQuietly`). Saves still identical. Late game, a day away: **5.6 s
  meditating, 19 s fighting** (was 16 and 59).

- Late fighting is still over the 10-second target. What is left is spread thin, no part over a few
  percent. The largest is the modifier totals (about 13%): rebuilt only after a change (174 times in
  half an hour of fighting) but 0.6 ms each, as they also build the names the character page shows;
  splitting that touches every source. Past that, the cost is a quarter-second step itself. Reaching
  10 s would mean fewer, longer steps while fighting away, or counting a run of kills at once: both
  change the dice a little, so the results would differ from a player's online play. Owner's call.
- No timing test yet: the late save (`dev-save-maxed.txt`) is not in the repo, and timings on this
  machine swing with its load. A guard needs a late save kept for tests first.

## Targets (to agree with the owner)

| Part | Target |
| --- | --- |
| Walk, fuller, laptop | 60 a second, and the slowest 1% of frames under 25 ms |
| Walk, lighter, phone | 30 a second, slowest 1% under 50 ms |
| First 10 seconds of a walk | no frame over 100 ms |
| Main menu, cold start, laptop | under 3 seconds |
| A page opening, late save | under 200 ms |
| A week away caught up | under 10 seconds on the laptop |
| A save | under 50 ms, never blocking a press |

## Rules

- Nothing a player sees or plays changes to buy speed, unless the owner says so; the lighter drawing
  stays the way to trade looks for speed.
- Each fix is measured before and after on the laptop, and the number goes in the report.
- What a test can guard, it does: a land's frame time, the script sizes and the catch-up time get a
  limit in the normal checks, so the release fails if one slips.

## Order

1. Measure everything (part 1). Then the owner picks the order from the numbers. My suggestion: the
   first seconds of a walk and the hitches, then loading, then the slow pages, then catch-up.

## Questions for the owner

1. Are the targets above right, or should any be stricter or looser?
2. Which phone should stand for "a mid-range phone"?
