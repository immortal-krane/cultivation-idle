# Willow Staff Hall: the build sheet

Written 2026-12-24, on paper. Unity was not opened, and nothing in the Unity project was changed.

The rules and the words are finished and in the Steam code. This sheet says where everything stands, what has to be made, what code Unity still needs, and in what order. It is for whoever builds the hall. The first two sections are enough for the owner.

![The hall from above](build/willow-staff-hall.svg)

| File | What it is |
| --- | --- |
| [willow-staff-hall.svg](build/willow-staff-hall.svg) | The drawing, to scale, north up |
| [willow-staff-hall.plan.json](build/willow-staff-hall.plan.json) | Every place in the land's own coordinates, ready to paste. **Not applied** |
| [willow_layout.py](build/willow_layout.py) | Makes both files and checks them. Change a number there, never in the two files |

## 1. What you will see

You come up a lane from the mill road. It bends once, and there is the gate: an open gatehouse in a ring of living willow hedge, two lanterns, two old willows. Its doors are folded back, and they do not shut.

Inside is a yard of bare earth with **eight posts in a ring**, each a little taller than the last. The hall faces you across the yard. The drill terrace is on your left, the kitchen and the bath house on your right, the two sleeping houses either side of the gate, and the book room in the far left corner. Behind the bath house is a strip of grass where nobody goes, which is why Cui An is there. A gap in the hedge leads down to the stream.

- All seven of the hall and its houses open. The terrace is stone and can be stood on. The two sheds are for looking at.
- The hall stands on a gentle rise of about a metre and a half, so "the stream is down the hill" is true.
- Eight people with names go about a day of their own. Fifteen more pupils stand in the morning drill.

## 2. What the owner has to decide, or do

1. **Save 171 has to be live on the website first.** It needs `/ship-game` from the owner. The Steam code with the hall in it cannot be joined to the Steam game before that.
2. **The clocks at the posts are too kind.** On this ring a run takes 10 to 14 seconds and a walk 14 to 23, and the rules allow 44 to 60. They would never matter. The numbers to try are in section 7. Better to set them after running it in the world, so nothing is changed yet.
3. **The people use figures the game has.** No new figure is needed, and nothing is spent. Mo Er, Ji Xiaolan and Cui An use the young figures, which can only stand, walk and run: they cannot sit or strike. If that looks poor in the game, that is the time to talk about new figures.

## 3. The ground

| What | Value |
| --- | --- |
| Middle of the yard | 960 W, 1120 S (`[-960, -1120]`) |
| Levelled | 40 m round, to 6.4 m, eased out over 34 m. The ground there now is 4.3 to 5.5 m |
| Hedge | 36.5 m round, 56 pieces of 4 m |
| Lane | From the mill road at `[-1013, -1259]`, bend at `[-985, -1205]`, through the gate to `[-960, -1148]` |
| Water path | From the gap in the hedge `[-930, -1132]` to the bank at `[-722, -1164]`, 210 m |

- **The middle is 10 m further south than `places.json` says** (`[-960, -1110]`). Azure Foothills begins at 1024 S, and the last 22 m before the border are matched to it. At the old spot the slope would have run into that strip. Now it ends exactly where the strip begins. Correct `places.json` in the same change that builds the hall: `at` `[-960, -1120]`, `height` 6.4.
- The land there is empty today: no building stands within 160 m, and none of the 65 kept places is near.
- The lane and the water path are both of the kind `lane`. Farms are only laid along bigger roads, so no farm should move for them.

## 4. The buildings

All are models the game has. Positions are the middle of each; "faces" is a compass bearing.

| Place | Model | At | Faces | Its door, from outside | Room |
| --- | --- | --- | --- | --- | --- |
| Hall | `wtMerchantHall` | -960, -1093 | 180 | -960, -1097 | new: `school` |
| Drill terrace | `terraceWide` | -984.5, -1121 | 90 | steps on the east side | none |
| Book room | `wtStoneHouse` | -979, -1098 | 155 | -977.1, -1102.1 | new: `bookroom` |
| Kitchen | `wtLoftHouse` | -935.5, -1109 | 270 | -939.6, -1107.4 | new: `schoolKitchen` |
| Bath house | `wtLoftHouse` | -935.5, -1124 | 270 | -939.6, -1122.4 | new: `bathhouse` |
| West sleeping house | `wtBoardHouse` | -977, -1142 | 12 | -974.9, -1139.1 | new: `pupils` |
| East sleeping house | `wtBoardHouse` | -943, -1142 | 348 | -942.2, -1138.5 | new: `pupils` |
| Wood shed | `countryShed` | -931, -1116.6 | 270 | none | none |
| Staves shed | `countryShed` | -988.6, -1104.4 | 125 | none | none |
| Gate | `villageGate` | -960, -1156.5 | 180 | 5.6 m wide, open | none |

