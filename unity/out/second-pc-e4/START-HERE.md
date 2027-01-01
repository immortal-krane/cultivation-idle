# The second PC checks the one game, pack World-e4

## For the owner
1. Copy this whole folder from the stick to the second PC's own drive as `C:/AscendantDao-second-pc-e4`. It needs about 13 GB free there. Don't run it from the stick. Leave older folders on that PC as they are.
2. Open Claude Code there in `C:/Users/keife/Project/cultivation-idle` and paste:

   > Read START-HERE.md in the folder AscendantDao-second-pc-e4 that I copied to this PC, and do what it says.

3. When it says that the checks are running, tell the session on the main PC.
4. One part (`mouse`) moves the real mouse and wants the PC to itself, best at night. Say when that suits you.

## For the Claude session on the second PC
Prepared 29 December 2026 by lands-13-16 on the main PC. The pack is `World-e4`, made from `steam-lore` (the commit stands in `PACK.txt`): the overhaul and the expansion as one game. This PC only plays checks.

1. If a run of World-e3 is still going here: make a file `STOP` beside its `play.sh`, let the run end, write its results into the notes. What passed its way through `patches` there is left out here by itself.
2. Read the repo's `CLAUDE.md` and the notes' `Reference/Mistakes.md`. Look at `git status` and bring the repo up to date with `git pull --ff-only`. If the only thing in the way is `shared/fixtures/late-game-two-lives.json`, or `unity/out/handover/world-overhaul/ledger/NEXT-PACK-ROWS.md`, or both, that is the last setup's: put just those back with `git checkout -- <file>`. Anything else in the way: stop and tell the owner; discard nothing.
3. `bash setup.sh` in this folder. It must end with READY. WAIT, DAMAGED, OLD or MISSING: do what it says. It lays the scripts, the new engine, the test save and the main PC's eight test cultivators into the repo folder: that is meant; commit nothing in the game's repo. From then on the checks of older packs no longer run right there. Install nothing yourself: name what is missing.
4. In the background, one part after another, in this order: `bash play.sh stops`, `patches`, `tasks`, `uses`, `checks`, `more`, `lands`, `houses`, at night `long` (two hours), in spare time `walks` (over four hours). `bash play.sh list` shows all. Started again it skips what is finished.
   - `stops`: about an hour. The owner's own walk, with what they ask of each stop: first the later stops (`unity/out/handover/world-overhaul/ledger/STOPS-9-16.md`, about 25 minutes), then the earlier ones (`STOPS-A-8.md` beside it, about 35 minutes). Copy its pictures and logs (`unity/out/second-pc/e4/stops-*`, `road-stop-*`, `last-isle*`, `walk-*`) somewhere the main PC can reach, or write into the notes, for each stop, what the pictures show against its points. Only what is seen: whether the owner likes it is the owner's to say.
   - `patches`: the overhaul's patches and the people's. **Nobody has ever run these.** What each must show, and how to switch it off: `unity/out/second-pc/e4-notes/`. Look first at `doors` (does the view jolt when it turns at a door?), `last-wood` (can the fight and the beast be made out?) and `last-foeplate`. Every `old-` run MUST have a FAIL; `old-bouts` in `checks` must say "no place for it" at Cinderforge.
   - `tasks`: the second and third sittings of eight lands: Mirage Sands, Fens, Marsh, Wilds, Isles, Cloudpiercer, Frostpeak, Willowmere. The main PC played their first sittings in World-e3; its cultivators go on here, from `unity/out/second-pc/e4/accounts/<land>-1`. **Never delete that folder.** The main PC plays the other eight lands: leave those alone. First all second sittings (plain play), then all third ones. Before a third sitting a tool of the expansion's gives the goods, rank and crafts that the tasks ask for and lets days go by; `tasks.py` calls it by itself, and the lines say "(readied)": they prove less than plain play. Allow 10 to 35 minutes for a land and sitting. After each land copy `unity/out/second-pc/e4/tasks.md` to `Reference/E4-tasks.md` in the notes, whole, add the land's line to the table "World-e4: who plays what" in `Reference/Second-PC-checks.md`, and sync.
   - `checks`: what nobody has played: World-e3's new checks, the bouts, the pages and ways of `e4-checks.md` in `e4-notes/`. It makes its own throwaway cultivators. `last-promptlook` will FAIL, and rightly: write it down and go on. `last-uses` comes last and takes up to two hours.
   - `more`: sitting 4, then one for each festival.
   - `uses`: everything the pages of a land offer is pressed through, on two visits with at least 21 days of the game between (`uses`, then `uses-again` on the same cultivator). The main PC tried the first visit in Azure Foothills: good. The second visit proves the most, so **never delete `unity/out/second-pc/e4/accounts/<land>-uses` and `<land>-uses-again`**, and keep both `places-uses.txt`. That something lent is late by then is right.
   - `spare`: World-e4's other new checks. The main PC plays them, because mends for World-e5 hang on them. If this PC runs dry, ask in the notes; play only what is handed over there, by name: `ONLY="last-gale storm-stands" bash play.sh spare`.
   - `mouse`: only when the owner says that nobody uses the PC.
