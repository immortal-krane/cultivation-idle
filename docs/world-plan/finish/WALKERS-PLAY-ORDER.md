# The walkers: what is played before the switch goes on for everybody

By living-world, 30 December. "The switch" is `TurnsByItself` in `School.cs`: people at the new places walk a few metres at a walk, stand, look about, and go on. 202 ways of people with a name hang on it.

**It cannot go on for everybody in World-e6.** Feet in step (`after-e6-feet-in-step`) and the clear ways (`after-e6-ways-clear`) are for World-e7. World-e6 can prove the rest, with `-turns`. Then World-e7 needs only runs 6 to 10.

## In World-e6, with `-turns`

Nobody in runs 1 to 4 has a way that goes through anything, so every line has to be PASS but "slide", which is known.

| # | What | Run | Good when |
| --- | --- | --- | --- |
| 1 | **A task that wants a walker at an hour.** Qu Jing at the tea garden gives "A batch of your own" from 4 to 8 h only, and is out from 5.5 h | `-only turnsplay -turns -at 5.6 -who emberWastes:leeward:jing`, then by hand at 5.6 h: go up to them **while they walk**, take the task, let them go on, end it, come back | they stop and turn, the task can be taken, they go on afterwards; at 7.9 h it can still be taken, at 8.1 h it says until when |
| 2 | By day: a very short way (6 m) and a child | `-at 10 -who cloudpiercer:porterWithTheStove:kuan,kunlun:woodThatLiesDown:dundun` | all lines |
| 3 | The evening: an old one, and one who keeps a watch | `-at 18.5 -who blackwindMarsh:stubbornHollow:xi,frostpeak:lastchimney:ruolan` | all lines; the watcher goes on looking along the round |
| 4 | Over midnight, with a real sleep | `-at 23.5 -who blackwindMarsh:bloodMoonOutpost:lantern`, then `-again` on the same account | where the hour has them, before and after 0 h |
| 5 | What it costs, where most walk at once (six people) | `-cost -at 10 -who kunlun:unswornHouse:qiao` | under 0.1 ms, 0 garbage |

**Played in World-e6, 31 December: runs 1 to 4, 84 PASS and 1 FAIL.** The FAIL is Porter Kuan's way (run 2), which begins in a scarecrow at one of their stops: a fault of the way and not of the turns, mended in `after-e6-ways-clear`. The ten pictures (runs 1 to 3) were looked at: whoever is spoken to stands still and faces the player, on the way as well as standing, and nobody is in a wall or in the ground. Where the player stands right in front, they hide the other's feet. Run 4 leaves no pictures. By hand the task of run 1 is still to be taken, and run 5 waits for a quiet hour.

## In World-e7

| # | What | Run | Good when |
| --- | --- | --- | --- |
| 6 | All ways, on the lands as built | `node docs/world-plan/finish/ways-clear.mjs` | 0 and 0 wrong |
| 7 | The feet, filmed | `-only feetwalk -shots -turns -who redDust:underArchMarket:duan,emberWastes:throat:ni,kunlun:townSeafoot:pan,soulValley:lampNames:miao` | slide under 0.4 m a second, a foot back 0.78 to 1.1 of the pace; somebody looks at the 12 pictures of each |
| 7b | Run 2 once more, on a day when Kuan is at Starsilver Rest | as run 2 | all lines PASS, the way too |
| 8 | Mended ways | `-only turnsplay -turns -at 10 -who soulValley:lampNames:miao,kunlun:townSeafoot:pan`; `-at 20.5 -who thousandIsles:lashedMarket:qiong,frostpeak:lowthaw:long` | "their way is clear" for three; Sister Qiong stands on the boards (the check will say that they have no way: right) |
| 9 | A task with a mended walker at an hour: Ah Chang gives "Nobody has been here" from 4 to 7 h, and is out from 5.5 h | by hand, as run 1, at `redDust:underArchMarket` | as run 1 |
| 10 | The old way is still there | `-only feetwalk -noturns -who redDust:underArchMarket:duan` | FAIL for walking on the spot, as today |

**Then** set `TurnsByItself` to `true`, build, and play run 1 once more **without** `-turns`. If a run fails, the switch stays off; the clear ways and the feet can go in all the same.

## Not covered by this

- The 284 nameless have their own walk (`Crowd.cs`), which this switch does not touch. Their ways are mended with each land's next build.
- Seen while looking for run 1, not mended: Xu Pan at the False Light Shore gives "Two who want to leave" from 21 to 4 h, and walks only until 21.5 h. If they cannot be asked in the house, the task can be taken for half an hour a day.
