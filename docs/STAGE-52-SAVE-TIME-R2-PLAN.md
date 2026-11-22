# Stage 52, Release 2: set a routine up once

Roadmap stage 52 "Small things that save time" (public roadmap v67). Release 1 shipped as
`3cf41f6` (shortage to source, stuck queue repair, goal actions, claim all, log-off line). This is
Release 2: the work a player sets up over and over gets set up once. Release 3 and 4 get their own
plan later.

Same rules as Release 1:
- Nothing changes what anything costs, gives or takes to make. Random drops are never counted as
  sure (the queue's projection already treats them as uncertain).
- Choices that cost something or shape a build stay deliberate. Nothing here spends, sells or
  restocks by itself: every new shortcut shows what it will do before it does it.
- Mouse, keyboard and touch for every new control; WCAG AA.

**Save change:** yes. Routines, the last finished jobs, the gear you wore before a swap and
restock rules are new fields on `GameState`. `SAVE_VERSION` goes 129 → 130 with a migration in
`save.ts` that adds them empty. Nothing already in a save changes meaning.

## What is already there (not rebuilt)

- The queue (`activityQueue.ts`): craft jobs with `qty`, `until`, `keep`; fight jobs with `qty`
  and `keepHeal`; timed jobs. Up to `roomFor(QUEUE_MAX)` jobs. Release 1 added `feedPlan`,
  `queueFeeders`, `heldAfterQueue`, `goalMaker` and the projection-aware planning in `batchPlan.ts`.
- Rows can be reordered and taken out, singly or ticked together. There is no way to change a
  queued job's amount or reserve: it has to be taken out and added again.
- Gear sets (`presets.ts`): named sets of gear, belt, beasts, treasures, title, friends, Daos and
  formation, with `gearSetMissing` for what is not held. Shown on the Character, Combat and
  Storage Ring pages only.
- Amount controls, three kinds: `QtyBuy` (sect vaults: count, Take, Most), `AmountSlider` (auction,
  town market), and one-off buttons elsewhere (beasts fed ×1 or ×10, merchants one at a time).
- "Keep up while meditating" (`KeepUp`, Cultivation page and Storage Ring), "Eat while tempering"
  (`TemperFood`, Body Road and Physique). Disciple errands already offer to go again.
- Page shortcuts Alt+1..9 and Ctrl+K search (`shortcuts.ts`). No keys for choices or repeating.

## The nine changes

### 1. Named routines for the queue

- Save the queue as a routine with a name ("Morning pills", "Body supplies"). Load it later from
  the queue panel or the top-bar drawer.
- New `state.routines: Routine[]`, each `{ name, jobs: RoutineJob[] }`. A `RoutineJob` is a queue job
  without its progress (`made`, `done`, `spent`, `waiting`), plus `feeder: true` on a gathering or
  craft whose output only feeds a later craft in the same routine.
- Loading recalculates supplies instead of copying them: feeder jobs are dropped and the crafts are
  planned again with `planBatch` against the queue as it is now, one after another, so a routine
  loaded twice never counts the same stock twice (each load sees the jobs the last one added).
- Before anything goes in, a preview: the jobs that will be added (with the feeders it worked out),
  any that cannot be done now and why (level, realm, a recipe not found), and whether the queue has
  room. All or nothing, like a batch plan.
- How many routines a save keeps: owner question D.

### 2. Repeat recent work

- `state.lastJobs`: the last finished craft and the last finished fight, as routine jobs, kept when a
  job finishes in the queue or a batch plan is queued.
- "Again" beside them in the queue panel: "Repeat Healing Pill ×20", "Hunt Gate Lion of Stone ×50
  again". It plans afresh (as a routine does), shows the cost now, and stops with the reason if the
  recipe or beast is no longer open to you.
- Sect expeditions (online, `HallWork.tsx`): "Send the same party" fills the five places from the
  last one sent from this device, each checked against who is free.
- Longer sequences are routines (item 1), not a growing history.

### 3. Change a queued job without rebuilding it

- Each row's amount becomes editable in place: "times", "until I hold" and "keep at least" for a
  craft; kills and "stop at my last N healing" for a fight; hours for a timed job.
- The job under way shows what is made and what is left separately ("7 made, 13 to go").
- After an edit or a reorder, the shortages the rows already show (`queueShortages`) update at once;
  a row that is now short gets Release 1's "Plan the missing".
- An edit never touches other jobs. Lowering a job under way below what it has made finishes it.

### 4. Hunt until you hold enough

- A fight job gets `until?: { itemId, qty }`: it stops at the first of "you hold this many" or the
  kill limit. The healing protection (`keepHeal`) stays as it is.
- Set from a beast's card ("Hunt until I hold…", for each drop it has) and from a goal whose item is
  only dropped.
- The card shows the real drop chance per kill and an estimate in kills and time from your kill
  rate (`jobEstimate`), labelled as an estimate. The queue's projection never counts the drop as
  sure, so a craft after it still plans its own supply or waits.

### 5. One amount control

- One `AmountPicker` replaces `QtyBuy` and the one-off buttons where the action means "how many of
  this": the exact number, Most (what you can afford or hold), What the goal needs (when the item is
  a tracked goal) and What fits (before a cap: a beast's level cap, a vault's stock, the queue's
  limit). Only the presets that apply show.