5. The game's window needs no clicks and wants none.
6. If the owner wants to use the PC for a game, stop the script first, then our game. Stop only what you started.
7. **The owner's saves.** These scripts give every start a throwaway save. Never start the game plainly, never touch `AppData/LocalLow/Ascendant Dao`.
8. Results go into `Reference/Second-PC-checks.md` (the notes) under the heading "E4": one row for each run with its pass and fail lines, then sync the notes. After each part, and after each land and sitting of `tasks`, not only at the end. Logs: `unity/out/second-pc/e4/`.
9. A FAIL is played once more alone before it counts, but for `tasks`: there write the FAIL down and go on. A sitting that broke off is played again by itself, from what the one before it left. Copy each FAIL line word for word. To play one again: delete its `.done` and start the part again. Known, and no news:
   - `qi-` runs: the last one or two lines of a land, each after "LOOK could not bring about lair|terror_...". The `gone-` runs prove them: only `generalStands/night` (Battlefield) and `stairBreaker/landing` (Cloudpiercer) fail there.
   - keep: "azureFoothills: the wound is in the save", now and then another land's. Divers' huts: the camera too near for 0.4 s in one room.
   - `herd-wilds`: a LOOK or FAIL that no hunter crept up is the game's own fault, known, mended in World-e5.
   - `leviathanCoast:womanWhoFishesWithoutALine`: only the tour sets anybody down on her rock.
   - Four order houses (Red Ladle, Vermilion Ink, Sunken Drum, Nightwater) stand in the land and the engine does not know them: a LOOK, not a fault.
   - What the main PC found before: `unity/out/second-pc/e4-notes/SECOND-PLAY.md`. Some of it is mended in World-e4.
   - LOOK lines are for reading, not faults. In `tasks` they say once, at the end, what was never played to its end and why. The line SAVE counts what is done by the save; "the save lost what was done" is a grave fault: write it down at once.
10. Look at the pictures of `patches`, `checks`, `lands` and `houses` on small sheets, and open full size what looks wrong: things in the air or in the ground, people in walls, holes, pink surfaces, wrong colours, words on words, a black picture. All sixteen lands were built anew, with many more loose stones: do any lie on a road, in a doorway or in the air? Write down the picture's name and what is wrong. A view behind a post or a tree is no fault of the land. Small jobs go to Sonnet 5.6; open every picture yourself that a helper calls wrong or missing.
11. Each game waits until 5 GB of memory is free and gives up after two hours, so close big programs first.
12. Frame times from here say nothing about the main PC's. Change no game code, never deploy, push nothing to the game's repo. Never type `python -` in any form.
