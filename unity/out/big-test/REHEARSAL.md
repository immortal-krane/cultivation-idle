# The rehearsal of the big test, on the second PC

## For the owner

1. Copy this whole folder (6 GB) to the second PC's own drive, as `C:/AscendantDao-rehearsal`. There should be about 27 GB free there first. Delete nothing that is there.
2. On the second PC open the Claude Code session that runs the checks, or a new one in the folder `cultivation-idle`. Paste this:

   > Read START-HERE.md in the folder C:/AscendantDao-rehearsal and do what it says. It runs by itself for about five hours.

3. That is all. Leave the PC on. To play on it, just open your game: the test makes way by itself and goes on five minutes after you close it.

## For the Claude session on the second PC

This is a rehearsal: it is to find what is wrong with the **test program**, before the real run. The pack is World-e8 with one new check in its code (World-e8-r). It closes no row. The Marsh, the Wilds, Frostpeak and Ember are left out, because they are being built again.

1. Read the repo's `CLAUDE.md` and the notes' `Reference/Mistakes.md`. Let an older check that still runs come to its end (a file `STOP` beside its `play.sh`), and start no older one again. Delete nothing of it.
2. In the repo: `git pull --ff-only`. If changed files are in the way, stop and say which. Discard nothing.
3. `python start.py` in this folder (or `py -3`). It puts the pack together, compares every file and sets up. **It must end with READY.** DAMAGED or MISSING says what is wrong. Install nothing yourself.
4. In the background, in the repo: `python unity/out/big-test/go.py rehearsal`. Tell the owner "the rehearsal is running".
5. **After the first two starts (about fifteen minutes) look at them.** They are in `unity/out/big-test/results/rehearsal/first-second` and `first-house`. Open three or four pictures and some lines of `everything.jsonl`. Does somebody stand before the person whose page is open? Is what the line says was clicked really on the page? If not, make a file `STOP` in `unity/out/big-test` and write down what you saw.
6. It ends by itself in two cases that want somebody: the first start clicked nothing, or four starts in a row gave no answer. Write its last lines down and leave it.
7. At the end, write into `Reference/Second-PC-checks.md`, under "Rehearsal": what each start took against what was expected (`results/rehearsal/go.log` has both), which were given up and the last lines of their logs, and what looks like a fault of the program and not of the game. Ten pictures of different starts, looked at: is anything black, or somebody inside a wall? Then sync. The facts go over by themselves, in `Reference/Big-test-rehearsal.json`.
8. Then wait. A line in `Second-PC-checks.md` says whether it goes on with the rest (`go.py rehearsal --tier 3`, about 46 hours) or the last pack comes.

If the PC was restarted: the same command as in 4. It goes on where it stopped. Mend no script here: write down what is wrong, it is mended on the main PC and comes with `git pull --ff-only` (then `python start.py` again). Never start the game plainly, never touch `AppData/LocalLow/Ascendant Dao`, commit nothing in the game's repo. Never type `python -` in any form.
