# The owner's walk, stops w-A to w-G and w-2 to w-8, in World-e4

By prep-6-8, 29 December. The points are the owner's (section 4 of the answers, adopted in the coordinator's chat), in my words. **Played in World-e4 by 30 December: `walk-views` (129 pictures, no exception), `walk-again` and all of `walk-roads`, and `walk-sect` by day. The other runs are open.** "By the code" means read, not seen. **The owner's verdict stays pending on every card, whatever these runs say.** lands-13-16 has the other stops: `STOPS-9-16.md`.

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
| | an estate's entrance reads as one | the gate stands out in `wA-estate-w` or `-e` | Seen before only from above | | **No.** From above and from both sides of its street the estate shows a wall and no gate. By the code a noble estate has none |
| **w-B** Twin Falls | falls and cave mouth are found by looking | a fall shows in one of `wB-road-1` to `-3`; the mouth shows in `wB-mouth` | The mouth was seen in World-e2: beside the fall, in mist, with a **pale grey wall** in the hole that reads as shut | whether they find it by themselves | **The falls: yes**, from the road, at the bridge and at the pool. **The mouth: no.** From the pool's far side and near edge one sees fall, mist and pale rock; a block of cliff stands before the dark back wall. A mend is written |
| | no fork that misleads | each picture of `walk-falls` at a fork shows which way goes on; not stuck | | where they hesitated | **Yes, by picture.** One clear path all the way, lamps and signs at the bends. The walker stopped only at the drum tower in Cloudrest: **the game's fault**, a mend is written |
| | one can go in | `sidecaves` | **No check ever went in.** `under` leaves it out, as it is no named place. By the build's report a cave lies behind it | | |
| | sound leads one there | | By the code the falls are heard from off | hears it | |
| **w-C** Quiet seat | a view, something to watch, or a quiet moment | `wC-falls` looks at falling water, `wC-knoll` over the city | | the quiet moment | **In part.** An earlier picture from the knoll shows the whole city; this one stood too low. From the seat by the falls a spruce 3.6 m off hides them. A mend is written |
| | no lasting gain | | **Holds by the code**: a seat starts the same meditation as anywhere and adds nothing to it | | |
| **w-D** Hermit's cave | the clue holds from the real approach | in `wD-clue` and the last pictures of `walk-hermit` something says "here", before the prompt does | 39 bamboo stand before the mouth on purpose | whether it was a find | **Yes, by day.** The path forks into the bamboo, which opens on a stone table, stools and a dark mouth. At six in the morning only the fork shows |
| | clear in and out, camera, loading | `under`: in, out, longest frame | PASS in World-e3, longest frame 6.5 ms | | |
| | steps and drips ring | `under`: the echo in seconds | 0.5 to 1.1 s in World-e3 | hears it | |
| **w-T** Greymane | a warning, and he strikes first | `den`: each blow is told by its ring, for as long as the engine says | | "fair" | |
| | one may come near freely | `walk-den`: nothing holds one on the way; `wT-den` | A wolf's prints lead there while he lives | | **Yes.** Dead trees, bones and broken things, then the dark mouth. The walker came to it; its three stops on the way are its own fault, at a footbridge it crossed on the way back |
| | known before he can be ended | his shape and name can be read before the first blow lands | | whether they knew him | |
| **w-E** Over the sect | sound and mist fade with height | | By the code the sounds of the ground sink between 30 and 130 m | hears it | |
| | a landing one can steer | `swordways`: it comes down once, the ground answers | | how it feels in the hand | |
| | life in yard and hall | the day and night pictures of `walk-sect` near its end; `life` | | | **In part.** By day about four people in the yard. The night walk is open |
| **w-F** Back at night | dark enough for the lanterns to matter | in `wF-road-1`, `-2` the lit ground differs clearly from the unlit | | | **Yes, by picture.** Warm ground at the village gate and under the road lamp, blue dark between them |
| | turns stay visible | the pictures of `walk-sect-night` at each bend | | whether they lost the way | |
| | evening life | `wF-street`, `dusk`, `duskfar` | | | **In part.** `wF-street`: lit windows and shop fronts, about six people on the street at nine. Runs open |
| **w-G** The whole walk | walk, sit, fly, cave without a stall or jump | the longest frame in the logs of `walk-…`, `swordways`, `under`; anything over 50 ms is named | | whether it invites one more detour | **In part.** No fall through the ground, no black picture. Longest frames over 50 ms, one each: falls, hermit and sect 83, marsh and Kunlun's lair 67, halls 50. 99 in 100 under 17. **The walker stops at the drum tower.** Flying and the caves are open |
| **w-2** Willowmere | the current's direction shows | in the films `w2-canal`, `-canal-along`, `-mill` ripples, leaves or the wheel go one way | **Fails by the code for the canal**: it is dug at one level, and the build gives a current only to water that slopes. It is as still as a pond. Rivers have one | | **No, as reckoned.** Twelve pictures along the canal: the water glitters, nothing travels. At the west mill white water falls over the weir. **World-e5: yes, by film** (`e5/first-look`): leaves and water go west in the town, the west mill's wheel goes with them. The silent mill's wheel was not in the picture |
| | canal and mill can be told | `w2-silent`, `walk-mill` | The silent wheel stands still on purpose | | **Yes, by picture.** From the other bank the silent wheel is plain, and huge beside the canal on the way there |
| **w-3** Marsh | open water stays where it serves | `w3-far` | Seen before: wide and open | whether it is empty or lonely | **Yes, by picture.** `w3-far`: open water all round, the palace by itself in it |
| | worn posts and reeds | `w3-posts`, `w3-boards` | Dark and weathered in earlier pictures; **none looked rotten** | | **In part.** The rotten walk has grey boards, dark posts, one fresh plank and a small gap in its rail. It looks old, hardly rotten |
| | the palace's own approach | `w3-far`, `w3-gate`, `w3-yard` differ from any other way in the land | No path joins gate and island on the plan's roads: one crosses by water, so no route is run | | **Yes, by picture**: red halls on posts, a red bridge to the hall, banners. **But a fault:** at the gate red rails stand in the mud and their boards are buried; the same in the Outer Quarter (`marsh-quarter`). `no-loose-boards` in World-e5. **World-e5: those rails are gone**, by picture, at both. Left: one plain length of boardwalk on the mud, `moonGateWalk1`, that joins nothing |
| **w-4** Red Dust | crowded, yet one gets through | `w4-market`, `w4-air`; `walk-well` is not stuck in the market | | | **In part.** Stalls along the paved street, about ten people with two guards, room to get through. The square by the tower has few. The walker was not stuck there |
| | dry streets against the uneasy well | `w4-well` and `w4-well-dusk` do not look like another corner of the town | | the unease | **Yes, by picture.** From the road the well stands alone on bare dry ground at the town's edge, a rack of hanging things beside it. Not seen at dusk from near |
| **w-5** Ember | one pill from herbs to result | `pill`: the thing in the hand, the hand at the furnace, the result, in that order | | | |
| | three sects differ by work and layout | `rooms-ember`; `walk-hundred` to the first of them | | | **In part.** The Hundred: a great cauldron, chimneys, a paved court with its emblem. The walk there is clean both ways. The rooms are open |
| **w-6** Frostpeak | the climb reads, with places to rest | the pictures of `walk-bell`; a bench or a level stretch in it | The last bit is still 45% steep (L1207) | whether they wanted to stop | **In part.** Rope posts lead up all the way; no bench or level place seen. The walker stopped on its own straight last leg |
| | monks, seat and bell in one look | two of the three in `w6-from-road` or `w6-from-seat`; all in `w6-all` | The bell is seen whole only from above | | **In part.** From the road the bell hangs plain in its red pavilion over the path. From the seat it does not show. By day two or three people walk about below the bell and its hall, hooded against the cold; none can be told for a monk (`marsh-quarter/frost-temple-e`, `-air`) |
| **w-7** Kunlun | wind-up, contact, time to dodge, recovery | `fights-kunlun`: how long each kind draws back, how far a sidestep of three metres helps; one picture each of hitting and being hit | | "it hit me" | |
| **w-8** Nine wells | long empty sightlines | `w8-empty` has no made thing nearer than the horizon | | | **In part.** `w8-empty`: dunes to the mountains, but a ruined arch, two rock stumps and a town stand in it. Natural rock or built must be told from near |
| | the oasis stands out | `w8-oasis` from the sand | | | **Yes, by picture.** From the dune: blue lake, tower, palms. At a walker's height it is palms and a strip of blue behind the sand. The walk there is clean both ways |
| | drinking is answered | the story run of Mirage Sands: each well has its line | Ran in two earlier builds, all nine | | |
| | each well is itself | `w8-well-1` and `-2` differ in more than the line | | | **In part.** One and the same well; the places differ: houses and a fence, a lake with palms, dunes and a beast pen |