Small things in the yard, all in the plan file: the board of names (`noticeBoard`) by the hall door, three pupils' benches, four stone and post lanterns, the bath house jars, three onion beds where the hall's east wall catches the first sun, two bean beds along the kitchen wall, a water vat, a wood pile, baskets, six willows, and a seat to cultivate under the yard willow at `[-972.2, -1110.4]`.

### Two traps in the builder

- **An `exact` place ignores `clear` and `path`.** So the yard is opened by the ring of posts instead. It goes in as an ordinary place with no room to wander (`"to": 0`), and its `clear` of 17.5 m keeps wild plants off the yard. **It must come before the other hall entries**, because an ordinary place needs open ground about it.
- All the hall's entries go at the **end** of the `places` list, and its lanes at the end of `roads`, so that no earlier place draws different luck.

The yard may come out too green: an ordinary place wears its ground by a fixed 0.2. If the first picture shows it, let a place say its own (`Num(j, "soil", 0.2f)` in `PlannedPlaces`). Every other land would stay as it is.

## 5. What has to be made in Blender

Nothing here needs Meshy or a picture. The rooms reuse furniture the kit already has.

| Model | Size | What it is |
| --- | --- | --- |
| `willowPosts` | 8 × 8 | Eight round posts on a ring 3.6 m out, tops from 1.0 m to 1.7 m, 0.1 m apart. Post 1 is at bearing 202.5, the rest follow clockwise. Post four leans by two degrees: somebody broke it and put it back. Each post is solid |
| `willowHedge` | 4.1 × 0.9 × 2.1 | A stretch of woven living willow. Solid. Its ends overlap, so a ring of them has no holes |
| `gateBell` | 0.8 × 0.8 × 2.2 | A small bell in a frame |
| `wtMerchantHallRoom2` | the hall | As its `hall` room is now, with the staff rack inside along the front wall, from the partition (x 4.4) to the door (x 1.5), and a broom behind the door (x −1.5). The master's bed in the west side room |
| `wtStoneHouseRoom2` | the book room | A shallow shelf at the back with twelve thin books in a pile, a reading table, a lamp, one stool |
| `wtLoftHouseRoom2` | the kitchen | The range where the family's is, two long tables, stores. Two beds upstairs |
| `wtLoftHouseRoom3` | the bath house | A tub, four baskets beside it, three nails with towels. One bed upstairs |
| `wtBoardHouseRoom2` | the sleeping houses | Nine beds in a row under the back wall, nine chests |

The new rooms carry a `use`, and a house only takes such a room when its place asks for it. So no other house in any land changes its room.

Held things (`broom`, `yoke` with two buckets, `lantern`, `staff`) are small enough to be made in code, as the pick and the sickle are (`HandMesh`).

## 6. The people

Figures are ones the game has. Hours are the world's clock.

| Who | Figure | By day |
| --- | --- | --- |
| Master Qiu | `teaMaster` | 5–12 on the end of the pupils' bench; 12–17 cutting staves by the shed; 17–21 at the head of the hall; 21 to 23:15 once round the **outside** of the hedge, at an easy walk; then asleep |
| Dou Bo | `porter` | 5–9 at the front of the terrace, counting; 9–18 by the ring; 18–21 in the kitchen; then asleep |
| Sang Mei | `washerwoman` | 6–11 at the onion beds; 11–16 by the shelf in the book room; 16–21 at the bath house door; then asleep above it |
| Niu Dazhu | `townsman` | 5–9 drill; 9–13 beside post four; 13–18 the wood shed |
| Ji Xiaolan | `youthFemale` | 5–9 drill; 9–14 before the book room; 14–18 inside it |
| Cui An | `youthMale` | 5–9 drill, in the back corner; 9–18 behind the bath house |
| Old Meng | `oldMan` | 6–9 drill; 9–18 on the bench by the gate |
| Mo Er | `youthFemale` | 5–9 drill, at the front; 9–18 by the hedge inside the gate |

