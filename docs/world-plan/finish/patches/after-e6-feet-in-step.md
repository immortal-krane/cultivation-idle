# after-e6-feet-in-step: their feet keep up with the ground

For **World-e7**. Goes after `after-e6-walk-by-turns`; applies on the whole of set-6. Files: `Core/Watch.cs` (`Feet`, `Goes`, `ByTurns` takes the pace), `School.cs` (`Along`, three places), `unity/Core.Tests/WatchTests.cs`, `LastLandsTour.FeetWalk.cs`. Switch: the same as before, `-turns` on and `-noturns` off; still off by itself. **Once this is played and right, `TurnsByItself = true` in `School.cs` turns it on.**

**What was wrong.** The game takes it that the walking motion covers 1.25 m a second. I measured it on the models' own feet (23 figures, 240 moments of a step, toe and heel on the ground). Only the two young ones come to that:

| Figure | Its feet cover, m a second | Goes now at | Motion plays at |
| --- | --- | --- | --- |
| youths | 1.25 | 1.25 | 1.0 |
| townswoman | 1.0 | 1.2 | 1.2 |
| most others | 0.9 | 1.08 | 1.2 |
| children | 0.85 | 1.02 | 1.2 |
| the old, the merchant | 0.81 | 0.97 | 1.2 |

The same sums give 0.69 for the foot under Ah Duan in the pack; the film measured 0.69. So the measure is right, and the motion was too slow for the ground, as the expansion thought. It was not that a lifting foot was counted.

**The limit for the slide: 0.4 m a second, with a second line beside it.** Reckoned the way the check measures: 0.09 to 0.35 where the pace is right, never nought, for the ankle rolls over the foot that stands; 0.43 to 0.69 on the spot. At the old rate it is 0.33 to 0.55 for the grown, which lies too near, so the check also asks that the foot goes back under them at 0.78 to 1.1 of their own pace. It was 0.63 for Duan and 0.72 for Ni; it should be about 0.9.

**The check, mended.**
- The half second from standing to a whole step is not counted.
- The eye goes with them. Pan's and Miao's 0.00 was no pass: they were out of the picture, and a figure nobody sees does not move its feet. Feet that cannot be measured now say FAIL.
- "Drawn anew" is asked with you eight metres off, and only then do you go to them. In the game itself they no longer fall behind while the clock stands still.
- The film of the walk has them in the middle and has twelve pictures.

**To play:** `-only feetwalk -shots -turns` with the same four people; then `-noturns`, which must say FAIL. Expected: Duan 1.08 m a second and Ni 1.2, slide 0.2 to 0.3.

**The yardstick: whoever walks a town street slides just as much.** They go 1.25 m a second with the motion at its own speed: 0.37 to 0.62 by the same sums (townswoman 0.37, townsman 0.53, merchant 0.62), the youths 0.1 to 0.2. The same small table would mend them (`Crowd.cs`, `TownWalkers.cs`, `Household.cs`, `School.Home.cs`), by the motion's speed alone, with nobody going faster or slower. That is a patch of its own; it is not in this one.

Not compiled and not run by me; brackets counted, and tried on the set.
