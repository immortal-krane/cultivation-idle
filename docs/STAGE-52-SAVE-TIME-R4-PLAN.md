# Stage 52, Release 4: waiting that is worth it

Roadmap stage 52 "Small things that save time". Releases 1 (`3cf41f6`), 2 (`d712834`), 3a
(`968c5f5`) and 3b (`844fda2`) are live. This is the last release of the stage: make the time
between sessions honest. A returning player should see what was real work, what was the default
activity filling in, and what was lost to a blocker, with the one action that fixes it; waits that
are certain should count down, and waits that are luck should say so; and the game should bring
decisions forward instead of shouting about every routine success.

The poll: 11 votes for "waiting too long", and 11 players who make short check-ins.

Same rules as before. Nothing here changes what anything costs, gives or takes to make, except item
4, which only measures and proposes; any change of pace it finds comes back to the owner first,
with before and after numbers.

## What is already there

Checked in the code on 2026-11-22.

- **The away report** (`systems/away.ts`, `game.ts` catch-up): a short story of the absence, the
  numbers folded underneath, and up to six "stretches" of work, each with how long it ran and the
  Chronicle line that ended it. Release 1 added the queue's log-off line.
- **What the stretches cannot tell apart:** the default activity filling in (`action.idle`) reads
  as the same "Meditating" as meditation you chose, and a queue waiting for supplies reads as
  meditation too. So "worked 6 hours" and "sat idle 5 of them waiting for herbs" look alike.
- **Countdowns:** secret realms say when they open, world bosses when they return, crafts and the
  queue when they finish, festivals by their dates. Release 2 showed drop odds and an estimate on
  the hunt card.
- **Alerts:** six kinds a player can switch off (breakthrough, seclusion, defeat, secret realm,
  queue, invasion), pop-ups of a kind merge into one, and reminders while the game is closed (web,
  opt-in). The Overview's "Waiting for you" lists decisions.
- **Pacing reports:** `npm run pacing`, `npm run balance`, `npm run bodyroad` simulate a cultivator
  (one seed by default; see the note on seeds below).

## The four changes

### 1. An away report that separates work, fill-in and lost time

- Each stretch gets a kind: **work** (what you or the queue chose), **fill-in** (the default
  activity, because nothing was scheduled), **waiting** (the queue held jobs it could not start) or
  **stopped** (nothing at all, after a defeat or by hand). The catch-up already steps through the
  absence; it only has to read `idle` and the queue's waiting state as it goes.
- The report leads with three totals in one line: "5 h 10 min of work · 40 min filling in · 2 h
  waiting for Spirit Herb".
- Beside each waiting or stopped stretch, the one action that fixes it, from what Release 1 built:
  "Body training stopped after 38 minutes when food ran out. **Plan 12 meals**", "The queue waited
  2 hours for Spirit Herb. **Go to the source**".
- Routine gains are grouped into one line (they already are, under "The numbers"); rare finds,
  failures, realm changes and anything waiting for a decision stay as their own lines.
- Online and away must agree: a test runs the same queue for an hour in play and as an absence and
  compares what was made, what was spent and when each job changed.

### 2. Certain waits count down, luck says it is luck

- One rule everywhere a wait is shown: certain work counts down ("done in 12 min"); a chance shows
  the chance per try and, where the game knows your rate, an estimate marked as one ("about 40
  kills, an estimate"); a timed opening shows when it opens in real time.
- Audit the places that show a wait and bring the stragglers to the rule: drop-hunting in combat
  (done on the hunt card in Release 2, not yet on the beast card's own Fight), egg hatching (a
  countdown already), opportunities and treasure leads (chance, said as a time), secret realm
  floors, rare crafts.
- "Remind me" beside an opening you can wait for (a secret realm, a world boss, a festival rite),
  using the reminders that exist, so you can leave the screen. Web only, opt-in, as now.

### 3. Fewer interruptions, decisions first

- Routine successes (a craft batch done, a harvest, a queue job finished) gather into one quiet
  line per minute in the Chronicle and one merged pop-up at most; a decision (an opportunity, a
  challenge, a breakthrough ready, a trial ready) still gets its own and goes to the top of
  Overview's "Waiting for you".
- "Always answer this way" for a prompt that keeps coming back with the same choices: a standing
  answer, kept in the save, shown and undoable on the Character page. Which prompts: owner
  question A.
- Warnings ahead of time, chosen by kind in Settings beside the existing alert kinds: owner
  question B for which and how far ahead.
- Existing notification settings are respected; nothing new is on by default except what the
  owner chooses.

### 4. Measure where waiting is wasted

- Run the pacing simulation over 30-40 seeds (one seed flips on luck), first life and a reborn
  life, early, middle and late, and add the Body and Soul roads. For each road, the time to the next
  meaningful result, and how much of it is intended training against time lost to an empty queue, a
  late recipe unlock, supplies running out or collecting by hand.
- Write the findings to `docs/WAITING-2026-11.md`: where the time goes, who it affects, and for each
  real problem a targeted change with before and after numbers. **Nothing is changed in this
  release from the findings**; the owner picks what goes in, as with every balance pass.

## Save change

Probably one bump, 131 → 132, for the standing answers (item 3). Stretch kinds and the report are
worked out during the catch-up and need no save field. Warning choices live in the device settings.

## Tests

Unit: a catch-up of a queue that runs dry reports work, waiting and fill-in in the right amounts;
the same hour in play and away makes the same things; a standing answer is applied to its prompt and
can be removed; routine successes in one minute make one Chronicle line.

Browser: return after an absence with a queue that ran dry, see the three totals and the fix button,
press it, land on the plan; set a standing answer and see it applied.

## Questions for the owner

A. **"Always answer this way"**: for which prompts? Proposal: Martial Stage challenges (accept or
   decline), opportunities of a kind you have answered three times the same way, and a disciple's
   repeated request. Never story choices, breakthroughs, natal binding, or anything that spends
   something rare.
B. **Warnings ahead**: which, and how far? Proposal, each a switch in Settings, off until chosen:
   lifespan running out (a month of game time ahead), a festival starting, a world boss returning,
   a seclusion ending, and a tide of heaven's will that favours you starting. "A month" is game
   time, about two hours real; other kinds use their own sensible lead.
C. **Routine successes in one line a minute**: is that the right quiet, or should the Chronicle
   keep every line and only pop-ups merge? Proposal: the Chronicle keeps every line under a fold;
   the visible line is one per minute.
D. **Measuring**: run it on the simulation only, or also on a copy of your real save if you export
   one for it? Proposal: the simulation over 30-40 seeds, plus your save's copy if you want, read
   only and never written back.