- Master Qiu is not given the sect elder's figure on purpose. Nobody has asked, and it would tell.
- **The drill** has 20 places on the terrace, five of them for the pupils with names. The other 15 are ordinary pupils. The words say twenty-five; the last five are in the kitchen, because somebody has to make the soup.
- For the drill the pupils use the disciples' figures, which have the strokes, with a staff in place of the sword. A stroke made for a sword may look odd with a staff. Look at it early.
- The cook is an ordinary townswoman and has no name.
- From 18 to 21 the pupils with names are in their sleeping house, and from 21 in bed. The young ones stand there: their figures have no way of sitting down.
- Of the 15 ordinary pupils 12 are seen in a bed at night. The two houses have 18 beds, and six of those are for people with names.
- Somebody goes from the yard into a house only while you are not looking. Until then they stay where they are.

**Things to press:** the board of names (at its front), the posts (anywhere in the ring), the shelf (in the book room), the staff rack (in the hall).

## 7. The marks

A mark is a place a task sends you to. All positions and how near you must be are in the plan file, under `run`.

| Task | Marks | Held | How it goes |
| --- | --- | --- | --- |
| Ask to join, day 1 | the four corners | broom | Any order. 113 m round, with sweeping at each |
| day 2 | the stream, then the jars | yoke | Fill at the bank, walk back. Running with full buckets for more than half a second spills it (`spilt`). About 100 seconds walking, once ever |
| day 3 | Paddyford, Millrace, the hall | lantern | The middle of each village, 20:00 to 4:00. About 2.2 km straight, 3.4 km by road: 6 to 9 minutes running, and the night lasts 8. If it runs out, the marks reached are kept for the next night |
| Morning drill, and the five patterns | the posts, in the order given | staff | See below |
| Sweep until it is clean | the corners in order, then the middle | broom | 60 seconds standing in the ring. Leaves come down |
| Along the tops | the tops, 1 to 8 | nothing | See below |
| One night at the gate | the gate | lantern | Then its page, then `morning` at the same place. More than 12 m off is `left`. The night is 9 minutes at the ordinary pace. Holding T hurries the clock, as anywhere |

**Striking a post.** Stand within 1.4 m, face it, press the use key: one stroke, and the mark is told. The next post is the only one lit.

**The clocks.** Reckoned at 0.85 s a stroke and 0.3 s to turn:

| | Running | Walking | Allowed now | To try |
| --- | --- | --- | --- | --- |
| Morning drill | 10 s | 14 s | 45 s | 20 s |
| Pattern 1 | 10 s | 14 s | 60 s | 20 s |
| Pattern 2 | 12 s | 19 s | 56 s | 22 s |
| Pattern 3 | 14 s | 23 s | 52 s | 24 s |
| Pattern 4 | 14 s | 23 s | 48 s | 22 s |
| Pattern 5 | 14 s | 23 s | 44 s | 20 s |

