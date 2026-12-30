# The second PC checks the expansion's pack World-e3

## For the owner
1. G2 is finished there, so this can go over at once. Leave the older folder on that PC as it is.
2. Copy this whole folder from the stick to the second PC's own drive **under a new name**, `C:/AscendantDao-second-pc-e3`. It needs about 13 GB free there. Don't run it from the stick.
3. Open Claude Code there in `C:/Users/keife/Project/cultivation-idle` and paste:

   > Read START-HERE.md in the folder AscendantDao-second-pc-e3 that I copied to this PC, and do what it says.

4. When it says that the checks are running, tell the session on the main PC, so that it doesn't play the same ones.
5. One part (`mouse`) moves the real mouse and wants the PC to itself, best at night. Say when that suits you.

## For the Claude session on the second PC
**Changed on 29 December, 14:30.** The main PC has played the first sitting of every land. Of everything below, play only step 1 to 3 and then `bash play.sh patches` (nobody has run it), write the results into the notes, and wait for World-e4 (about 20:00), which comes as a folder of its own. No `first`, no `tasks`, no `more`.

Written 29 December 2026 by lands-13-16 on the main PC. The pack is `World-e3`, made from `steam-lore` (the commit stands in `PACK.txt`): the overhaul and the expansion as one game. This PC only plays checks.

1. G2 is finished and judged: nothing of it is left to do.
2. Read the repo's `CLAUDE.md` and the notes' `Reference/Mistakes.md`. Look at `git status` and bring the repo up to date with `git pull --ff-only`. If the only thing in the way is `shared/fixtures/late-game-two-lives.json`, or `unity/out/handover/world-overhaul/ledger/NEXT-PACK-ROWS.md`, or both, that is the last setup's: put just those back with `git checkout -- <file>`. Anything else in the way: stop and tell the owner; discard nothing.
3. `bash setup.sh` in this folder. It must end with READY. G2's results stand in the notes already, so start it as `G2=through bash setup.sh`. Otherwise it says WAIT while G2 is not through, and DAMAGED or OLD if a file is not the one that was packed: then do what it says. It lays the scripts, the new engine and the new test save into the repo folder: that is meant; commit nothing in the game's repo. From then on G2's and e2's checks no longer run right there. Install nothing yourself: name what is missing.
4. In the background, one part after another: `bash play.sh first`, then `tasks`, `patches`, `more`, `lands`, `houses`, and at night `long` (two hours). `bash play.sh list` shows all. Started again it skips what is finished.
   - `first`: every task of the Mirage Sands, then two shelters. A rehearsal outside the game had 44 of the 84 tasks done after one sitting. If the line SAVE says fewer than 30, or the run breaks off, write that down and wait for an answer before `tasks`.
   - `tasks`: every task of a land, over and over until nothing new opens, then each of these lands again with the same cultivator. The main PC played its own lands until 14:50 on 29 December and went on with ours from Willowmere; we come from the other end: Mirage Sands, Fens, Marsh, Wilds, Isles, Cloudpiercer, Frostpeak, Willowmere. The script reads the table "Lands played in e3" in `Reference/Second-PC-checks.md` before each land and leaves out what the main PC has. **After each land add its line there yourself, at once,** and sync. Allow 25 minutes for a land and sitting; that is reckoned. It takes no pictures. The accounts lie in `unity/out/second-pc/e3/accounts/`: **never delete them.** The second sitting waits by itself until a day of the game has gone by. After each land also copy `unity/out/second-pc/e3/tasks.md` to `Reference/E3-tasks.md` in the notes, whole, and sync.
   - `patches`: the overhaul's patches and the people's. If you have played this part on World-e2, play only `last-strange`, `last-junglevoices` and `last-bytheway` again, and make a `.done` file for each of the others. **Nobody has ever run these.** What each must show, and how to switch it off: `unity/out/second-pc/e3-notes/`. Look first at `doors` (does the view jolt when it turns at a door?), `last-wood` (can the fight and the beast be made out?) and `last-foeplate`. The five `old-` runs MUST each have a FAIL.
   - `more`: the cultivators of `tasks` go on, sittings 3 and 4 and then one for each festival. A tool of the expansion's first gives them the goods, rank and crafts that the tasks ask for, and lets days go by; `tasks.py` calls it by itself. The lines say "(readied)": they prove less than plain play, so keep `plain.json` in the accounts.
   - `mouse`: only when the owner says that nobody uses the PC.
5. The game's window needs no clicks and wants none.
6. If the owner wants to use the PC for a game, stop the script first, then our game. Stop only what you started.
7. **The owner's saves.** These scripts give every start a throwaway save. Never start the game plainly, never touch `AppData/LocalLow/Ascendant Dao`.
8. Results go into `Reference/Second-PC-checks.md` (the notes) under a new heading "E3": one row for each run with its pass and fail lines, then sync the notes. **After each part, and after each land and sitting of `tasks`,** not only at the end. Logs: `unity/out/second-pc/e3/`.
9. A FAIL is played once more alone before it counts, but for `tasks`: there write the FAIL down and go on. A sitting that broke off is played again by itself, from what the one before it left. Copy each FAIL line word for word. To play one again: delete its `.done` and start the part again. Known, and no news:
   - `qi-` runs: the last one or two lines of a land, each after "LOOK could not bring about lair|terror_...". The `gone-` runs prove them: only `generalStands/night` (Battlefield) and `stairBreaker/landing` (Cloudpiercer) fail there.
   - keep: "azureFoothills: the wound is in the save", now and then another land's. Divers' huts: the camera too near for 0.4 s in one room.
   - `tasks`: four order houses (Red Ladle, Vermilion Ink, Sunken Drum, Nightwater) stand in the land and the engine does not know them: a LOOK, not a fault.
   - What the main PC found in World-e2 already: the tables "Faults" in `unity/out/second-pc/e3-notes/SECOND-PLAY.md`. Some of it is mended in World-e3.
   - LOOK lines are for reading, not faults. In `tasks` they say once, at the end, what was never played to its end and why. The line SAVE counts what is done by the save; "the save lost what was done" is a grave fault: write it down at once.
10. Look at the pictures of `patches`, `lands` and `houses` on small sheets, and open full size what looks wrong: things in the air or in the ground, people in walls, holes, pink surfaces, wrong colours, words on words, a black picture. Write down the picture's name and what is wrong. A view behind a post or a tree is no fault of the land. Small jobs go to Sonnet 5.6.
11. Each game waits until 5 GB of memory is free and gives up after two hours, so close big programs first.
12. Frame times from here say nothing about the main PC's. Change no game code, never deploy, push nothing to the game's repo. Never type `python -` in any form.
