# after-e5-four-checks: three checks of World-e5 that failed by their own fault

Files: `LastLandsTour.HuntPlayed.cs`, `LastLandsTour.WatchDrum.cs`, `LastLandsTour.DayWalked.cs`. Checks only: nothing a player meets changes, so there is no switch.

| Check | What was wrong | Now |
| --- | --- | --- |
| `huntplayed` | After the king it waited 60 s for something that fights, and none was there. Most likely four rabbits: each beast of the Lower Terraces is a rabbit half of the time, by the website's rule, so one visit in 16. It then said "nothing fell in 150 s", though no fight had begun. | A ground full of shy ones is sent home and let come afresh, up to six times, with a LOOK line. It waits for vitality over 0.95, and says which of these it was: nothing came, driven off again, let go, or not brought down. |
| `watchdrum` | It looked for the tree among the named places. It is a kept site of its land. | Goes to the Wilds first and finds the tree there, as `beasts` does. |
| `daywalked` | The day ran at 14 times while they were at home. Whoever sets out unseen goes a quarter of a second at that rate at once: about 4.5 m, and 4.3 m was measured. At the game's own pace it is about 0.3 m. | 3 times while they are at home: about 1 m. |

**To play:** `-only huntplayed` on a throwaway cultivator, `-only watchdrum`, `-only daywalked`. With `-nodrumlead`, `watchdrum` must say FAIL. The drum has not been checked in any world yet.

**Not mended here: the empty forge at Coldforge (Frostpeak, 2828.5 E 2570.5 N).** `openforge` is right to say FAIL. A solid bamboo fence runs where the smith would stand. It needs a land build of Frostpeak: the fence left out round the smithy, or the smithy moved.

Not compiled and not run. The rabbits are reckoned from the save, the times of the files and the rule; the log does not name the herd.
