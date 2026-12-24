# The new places in Unity (night of 2026-12-24)

Written without opening Unity. It compiles outside Unity (Core, Game, Editor). **Nothing here has been seen or played.** No place is
switched on, so no build changes until somebody does that.

## Switch a place on

1. The place has to be approved in the engine too (`src/steam/spots/list.ts`), and the engine packed again. Without that its people do
   not appear: whoever the engine does not name is not there.
2. In `unity/AscendantDaoSteam/Assets/World/Regions/<land>.json` add `"spots": ["heronwatch"]` (the id without its land).
3. Build that land (`BuildLand`), then join the world (`BuildWorld`: it also makes the eight new figures in Cast.cs).
4. Read `unity/out/<land>-report.txt`. Look for: `NOT LAID OUT`, `left out`, `NO MODEL YET`, `NOT PUT DOWN`, `NO FIGURE`, `NOBODY AND NOTHING`.

Take one place in one land first. Not Azure Foothills: its places are built by hand and use a path of their own (`SpotsAfterPlaces`).

## What to try first in Unity, in this order

One sitting. Stop at the first thing that is wrong. Before it: the kit has to have the insides
(`steamkit/build.py --set undergrounds`), and every land its new layout (`scripts/spots-layout.py`).

1. Open the project and see that it compiles. Build one land with nothing switched on: same people, same places, same map as before.
2. Willow Staff Hall: drill, sweeping, water, night watch, posts. School.cs, Folk.cs and Errand.cs were changed under it.
3. Switch on `tipsyHeron` in Willowmere, build, read `unity/out/willowmere-report.txt` ("the way down to", `NO MODEL YET`, `INSIDE`).
4. Up there: do people stand on the floor, has everything named a line, do the nameless walk about?
5. Down the cellar doors and up again. Below: somebody to speak to, a thing to use, a mark of a task. Save there, and load.
6. An ordinary house in that land: counter, stove, bed, shelf. A stove opens the page of its craft. A stool: they sit, and can stand up.
7. The map: a place known, heard of and guessed at; put a sign on one and rub it out.
8. A task with something in the hands, and the flute: how they sit is a guess (Held.cs, Errand.cs and Flute.cs, `LateUpdate`).
9. A lift and a rope ferry: do the wheels sit on their axles, do the cars meet their landings?
10. In 5, 6, 8 and 9 open a menu, start a fight, travel by the map. Afterwards the cultivator must be able to walk.

## What each file does

| File | What |
| --- | --- |
| `School.cs` | Many places at once, schools and new ones. A plan is read when one first comes near it. One question a land (`changed`) says who is there, what shows and what has changed |
| `School.Eyes.cs` | S16. A person whose `does` is `watches` sees `sees` metres and `wide` degrees; walls hide you; standing still helps |
| `WatchLamp.cs` | A lantern in the hand after dark, for watchers and for a turn with `lantern: true` |
| `Errand.cs`, `Errand.Slips.cs` | Marks, work of the hands, choices among wrong ones, and what spoils a thing, by eight general ways |
| `Held.cs` | Every `holding` word to one of 19 shapes, by how it ends. An unknown one is a parcel; a cart, a plough and a hoof put nothing in the hands |
| `Household.cs` | Named people as guests in ordinary houses, inns and teahouses |
| `Bed.cs` | Dark, the hour is set, light. For `wakes` from the engine and for waiting at a mark |
| `Rides.cs` | Lift, sled and cable on a fixed line |
| `Flute.cs` | S17. V takes it out, 1 to 5 are the notes (pad: right stick; d-pad left, down, right, LB, RB) |
| `Own.cs`, `Pet.cs`, `OwnBoat.cs` | S18, and the first step of S8: a boat of one's own to any landing of the land |
| `Changed.cs` | An object shown or hidden by what the engine says |
| `Editor/LandSpots.cs` | Joins the layouts into the plan, the nameless people last with dice of their own, the landings |

## What a `run` may also have

The layouts of 24 December, 07:47, have marks with `ring`, `wrong`, `zone`, `wait` and `leave`, and `does: "watches"`, `out`, `rides` and
`changed` with models. Their shapes were read against the C# and agree.

