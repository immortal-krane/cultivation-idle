# What the camera mend costs in a room (30 December 2026)

`look-cost.patch`: for the pack after World-e5. Check code in `RoomTour.cs` and one switch in `FollowCamera.cs` (`seldom`), which only this check sets. A player sees nothing of it. It wants nothing built again. **Not compiled and not played.** It fits on the tip of steam-lore (11ce03cc), and no patch of `set-6.txt` touches the two files.

**To play it:** `-savecheck rooms -from 2533,-1064 -only resRichC -lookcost`, the same account as the camera houses, about two minutes, without `-shots`, `-lateview` or `-straight`. In quiet: nothing else may run on the PC.

**What it does.** It walks into the nearest `resRichC`, to the doorway between the two side rooms, stands there, and the view goes round once in five seconds. vsync and the cap are off. Twenty seconds each:
1. the look at every picture (as in World-e5),
2. the look each 0.06 s (as before the mend; only that is switched),
3. the first again.

**What it writes:** one TIME line in `savecheck-rooms.txt`. First the middle, average and 99th frame of each; then what the mend costs, and by how much the same way differs from itself. Last, one look timed by itself: with room behind, and where it is tight and up to seven more are tried.

**How to read it against 0.1 ms**
- If the same way twice differs by about 0.1 ms or more, the frames decide nothing. The look by itself does.
- The same if the frame waits for the graphics card: then the frames hide what the processor does.
- Use the average beside the middle. A tight look is dearer, and the middle may show only the cheap ones.
- The mend adds a little less than one look a picture: the old way had one each 0.06 s too. The dearest case is the tight look.
- A LOOK line that the view was never tight means the dear part was not measured: the run does not count.
- A FAIL means that it did not get to the doorway, and there is no TIME line then.
