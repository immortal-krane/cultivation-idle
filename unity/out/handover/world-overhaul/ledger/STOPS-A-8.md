# The owner's walk, stops w-A to w-G and w-2 to w-8, in World-e4

By prep-6-8, 29 December. The points are the owner's (section 4 of the answers, adopted in the coordinator's chat), in my words. **`walk-views` was played in World-e4 on 29 December: 129 pictures, no exception, no frame over 50 ms (longest 40.9). All other runs are open.** "By the code" means read, not seen. **The owner's verdict stays pending on every card, whatever these runs say.** lands-13-16 has the other stops: `STOPS-9-16.md`.

## What is run

| Run | What | About |
| --- | --- | --- |
| `walk-views` | `-savecheck views -views prep/views/walk-e4.txt`: 39 views, eight of them short films | 8 min |
| `walk-again` | `-savecheck views -views prep/views/walk-e4b.txt`: 29 views, what the first run missed. **Why so many:** an `eye` without `floor=` hangs 4.8 m too high; I knew it and left it out. Two more looked the wrong way | 5 min |
| `walk-roads` | `-savecheck road -route prep/routes/walk-e4.txt -every 25`, once for each of `-only walk-falls`, `-hermit`, `-den`, `-mill`, `-well`, `-hundred`, `-bell`, `-halls`, `-oasis` (always the whole name, `walk-…`). There and back at a run | 25 min |
| `walk-sect`, `walk-sect-night` | the same with `prep/routes/routes.txt -only sect -every 40`, then again with `-hour 21` (step 1j of ROUNDS, once is enough) | |
| `last-…` | `-savecheck lastlands -shots`, one each: `lanes`, `stallseller`, `walkers`, `seatground`, `swordways`, `dusk`, `duskfar`, `openforge` | as in ROUNDS |
| `life` | `-savecheck life -shots` | |
| `under` | `-savecheck under -shots`: the hermit's cave | 20 min |
| `den` | `hunts-check.py -den -shots`, on a PC nobody uses | |
| `fights-kunlun` | `-savecheck fights -land kunlun -shots` | |
| `pill` | `acts-check.py -shots -only brew_minor_healing`: a pill made by hand | |
| `rooms-ember` | `-savecheck rooms -land emberWastes -shots`: the three sects from inside | |
| `doors` | `doors-check.py`: buys at one stall, sells in one shop | |
| World-e5 only | `prep/checks/walk-checks.patch` (check code only, compiled outside Unity, never run): `-savecheck lastlands -only threeshops -shots` on the purse of `doors-check.py --save`, and `-only sidecaves -shots` on a save that has made the journey to Willowmere and Ember | 4 and 5 min |

prep-6-8 judges the pictures and logs and fills in the last column. What another round already plays on World-e4 is not played twice: its folder's name is enough.

## Stop by stop

