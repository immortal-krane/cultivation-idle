# after-e6-walk-by-turns: people at the new places walk at a walk, then stand and look about

For World-e6, **switched off** until it is proven (coordinator, 30 December). Needs `after-e6-feet-film` first. Files: `Core/Watch.cs` (`ByTurns`, `About`), `School.cs` (`Along` only), `unity/Core.Tests/WatchTests.cs`, and a second part of the check. No patch of tonight’s set changes these. **Switch: off by itself. `-turns` puts it on. One word turns it on for everybody: `TurnsByItself = true` in `School.cs`, and then `-noturns` gives back what was.**

**The fault, by reading.** `Along` spreads a way over its whole part of the day: Ah Duan has 5.6 m in 15.5 hours. The walking motion never plays below 0.6 of its own pace, which is 0.75 m a second. So the feet walk and the body creeps. Nothing makes them stand, except you standing within 2.4 m. **201 people have a walk; 200 are slower than their feet**, 114 of the 202 walks below 5 cm a second. All are named; nobody without a name at these places has a walk. Not touched and not at fault by reading: the crowd in the towns, those who walk from town to town, the named of the towns, those indoors and those walking home. They go at 1.15 m a second or more (the old at 0.75), or their feet follow their pace.

| Land | Slow walkers | The slowest | Way | cm a second |
| --- | --- | --- | --- | --- |
| leviathanCoast | 8 | Old Shan, blueFireOnThePines | 4.9 m in 16 h | 0.5 |
| frostpeak | 17 | The man with the umbrella, manWithThePaperUmbrella | 5.1 m in 16 h | 0.5 |
| blackwindMarsh | 17 | Shuang Er, nineShadeLotusWater | 5.0 m in 15 h | 0.6 |
| cloudpiercer | 14 | Porter Kuan, porterWithTheStove | 5.5 m in 16 h | 0.6 |
| redDust | 17 | Ah Duan, underArchMarket | 5.6 m in 15.5 h | 0.6 |
| venomJungle | 17 | Fan Que, loomTrees | 6.3 m in 15.5 h | 0.7 |
| ghostlightFens | 9 | Little Nail, candleCellar | 8.5 m in 16 h | 0.9 |
| emberWastes | 16 | Mei, ashenWanderersFire | 8.4 m in 15.5 h | 0.9 |
| soulValley | 19 | Quick Fei, lastWarmRoom | 8.7 m in 15 h | 1.0 |
| azureFoothills | 10 | A pupil from Willow Staff Hall, witheredBoneGate | 7.2 m in 12 h | 1.0 |
| kunlun | 17 | Little Fang, nightWinch | 9.6 m in 16 h | 1.0 |
| willowmere | 17 | The tall one, thornappleHideout | 10.0 m in 15.5 h | 1.1 |
| southernWilds | 6 | Captain Lou, brokenOathCove | 10.6 m in 15.5 h | 1.1 |
| thousandIsles | 7 | The keeper of the lamp, lampNobodyLit | 14.7 m in 16 h | 1.5 |
| mirageSands | 2 | Six Fingers, diggersCamp | 18.1 m in 18 h | 1.7 |
| fallenBattlefield | 7 | Deng Baihe, houseOfTheNinthWick | 28.0 m in 15.5 h | 3.0 |

**Now.** They go about 3 m at 1.1 m a second, with feet to match, and stand until the hour has them half way to the next stop. Standing, they look ahead, then to one side, seven seconds each. No new motion.

- **The same places at the same hours.** The two ends of the way are kept exactly. Between them nobody is more than 1.6 m from where they were before, but for Carter Long at lowthaw (2.8 m). Dun Yishi’s round keeps its hours, with the changed points of `after-e5-level-ground` as well.
- Those who keep a watch (11) go on looking along their round while they stand, so slipping past them is as hard as it was, but for that metre or so.
- They still stop and turn to you within 2.4 m. Nothing is saved, no word is new, tasks and talk are not touched.
- They mostly stand: about a minute between two walks for the middle one, and up to five minutes for those with the shortest ways. To see them go oftener, their ways would have to be longer in the plans.
- With the day hurried (T held, or a check), a stretch goes by in a blink, as everything else does.
- Cost: a few sums for each drawn person, nothing made anew.

**Tests.** `Core.Tests`, `Turns`: seven ways, whole days a thirtieth of a second at a time: at a walk or standing, never between; where the hour has them; both ends kept. I ran the same sums in another language over all 202 walks: none fails. The C# is not compiled and not run by me.

**To play:** `-only feetwalk -shots -turns`, about four minutes, then again with `-noturns`, which must say FAIL. Look at `lastlands-feetwalk-duan-goes-01` to `-10`: a person walking, one foot planted, then standing. Then one of the long rounds: `-who venomJungle:verdigrisCut:dun`.

The check also asks, of the same person: whether they are in their place when five hours of the day are set one after another (as after sleep); whether they stand where they stood when they are put away and drawn anew in the middle of a walk (as after a save is opened: nothing of a walk is saved, the hour alone says where they are); and whether they stop and look at you when you stand 1.7 m off. Not asked by it: a real sleep, a real save, a talk begun with the key, the frame time of a busy street.

**The limit for the sliding foot (0.45) is a guess until the first run.** The LOOK line "on their way" tells at which pace the foot would not slide at all; the limit, and if need be the pace, are set from that.
