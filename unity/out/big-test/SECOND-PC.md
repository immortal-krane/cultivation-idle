# The big test, on the second PC

## For the owner

1. Copy this whole folder (6 GB) to the second PC's own drive, as `C:/AscendantDao-big-test`. There should be about 37 GB free there first. Delete nothing that is there.
2. On the second PC open the Claude Code session that runs the checks, or a new one in the folder `cultivation-idle`. Paste this:

   > Read START-HERE.md in the folder C:/AscendantDao-big-test and do what it says. It runs by itself, day and night, for three to four days.

3. Leave the PC on. To play on it, just open your game: the test makes way by itself and goes on five minutes after you close it. After a restart of the PC, paste the same line again.

## For the Claude session on the second PC

1. Read the repo's `CLAUDE.md` and the notes' `Reference/Mistakes.md`. **If the rehearsal still runs, let it come to its end first**, and do what the last notes to keifer2 in `Reference/Second-PC-checks.md` ask for at its end. Copying this folder meanwhile does no harm. Delete none of its results.
2. In the repo: `git pull --ff-only`. If changed files are in the way, stop and say which. Discard nothing.
3. `python start.py` in this folder (or `py -3`). It must say "the mended check is laid into the pack" and **end with READY.**
4. In the background, in the repo: `python unity/out/big-test/go.py second`. Started again, it goes on where it stopped.
5. The first ten starts take about an hour and a quarter. They are what the makers of this pack want to know first. Look at all pictures of `first-looks`, `first-stair`, `first-gates` and `first-moon-door` in `unity/out/big-test/results/second` (what each must show stands in `unity/out/big-test/views/first-looks.txt`), and read the PASS and FAIL lines of their `savecheck-*.txt`. Write one line each into `Reference/Second-PC-checks.md` and sync: the missing guild hall, the stair down and up, the yard gates, the Blood Moon door, the sheep pen, the rock village, and whether `first-level-water` met Sister Heng (`everything.jsonl`, a line `"what":"page"` with `hallOfLevelWater.heng`). It goes on by itself meanwhile. Then look in about every four hours: does it still run, and what does `report/REPORT.md` say? One of them, `first-hours`, proves the newest change of the check: in its `everything.jsonl` the tasks `eelward.locks` (17 to 21 o'clock) and `craneFlats.dance` (4 to 7 o'clock) must have a line `"what":"task"`. If there is none, make the file `STOP` and write it down: without that change half of all tasks are never begun.
   The last of the must-do starts, about twelve hours, prove no open row: `every-more-…` (places that no open row names), `places-more-…`, roads and lairs that had passed in an older pack, and the caves and cellars once more (`under`). When the first `every-more-` begins, write one line into the notes and sync: everything before it is then played, and the owner may stop there.
6. **The pictures stay on this PC, so they are judged here.** `unity/out/big-test/report/look.txt` names each with what must be seen in it. Write the answers into `unity/out/big-test/seen.txt`, one line each: `<picture> yes`, or `<picture> no <why>`. "Yes" only if somebody who does not know the row sees it at once. Small helpers (Sonnet 5.6) may look; open full size what is in doubt. Then `python unity/out/big-test/close.py`.
7. It ends by itself when the first start clicked nothing, or four starts in a row gave no answer. Write its last lines into `Reference/Second-PC-checks.md` and leave it.
8. The facts go over by themselves once an hour. At the end write a line into `Second-PC-checks.md`.

Mend no script here. Never start the game plainly, never touch `AppData/LocalLow/Ascendant Dao`, commit nothing in the game's repo. Never type `python -` in any form.
