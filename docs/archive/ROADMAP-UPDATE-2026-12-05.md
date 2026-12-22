# Roadmap changes from the 2026-12-05 audit (published as version 95)

Page: https://claude.ai/artifact/6UQ8w8QatsQVLmQeqtcRDf, version `1796470562-c86d`. Stage numbers and
order stay. Only the audit's six priority corrections are here.

## Checked before drafting

| Claim | Result |
| --- | --- |
| Crossbreeding is built (stage 66) | Yes, `src/engine/systems/beasts.ts` (CROSS_*) |
| Stages 52 and 56 still show lines that 66 ticked | Yes, on the live page |
| Heavenly Root text says "once in ten thousand" | Yes, but its roll weight is 2 of 100 (`src/data/roots.ts:47`) |
| Spirit Severing: Heavenly 30.7 h, Human 62.3 h, Pseudo 82.2 h | Yes, `docs/FAIRNESS_REPORT.md` |
| Ranked Ascent season-1 | **Hidden.** The live table has it at 2099-01-01. The roadmap still says it is open until 30 January. The audit missed this |

## Changes

### 1. Recently added, Ranked Ascent (wrong today)
- "Seasons of eight weeks, the first open now until 30 January (Your Cultivators, the Ranked Ascent card)."
  becomes "Seasons of eight weeks. The first season is paused for fixes and will start again; it will show on Your Cultivators as the Ranked Ascent card."
- "That board stands first on the Heavenly Ranking" becomes "While a season runs, its board stands first on the Heavenly Ranking".

### 2. Stage 62, delivered in slices
Under "The mortal lands, from the map", first bullet, add after "every shop and person kept":
"; a land counts as done when it keeps every service and runs smoothly on a real computer and phone".

Blackwind Marsh bullet, add: ", tried early as the test for water and plants".

Arena, first bullet becomes: "The Gauntlet and the Ward are already played on the Martial Stage (stage 66).
Here they get a way in from the walk: a floating arena with the same rules and rewards, one boss to fight
again and again, and one sword exchange polished from the boss's tell to both fighters' recovery, readable
with effects turned down". The friendly duels bullet stays.

### 3. Duplicate status
- Stage 52: "Changing gear, buying and comparing arts keep your selection, filters and scroll (built in stage 66) ✓" and "The main action of a selected thing in reach on a phone (built in stage 66) ✓", both ticked.
- Stage 56: "Crosses between two kinds, which can fail into something weaker (built in stage 66) ✓", ticked. Evolved portraits stay unticked.

### 4. Stage 67, roots before more roots (new unticked lines, chip stays Done)
- "A second look at the slowest starts: to Spirit Severing the slowest root takes about a third longer than the Human Root, and about 2.7 times as long as the Heavenly"
- "Birth and Codex text that match each root's real odds"
- "Ranked Ascent's first season started again and played through by a few testers, a lost connection included"
- "After that, special roots, with a Chaos root earned through all five elements"

### 5. Stage 23, Imprint Tree follow-up (new unticked line)
"The next life answers the last: new Imprint Tree nodes, one thing to do and its reward on each branch
first, with the planner (stage 39) and past lives (stage 46)"

### 6. Stage 68, milestones instead of one promise
Text becomes: "A desktop release on Steam, and phones on a track of their own, with a store page of the game's
own screenshots, each under a line saying what it shows." Unticked:
- "A Windows prototype that walks Cloudrest"
- "The same cultivator moving safely between the web and the desktop"
- "A private test, then a Steam Playtest"
- "Phone apps later; until then the web version is how to play on a phone"

### Small, with 1
Stage 27, add: "These are now the open boards; the board the server checks is Ranked Ascent's (stage 67)."

## Not in this draft
- The per-stage table: mostly new game work and tests, not roadmap wording. Players have said the game
  shows too much, so it should not all go on the page.
- Stage 48's two Discord lines stay unticked until the owner says the forum and monthly vote are running.
- Game changes (root text, root balance trial, Imprint nodes) are not started.
