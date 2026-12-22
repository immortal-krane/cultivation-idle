# Whole-game audit, 2026-12-07

Read-only. No game code, live service or real save was changed. Brief: `Ascendant_Dao_Whole_Game_Audit.md` (the owner's starting register).

## The build tested

| What | Value |
| --- | --- |
| Commit | `68fcc7c` (origin/main). Local `main` checkout is at `46b1f8c`, six behind. |
| Live | **Verified.** ascendantdao.com and ascendant-dao.pages.dev both serve `main-D2e_DaFQ.js`, which holds 68fcc7c's own text ("where a past life stopped", "title screen no longer reloads itself"). |
| Save version | 164 on main. The story rework worktree is on 165. |
| Played on | Dev server (`--mode a11y`, offline, no accounts) from worktree `finish-imprints-6af060`: at 68fcc7c with only wiki edits uncommitted. Phone viewport 390×844. |
| itch | Not checked. The last zip built is from `a73a14e` and waits on the owner's upload (Home), so itch is several releases behind web. |
| Not available here | A real phone, a real account (guest → account, second device), the live database, Steam/Unity, a slow PC, a 150% screen. |

## Highest-priority findings

Severity is the harm to a player. Confidence is how sure the finding is.

### 1. A batch queued while you meditate never starts. High severity, reproduced, high confidence. **Fixed (uncommitted)**

Fixed in this worktree: `Game.afterQueued` in `src/engine/game.ts`. When the queue was empty and you are only resting (meditating, your default activity, or nothing), the first job added starts at once. This covers crafts, batch plans, fights, dungeons, timed activities, routines and "Again". A queue you paused that still holds jobs stays paused, and a craft or fight started by hand is not taken over. Three new cases are in `activityQueue.test.ts`, and the first failed before the fix. Three older tests assumed the old paused start and were adjusted to keep their intent (`bugSprintQueue` #14, the `queueControls` reorder case, and `reminders` "no queue that is not running"). In the dev game, one tap on *Queue the batch* now shows "Queue: 1 job, running".

- **Reproduce:** load any save that is meditating by hand. Alchemy → Base Consolidation Pill → Queue a batch → 97 → *Queue the batch*.
- **Expected:** the batch starts, as "Queue the batch" says. Or the button says it will wait.
- **Actual:** the header shows *Queue: 4 jobs* and *The queue is paused.* Nothing is made until the player presses Resume. A simulated 8-hour absence made nothing. The return report then said so plainly: "Your queue stayed paused while you were away. 4 jobs wait…".
- **First affected:** any player, any edition, from the first page with a queue. The bedtime player who queues and closes the tab loses the night.
- **Cause:** `Game.queueCraft` and `queueBatchPlan` (`src/engine/game.ts:1461`) only add jobs. `queuePaused` counts a hand-started meditation as "something started by hand took over" (`src/engine/systems/activityQueue.ts:544`). Every queue test calls `runQueue()` itself (`activityQueue.test.ts:18`), so the journey from tap to running is not covered.
- **Data loss / duplicates:** no items lost. Up to one night of idle output is lost.
- **Workaround:** press Resume (header, page panel or the away report).
- **Owner:** engine queue (small-fix sized). Design call: the stated rule is "starting anything by hand leaves it paused". Recommended: adding a job to an empty or waiting queue while only meditating starts it. A queue the player paused with Stop stays paused.
- **Acceptance:** new case in `activityQueue.test.ts`: meditate, queue one craft, the craft is running. An e2e check that after *Queue the batch* the header reads "running".

### 2. The away strip claims more time than counted. Medium severity, reproduced, high confidence. **Fixed (uncommitted)**

Fixed in this worktree: `awayNoteText` in `src/ui/AwayHeadline.tsx`, tested by `src/ui/awayNote.test.ts` (2 cases, both failed before the fix). In the dev game the fixture save now reads "Back after 6d 5h (1d 0h counted) of meditating: +10.2M spirit stones."

- **Reproduce:** return after more than 24 hours (the fixture save was 6 days away).
- **Actual:** the strip says "Back after 6d 4h of meditating: +10.2M spirit stones." The report one tap away says "Heaven only counts so much absence… Meditating · 1d 0h".
- **Cause:** `AwayNote` prints `o.seconds`, the real time away (`src/ui/AwayHeadline.tsx:135`). The report uses the counted time (`simulatedSeconds`).
- **Fix:** when counted time is less than real time, say "Back after 6d 4h (1 day counted) …".
- **Acceptance:** a case in `src/engine/away.test.ts` or a component check over `seconds: 6d, simulatedSeconds: 1d`. **This is the smallest first patch:** one component and one test, with a before/after journey anyone can repeat with the fixture save.

### 3. Integration risk across the open worktrees. High severity if merged wrong, not a live defect

| Worktree | State | Risk |
| --- | --- | --- |
| `ascendant-dao-story-rework-b528a9` | 24 files uncommitted, SAVE_VERSION 165 (`story.at`) | Every other branch is on 164. Renumber on merge, and test old saves through `oldSaveCompat`. |
| `ascendant-dao-progression-rework-9aaca3` | 54 files uncommitted, no save bump, touches `game.ts`, `state.ts`, `modifiers.ts` | Overlaps the story rework in `game.ts` and `state.ts`. Merge one first, then rerun both rework suites. |
| `capped-eef5fb` | Ranking ceiling plus uncommitted `supabase/migrations/041_true_eternity_power_room.sql` | Client and server must ship together, or verified rankings refuse honest True Eternity scores (or accept too much). |
| `cave-abode-fixes-91593f` | Clean, built on `02a2222` | Check it is not already in 68cdeee before merging. |
| `stage-62-town-placement-d295fa` | 4c8645c not pushed; Blender output untracked | Planned content, not a defect. |
| `agitated-almeida-5aeeab` | Unity prototype, 14 files uncommitted | Steam row stays "prototype only". |

### 4. Lower findings

| # | Finding | Severity / confidence | Evidence | Next step |
| --- | --- | --- | --- | --- |
| 4a | Creation "Your path": pressing *Next* before choosing a manual and a path only scrolls back up. No message, no live region. | Low / medium (no text seen; code not read) | Phone, fresh profile | Read `CreationScreen`; say which choice is missing. |
| 4b | A new player meets three interruptions before acting: the detail-level dialog (over the creation form), the Lan story, then a 6-step tour. | Design / reproduced | Fresh profile, phone | Already an open Home thread ("3 interruptions"). Needs a real-player test, not a code change yet. |
| 4c | A returning save lands with four prompts at once: away strip, fortune sticks, the telemetry ask and a timer line, plus "An Opportunity awaits". | Design / reproduced | Fixture save | Pacing question for the owner. Nothing is wrong. |
| 4d | Away report copy: "You kept at base consolidation pill" (lower-case item name). | Nit / reproduced | 8 h report | Use the item's display name. |
| 4e | Home.md says the reload-loop fix is "not committed or deployed". It is identical to 68fcc7c's change and is live. | Notes only | `git diff --stat` of `game-reload-loop-bug-44d4e7` matches 68fcc7c's four pwa files line for line | Note corrected in Home. The worktree can be removed. |

## The five playtests

| # | Playtest | Result | What happened |
| --- | --- | --- | --- |
| 1 | First life to the first breakthrough | **Partly run; breakthrough unverified** | Phone, fresh profile: about 9 taps from title to meditating, with three interruptions (4b). Got a Pseudo Root ×0.47 with cursed fortune, which is the slow-root case. Level 2 came "in about 2m 28s". A failed breakthrough and its remedy were not reached: it needs about 30+ min of real play. *Next check:* play to Qi Refining on a phone with this root and record the first stall. |
| 2 | Combat loadout | **Passed for a damage-starved build; survival control unverified** | Spirit Severing save with a Grade 1 Peachwood Sword, against Namewind (34× its strength). "Why you lost" said: no damage dealt ("A better weapon, refined gear or harder-hitting arts"), healing pills ran out, the strength ratio, and offered a free practice fight. The Combat page already flagged the sword with "To Forging". Belt change → retry and the Throne of Bones case were not run. |
| 3 | Overnight idle | **Reproduced issue (finding 1), then passed** | Paused start lost the first simulated 8 h. Once resumed: forecast "Done in about 28 min, then meditate"; actual "27m 16s of work · 7h 32m filling in", stop reason "Queue: all done". Jade Ginseng shared between two batches and a gathering job was reserved correctly. Absence was simulated by moving `lastUpdate` back 8 h, which went through the normal return path. |
| 4 | Unlock pacing | **Unverified** | The mature save's menu lists about 50 pages. The owner already decided to leave Qi Refining's 13 pages (NEXT-STAGE §3). *Next check:* fresh profile to Qi Refining, recording first useful action per new page. |
| 5 | Returning player | **Passed on one device; second device unverified** | A version-148 save (fixture, last played 6 days earlier) loaded, migrated and showed the away report. Legacy (85 Imprints) and Cave Abode opened. Inherited ranks were not inspected rank by rank. A second device needs the owner signed in. |

## Coverage

"Engine" = targeted Vitest run on 68fcc7c. "Seen" = opened in the browser this audit. "Not inspected" = untouched, with no verdict.

| Area | Status |
| --- | --- |
| Startup, title, reload loop | Seen (dev; the service-worker loop itself only exists in a build). Live bundle verified. |
| Save compatibility, migrations | Engine (`oldSaveCompat`, `saveHardening`, owner's run) + Seen (v148 → 164) |
| Guest → account, cross-device, conflict | Not inspected (needs sign-in) |
| Activity queue, away queue | Engine (`queueAudit`, `awayQueue`, `queueContention`, `away`) + Seen → finding 1 |
| Alchemy, batch planning | Seen |
| Other professions (13) | Not inspected beyond the menu |
| Combat, defeat explanation | Seen |
| Bosses, dungeons, world events | Not inspected |
| Rebirth, Imprints, carry | Engine (`rebirthSurvives`, `carry`, `imprintMechanics`, `abodeRebirth`), 131 cases across 9 files, all pass |
| Legacy page | Seen |
| Cave Abode (2D) | Seen; 3D room not entered |
| Ranked seasons | Engine (`rankedAscent`). Season 1 hidden; server path not exercised |
| Story and deferral | Engine (`storyPlay`, owner's `storyRemembered`) + Seen ("Later" kept the Lan chapter as "The story waits") |
| Character creation | Seen (phone) |
| Tutorial | Seen (6 steps, skippable, focus trapped in the story dialog) |
| Economy, trading, selling, inventory | Not inspected |
| Qi / Body / Soul, roots, races | Creation and Cultivation page seen; the rest not inspected |
| Beasts, companions, spouse, sect, clan, expeditions | Not inspected |
| Social, multiplayer, settings, audio, controls | Not inspected |
| 3D walk and cave, frame time | Not inspected (needs the built game and a real GPU pass) |
| Steam / Unity | Not inspected (prototype) |
| Achievements, Codex | Not inspected; Codex search exists |
| Accessibility | Spot checks only: named buttons, story dialog traps focus |

## Already resolved (historical claims checked)

- Title screen reloading itself (Firefox): fixed in 68fcc7c and live.
- Dao in the Workshop breaking a craft: fixed in 68fcc7c, covered by `imprintMechanics.test.ts`, live.
- The 24-treasure achievement: in main history (per brief). Not re-checked.
- NEXT-STAGE §4 small items: jump links now exist (`JumpLinks.tsx`, on Dao, Gu and skill pages) and Codex has a search. Still to check on a phone: gift-picker search, Beast Taming food picker at cap, Meridians fold, tab-strip scroll cue, "Physique points" vs "%" in the Treasures filter (no match found for either string), and Clan's first blocker link.

## Order to tackle

1. **Finding 2** as the first patch. It is small, honest and testable. Before: fixture save shows "Back after 6d 4h of meditating". After: "(1 day counted)".
2. **Finding 1** next: an owner call on the rule, then about an hour of engine work and one e2e check.
3. **Merge plan** for the story and progression reworks (finding 3) before either ships: one at a time, renumber the save version, then rerun `oldSaveCompat` and both rework suites.
4. Ship `capped-eef5fb` only together with migration 041.
5. Then the unverified playtests that need a person: first breakthrough on a phone, a survival-starved retry, unlock pacing, and a second device.

## Where nothing was found

Engine runs on the live commit: 9 files and 131 cases pass (`rebirthSurvives`, `carry`, `imprintMechanics`, `abodeRebirth`, `saveHardening`, `away`, `queueAudit`, `rankedAscent`, `storyPlay`). No defect was reproduced in save migration, rebirth carry, queue reservations, the defeat explanation or story deferral.
