# after-e5-drum-feet: the drum's check walks through the wood without being pushed

File: `LastLandsTour.WatchDrum.cs`. **Goes after `after-e5-rest-first`, which it needs.** A check only: nothing a player meets changes, so there is no switch.

**What was wrong.** 4.3 s at 14 m a second, the same to a tenth in both runs, with an even pace as well: slow frames were not the cause, as I had reckoned. The check sets the walker down on a straight line through the old wood, sometimes inside a trunk or a bank. Their own feet push them out again within the frame, and the drum takes that push for speed. A metre in a sixtieth of a second is 60 m a second. This is reckoned from the code and fits numbers that never change; it is not proved.

**Now.** The walker's own movement is off on the way. A first round with it on is only told, as proof: how early the drum was, how far they were pushed in one frame, and where. The limit stays at 2 to 4 s.

**To play:** `-only watchdrum`, about 20 s longer.
- About 3.0 s at each speed, and the LOOK line says 4.3 s with a push of some tenths of a metre or more: the cause is proved, and the drum is right.
- Still over 4 s at 14 with no push told: the drum's own reckoning is at fault (`Wonders.cs`, `Comes`).
- With `-nodrumlead` it must still say FAIL.

Not compiled and not run by me.

**Played, 30 December, by the expansion: the cause is proved.** 5 of 5, 3.0 s at every speed with their feet off; with them on still 4.3 s, pushed aside by up to 1.14 m in one frame, 81 m from the tree. The drum was right.
