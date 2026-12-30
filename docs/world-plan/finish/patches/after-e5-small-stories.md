# The small stories 2 to 39 and the hook for all 84, for the pack after World-e5

`after-e5-small-stories.patch` goes on after the whole World-e5 set (it is cut from the tip with the four patches of that set that touch these
files) and **before** `after-e5-stories-40-84.patch`, which needs its hook. Without that second patch it works alone: the missing half adds nothing.

**COMPILED by prep-code with the whole World-e5 set, its after-e5 patches and the second half as of 8f090dca: 0 errors (game, editor, pack). Not played.** The owner said yes to every line on 29 December 2026: 32 pieces, 118 lines, held letter for letter against the
answers by a script (118 of 118). Nothing is paid, asked for or kept in the save. SAVE_VERSION stays.

| File | What |
| --- | --- |
| `Stories.SmallA.cs` | the 32 pieces, with their small things and people |
| `Stories.Things.cs` | the hook: small things, people, nights and noons, choices |
| `Stories.cs`, `Stories.Book.cs` | the beats use it. The tales of today are the same list under a new name (`First`) |
| `Hunts.cs` | remembers which kind of beast fell last (20) |
| `HouseDeal.cs` | puts the small things' models into the build. What the kit has not got is only listed, as for a house |
| `StoryTour.cs` | plays the new kinds of step. `WAITS`: a model is missing or the owner has to decide. `SHUT`: the other way was chosen |

- **Whole without any new model:** 6, 13, 14, 16, 17, 21, 26, 27 (but its last line), 30, 32, 33, 36, 38.
- **Partly told until its thing stands:** 7, 8, 12, 18, 22, 23, 25, 29, 37, 39. 7 and 8 say nothing at all before then.
- **Shut as a whole until its things stand:** 2, 15, 19, 20, 24, 28, 31, 34, 35.
- **For the owner:** 27's last line says forty steps, and the two marks are 4.7 m apart (about six steps). It is switched off by `waits = true`.
- **For the owner:** 24's line at the belt says that the city road goes left at the old arch. The road runs straight through. That line and the last
  one after it are switched off the same way until the owner has chosen the words.

What to build is in `docs/world-plan/finish/SMALL-STORIES-PROPS.md`, first half. **All of it is built** (30 December, set
`smallstories`, in the notes folder `kit-after-e5`): with that kit in, every piece above opens but the lines that wait for the owner.
Changed after the compile: one height and one facing, of the strokes on the wall in 12.

Runs: `story-check.py <name> <land>`, one land at a time (its reading of the two new files is in the other half's patch). 18, 22, 29 and 39 have
lines before and after the land's terror: play `willowmere`, `blackwindMarsh`, `emberWastes` and `kunlun` once plain and once with `slain`. 19 is a
choice: `willowmere -- -other` plays the other way. The check says itself that a scarecrow fell (20); that a real one counts has to be seen in a hunt.

A story that goes on in other lands is played in one run with `-- -only <names, with commas> -chain`.

Look at: 12's strokes, which must lie flat on the cave's wall; 20's straw, which must lie on the farmhouse's doorstep; 24's worn grass, clear of the arch's foot; 2's nest in the arch, 7's boards on the stair, 23's ledger and 24's hat (heights from paper); 32 and 34's people on snow; 17's student beside the stone.
Not there: the light shake of 28. The game has no shake of the camera, and none was added.