**Walking the tops.** The tops are 2.76 m apart, which is a leap, not a step, and nobody on foot can jump by hand in this game. So: press at post 1 to spring up. Then face the next post and press within three seconds, and you leap to it (0.55 s, with the game's own jump). It is the way you **look** that counts. Facing the wrong way, or waiting too long, puts you on the ground, and the engine says so (`fell`). There is no clock.

## 8. The code Unity needs

**Written on 2026-12-24 and compiled outside Unity, with no errors. Nobody has run it.** The table is what was planned; `Doorway.cs`, `Land.cs`, `LandBuild.cs`, `Rig.cs`, `SaveKeeper.cs`, `HandMesh.cs` and `FoothillsPeople.cs` got a few lines each as well. Until the plan entries are in, and the engine is packed anew, all of it lies still.

The Steam engine already answers for all of it. `inHand()` gives what is carried and which marks to light. `answer('task', '<task>@<hour>', 'did:<mark>')` tells it a mark. **The packed game asks for neither today.**

| File | What | Size |
| --- | --- | --- |
| `EngineHost.cs` | Ask `inHand` | a line or two |
| `School.cs`, new | Reads the plan's `run` part. The eight people by the hour, the four things, kind `school` | about 220 lines |
| `Folk.cs` | Lets the school's people and things be found by the use key, after its own | about 10 |
| `Errand.cs`, new | What is in hand: the held thing, the lit marks, the seconds left, telling a mark, spilling, leaving the gate | about 260 |
| `HallPosts.cs`, new | Striking a post, leaping from top to top | about 150 |
| `Acts.cs` | `Workplace`: the range in `schoolKitchen` is a stove | 2 |
| `Household.cs` | `pupils`: the young in the beds at night, not an old woman by day | 5 |
| `Cast.cs` | Six more figures: `teaMaster washerwoman townsman oldMan youthMale youthFemale` | 1 |
| `FoothillsVillagePeople.cs` | `SchoolPeople()`: the 15 in the drill, with dice of its own so nobody else in the land moves | about 30 |
| `FoothillsSectPeople.cs` | Two armed looks with a staff | 2, and the staff |

Not drawn: the leaves coming down in the ring while you stand there. `Errand.cs` is not only for the hall: every drafted activity in the two lands uses the same marks.

`run` is typed once, in the layout script. The land's build copies it to where the game can read it. Heights are not written down: the game finds the floor under each spot.

## 9. The order of work

| | Step | Needs Unity | Waits for |
| --- | --- | --- | --- |
| 1 | The eight models of section 5, with pictures to look at | no | **done** (`0b846573`). After the merge the kit is built once in the main folder with `--set willowhall`, for the three models and the five rooms |
| 2 | The code of section 8, written | no, but it cannot be tried | **done**, untried |
| 3 | Save 171 live on the website | no | the owner, `/ship-game` |
| 4 | Join `steam-lore` and `steam-doors` to the Steam game, pack a new `engine.js` | no | 3, and the overhaul session's word |
| 5 | Put the plan entries in, and a **dry run** of the land: `python unity/out/handover/batch/spans.py work willowmere --force`, 1 to 2 minutes | no | 1 |
| 6 | Compare the 65 kept places with today's report (`unity/out/overhaul/g6/drycmp.py`; it must be shown where the dry run's report lies) | no | 5 |
| 7 | Build Willowmere, join the world, pack: about 7.5 minutes, then the join, then about 25 minutes | yes | 6, and the editor free |
| 8 | The checks of section 10 | yes | 7 |
| 9 | The owner plays it | the packed game | 8 |

**One build can serve two.** The overhaul session wants Willowmere built again too, for the western lake's straight edge and the steps there. Its run list already says to ask here first.

**If any of the 65 moves in step 6, stop.** Fourteen lines in the plan are not worth a place that players know. Try the entries one kind at a time (ground, lanes, places) to find which did it.

## 10. What proves it

Checked already, on paper, by `willow_layout.py`: **0 faults**.

- No two buildings nearer than 1.6 m. No door blocked for 3.5 m out.
- Every mark, person and seat can be stood at, and **29 places can be walked to from the gate**.
- The hedge is open at the gate and at the gap, and nowhere else.
- The whole drill fits on the terrace.
- The levelled ground stays out of the border strip.

To check in Unity, each with a record:

1. The land's own checks: borders, lone places, roads, villages, and the insides. **"Check the insides" looks at one land: set `LandCheck.Id` to `willowmere` first, and put it back.**
2. Kept places: 0 wrong of 65, and the new seat as the 66th.
3. Each house: walk in, the right room is there, walk out.
4. All 14 tasks from beginning to end, in the packed game, on a test save. Never on the owner's own.
5. Each way to spoil one: spill, fall, leave the gate, too slow.
6. Close the game with the yoke on, open it again, and it is still there.
7. Frame time in the yard at 7 in the morning, with everybody at drill, on both PCs.
8. Pictures from the lane, the gate, the yard, the terrace and each room, by day and by lantern.

Nothing is called done until 4 has been played through in the packed game.

## 11. Not known yet

- Where the water's edge is, to a metre. The bank is at about `[-717, -1165]`. The game should find the edge itself.
- Whether a site with no town of its own is safe everywhere in the builder. Two city sites have none and build well, and I read each place that goes through the sites, but this kind (`school`) has not been built before. Step 5 will show it.
- Whether a building turned by hand has its door on the side worked out here. The door list in the dry run's report should match section 4. A mirrored door would show at once.
- How long Blender takes for the eight models. It was not measured.
- How the lane meets the mill road. It joins at a point on the road's line, and the road is smoothed when it is built.
- The ring for the day of the five villages is the terrace. The day itself is a page, so no benches or crowds are planned for it.
