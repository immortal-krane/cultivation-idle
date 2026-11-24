# Bug sprint, 2026-11-24

All 34 audit findings were worked, plus adjacent bugs found on the way. Nothing is committed, pushed or
deployed. Each entry gives the player symptom, how it was reproduced, the cause, and the check that now
passes. "Fails on old code" means the new test was run against the files from `HEAD` and failed there.

Final check: `npm run verify` passed in full. Lint and typecheck were clean. Unit tests: 3,051 passed,
19 skipped. Contrast and build passed. Playwright: 416 passed and 8 skipped, across desktop, phone and
both walk projects, with nothing rerun.

## Save integrity and recovery

| # | Player symptom | Reproduction | Cause | Fix and check |
|---|---|---|---|---|
| 1 | Play made while an upload was on its way could be loaded over by a newer cloud copy without asking | Held retry write, play, answer, newer cloud copy, return to the game | `pushOnceMore` set `touched: false` whatever happened during the write | Counts touches over the write, as `pushIfDirty` does. `src/platform/syncRaces.test.ts`, both write paths (fails on old code) |
| 2 | A late cloud error showed on the cultivator switched to, or after sign-out | Hold A's write, switch to B (or sign out), fail A's write | The `catch` paths never checked that the same game was still open | Each `catch` returns if the game or user changed. `syncRaces.test.ts` (fails on old code) |
| 3 | Deleting the cloud copy could finish against the cultivator switched to, and an upload in flight could put the copy back | Hold A's delete, switch to B, answer; and delete while an upload is held | Read `this.key`/`this.base` after the await; no guard against writes | Slot, key and game are taken first. Waits for any write in flight and blocks new ones during the delete. Clears A's stored version even after switching. `syncRaces.test.ts` (fails on old code) |
| 4 | A backup that failed to write blocked the next one for an hour | First write fails, ordinary save one minute later | `lastAt` was set before the write committed | Set only after commit. In-flight guard per cultivator. `src/platform/backups.test.ts` (fails on old code) |
| 5 | Five failing autosaves pushed out all earlier backups | 40 failed autosaves after four hourly copies | Every failed save forced a copy | `backupAfterSave`: one emergency copy per run of failures, then hourly. A new failure after a recovery is captured at once. A failed emergency copy is retried. `backups.test.ts` |
| 6 | Two backups in one millisecond overwrote each other | Two forced copies at the same time | Id was key plus time, written with `put` | Unique id with a sequence number, written with `add`. `backups.test.ts` (fails on old code) |
| 7 | Bringing a save in could preview an older file or replace pasted text | Two file reads answered in reverse order; paste while a file loads | `file.text().then(read)` had no notion of the latest choice | `src/ui/saves/latestChoice.ts`: the newest choice wins, and a failed read shows an error. `latestChoice.test.ts` |

## Combat, crafting and the queue

These share one calculation, now in `src/engine/systems/queueProjection.ts` (`runsAt`): what you will
hold when each job's turn comes. All tests are in `src/engine/bugSprintQueue.test.ts`. 15 of its 17 tests
fail on old code.

| # | Symptom | Cause | Fix |
|---|---|---|---|
| 8 | A fight behind a craft that could not start began at 1 vitality | The wound rule was checked only for the queue's first job | `woundBlocker` is checked in `tryStart` and `startCombat`. The fight waits while other jobs run |
| 9 | Auto-heal ate below "stop at your last N healing" during a long fight | The reserve was only checked between kills | At the reserve, a queued fight waits its turn, and a dungeon run is paused so it can be taken up again (the dungeon pause has no test yet) |
| 10 | 9,999 refining stones queued 9,999 of the 39,996 copper ore it needs and reported success | `queueCraft` capped one job at 9,999 | Plans split jobs at the cap. The preview, the room check and the queued jobs come from one list (`batchJobs`). Routines get the same split |
| 11 | A zero-run batch reported success and threw | Nothing checked the count, and an undefined job was remembered | Refused before anything changes. A failed insertion rolls the queue back |
| 12 | "Until I hold" asked again for stones already queued, or treated a target an earlier job will spend as met | `runsToHold` counted only the ring | Counts the queue's projection. "Plan the missing" uses the projection up to that job |
| 13 | Planner and job disagreed on pill grades | The job counted one grade, the planner every grade | Every grade counts (as costs do): the runtime check, estimates and the "Back to your plan" bar |
| 14 | A job already at its target showed an ingredient shortage | The reserve was counted with zero runs left | Nothing is missing when nothing is left to make |
| 15 | The planner could plan recipes above your level, realm or lost recipes | `chooseMaker` checked level only, and fell back to a locked recipe | `canMakeNow` checks all three gates. A locked source is named with what it needs. Queued locked crafts are not counted on |
| 16 | "Supplies run out in 46 s" when only one craft was affordable | A share of the 9,999 cap was used | Counts the whole crafts affordable after the projection and the reserve |
| 17-21 | Queue editor problems (see below) | | Fixed by a helper agent. Tests in `activityQueue.test.ts`, `queueControls.test.ts`, `src/ui/queueLogic.test.ts` |
| 23 | No "queue done" reminder for mine-then-forge; a reminder for jobs sharing one stock | Each job was checked against the ring as it is now | The reminder uses the queue outlook |