## Mends that are known already

| Fails | Mend | Who makes it |
| --- | --- | --- |
| w-2: no current in the town canal | `prep/faults/canal-runs.patch`: both canals run slowly, leaves drift on them, the mill wheels turn with the water. It needs **Willowmere built again** | in World-e5, seen in its films |
| w-A, w-B: nobody ever tested three shops or the cave behind the fall | `prep/checks/walk-checks.patch` | written; the expansion puts it into World-e5 |
| w-B: the mouth looks walled up | `prep/faults/cave-mouths-dark.patch`: the block goes behind the dark wall. Kit piece and **Foothills made again** | written by prep-6-8, for the pack after World-e5 |
| w-B, w-D, w-G: the drum tower's gateway is blocked; w-C: a spruce hides the falls | `prep/faults/tower-and-seat.patch`. **Foothills built again** | written by prep-6-8 and compiled, not built; the same pack |
| w-A: an estate has no gate | A choice: a rich gate in the front wall, the hall set back ([note](../prep/faults/tower-seat-and-cave.md)) | the coordinator decides; then prep-6-8 or the expansion |
| w-6: nowhere to rest on the climb, nobody by the bell who reads as a monk | A bench at a bend, and a monk's place by the bell. No new word needed if they say nothing | the expansion, with Frostpeak |
| w-8: nine wells of one shape | Only if the owner says so: two or three shapes of well | prep-6-8, kit |
| w-3: at the gate over the water red rails stand in the mud, their boards buried (`blackwindMarsh-w3-gate`, about -2490 E, -3120 N) | Lift those boards clear of the ground, or leave the walk out where the islet was heaped up under it. Likely cause: the walk was laid for water, its deck at 1 m, and the heaped islet is levelled at 1 m too. Marsh built again | the rails are gone in World-e5. The walk that is left (`moonGateWalk1`) should go: the pack after |

None of these needs a new word for the player. Anything else that fails gets its row here after the runs.