- a mark: `ring: true` (a hoop to go through, also in the saddle: a timed course is such marks and the task's `within`), `wrong: "<word>"`
  (a wrong one among the right ones), `zone: true` with it (wrong as soon as it is trodden on), `wait: 5` (sit there until that hour),
  `leave: 6`, `up`, `facing`
- a turn of somebody's day: `does: "watches"`, `sees`, `wide`, `lantern`
- `out: [e, n]` or `{ "strayed": [e, n] }`: where one is set down after being seen, straying or falling. Without it one stays put
- `rides: [{ id, kind: "lift" | "sled" | "cable", name, line: [[e, n], ...], up: [0, 14], seconds: 8, back: true }]`; `name` is the line
  at the foot of the screen. An end with `up` needs a floor there
- a thing: `facing`, for a seat. Without it one faces the middle of the place
- `changed`: a `model` (any piece of the kit), `facing`, `up`, `on: "water"`, or a `kind` ("Last piece" says which are shown)
- the plan of a land: `landings: [{ id, name, at, facing }]` for one's own boat, besides its `ferries`

## Asked of the engine

All three are given now, and the C# reads them as they are sent: `spoils` and `opens` in `Hand` (tasks/run.ts), and `folkNear` for kind
`own`, id `boat` and `beast`. Not used by the game yet: `feather`, `marked` and `faint` in the answer of `changed`.

## How one is not left stuck

- `Ferry.Sailing` is now also true on a ride, in one's own boat and asleep. Saving a position, the map, talk and work already wait for it.
- Rides and the flute give the body back in `OnDestroy` too. Bed and boat run on the rig or on the keeper and free the legs before it is light.
- The flute goes away at a step, a menu, a fight, the sword's key or its own.
- After being seen there are 15 seconds before it can happen again.

## Not done

- S8's second step, a small boat to row oneself.
- 46 uses of a word for going wrong can still never happen. They are listed with the reason under "Second piece".
- Nobody can dive or swim: the Walker refuses any step deeper than 1.15 m. The sunken places are gone into from the bank ("Under water").
- A mark with `who` stays where the plan has it. It does not follow the person.
- A layout with `"status": "impossible"` in `shared/world/spots/` is left out by the join, and the report says so. Which ones changes with every run of the layout tool (at 09:00: novicesStilts, stakeField, gravediggerGeneralsRows, quarrelsEndFord, twinRopes, lung).

## Review (24 December, by reading alone)

It compiles outside Unity (Core, Game, Editor). Nothing was run, so "mended" means that the code now says the right thing.

Found and mended:

| What the player would have met | Where |
| --- | --- |
| In 19 tasks the next mark is farther off than one may go from the last ("bed", then "morning" 29 m away): walking there failed the task every time. Now the way there counts as staying | Errand.Slips.cs |
| A task of a new place taken in another land, or loaded with a save, had no work at its marks and could not be spoilt | Errand.cs, Errand.Slips.cs |
| Standing still to read what was said at a mark failed the tasks where one may not stop. So did waiting for a mark's hour | Errand.Slips.cs |
| The way to the first mark of a second part already counted: running there spilt what was not yet in hand | Errand.Slips.cs |
| Opening one's own bag counted as speaking to somebody | Errand.cs |
| At a new place a yoke said "Fill the buckets" and "Pour them into the jars", the words of Willow Staff Hall | Errand.cs |
| A word the plan has a wrong one for (`pulled`, `stole`) was also told for running or walking off | Errand.Slips.cs |
| Prompts that did not fit: painting where one scrubs, filling a basket where one delivers, planting a feather | Errand.Slips.cs |
| 33 words for going wrong did nothing; a flask, bier, basin, harpoon, drum and others were a parcel | Errand.Slips.cs, Held.cs |
| On a pad with the sword out, the fourth art's button also took out the flute | Flute.cs |
| Waking could give back a body that was still held | Bed.cs |
| A watcher's lantern did not glow if it was made at night, and gave an error if the figure had no hand | WatchLamp.cs |
| A little rubbish made in every picture, in every land with places and by the flute everywhere | School.cs, Flute.cs |

Read and found sound: the hall's drill, sweeping, water and posts take the same path as before; rides, boat, bed and flute give the legs
back; a save made on any of them keeps the last firm ground; an older engine is met with silence.

For somebody to choose:

- Willow Staff Hall is not in `Regions/willowmere.json` (it has no `run`). Its plan is only in `docs/world-plan/build/`.
- Five tasks under water (`firstBell`, `groove`, `door` and `stair` of Roofs Below, `swim`): see "Under water" below.
- As soon as this engine is packed, and with no place switched on, a beast companion that has a body walks along behind.

Only playing can tell: how things sit in the hands, whether 4 seconds, half a second and 9 m are fair, whether people stand on their
floors, whether the prompts read well, and what it costs in a land with thirty places on.

### Second reading: the second and third piece
- Every room called `hall` got the unions' desk; now only the cultivators' halls of a town do (`RoomThings.Use`).

Also by reading alone. Core, Game and Editor compile; nothing was run. A plan with nothing in `"spots"` builds as before: every new
step of the builder stops at `HasSpots`. Two things did differ in such a land while playing, and are mended (the first two rows).

| What the player would have met | Where |
| --- | --- |
| Down in any mine, a task's page could open because its last mark lay overhead | Errand.cs |
| For six seconds after coming out of any mine, people could appear before one's eyes. Now only at the inside of a new place | Folk.cs |
| Every house of a new place was a place on the map and to be found: "The res rich a", "The shade lotus3", "The place stair_cloud_0" (about 200 of them). Now only the place itself is | FoothillsKeeper.cs |
| Things that come and go under the ground could be missing if their mouth stood in the first tile built | LandInsides.cs |
| The herb hall had nothing in it to use | RoomThings.cs |

For others to put right (not C#):

- Six caverns are drawn and their layouts have nobody and nothing `inside`, so one goes down into an empty one: sluiceUnderTheDyke, tipsyHeron, roofsBelow, greenEar, envoysTomb, tombWithItsDoorOutside.
- Names the caverns have no spot for: `tank` (thing) in `cavern_dryAqueduct`, which has no crowd spot either, so it cannot be used; `reef`, `guard` and `swell` (marks) in `cavern_unlitSteps`, which land on a crowd spot.
- Six days have no `events` in their layout, so nobody comes for them: raceDay, ricePackets, waterLamps, goatCount, bridgeNight, newRope. `pullDay` lacks `pullOchre`.
- Ten `changed` things have neither `at` nor `inside` and are not put down: bell and saucepan (ropewater), jarTaken (greenEar), leftShoes, newRope, villageGate, emptyBranch, raisedHouse, politeDisciples, bootsOnStep (Willowmere).

For somebody to choose: a room whose use is `hall` (bell temples, gate houses, a drum tower too) has a union's desk at its first seat.

Only a run can tell: whether the cellar doors stand clear of walls and slopes, the rim of the open grave, the glass in the packed game,
whether one is set down well at the way out of each cavern, and what the lamps of a cavern (up to 22) cost.

## Second piece (24 December, morning)

Also written without Unity. Core, Game and Editor compile outside it. **Nothing here has been built, seen or played.** All of it is only
there in a land that has something in `"spots"`; a plan with none builds as before.

| File | What |
| --- | --- |
| `Moving.cs` | One part that turns, swings, rows, bobs, goes to and fro between two places, opens, or is the car of a ride. Still when nobody is within 170 m, and nothing to run into |
| `Rides.cs` | A ride takes the kit's own car if one is there, else the one made by hand as before. The second car and the wheels go with it |
| `Rope.cs` | Ropes between two places, with a sag |
| `Rods.cs` | In a storm, a thin bolt to an iron rod within 260 m, never two within 9 seconds, no flash of the picture, thunder as late as it is far |
| `Perched.cs` | Great birds on the perches by day, not in a storm. They use the bodies of the wild ones and nobody can fight them |
| `Editor/LandParts.cs` | Puts all of that down, from a piece's `points`, `rods` and `perches` |
| `Editor/LandSpots.cs` | Also joins `landings`, what was `waiting` for a model that now exists, and the sect districts' houses |

**`"spots"` may also say** a sect's id (`"nineStar"`: its districts in that land), `"sects"`, `"towns"` or `"all"`.

**What a layout may also say:**

- instead of any `at`, or a point of a `walk` or `line`: `{ "on": "<model or place id>", "point": "seat", "nth": 0 }`. Height and facing come with it
- `run.moves: [{ model, at, facing, up, how: "turns"|"swings"|"rows"|"bobs"|"carries"|"opens", axis: "x"|"y"|"z", much, seconds, rest, to, upTo, ride, against, when }]`
- `run.ropes: [{ from, to, sag }]`, and in a ride `car: "<model>"`

**Put down without being asked:** wheels and drums of the lifts and rope ferries, the lift cars, basket, goods car and ferry deck where a
ride ends within 24 m, the sighting ring, the ladder bell, the raft's sweep, the barrow's rudder and oars, the sluice gate (it rises when
something `changed` there with "gate" or "sluice" in its id is shown), lamps from points called `lamp` or `light`, and the ropes between
ferry posts and between goods station and pylons.

**The sects' districts:** what stands in `sect-districts.json` and is not in the layout is given open ground within the district by dice of
its own. What finds no room is named in the report. A town of `town-spots.json` that the land does not have is named too.

**Look for in the report:** `NO MODEL YET, left out` (one line with all of them), `NO ROOM for`, `NOT PUT DOWN`, `has no point`.

**Things in a room:** a room's `things` are found by their own id, or by the plan's `spot`.

**Small things:** LB and RB no longer move the camera while the flute is out. A bell is rung, and hung only at a mark called `hook`,
`hang` or `second`. What has first to be fetched says "Pick it up". The stove rides on the back.

**Words that now happen:** `breath` and `air` (hurrying on dry ground; in water, walking out of it too soon), `talked`, `laughed`, `soon`,
`stepped`, `wall`, `aground`, `lay`, `rippled`, `jolted`, `splashed`, `stamped`, `dragged`, `thrown`, `kicked`, `cart`.

**Words that still never happen** (the task can be done, and only not be spoilt so):

- a light struck: `lamp`, `light`, `lit`, `flames`. The game has no light that the player lights
- something chosen or said: `price`, `took`, `right`, `away`. A `wrong` mark or a choice would do it
- the touch of a hand: `forced`, `leaned`, `plucked`, `cracked`, `pressed`, `tight`, `bare`, `thin`, `hit`, `foot`, `thumb`, `pushed`, `high`,
  `missed`, `stung`, `spade`, `thought`. Each needs a small game of its own, or to be cut from the text
- the hour or the tide: `late`, `cut`, `burst`. The engine would have to say when it is too late
- something that happens to one: `goat`, `roof`, `hands`, `shadow`

### Under water

Nobody dives. The four sunken places are insides like the others: one goes in from the surface and is in their cavern. Where a place has
no house of its own, its way down is a stair between stones on the nearest firm ground (`Firm` in LandInsides.cs). For Roofs Below that was
about 570 m off and for the Street behind the Gate 413 m, by the last dry run. A layout can say better: `"down": { "at": [e, n], "facing": 90 }`.
Until their caverns are in the kit, the marks of the Joining Waters and the Whisker can only be waded to, as the ground lies.

### For somebody to choose

- Which birds sit on the perches: thunder eagles on the gate and the dragon's nest, cranes and vultures elsewhere, was a guess

### Unproven

- Whether each moving part sits on its axle, and turns the right way about. It follows the models' notes, not a picture
- Whether the cars meet their landings, and whether the ropes run through the wheels
- Whether 24 m and "within the district" find the right piece and good ground
- How the birds look at rest: their bodies were made to fly or walk

## Third piece (24 December)

Also by writing alone. Core, Game and Editor compile outside Unity. **Nothing here has been built, seen or played.**

| File | What |
| --- | --- |
| `RoomThings.cs` | Kind `room`: which piece of an ordinary room is before you, by the marks the rooms have. Only in a land with something in `"spots"`, and only for the kinds of house the engine answers for |
| `Acts.cs`, `Folk.cs` | `bench` in the answer opens the page of that craft; a stool or a mat seats them |
| `School.Inside.cs` | People, things and marks that are `inside`, by the names of the cavern's spots. Tells the engine once when a place is walked into |
| `Editor/LandInsides.cs` | The way down to `cavern_<place>`: the mouth that stands there, else cellar doors by the house, else a stair on the nearest firm ground. Also the days' people and things (`run.events` of the layout) |
| `MapScreen.Places.cs` | Known, heard, guessed (a patch 250 m round, its middle up to 150 m off), the six signs, the card |
| `Changed.cs` | `kind` smoke, light and door need no model (more in "Last piece"). The rest stay in the report, `NOT PUT DOWN` |
| `Pit.cs`, `KitStreet.cs` | The ground is dug out under `openGrave`; clear glass for `whiskerGlass` and `glassBedPanes` |

- The layouts of 08:52 have `inside`, `events` and `kind`, in the shape this reads. The new caverns are in the kit only after the next set build
- `caveMouth`, `tunnelMouth` and `barrowMound`, where a layout names one and the kit has no model of it: the kit's den, mine mouth and hermit's cave stand in for them (`Instead`)
- `towerStumpOpen` gets a dark floor just over the ground instead of a hole, and is a way down only once it is shown
- A name the cavern has no spot for goes where a crowd may stand, and is told once in the log
- The people of a day are only as good as the engine's word: whoever it does not name that day is not there
- A counter, a stove or a bed is taken for what its mark says. Which shelf is the backroom is a guess (the table `Means`)

## Last piece (24 December)

By writing alone, like the rest. Core, Game and Editor compile outside Unity. **Nothing here has been built, seen or played.**

Read a second time on 24 December, by the session that ordered it: nothing to mend. No land already built uses the new field names (`y`, `up`,
`prop`, `trunks`), so nothing in them moves; their small props do change height by up to 8% once the land has new places (`HeightOf`). Every model a `changed` names has its file. The two ways into Roofs Below are 550 m apart, so
both caverns are never in at once. `raked` in the Sheltered Garden is the path before the bed, on the ground, not the bed itself.

- **In the trees** (`Editor/LandTrees.cs`): a place's `y` is its floor. 2.5 m or more over the ground it is `aloft`, and the ground, steps and
  foundations under it are let be. Each of the `trunks` gets a giant jungle tree 22 to 32 m high. Nameless people with an `up` stand on the
  nearest floor; named people, things and marks find it by a ray as before, now from high enough for the watch at 25.5 m. The ways up are the
  two lifts of the layouts and the stair inside `upperTreeMarket`. Look at: trunk against deck opening, and branches of the wood in the houses
- **`changed`**: any piece of the kit, on the ground and below it. Kinds shown now: `smoke`, `smokeOff`, `light`, `door`, `water` (a pool,
  with a fall into it where it has an `up`), `ground` (raked). Below ground `by` names the spot. Not shown, 12 things: `gone` (boothFourEmpty,
  maskGone, emptyStore, outerEmpty, jarTaken: the thing taken away has no piece of its own to hide), `people` (dogsAtEase, dogsOnWatch,
  dogsByYou, politeDisciples), `roof` (roofMended), `moved` (gongMoved: no gong is laid out), `small` (handOnWall, a picture)
- The barrow that floats does not shift (`moves`: mooredLastLight, mooredEelward, mooredOpen). Its door, its people and its marks would
  have to go with it, or they stay behind on the water
- **Points** written as `at` and `stand` are read. A person, a thing or a mark goes to `stand`, a rope or a moving part to `at`
- **`downBest`**: a second way into Roofs Below, a stone frame on the lamp roof. Its height is the roof's own (`moor`), not the layout's guess
  at the lake's depth. One comes out where one went in. Marks still send people to the stair on the shore
- **Props** as posts and as places: not refused for standing close, on the ground where there is no water, at their true height

### What the ground still wants

- diggersCamp: `mounds` can dig, when `level` is under the ground. For example `{ "at": [7505.1, -2699.8], "radius": 2.5, "level": 25,
  "ease": 1.5 }`, last in the layout's `mounds` (the floor there is about 30). It needs its ride in the same change, or one falls in and
  cannot climb out. The layout has neither, so there is no pit yet
- greenEye: `mounds` could dig the basin, but no line of a region's plan holds still water (`canals` makes stone quays). Missing:
  `"ponds": [{ "at": [e, n], "radius": 45, "level": m, "depth": m }]`, read just after `Mounds()`. The other way is a lake in `mortal.json`,
  which means making the whole rough world again