| Stop | The owner's point | What must be seen or measured | Known on paper | Only a person can say | Result in World-e4 |
| --- | --- | --- | --- | --- | --- |
| **w-A** Market | three purchases that really differ, each paid rightly | `threeshops`: three counters, three sorts of goods, the purse falls by the price to the stone | **No check of today does this**: `doors` buys at one stall. By the code a herbalist, a pill shop and a weapon shop each open their own shelf | whether shopping there is a pleasure | |
| | nobody runs into another | `lanes`, `walkers`, `life`; the film `wA-market` | | | **In part.** `wA-avenue`: passers-by keep to one side and go past. `wA-market` stops at a counter after two seconds. Runs open |
| | an estate's entrance reads as one | the gate stands out in `wA-estate-w` or `-e` | Seen before only from above | | **Open.** Both views look at a yard wall; from above no gate shows on this lane. `w2A` looks for them |
| **w-B** Twin Falls | falls and cave mouth are found by looking | a fall shows in one of `wB-road-1` to `-3`; the mouth shows in `wB-mouth` | The mouth was seen in World-e2: beside the fall, in mist, with a **pale grey wall** in the hole that reads as shut | whether they find it by themselves | **The falls: seen**, white beside the bridge, left in `wB-road-2`, and again from the den's path. **The mouth: open**, my view stood on the rock over it. `w2B` |
| | no fork that misleads | each picture of `walk-falls` at a fork shows which way goes on; not stuck | | where they hesitated | |
| | one can go in | `sidecaves` | **No check ever went in.** `under` leaves it out, as it is no named place. By the build's report a cave lies behind it | | |
| | sound leads one there | | By the code the falls are heard from off | hears it | |
| **w-C** Quiet seat | a view, something to watch, or a quiet moment | `wC-falls` looks at falling water, `wC-knoll` over the city | | the quiet moment | **In part.** From the knoll the whole city lies in view. `wC-falls` hung among the tree tops; a fall shows between them. `w2C` |
| | no lasting gain | | **Holds by the code**: a seat starts the same meditation as anywhere and adds nothing to it | | |
| **w-D** Hermit's cave | the clue holds from the real approach | in `wD-clue` and the last pictures of `walk-hermit` something says "here", before the prompt does | 39 bamboo stand before the mouth on purpose | whether it was a find | **In part.** `wD-mouth`: seen from the end of the path the mouth is plain, a lamp in it, table and stools before it. `wD-clue`: at six in the morning the bamboo shows, the mouth does not. `walk-hermit` open |
| | clear in and out, camera, loading | `under`: in, out, longest frame | PASS in World-e3, longest frame 6.5 ms | | |
| | steps and drips ring | `under`: the echo in seconds | 0.5 to 1.1 s in World-e3 | hears it | |
| **w-T** Greymane | a warning, and he strikes first | `den`: each blow is told by its ring, for as long as the engine says | | "fair" | |
| | one may come near freely | `walk-den`: nothing holds one on the way; `wT-den` | A wolf's prints lead there while he lives | | **In part.** `wT-den`: dead trees, bones and a torn tent on the way to the rock. `walk-den` open |
| | known before he can be ended | his shape and name can be read before the first blow lands | | whether they knew him | |
| **w-E** Over the sect | sound and mist fade with height | | By the code the sounds of the ground sink between 30 and 130 m | hears it | |
| | a landing one can steer | `swordways`: it comes down once, the ground answers | | how it feels in the hand | |
| | life in yard and hall | the day and night pictures of `walk-sect` near its end; `life` | | | |
| **w-F** Back at night | dark enough for the lanterns to matter | in `wF-road-1`, `-2` the lit ground differs clearly from the unlit | | | **Yes, by picture.** Warm ground at the village gate and under the road lamp, blue dark between them |
| | turns stay visible | the pictures of `walk-sect-night` at each bend | | whether they lost the way | |
| | evening life | `wF-street`, `dusk`, `duskfar` | | | **In part.** `wF-street`: lit windows and shop fronts, about six people on the street at nine. Runs open |
| **w-G** The whole walk | walk, sit, fly, cave without a stall or jump | the longest frame in the logs of `walk-…`, `swordways`, `under`; anything over 50 ms is named | | whether it invites one more detour | |
| **w-2** Willowmere | the current's direction shows | in the films `w2-canal`, `-canal-along`, `-mill` ripples, leaves or the wheel go one way | **Fails by the code for the canal**: it is dug at one level, and the build gives a current only to water that slopes. It is as still as a pond. Rivers have one | | **No, as reckoned.** Twelve pictures along the canal: the water glitters, nothing travels. At the west mill white water falls over the weir. `canal-runs.patch` is for World-e5 |
| | canal and mill can be told | `w2-silent`, `walk-mill` | The silent wheel stands still on purpose | | **In part.** The canal between its walls and the silent mill are plain; the view shows the mill's door side, not its wheel. `w22` |
| **w-3** Marsh | open water stays where it serves | `w3-far` | Seen before: wide and open | whether it is empty or lonely | **Yes, by picture.** `w3-far`: open water all round, the palace by itself in it |
| | worn posts and reeds | `w3-posts`, `w3-boards` | Dark and weathered in earlier pictures; **none looked rotten** | | **In part.** `w3-posts`: grey boards, dark posts, reeds. None rotten there; the plan has a rotten walk with gaps further south. `w23-rotten` |
| | the palace's own approach | `w3-far`, `w3-gate`, `w3-yard` differ from any other way in the land | No path joins gate and island on the plan's roads: one crosses by water, so no route is run | | **Yes, by picture**: red halls on posts, a red bridge to the hall, banners. **But a fault:** at the gate red rails stand in the mud and their boards are buried |
| **w-4** Red Dust | crowded, yet one gets through | `w4-market`, `w4-air`; `walk-well` is not stuck in the market | | | **Open.** I filmed the south street, not the market: about ten people far off. The rows of stalls stand at 2220, -1094. `w24-aisle` |
| | dry streets against the uneasy well | `w4-well` and `w4-well-dusk` do not look like another corner of the town | | the unease | **Open.** The eye looked over the well's roof. Beside it: two people at a board game on bare dry ground. `w24-well` |
| **w-5** Ember | one pill from herbs to result | `pill`: the thing in the hand, the hand at the furnace, the result, in that order | | | |
| | three sects differ by work and layout | `rooms-ember`; `walk-hundred` to the first of them | | | |
| **w-6** Frostpeak | the climb reads, with places to rest | the pictures of `walk-bell`; a bench or a level stretch in it | The last bit is still 45% steep (L1207) | whether they wanted to stop | |
| | monks, seat and bell in one look | two of the three in `w6-from-road` or `w6-from-seat`; all in `w6-all` | The bell is seen whole only from above | | **Open.** All three views looked north-east; the bell hangs north-west. From the seat the whole town lies in view. `w26` |
| **w-7** Kunlun | wind-up, contact, time to dodge, recovery | `fights-kunlun`: how long each kind draws back, how far a sidestep of three metres helps; one picture each of hitting and being hit | | "it hit me" | |
| **w-8** Nine wells | long empty sightlines | `w8-empty` has no made thing nearer than the horizon | | | **In part.** `w8-empty`: dunes to the mountains, but a ruined arch, two rock stumps and a town stand in it. Natural rock or built must be told from near |
| | the oasis stands out | `w8-oasis` from the sand | | | **Yes, by picture.** From the dune: blue lake, tower, palms, against bare sand |
| | drinking is answered | the story run of Mirage Sands: each well has its line | Ran in two earlier builds, all nine | | |
| | each well is itself | `w8-well-1` and `-2` differ in more than the line | | | **Open.** Both have the same blue roof on red posts over a stone ring; seen from too high to tell more. `w28` |

## Mends that are known already

| Fails | Mend | Who makes it |
| --- | --- | --- |
| w-2: no current in the town canal | `prep/faults/canal-runs.patch`: both canals run slowly, leaves drift on them, the mill wheels turn with the water. It needs **Willowmere built again** | written by prep-6-8, not compiled yet; the expansion builds it for World-e5 |
| w-A, w-B: nobody ever tested three shops or the cave behind the fall | `prep/checks/walk-checks.patch` | written; the expansion puts it into World-e5 |
| w-B: the mouth looks walled up | Only if `wB-mouth` shows it again: the back of the hole goes dark, as in the other mouths | prep-6-8, a kit piece or its paint |
| w-3: at the gate over the water red rails stand in the mud, their boards buried (`blackwindMarsh-w3-gate`, about -2490 E, -3120 N) | Lift those boards clear of the ground, or leave the walk out where the islet was heaped up under it. Likely cause: the walk was laid for water, its deck at 1 m, and the heaped islet is levelled at 1 m too. Marsh built again | the expansion, whose place it is |

None of the three needs a new word for the player. Anything else that fails gets its row here after the runs.