- Where it goes: sect vaults (replaces `QtyBuy`), merchants (now one at a time), beast feeding (now
  ×1 / ×10), the market and auction (keep `AmountSlider`'s slider, add the presets), donations to
  your sect hall.
- Valuable or locked items show what you will hold after, before the press.

### 6. Put on a gear set for what you are about to do

- A small "Wear a set" picker on the dungeon and realm-trial entries, the Body trial, and the
  gathering and crafting pages, listing your sets with what each is missing (`gearSetMissing`).
- Wearing one from there remembers what you had on (`state.gearBefore`), and a "Put back what you
  had" button shows on the same picker until you change gear by hand. Owner question B.
- A set that is only partly held says exactly what was put on and what was not.
- Sets keep only what the player ticked (`GearSetParts`); nothing new is added to sets.

### 7. A low-stock suggestion

- From a supply in the Storage Ring: "Suggest restocking below 5, back to 20". Rules live in
  `state.restock` (owner question C for the limit).
- When one falls below, Overview's "Waiting for you" and the queue show "Healing Pill: 3 left. Plan
  back to 20", which opens the plan (Release 1's goal path), never queues by itself.
- A rule whose item the queue already makes enough of is quiet.

### 8. The shortcuts you already have, found where you need them

- When a pill or talisman you could keep up runs out, its expiry line in the Chronicle and the buff
  bar offer "Keep this up while meditating" once.
- When a Body session pauses for health, the pause note offers "Eat while tempering" once.
- After three manual gear changes in ten minutes, the Character page offers "Save this as a set"
  once.
- "Once" is kept in `tutorial.announced` (`hint:keepUp`, `hint:eatTemper`, `hint:gearSet`), which a
  save already has, so no new field.

### 9. Keys for choices and for repeating

- In any window with numbered choices (opportunities, story choices, events), 1 to 9 picks the
  choice with that number, which is shown beside it. Not while typing.
- One key repeats the last thing you queued (item 2's Again). Owner question A for which key.

## Build order

1. Save 130: the new fields and migration, with a save test.
2. Item 3 (edit in place), since items 1, 2 and 4 build on the same row.
3. Item 1 (routines), then item 2 (again) using its planning.
4. Item 4 (hunt until).
5. Item 5 (amount control), page by page.
6. Item 6 (gear sets on activity pages).
7. Items 7, 8, 9.
8. Whole-release check: `npm run verify`, the journeys below on desktop and phone width.

## Tests

Unit (Vitest):
- Save 129 loads as 130 with empty routines, last jobs, gear-before and restock rules.
- A routine saved from [gather 10, X, gather 15, Y] (5 ore held) and loaded later with 30 ore held
  adds only [X, Y]; loaded twice in a row with 0 ore, the second load gathers its own 30.
- Editing a queued craft from 10 to 20 changes only that job, and the next craft's shortage updates.
- A hunt until 5 of a drop stops at 5 held or at the kill limit, whichever is first, and a craft
  after it in the queue still plans that drop as missing.
- AmountPicker presets: Most is what you can afford; What fits stops at the cap.

Browser (Playwright, `e2e/save-time.spec.ts`, which Release 1 also left to write):
- Release 1's journeys: claim all, shortage to source and Back, stuck job planned and running.
- Save a routine, empty the queue, load it, see the preview and the jobs.
- Finish a batch, press Again, see the same batch planned.
- Edit a queued job's amount.
- Wear a set from a dungeon entry, Put back.

## Journeys: before and after

Before is read from the code; measured again in the game when built.

| Journey | Before | Target |
| --- | --- | --- |
| Set up the same 4-job morning queue | 4 recipes chosen, 4 amounts typed, 4 Adds (about 12 actions) | 2 (Load, Confirm) |
| Same batch again after it finished | pick recipe, type amount, open plan, queue (4-5) | 1 (Again) |
| Change a queued job from 10 to 20 | take it out, add it again, move it back (5-6) | 1 edit |
| Hunt until 5 of a drop | count kills by hand, guess, check the ring | set once, it stops by itself |
| Buy 30 of a merchant herb | 30 presses | 2 (amount, Buy) |
| Feed a beast 37 food | 3×10 + 7×1 = 10 presses | 2 |
| Gear for a dungeon and back | open Character, change set, go back, later change back (6+) | 2 (Wear, Put back) |

## Questions for the owner

A. Which key repeats the last thing you queued? Proposal: **R**, only when not typing and only on
   pages where it can be done, with a short note of what it repeated.
B. "Put back what you had" after wearing a set for an activity: remembered in the save, so it
   survives a reload, until you change gear by hand. Proposal: in the save.
C. Low-stock rules: up to 10, suggestion only, never automatic restocking. Proposal: yes, 10.
D. How many routines: 5, and the Supporter Pack's extra room doubles it as it does for gear sets
   and the queue. Proposal: yes.
