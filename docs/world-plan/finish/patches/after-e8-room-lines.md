# Every thing in a house can be used, also beside a place to work (after World-e8)

By ex-shared, 1 January 2027. Four C# files. No save change, no new words for the player. **Compiled outside Unity against its own libraries, no errors. Not played.**

## The ten "no line comes up before it"

All ten are in the six kinds of room where the game has its own place to work (`Acts.Workplace`): inn and caravanserai, teahouse, refectory, talisman hall, armoury, star hall. Its "work here" took the key from everything within 2.2 m. So a line did come up, but another one, and the thing's own page could not be opened from there. The check was right that something was wrong, and named it badly.

| Mended | How |
|---|---|
| The key | It goes to whichever is nearer, the thing or the place to work. At the desks, the map table, the refectory's range and the teahouse's range, standing at the spot itself works as before. |
| Inn and caravanserai | The stove and the place to cook are the same spot. Now the stove's page comes first: "Cook something", the cookery book, and what the cook makes or needs. **Cooking there is one press more.** |
| Teahouse | The stage's page was told at the cooking range. The stage now has its own model (`storyStage`, in the kit already) at the back wall. |
| The check | It tries the next side where the place to work is nearer, still fails when no side is free, and says who has the key. |

Tried with the real rooms outside Unity: in all seven, every thing has a side where its own line comes up, and every place to work can still be used except the two at the inns, where the stove's page has the cooking. `house-kinds.mjs` with the new table: 1 of 15,450 wrong, `cavern/posts has a row`, and the same one without this patch.

## The rider at resCommonE, 109 W, 35 N

The check, not the house. A yard wall stands before the door with its opening at the side, and the check rode straight at the wall from outside (picture: `unity/out/e8/rooms-capital3/room-rider-stands.png`). It now begins inside the wall where the line to the door is clear, and says so with a LOOK. Whether a beast fits through the yard's opening is not tried.

## cabinC at 821 W

The run, not the house. It stands at 821 W, 655 N and passed the land's room check. Run `rooms-capital5` did not have that tile in. Nothing to mend: play it on its own with

    -only "cabinC at -821 E" -from -821,655

## To play after the build

- `-savecheck rooms -pages` for the seven houses above, and the rider at `resCommonE at -109 E, 35 N`.
- `-savecheck acts`: talismans, armoury, refectory, star hall and the teahouse's stove must still pass.
- Look at the teahouse: whether the stage stands well at the back wall.
