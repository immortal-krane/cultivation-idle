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

## Second audit (35-42)

| # | Player symptom | Cause | Fix and check |
|---|---|---|---|
| 35 | Wearing a saved set left Dao abilities the set did not have (Time stayed on), and the set never showed as worn | `wearSet` visited only the slots in the saved arrays, and `setWorn` compared lengths | Every Dao slot your realm holds is emptied, then the set's abilities are placed. An old set with no Dao field leaves them alone. `presets.test.ts`: 3 tests fail with the clearing step removed |
| 36 | Yang's free fifth technique would not fire when you were short of qi, and the defeat report blamed qi | `techniqueReady` checked the normal price before the free cast was decided | A shared cost (`techniqueQiCost`) treats the free fifth as costing nothing. The counter advances only on a real cast. `yangUnityBelt.test.ts` (fails without the fix) |
| 37 | The Techniques page overstated qi needed with Yang | It ignored Yang's discount and the Unity free cast | Uses the same cost as combat. At Unity the whole belt's qi is a fifth lower, and the page says so (an average, not per art) |
| 38 | The "starved of qi" warning counted arts that only fire under a rule (bosses only, HP, qi, stacks) | Casting rules were never read | Any rule other than "always" makes an art conditional, named on its slot, and it is left out of steady demand. `loadout.test.ts` |
| 39 | With the Time Dao quickening a retreat, the qi forecast stayed as if the retreat were full length | The forecast multiplied by the whole term; the engine runs the shortened time | `termRealSeconds` is used by the qi forecast, the soul-force forecast and the lifespan check. Per-term rewards are unchanged. `seclusionFocus.test.ts` |
| 40 | The feeding preview promised meals the game refused (an unsubdued or hand-made eater) | The preview had its own partial copy of the rules | One shared check (`devourBlocker`), run against the simulated eater after each meal. Reasons match the game. `feedMany.test.ts` |
| 41 | A treasure listed twice counted as two meals | The preview did not track what it had eaten | Repeats are eaten once and reported apart: "Listed twice, eaten once", not "refused and kept". `feedMany.test.ts` |
| 42 | "s0", "s", "s00" and "s0.0" were one world with separate progress | Keys were parsed loosely and stored as typed | Only canonical keys are read or written. At load, an alias in an old or imported save is merged into the canonical key: the further progress wins, nothing is summed, and a completion reward is not paid twice. Not reachable in normal play (every link builds the canonical key). No save version change. `worldKeys.test.ts` |

After 35-42: full unit suite 3,070 passed and 19 skipped. Lint, typecheck, contrast and build passed. Playwright: 416 passed, 8 skipped, 0 failed. The first run caught one old test that used made-up world keys (`worldsWorked.test.ts`). It now uses real keys, since finding 42 rejects made-up ones on purpose.

## Found while reviewing player suggestions (2026-11-24)

These 11 bugs turned up during the read-only review of 18 player suggestions. None was covered by findings 1-42.

| Bug | Symptom | Fix and check |
|---|---|---|
| Reduced motion hid every toast | With reduced motion on, achievement toasts, the breakthrough banner and bursts vanished at once: the global rule squeezed their fade to 0.01 ms, and the fade ends invisible | Under reduced motion they use no fade animation; the existing timers remove them after 3.8-4.2 s. `src/ui/fx/reducedMotion.test.ts`. Checked in the browser: a toast is still fully visible 1 s after it appears |
| Merchants overpriced late goods | At realm 9 Granny Shen's Tribulation Lotus Pill cost about 45× its sell price | Priced from realm − the good's first realm, as the auction already is: about 13.5× now, her normal markup over the auction. `merchants.test.ts` |
| Walk-mode hand casts skipped mastery on buffs | Flowing Water Sword at Great Perfection gave +80 evasion instead of +118 | Uses the same mastered buff as the idle fight. `arts.test.ts` |
| Walk-mode hand casts ignored Yang's qi discount | A hand cast cost and asked for more qi than the card said | Uses the shared technique cost. The free fifth cast stays with the idle fight, whose counter it is. `arts.test.ts` |
| Two array descriptions showed the wrong boss multiplier | Sword Qi Array said ×1.5 and Myriad Killing Array ×2; the real values are 1.3 and 1.7 | Text corrected, numbers unchanged |
| Loadout ignored Intent that arts themselves give | Cloud-Piercing Thrust's +1 Sword Intent was not counted, so a finisher could be flagged as starved | Resource income now counts resource-giving arts that fire steadily. `loadout.test.ts` |
| Long absences lost early moments from the away report | After more than 200 Chronicle lines while away, early breakthroughs vanished and "(×N)" counts were too low | Moments are collected during catch-up, apart from the 200-line log, which is not saved any larger. `away.test.ts` |
| A new character or a rebirth never kept page scroll | Scroll position was not remembered until a reload | The listener follows whichever element currently scrolls. No automated test; checked in the browser with a real wheel scroll |
| The rebirth ledger left out carry-overs | Star mansions and the day's fortune and almanac carried over unlisted; Gu were lost unlisted | Listed under keep and lose, built from the same state. `wheelTurnings.test.ts` |
| The top craft tier got no celebration | A Heaven-Grade or Mythic craft showed nothing | A stronger "Beyond Peak" burst, sharing the 90 s craft throttle. No automated test |
| A divination reading always said "for an hour" | It said an hour even when Eternity made it longer | The message gives the real duration. `divination.test.ts` |

Not fixed: a merchant's stall still reshuffles if you break through mid-visit. Fixing it needs a save-shape change.

## Adjacent bugs found and fixed

- An upload that landed after you left that cultivator was forgotten, so reopening it looked like another device had played. It is now recorded against that cultivator (`syncRaces.test.ts`).
- Routines could queue jobs over the 9,999 cap. They now use the split.
- The "Back to your plan" bar counted one grade only.
- During this sprint, the queue importing the planner created an import cycle that left `UNLOCKS` unset at load. It failed 8 suites and every browser test. Fixed by moving the projection into `queueProjection.ts`.

## Closed after the sprint

- **Merchant stall:** a visit keeps the realm it was laid out at, so breaking through mid-visit no longer reshuffles it (`merchants.ts`, with the player suggestions).
- **9:** the dungeon pause has its test (`dungeonHealReserve.test.ts`).
- **26:** each Remind me button says when it is past the soonest that are sent (`RemindMe.tsx`).
- **30:** the profession page and quick search share one recipe rule (`recipeFound.ts`: `recipeKnown`, `recipeOpen`).
- **34:** hand-craft hold buttons hold on Enter or Space and let go on keyup or blur; formation points lay on Enter or Space (`handInput.test.ts`). The story fire's hold button also lets go on blur and on a cancelled touch.
- **35:** a set with a Dao in a slot your realm does not hold yet is worn as far as it goes, shows as worn, and names the Dao it skipped (`presets.test.ts`).

## Left as is

- **37:** the Unity free cast is shown as a fifth off the whole belt, an average. The free cast moves around the belt, so no single art can be named.
- Not tested in a real browser: a Space click after a keydown `preventDefault`. The code handles both cases.
- The adjacent hunt was limited to the systems touched. Old-save migration, the Three Thousand, Sanctuary and 3D enter/leave were not swept separately; the full browser suite passed.
