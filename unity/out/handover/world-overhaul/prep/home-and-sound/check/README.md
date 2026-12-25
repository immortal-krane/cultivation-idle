# The home hall's check (in the project since E1: Scripts/Game/HomeTour.cs)

`HomeTour.cs` goes to `Assets/Scripts/Game/`; `home-check.patch` is two lines in `SaveCheck.cs`: the mode, and a guard before it. No accessor was needed:
every member used is public or internal to the game's own assembly.

## The save and the run

A save with the Cave Abode open (realm 1, stage 8) and two floor lanterns, a stone bed and a cushion in the Storage Ring:

    node home-save.cjs unity/AscendantDaoSteam/Assets/StreamingAssets/engine/engine.js <an empty account folder>
    AscendantDao.exe -savecheck home -account <that folder> -out <out> [-shots]

The maker never writes over a `slot0.json`. Tried on 25 December: it opened in a fresh engine, lock "", 11 pieces, ring
cushion 1, lantern 2, bed 1, "Your home" offering "Go home". Make a new save for each run.
Without that save in a folder named with `-account` (or with a folder inside the game's own) it says FAIL, writes no save and closes: without `-account` the game opens the player's real cultivators.
After 45 minutes it ends itself with a FAIL. The keys must be the usual ones.

## What each line proves (the numbers are PLAN.md's)

| Line | Proves | No. |
| --- | --- | --- |
| "Go home" not on the list or menu; pressed twice quickly | it stands only on "Your home"; a second Enter within 0.35 s takes nobody (LOOK if the PC was too slow) | 5 |
| "Go home" from a town / slope / pier; out by the door / the menu | into the hall, and back within 0.5 m, each way, from each | 6 |
| refused at home, flying, mounted, in a cave, at work, on a boat, in a fight | that exact reason on screen, and they stay | 7 |
| pressed and then flying / mounted at once | they stay and are told | 7 |
| lantern picked up, set down, stands in the engine's view, drawn, on disk, after coming home again | moving and turning work and last; a save made at home is made where they left from | 8 |
| set down from the ring; put away | ring, own and piece counts, both ways | 8 |
| a piece set in the door; Esc | refused with a reason; nothing moves | 9 |
| bed let go while they stand in it; walks on; out by the door | they are not held | 9 |
| the camera in the doorway and four corners | stays inside the walls | 13 |
| all kinds have a model that stands on the floor | none missing, a block, sunk or floating | 12 |
| TIME lines | longest frame as the hall first comes in; middle frame inside | 15 |
| pictures (`-shots`), LOOK lines | doorway, corners, window by day and night, the kinds in rows | 12, 14 |

"At a boat" and "in a fight" ask `AbodeHome.Go()` itself, not the button: the pages take too long. The lines say so.
"At work", "mounted", "on a boat" and "in a fight" become LOOK when the run cannot set them up.

## Not covered

A controller (11). Quitting at home or with a piece in hand (10). A flight, mount or fight begun while the hall is still
coming in (only on the press's own frame). "Go home" absent before the unlock. A row of pieces walling the door in. Drip
and surf, and the website opening the save (14, `npm run crossplay`). Tallest pieces in the corners and under the lanterns,
by eye (12). Pack size (16). Checks 1 to 4.

The pier is the landing `isleWest`, by its place in `World/Regions/thousandIsles.json`; move it and change `Landing`.
The camera's limits are abode.py's own walls, with nothing to spare; a FAIL names where the camera was.
**Nothing here has been run in the game.** It only compiles.
