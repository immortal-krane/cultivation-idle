# after-e6-ways-clear: nobody at the new places walks through a wall, a stair or a tree

By living-world, 30 December, for World-e7, after `after-e6-feet-in-step`. Nothing in the save, no new words, no new models. **No land has to be built for the people with a name.** The nameless get theirs when their land is next built.

## What was wrong

All 486 ways were walked on paper through the lands as they are built on this PC: ground, walls, stairs, floors, fences, trees, stones and water.

| | Ways | Wrong before | Wrong now | Led round | Shorter | Stand now |
| --- | --- | --- | --- | --- | --- | --- |
| People with a name | 202 | 54 | 0 | 44 | 2 | 11 |
| People without | 284 | 102 | 0 | 91 | 15 | 14 |

- The last three columns are more than the wrong ones: 3 with a name and 18 without only sank into low steps, and were led round those too.
- The number was told as 201 before. It is 202 with a name, and **284 more without**, which nobody had counted. Those are laid by the land's build and drawn by the crowd (`Crowd.cs`), so the walking switch does not touch them, but they go through the same things.
- The faults are there today, with the switch off as well.
- **Second making, 30 December, evening.** The first one let feet sink into steps and boards lower than 0.45 m, as ex-lands-1 found (`after-e5-miao-way.md`). Now people with a name step up on them, and the check looks for it. Miao is left out: `after-e5-miao-way` in set 6 has done it. No other way begins in a stair of an Open hall and goes through it: eight with a name still begin on a low step, 0.13 to 0.30 m, and one on a board, and stand on it now.
- **Third, 31 December, on World-e6's lands as built:** one more was wrong there, a townsman without a name (11) in the Moth Market, through the awning of the tea stall at 6248.1/-5958.8. Led round it: 17.5 m to 17.7 m. They walk so once the Venom Jungle is built with this. The tables below are of 30 December and do not have them.
- **Fourth, 31 December: places that move.** Run 2 of the walkers in World-e6 said that Porter Kuan's way goes "through scarecrow of Plants at 0.0/0.0". It is right: Unity gives 0/0 for what one stands in already. Kuan was at Starsilver Rest that day, and there the way begins in the scarecrow of a millet field. Neither the layout nor this check had looked at a place's stops. Now the check walks every way at every stop, round the tents and carts that are put out there too. It found **3 with a name and 8 without**, wrong at some stop:

  | Who | Where | Now, clear at every stop |
  | --- | --- | --- |
  | Porter Kuan | The Porter with the Stove, stop `silver` | round, 5.5 → 9.7 m |
  | Su Rina | Tents of the Long Grass, all stops: through tents and trees | round, 40 → 45 m |
  | Xiao Shuo (part 2 of the day) | The Walking Medicine Cart, `saltvine` and `ropewater`: a fence, a palm | stands at 3615.13/-6598.89 of the plan |
  | four without a name | The Ashen Wanderers' Fire, `river` and `ridge` | round |
  | four without a name | Tents of the Long Grass | round; one of 20 m goes round the whole camp now, 143 m |

  The nameless of a place that moves go along with it and are of `School.cs`, not of the crowd. So the game's list has them as well (no person in the row), and they need no land build. Two who stood in a tree at one stop (Tents of the Long Grass, crowd 10 and 16) stand 0.5 and 0.75 m beside it once the Southern Wilds are built.
- A person walked at the height of the ground, or of a floor less than 0.45 m above it (`School.Level`). That is why Miao went through the stair and not over it. Whoever has a name now steps up on a floor, a step or a board of 0.04 to 0.44 m. What is higher they go round, and also benches, fires and troughs.

## What the patch does

