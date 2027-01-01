# The camera in the narrow houses of Red Dust (29 December 2026)

`camera-every-picture.patch`: one line of `FollowCamera.cs` (`Round`). For World-e5. Compiled outside Unity with `rooms-journey` and `pages-despite-camera` (0 errors); not played.

**What World-e4 showed** (`unity/out/e4/rooms-punishment`): 9 of 19 houses `resRichC` fail, the view within 0.9 m of the cultivator for 0.2 to 0.3 s; 0.15 is the most allowed.

**Why.** All 19 have the same room. Eight fail inside it, at the turn from one small side room into the other. A house is built up to a fifth narrower to fit its
plot, and there the jamb is right behind the shoulder as one turns. The view does look past a jamb, but it asked only every 0.06 s, and in a turn that is too late.
The ninth (2302 E, -853 N) is another thing: outside, the wall of the neighbouring house stands close before its door. That one is not mended here.

**The mend.** In a room it asks at every picture. Outside as before, and `-lateview` gives the old way.

**How far this is known.** The walk was worked out again on the kit's own boxes with the camera's own rules, at 16 sizes from 0.8 to 1, mirrored and not (32 walks):
at full size never too near, narrower too near in 22 of 32, at most 0.15 s; with the mend in 6 of 32, at most 0.03 s. The reckoning gives shorter times than the game
measured, so it shows the cause and the direction, not the number. The sizes of the failing houses themselves were not read. In a smaller house (`resCommonF`) it
helps less: 2.4 s in all becomes 1.4 s. What the extra looks cost in frame time is not measured; it is one more look a picture, six more while it is tight.

**To see it:** `-savecheck rooms -from 2533,-1064 -only resRichC -pages -shots`, once more with `-lateview`, which must fail as before.