- **17.** 0.0001 hours made endless meditation. Durations under 60 s are now refused with a reason.
- **18.** Opening and confirming a timed job changed its length. The editor keeps the exact hours.
- **19.** "Below 5.1, back to 5.9" saved a rule that does nothing. Only whole numbers are saved, with "back to" above "below".
- **20.** The help text always said the queue ends in meditation. It now names your default activity. The "queue done" notification is corrected too.
- **21.** A drag could move the wrong job. The drag source is now tracked by job, not by position.

## Reminders and background

These were fixed by helper agents; tests are in `src/platform/push.test.ts` and `src/ui/useReminderSchedule.test.ts`.

- **22.** Opening reminders were never subscribed. 'opening' is now in the requested list, and older subscriptions are quietly saved again.
- **24.** An old reminder could still fire after returning. The schedule is cleared on a visible mount and on every return, after the session is refreshed.
- **25.** The settings switch showed success after a failure. Settings are saved only after success, and errors show with Retry.
- **26.** The game kept 20 openings while the server keeps 10. Reminders are sent in priority order within 10, and Settings notes when more openings are set than fit.
- **27.** A failed stats upload counted as sent for the day. The day is marked only after the server accepts it, and overlapping sends are stopped (`playStats.test.ts`).

## Search, keyboard and 3D input

These were fixed by helper agents.

- **28.** Ctrl+K put the first keystroke on Close. The field's autofocus is respected, and Escape returns focus to the opener.
- **29.** Overview was missing from quick search. Search pages are built from `UNLOCKS`, with a test that every page is present. Soul now reads "Soul Cultivation" in search.
- **30.** Search showed recipes before their realm, and recents leaked between characters. Recipes use the same rule as the profession page (`src/ui/recipeFound.ts`), and recents are re-checked for the current character.
- **31.** The queue drawer did not take focus. Focus moves in on open, Escape closes it and returns focus, and Tab is not trapped.
- **32.** Tab and Escape could reach the wrong element or layer. One listener serves a stack of layers, and only the top one answers. Summaries are reachable, and controls inside closed folds are skipped. `e2e/dialog-keys.spec.ts` passed 4 of 4 on desktop and on phone.
- **33.** Space stayed held after leaving the window. Held input resets on blur and when the tab is hidden.
- **34.** Enter did nothing on the handcraft press buttons. They now act on click, and each press counts once (`src/world3d/handInput.test.ts`).

## Adjacent bugs found and fixed

- An upload that landed after you left that cultivator was forgotten, so reopening it looked like another device had played. It is now recorded against that cultivator (`syncRaces.test.ts`).
- Routines could queue jobs over the 9,999 cap. They now use the split.
- The "Back to your plan" bar counted one grade only.
- During this sprint, the queue importing the planner created an import cycle that left `UNLOCKS` unset at load. It failed 8 suites and every browser test. Fixed by moving the projection into `queueProjection.ts`.

## Still open

- **9:** the dungeon pause at the healing reserve has no automated test.
- **26:** the note about openings that do not fit is on Settings only, not on each Remind me button. Migration 024 must have been run for opening reminders to be delivered.
- **30:** `SkillPage.tsx` still has its own copy of the recipe rule.
- **34:** "Hold to stoke" or "Hold to ink" has no Enter activation, and formation points act on pointer only (the 1-8 keys work).
- Not tested in a real browser: a Space click after a keydown `preventDefault`. The code handles both cases.
- The adjacent hunt was limited to the systems touched. Old-save migration, the Three Thousand, Sanctuary and 3D enter/leave were not swept separately; the full browser suite passed.