| File | What |
| --- | --- |
| `shared/world/spots/*.json` (16) | the mended ways, for the lands' next builds. Only those lines change |
| `Resources/WaysMended.txt` | the 60 with a name again, and ten nameless of places that move (8 rows: two pairs share a way), for the game to use at once |
| `School.Ways.cs` (new), one line in `School.cs` (`Read`) | lays them over a plan that still has the old way (as many points and as long). A land built anew has the right way already, and is left alone |
| `School.cs` (`Along`), `UnderFoot` and `Tread` in `School.Ways.cs` | up on low floors, smoothly. One more ray a picture for each walker who is drawn and has only ground under them |
| `src/steam/mapShipped.ts` | five places' marks on the map, made by `node scripts/ship-map.mjs`; the engine has to be built for it |
| `src/steam/checks/ways.test.ts` | the list and the plans say the same; no mended way is taken for an old one |

**Switch:** `-noways` leaves everybody on the land's own way and on the ground, as before.

## The test over all ways

```
node docs/world-plan/finish/ways-clear.mjs
```

Twelve seconds, no Unity, two files read by it (`ways-clear.mjs`, `solids.mjs`). It ends with 1 while anything is wrong. Before the patch: 54 and 102 wrong. After: 0 and 0, and 16 of the nameless go through a low step for a moment (the crowd's walk has no stepping up): told, not counted as wrong. **Run it after every land build**: it reads the land as built, and a tree may have moved. The Venom Jungle and Red Dust are built anew with set 6. For those two, and for any other land built since 30 December 04:30, it has to run again before this patch goes in (`--spots <folder>` reads mended plans from elsewhere). If something is wrong then:

```
node docs/world-plan/finish/ways-mend.mjs --out shared/world/spots --table unity/AscendantDaoSteam/Assets/Resources/WaysMended.txt
```

Then `node scripts/ship-map.mjs`, or a case of `mapMarks.test.ts` fails (found by prep-code). The table is written whole, from what is still wrong in the plans it reads. So start from the plans **without** this patch, and never run it on mended ones. If `scripts/spots-layout.py` writes a land anew, the mended ways there are lost and this has to run again.

## Proven, and not

- **Measured on World-e6's lands (31 December):** 191 ways with a name, 0 wrong; 270 without, 0 wrong; 16 in low steps. The same 46 cases pass again, and `ship-map.mjs` changes nothing.
- **Measured:** both runs of the check above, on set 6 with `after-e6-feet-in-step` and this. On the old plans it finds what the film showed: Miao in the hall's stair, Pan at the fence at 9068/644.
- **Run, in a copy with set 6:** `ways`, `mapMarks`, `laid`, `standing` and `lampNamesWay`: all 46 cases pass. The patch goes on after all of set 6 with `after-e6-feet-in-step`.
- **Compiled by prep-code** (efbe3a81, 0 errors; `Under` became `UnderFoot`). **Since then one line of C# has changed** (`Mend` in `School.Ways.cs`: the nameless are looked up too), so it has to be compiled again. **Not played, not seen.**
- **Not in the reckoning:** other people, carts and stalls that are put out while the game runs, and things that come and go.
- Water counts from half a metre deep, a slope from 45.5 degrees (the game finds no floor on steeper ground). Up to that, some still go uphill steeply.
- A mended way is often longer, so its person walks more often between two stops. The hours are the same, and so are the ends, but for the shorter ones (an end that lay in something moved by 3 m at most). A way of two points only used to end at its far end; a mended one comes back.

## Found by the way, not mended here

Read and measured on paper, not seen in the game. Both need a land built, so they are for after Thursday.

- **The Eel Lantern Market stands on the bed of the lake at three of its four stops** (`stakes`, `landing`, `boot`). Its boards are built at `eelgrass` only. The other stops get 20 boats and 4 lanterns, and the people stand and walk between the boats, where the game finds nothing under them but the bed, 1.7 to 2.4 m under water. They need boards at each stop, and `up` for the people. The check leaves these three stops out.
- **The camp of the Tents of the Long Grass is put up in the wood.** At its four stops 13, 23, 22 and 22 of 35 pieces have a trunk through them. The tents need other sites, or the trees taken out when the land is built. One without a name (crowd 5) works at a rail that lies in a giant tree at `rings`: left as they are.
- Porter Kuan camps in a fenced millet field at Starsilver Rest. It does no harm, but looks odd.

## Look at

0. Porter Kuan at Starsilver Rest (`-only turnsplay -turns -at 10 -who cloudpiercer:porterWithTheStove:kuan`, on a day when they are there): "their way … is clear" was NOT, has to be PASS.
1. The voice under the awning, Eel Lantern Market (`blackwindMarsh:eelLanternMarket:news`), at 21 h: walks on the boards, not in them, and does not hop.
2. Pan, Seafoot, at 10 h: `-only turnsplay -who kunlun:townSeafoot:pan -turns`: "their way … is clear" was NOT, has to be PASS.
3. Sister Qiong, Lashed Market, after 20 h: stands on the boards, not in them (`up` 1.37).
4. Carter Long, Lowthaw, after 16 h: went through a barn, two houses and two wood piles. The longest mended way.

## People with a name, worst first

| Who | Where | Goes (worst first) | At | Now |
| --- | --- | --- | --- | --- |
| Bao San | redDust, fordkeepersRest | waist-deep in Walls between floors 4.0 m; through Walls between floors 1.3 m; over a drop steeper than 45° 1.0 m | 3837.3/-2229.8 | round, 28 → 51 m |
| The elder whose week it is (part 2 of the day) | blackwindMarsh, novicesStilts | waist-deep in boardwalkOpen 3.0 m; waist-deep in stiltHouseBOpen 2.0 m; through boardwalkOpen 5.3 m | -2842.8/-3108.3 | round, 45 → 47 m |
| Carter Long | frostpeak, lowthaw | waist-deep in hmFrostBarn 2.8 m; waist-deep in woodPile 1.5 m; through hmFrostCottageOpen 4.5 m | 3932.6/663.5 | round, 346 → 363 m |
| Lei Xiaohu | venomJungle, beastCamp | waist-deep in stiltHouseAOpen 2.0 m; through a tree, jungleGiant 4.5 m; through stiltHouseAOpen 0.3 m | 4435.7/-5029.9 | stands at 4486.93/-5073.62 |
| Deng Suyun | soulValley, wickhouse | waist-deep in herbTank 2.0 m; waist-deep in stoneBench 0.3 m; through herbTank 0.3 m | -2234.8/1504.5 | round, 19 → 37 m |
| Ah Chang | redDust, underArchMarket | waist-deep in Street props 2.0 m; through Street props 2.5 m | 999.8/-1891.3 | round, 100 → 101 m |
| Carter Pan Long | kunlun, townSeafoot | waist-deep in Fence 103 1.0 m; through Fence 103 1.5 m | 9068.3/643.8 | round, 96 → 184 m |
| Old Shao (part 2 of the day) | cloudpiercer, stillrainMonastery | waist-deep in summitHallOpen 1.8 m; through summitHallOpen 0.5 m; feet in the low steps of summitHallOpen 1.8 m | 9667.6/3110.3 | round, 106 → 107 m |
| Hou Xiulan | kunlun, wellDiggersHouse | waist-deep in woodPile 1.0 m; through woodPile 0.5 m; through hmKunlunHouseAOpen 0.5 m | 7346.5/193.7 | round, 37 → 38 m |
| Zhao Mu | willowmere, heronwatch | waist-deep in stiltHouseBOpen 1.0 m; through stiltHouseBOpen 0.3 m | -3473.7/-133.3 | round, 12 → 49 m |
| Scholar Meng (part 2 of the day) | blackwindMarsh, dryBoot | waist-deep in stiltHouseAOpen 1.0 m; through stiltHouseAOpen 0.3 m; feet in the low steps of stiltHouseAOpen 1.0 m | -60/-4594.5 | round, 8 → 16 m |
| Oil-bearer Yun Fu | soulValley, lampHead | waist-deep in lampCouncil 0.8 m; waist-deep in sectHallSideOpen 0.5 m; through Walls between floors 1.3 m | -3418.6/2742.8 | stands at -3422.11/2752.92 |
| Locksmith Suo Jiang | blackwindMarsh, moonInner | waist-deep in woodenArmsRack 0.5 m; through boardwalk 3.0 m; through boardwalkLamp 2.5 m | -2330.9/-3486 | stands at -2369.25/-3521.5 |
| Sister Kong (part 2 of the day) | emberWastes, warmSnowHermitage | waist-deep in cliffHermitageOpen 0.5 m; through cliffHermitageOpen 0.3 m; over a drop steeper than 45° 5.5 m | 6869.5/-20.5 | shorter, 78 → 46 m |
| Man Sanjie | ghostlightFens, eelward | waist-deep in stiltHouseAOpen 0.8 m; through Colliders 1.5 m | -1414.1/-5578.1 | round, 12 → 69 m |
| Smith Guo | frostpeak, threeBlanketHouse | waist-deep in woodPile 0.5 m; through woodPile 0.3 m | 468.2/1834 | round, 23 → 42 m |
| Tester Ji An | emberWastes, pillTesting | waist-deep in sectHallSideOpen 0.5 m; through sectHallSideOpen 0.3 m | 6537.4/-1730.9 | round, 96 → 190 m |
| The cook | redDust, honestThieves | waist-deep in hitchRail 0.3 m; through hitchRail 0.8 m | 4177.7/-1405.7 | round, 29 → 48 m |
| Zhou the carpenter | leviathanCoast, driftrow | waist-deep in boardwalk 0.3 m; through boardwalk 0.5 m | 9494.1/1479.3 | round, 32 → 51 m |
| Little Pi | leviathanCoast, driftrow | waist-deep in boardwalk 0.3 m; through boardwalk 0.5 m | 9494.2/1480 | round, 50 → 87 m |
| Hou | emberWastes, emberVents | waist-deep in alchemyFurnace 0.3 m; jumps 0.5 m; over a drop steeper than 45° 1.8 m | 5082.3/-208.5 | round, 47 → 47 m |
| Librarian Cao Zhihui | soulValley, starLibrary | waist-deep in scriptureTowerOpen 0.3 m; through scriptureTowerOpen 0.5 m | -1893.3/2899 | round, 103 → 106 m |
| Novice Dengdeng | frostpeak, thunderCells | waist-deep in sectHallSideOpen 0.3 m; through sectHallSideOpen 0.5 m | 3906.3/2495.9 | round, 90 → 178 m |
| Sister Qiong | thousandIsles, lashedMarket | through boardwalk 27.8 m; through boardwalkLamp 4.3 m; in water 16.8 m | 10211.4/-2489.6 | stands at 10192/-2516 |
| Hu Yanzi | venomJungle, beastTrack | through a tree, jungleGiant 7.3 m; jumps 0.8 m; over a drop steeper than 45° 12.0 m | 4407/-5285.9 | stands at 4363.7/-5292.7 |
| Doctor Kang Lian | venomJungle, beastTrack | through a tree, jungleGiant 7.3 m; through a tree, banyan 2.5 m; jumps 0.3 m | 4413.2/-5274.2 | round, 183 → 202 m |
| Xiao Jie | blackwindMarsh, moonPiles | through boardwalkRed 5.5 m; through stiltHouseAOpen 1.5 m; through postLanternRed 0.5 m | -2745/-3277.5 | shorter, 105 → 17 m |
| Lin Que | emberWastes, ashCraneRookery | through craneNestLedge 4.3 m | 6923.3/-706.1 | round, 12 → 26 m |
| Shao Dagu | venomJungle, beastGate | through a tree, jungleGiant 3.5 m; through a tree, roundLeaf 1.5 m | 4640.1/-4876.6 | round, 69 → 125 m |
| Auntie Sui | venomJungle, ropewater | through a tree, datePalm 2.0 m; feet in the low steps of hmJungleLongHouseOpen 0.3 m | 3102.2/-4994.1 | round, 92 → 95 m |
| Six Fingers | mirageSands, diggersCamp | through Walls between floors 1.5 m; jumps 0.5 m; over a drop steeper than 45° 1.0 m | 7498.9/-2710.1 | stands at 7502/-2712 |
| Six Fingers (part 2 of the day) | mirageSands, diggersCamp | through Walls between floors 1.5 m; jumps 0.5 m; over a drop steeper than 45° 1.0 m | 7498.9/-2710.1 | stands at 7500.04/-2711.61 |
| Kang | leviathanCoast, standingWater | through a tree, huangshanPine 1.3 m; through wayMark 0.5 m | 10680.2/2028.3 | round, 49 → 84 m |
| Sun (part 2 of the day) | leviathanCoast, standingWater | through a tree, huangshanPine 1.3 m; through wayMark 0.5 m | 10680.2/2028.3 | round, 49 → 84 m |
| Pang | leviathanCoast, standingWater | through a tree, huangshanPine 1.3 m; through wayMark 0.5 m | 10680.2/2028.3 | round, 49 → 84 m |
| Little Ting (part 2 of the day) | leviathanCoast, standingWater | through a tree, huangshanPine 1.3 m; through wayMark 0.5 m | 10680.2/2028.3 | round, 49 → 84 m |
| Shuisheng (part 2 of the day) | emberWastes, twinBasinBaths | through Walls between floors 1.0 m; jumps 0.8 m; over a drop steeper than 45° 2.0 m | 5406.1/258.9 | stands at 5415.66/258.85 |
| Shi Da | redDust, lastCoolWell | through signPostGourd 1.0 m; through wtDustHallOpen 0.3 m | 5077.7/-1428.7 | round, 55 → 58 m |
| Xun | thousandIsles, schoolOfNineSails | through a tree, roundLeaf 1.0 m | 10079.2/-1444.6 | round, 43 → 73 m |
| Qin Erniang | redDust, orderColdKiln | through brickStack 0.8 m | 2345.3/-2091.4 | round, 30 → 46 m |
| Deng Baihe | fallenBattlefield, houseOfTheNinthWick | through hmFensHallOpen 0.8 m | 609.1/-5852.1 | round, 28 → 29 m |
| Tong Dali | willowmere, ninePaddleLanding | through wtReedCottageOpen 0.8 m | -3598.7/-2174.5 | round, 28 → 30 m |
| Rope Master Cao | cloudpiercer, undercliff | through goodsPylon 0.3 m | 7709.5/1613.1 | round, 69 → 134 m |
| Mistress Ruan Cheng | emberWastes, pillGate | through postLanternRed 0.3 m | 6185.5/-1695.1 | round, 60 → 69 m |
| Bearer Shen Mo | fallenBattlefield, orderOfTheLevelGrave | through hmFieldLongHouseOpen 0.3 m | 2907/-3191 | round, 206 → 208 m |
| A trader with a scarf (part 2 of the day) | willowmere, ninePaddleLanding | through wtLoftHouseOpen 0.3 m | -3668.4/-2205.4 | round, 43 → 45 m |
| Oath Clerk Yan Shi | blackwindMarsh, moonIsland | in water 16.3 m; jumps 0.5 m; over a drop steeper than 45° 8.8 m | -2481/-3275.9 | stands at -2492.08/-3272 |
| Qu Lan (part 2 of the day) | cloudpiercer, quSilkCourt | jumps 0.8 m; over a drop steeper than 45° 2.5 m | 10267.9/3001.9 | round, 90 → 131 m |
| Dong | frostpeak, kiteJump | jumps 0.3 m; over a drop steeper than 45° 1.8 m | 2303.6/2299.6 | round, 24 → 79 m |
| He Zhong (part 2 of the day) | venomJungle, lastDryBed | jumps 1.0 m; over a drop steeper than 45° 14.8 m | 5152.4/-4459.2 | stands at 5151.79/-4463.98 |
| Porter Hao Geng | soulValley, lampRoad | jumps 0.5 m; over a drop steeper than 45° 5.3 m | -3203.5/2235.3 | stands at -3179/2159.05 |
| Shao Banye | ghostlightFens, marketOfTheSnuffedLamp | jumps 0.3 m; over a drop steeper than 45° 2.8 m; feet in the low steps of boardwalkOpen 0.5 m | -2777.9/-5962 | round, 22 → 125 m |
| Qu Min (part 2 of the day) | cloudpiercer, quSilkCourt | over a drop steeper than 45° 3.0 m | 10264.9/2984 | round, 67 → 67 m |
| Mrs Yin | redDust, fordkeepersRest | over a drop steeper than 45° 0.5 m; feet in the low steps of boardwalkOpen 0.5 m; feet in the low steps of wtDustCottageOpen 0.3 m | 3828/-2251.2 | round, 56 → 60 m |
| Madam Qiao Yan | ghostlightFens, studyOnElevenPosts | feet in the low steps of boardwalkOpen 2.8 m | -3154.9/-4540.4 | round, 16 → 19 m |
| Goudan (part 2 of the day) | kunlun, woodThatLiesDown | feet in the low steps of flatPineB 0.5 m | 6037/1026.5 | round, 76 → 76 m |
| Ayu (part 2 of the day) | thousandIsles, houseOfTheQuietOar | feet in the low steps of hmIslesHouseAOpen 0.3 m | 8236.4/-1524.8 | round, 26 → 26 m |

## People without a name, by place, worst first

| Place | Ways | The worst of them | At | Led round | Shorter | Stand |
| --- | --- | --- | --- | --- | --- | --- |
| redDust, twinRopes | 11 | waist-deep in Walls between floors 5.5 m; waist-deep in Street props 2.5 m; waist-deep in waysideShrine 1.0 m | 3588.9/375.8 | 4 | 6 | 1 |
| venomJungle, ninthJarHouse | 3 | waist-deep in Walls between floors 5.5 m; through Walls between floors 0.8 m; through hmJungleDeepHouseOpen 0.3 m | 5640.5/-6166.2 | 2 | 1 | 0 |
| frostpeak, hollowOfTheXiong | 1 | waist-deep in Street props 5.5 m; through Street props 0.8 m; through hmFrostHallOpen 0.5 m | 2823.3/2210.5 | 0 | 0 | 1 |
| thousandIsles, keelrest | 4 | waist-deep in woodPile 4.5 m; waist-deep in Street props 2.8 m; through woodPile 0.5 m | 7901.4/-1067.7 | 3 | 0 | 1 |
| frostpeak, lowthaw | 2 | waist-deep in hmFrostBarn 2.8 m; waist-deep in woodPile 1.5 m; through hmFrostCottageOpen 4.5 m | 3932.6/663.5 | 2 | 0 | 0 |
| willowmere, heronwatch | 4 | waist-deep in stiltHouseBOpen 3.0 m; through stiltHouseBOpen 2.3 m; through stiltHouseAOpen 1.8 m | -3479.9/-112.6 | 1 | 1 | 2 |
| redDust, ironAbacusHall | 3 | waist-deep in stoneLantern 2.5 m; waist-deep in Street props 2.8 m; through stoneLantern 1.0 m | 2694.4/-605.9 | 3 | 0 | 0 |
| leviathanCoast, driftrow | 3 | waist-deep in Street props 2.5 m; through woodPile 0.5 m; through Street props 0.5 m | 9479.2/1471.1 | 3 | 0 | 0 |
| mirageSands, redAwningPeople | 1 | waist-deep in Street props 2.0 m; waist-deep in caravanBanners 1.5 m; through Street props 1.0 m | 4915.2/-3533.7 | 1 | 0 | 0 |
| soulValley, houseOfDou | 2 | waist-deep in Street props 2.5 m | -1719.1/315.9 | 2 | 0 | 0 |
| venomJungle, ropewater | 4 | waist-deep in hmJungleHouseAOpen 2.5 m; through hmJungleHouseAOpen 12.8 m; through a tree, banyan 8.5 m | 3027.9/-5029.2 | 0 | 4 | 0 |
| fallenBattlefield, quarrelsEndFord | 4 | waist-deep in hmFieldHouseAOpen 3.0 m; through hmFieldShopLowOpen 5.3 m; through hmFieldHouseAOpen 1.5 m | 3748.9/-2475.6 | 3 | 1 | 0 |
| blackwindMarsh, coldRow | 2 | waist-deep in hmFensCottageOpen 2.3 m; through caveDen 24.3 m; through hmFensCottageOpen 8.3 m | -4224.6/-4288 | 2 | 0 | 0 |
| redDust, underArchMarket | 1 | waist-deep in Street props 2.0 m; through Street props 2.5 m | 999.8/-1891.3 | 1 | 0 | 0 |
| ghostlightFens, conventOfWrittenNames | 1 | waist-deep in stoneLantern 1.0 m; through stoneLantern 0.8 m; through hmFensHallOpen 0.5 m | -4204.6/-5841.6 | 1 | 0 | 0 |
| ghostlightFens, dryFoot | 1 | waist-deep in stiltHouseAOpen 1.0 m; through stiltHouseAOpen 0.3 m; feet in the low steps of hmFensShopLowOpen 0.8 m | -1607/-5109.6 | 1 | 0 | 0 |
| redDust, fordkeepersRest | 1 | waist-deep in boardwalkOpen 1.0 m; waist-deep in wtDustCottageOpen 0.5 m; waist-deep in Colliders 0.3 m | 3802.8/-2263.5 | 0 | 1 | 0 |
| thousandIsles, schoolOfNineSails | 8 | waist-deep in stoneLantern 0.5 m; through stoneLantern 0.5 m | 10062.7/-1375.8 | 8 | 0 | 0 |
| frostpeak, threeBlanketHouse | 1 | waist-deep in woodPile 0.5 m; through woodPile 0.3 m | 468.2/1834 | 1 | 0 | 0 |
| emberWastes, orderRedLadle | 1 | waist-deep in Street props 0.8 m; through Street props 0.3 m; through the low Street props 0.8 m | 5633.2/-1417.8 | 1 | 0 | 0 |
| venomJungle, mothMarket | 1 | waist-deep in Street props 0.5 m; through Street props 0.3 m; through the low Street props 0.5 m | 6255.1/-5956.9 | 1 | 0 | 0 |
| fallenBattlefield, pickersRow | 2 | waist-deep in Street props 0.3 m; through Street props 0.8 m | 400.8/-2806.5 | 2 | 0 | 0 |
| ghostlightFens, eelward | 1 | waist-deep in stiltHouseAOpen 0.3 m; through stiltHouseBOpen 1.0 m; through stiltHouseAOpen 0.5 m | -1430/-5585.9 | 1 | 0 | 0 |
| cloudpiercer, quSilkCourt | 1 | waist-deep in hmCloudLongHouseOpen 0.5 m; through hmCloudLongHouseOpen 0.5 m; feet in the low steps of hmCloudLongHouseOpen 0.5 m | 10269.3/2956.2 | 1 | 0 | 0 |
| ghostlightFens, orderSunkenDrum | 1 | waist-deep in stiltHouseAOpen 0.3 m; through stiltHouseAOpen 0.3 m; feet in the low steps of stiltHouseAOpen 3.5 m | -2121.3/-6147.3 | 1 | 0 | 0 |
| fallenBattlefield, houseOfTheNinthWick | 2 | waist-deep in hmFensHallOpen 0.3 m; through hmFensHallOpen 0.5 m; feet in the low steps of hmFensHallOpen 0.3 m | 634.2/-5839.7 | 2 | 0 | 0 |
| thousandIsles, lashedMarket | 3 | through boardwalk 27.8 m; through boardwalkLamp 4.3 m; in water 16.8 m | 10211.4/-2489.6 | 0 | 0 | 3 |
| willowmere, ninePaddleLanding | 8 | through a tree, roundLeafTall 7.0 m; through a tree, twisted 2.8 m; through a tree, willow 2.0 m | -3602.5/-2215.2 | 7 | 0 | 1 |
| venomJungle, leechDoctorsOfTanglehouse | 2 | through a tree, banyan 3.8 m; jumps 0.3 m; over a drop steeper than 45° 4.0 m | 7438.5/-5623.2 | 2 | 0 | 0 |
| southernWilds, brokenOathCove | 3 | through hmWildsCottageOpen 2.0 m; feet in the low steps of hmWildsCottageOpen 5.0 m | 8437.8/-6744.5 | 3 | 0 | 0 |
| mirageSands, diggersCamp | 4 | through Walls between floors 1.5 m; jumps 0.5 m; over a drop steeper than 45° 1.0 m | 7498.9/-2710.1 | 1 | 0 | 3 |
| southernWilds, hallOfSharedBreath | 4 | through Walls between floors 1.5 m | 8732/-5828.4 | 3 | 1 | 0 |
| cloudpiercer, undercliff | 5 | through a tree, huangshanPine 1.5 m; feet in the low steps of hmKunlunHouseAOpen 0.5 m | 7751.8/1630.3 | 5 | 0 | 0 |
| redDust, lastCoolWell | 2 | through signPostGourd 1.0 m; through wtDustHallOpen 0.3 m; feet in the low steps of wtDustShopLowOpen 13.0 m | 5077.7/-1428.7 | 2 | 0 | 0 |
| soulValley, needleLadder | 1 | through nature/rock3 1.0 m; over a drop steeper than 45° 0.5 m | -1504/1571.8 | 1 | 0 | 0 |
| kunlun, orderStoneOx | 1 | through compoundGate 1.3 m | 5849.7/898.3 | 1 | 0 | 0 |
| cloudpiercer, lowcloudLanding | 1 | through hmCloudHallOpen 1.3 m | 11066.9/2641.4 | 1 | 0 | 0 |
| azureFoothills, orderLongBench | 1 | through a tree, greenPineDark 0.8 m | 916.4/211 | 1 | 0 | 0 |
| redDust, orderColdKiln | 1 | through brickStack 0.8 m | 2345.3/-2091.4 | 1 | 0 | 0 |
| ghostlightFens, whitepan | 1 | through hmFensHallOpen 1.0 m | 270.9/-5681.9 | 1 | 0 | 0 |
| venomJungle, lastDryBed | 1 | through hmJungleHallOpen 0.8 m; jumps 0.5 m; over a drop steeper than 45° 1.8 m | 5159.9/-4465.2 | 1 | 0 | 0 |
| fallenBattlefield, orderOfTheLevelGrave | 3 | through Walls between floors 0.5 m; jumps 0.5 m; over a drop steeper than 45° 2.3 m | 2935.7/-3191.9 | 3 | 0 | 0 |
| thousandIsles, houseOfTheQuietOar | 1 | through namedOars 0.5 m | 8257.8/-1566.4 | 1 | 0 | 0 |
| redDust, honestThieves | 1 | through woodPile 0.3 m | 4179/-1397.1 | 1 | 0 | 0 |
| frostpeak, courtOfTheKangFamily | 2 | through resRichAOpen 0.3 m; feet in the low steps of resRichAOpen 4.5 m | 1983.4/1312.1 | 2 | 0 | 0 |
| redDust, dustwheelCircle | 2 | jumps 1.0 m; over a drop steeper than 45° 3.8 m | 2076.6/-359 | 0 | 0 | 2 |
| ghostlightFens, marketOfTheSnuffedLamp | 1 | jumps 0.3 m; over a drop steeper than 45° 4.3 m; feet in the low steps of boardwalkOpen 3.0 m | -2778/-5961.8 | 1 | 0 | 0 |
| blackwindMarsh, eelLanternMarket | 2 | feet in the low steps of boardwalkOpen 9.5 m | -1824.3/-4102.7 | 2 | 0 | 0 |
| willowmere, thornappleHideout | 1 | feet in the low steps of wtReedCottageOpen 1.0 m | -670.1/-2216.8 | 1 | 0 | 0 |
| venomJungle, verdigrisCut | 1 | feet in the low steps of minerCOpen 0.5 m | 4120.5/-4635.7 | 1 | 0 | 0 |
| willowmere, tipsyHeron | 1 | feet in the low steps of innOpen 0.5 m | -1525/-395.1 | 1 | 0 | 0 |
| azureFoothills, halfwayKettle | 1 | feet in the low steps of farmHouseCOpen 0.3 m | 1176.8/-41.7 | 1 | 0 | 0 |
