# The camera in the narrow houses, second mend (30 December 2026)

`camera-post-in-room.patch`: `FollowCamera.cs` only (`Clear`, one line of `LateUpdate`). For World-e6, after `look-cost` or without it. Compiled and played on 30 December in a copy of World-e5: see the end.

**What World-e5 showed** (`unity/out/e5/rooms-punishment`): with `camera-every-picture` 9 of 19 houses `resRichC` still fail, 0.2 to 0.3 s; without it 10, 0.2 to 0.4 s.

**What the first mend missed.** The camera steps in past any narrow post that stands right before it, down to 1.1 m from the head. In these houses the short
stub of wall beside each inner doorway counts as such a post. So in the turn between the side rooms the view was pulled in although there was room behind,
and looking past the jamb found the same stub on every side. My first reckoning had left that rule out, which is why it promised too much.

**The mend.** In a room a post no longer brings the view nearer than 1.3 m: there it stays in the picture for a moment. Outside, and with `-lateview`, all is as before.

**How far this is known.** The walk was reckoned again on the kit's own boxes with that rule in, at 25 sizes of the house (0.8 to 1 each way). Too near for more than 0.15 s
on the way in: 11 of 25 before any mend, 13 of 25 with the first alone, **0 of 25 with both**. That fits what the game measured.

In all 388 rooms of the kit that could be reckoned, at 6 sizes each: walks in that are too near 1150 before, 1094 after; the way out 657 s before, 661 s after. The one kind
that loses a little is `shopPoorB` (0.3 s more on the way out, 0.2 s less on the way in, over six walks). Only the comparison counts here: every house was given the same front door.

**What stays.** On the way out they turn round with the front wall right behind them: 15 of 25 sizes, up to 0.4 s, with the mend or without. The tour writes that as a LOOK
("after the way in ... too near for"), not as a FAIL, and it is in the houses that pass too (0.3 to 0.9 s). No small change helps there. And 2302 E, -853 N fails against
the neighbour's wall outside its door: it will fail again.

**To see it:** `-savecheck rooms -from 2533,-1064 -only resRichC`: at most that one house may fail. With `-lateview` about ten must.

**Played** (`unity/out/e5/rooms-same-off`, `-on`, `-post`; the same 19 doors): way in 10 fail, 9 fail, **1 fails**, and that one is 2302 E, -853 N. Way out 14.3 s, 11.3 s, 11.3 s
in all. No pictures were taken: how the post looks in the view is still to be seen in World-e6.
