# The second PC checks the expansion's pack World-e2

## For the owner
1. **G2 comes first.** Leave the folder that is on the second PC now until the session there says that G2 is through.
2. Copy this whole folder from the stick to the second PC's own drive **under a new name**, `C:/AscendantDao-second-pc-e2`. It needs about 13 GB free there. Don't run it from the stick.
3. Open Claude Code there in `C:/Users/keife/Project/cultivation-idle` and paste:

   > Read START-HERE.md in the folder AscendantDao-second-pc-e2 that I copied to this PC, and do what it says.

4. When it says that the checks are running, tell the session on the main PC, so that it doesn't play the same ones.
5. One part (`mouse`) moves the real mouse and wants the PC to itself, best at night. Say when that suits you.

## For the Claude session on the second PC
Written 29 December 2026 by lands-13-16 on the main PC. The pack is `World-e2`, made from `steam-lore` ee8d74ca: the overhaul and the expansion as one game, all sixteen lands newly built. This PC only plays checks.

1. **Finish G2 first**, and write its last results under "G2" in `Reference/Second-PC-checks.md`: herd-wilds, herd-dust, birds, next-willow, sizes, roads, long, and `sites -only shelter_willowmere` twice. Read the main PC's two answers of 29 December there: `play.sh` of G2 calls a run NOT FINISHED although it is whole, when the check ends with exit 1.
2. Read the repo's `CLAUDE.md` and the notes' `Reference/Mistakes.md`. Look at `git status` and bring the repo up to date with `git pull --ff-only`. If the only thing in the way is `shared/fixtures/late-game-two-lives.json`, or `unity/out/handover/world-overhaul/ledger/NEXT-PACK-ROWS.md`, or both, that is the last setup's: put just those back with `git checkout -- <file>`. Anything else in the way: stop and tell the owner; discard nothing.
3. Read "E2" in `Reference/Second-PC-checks.md`: `sha256sum World-e2/AscendantDao_Data/StreamingAssets/engine/engine.js` must begin with `2d9197c5`. Then `bash setup.sh` in this folder. It must end with READY. It says WAIT while G2 is not through, and OLD ENGINE if this folder was copied before the engine was mended: then do what it says. It lays the scripts, the new engine and the new test save into the repo folder: that is meant; commit nothing in the game's repo. From then on G2's checks no longer run right there. Install nothing yourself: name what is missing.
4. In the background, one part after another: `bash play.sh first`, then `patches`, `tasks`, `lands`, `houses`, and at night `long` (two hours). `bash play.sh list` shows all. Started again it skips what is finished.
   - `first`: Mirage Sands at 10:00, which the main PC plays too. If it says something else there than here, stop and write that down before going on. Then the two shelters.
   - `patches`: the overhaul's patches and the people's. **Nobody has ever run these.** What each must show, and how to switch it off: `unity/out/second-pc/e2-notes/`. Look first at `doors` (does the view jolt when it turns at a door?), `last-wood` (can the fight and the beast be made out?) and `last-foeplate`. The five `old-` runs MUST each have a FAIL.
   - `tasks`: every task of every land at 21:00. The main PC plays 10:00 first and comes to 21:00 last, from the other end. Before each land look at the last lines of the notes: if the main PC says it has that land at 21:00, make `unity/out/second-pc/e2/play-<land>-21.done` and leave it out.
   - `mouse`: only when the owner says that nobody uses the PC.
5. The game's window needs no clicks and wants none.
6. If the owner wants to use the PC for a game, stop the script first, then our game. Stop only what you started.
7. **The owner's saves.** These scripts give every start a throwaway save. Never start the game plainly, never touch `AppData/LocalLow/Ascendant Dao`.
8. Results go into `Reference/Second-PC-checks.md` (the notes) under a new heading "E2": one row for each run with its pass and fail lines, then sync the notes. **After each part, and after each land of `tasks`,** not only at the end. Logs: `unity/out/second-pc/e2/`.
9. A FAIL is played once more alone before it counts. Copy each FAIL line word for word. To play one again: delete its `.done` and start the part again. Known, and no news:
   - `qi-` runs: the last one or two lines of a land, each after "LOOK could not bring about lair|terror_...". The `gone-` runs prove them: only `generalStands/night` (Battlefield) and `stairBreaker/landing` (Cloudpiercer) fail there.
   - keep: "azureFoothills: the wound is in the save", now and then another land's. Divers' huts: the camera too near for 0.4 s in one room.
   - `tasks`: four order houses (Red Ladle, Vermilion Ink, Sunken Drum, Nightwater) stand in the land and the engine does not know them: a LOOK, not a fault.
   - What the main PC found in this pack already: the table "Faults" in `unity/out/second-pc/e2-notes/SECOND-PLAY.md`.
   - LOOK lines are for reading, not faults. In `tasks` they name what wants goods, a certain day or a right guess.
10. Look at the pictures of `patches`, `tasks` and `sites` on small sheets, and open full size what looks wrong: things in the air or in the ground, people in walls, holes, pink surfaces, wrong colours, words on words, a black picture. Write down the picture's name and what is wrong. A view behind a post or a tree is no fault of the land. Small jobs go to Sonnet 5.6.
11. Each game waits until 5 GB of memory is free and gives up after two hours, so close big programs first.
12. Frame times from here say nothing about the main PC's. Change no game code, never deploy, push nothing to the game's repo. Never type `python -` in any form.
