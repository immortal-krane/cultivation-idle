# Layout fixes: what the layouts say now, and what the land's code has to do with it

For the C# helper. Everything here is data in `shared/world/spots/<land>.json`, written by `scripts/spots-layout.py`. Nothing here has been
seen in Unity. The heights come from the last dry run of each land: if a land is shaped anew, run the tool again for it before building.

Heights are absolute, in metres. Points are `[east, north]`. `facing` is the way a piece's front (its -Y in Blender) looks, in degrees from north.

## 1. New in each place

| Field | What it is | What reads it |
| --- | --- | --- |
| `reachBy` | `is`: `path`, `boat`, `flight`, `knowledge` or `realm`, and `why`. For what is walked: `m` in all, `dry`, `boards`, `steps` (metres climbed). `meets`: it joins the way of that place. `found`: no way was found, and where it stops | The map's word on how one comes there |
| `at` | A place that was moved has another `at` than `places.json`. **The layout's counts**, for the map mark and for arriving | Map, travel |
| `entries.roads` | Ways of kind `lane`, as before. New: `unmarked: true` on a way to a place that is a secret: cut the path, but show it on no map and no signpost | `LandSpots` joins them already; `unmarked` is new |
| `entries.walks` | Boardwalks `<key>Way1`..., as before | Joined already |
| `entries.climbs` | Flights of steps, piece by piece. New, order 1 | `LandDug.cs`, `LandSpots.cs` |
| `entries.hollows` | Ground to be dug. New, order 2 | `LandDug.cs` |
| `entries.places` with `alightStone` | The landing stone of a place one flies to. It has `y`, so `Exactly(j)` sets it. `womanWhoFishesWithoutALine` has none: one comes down on her rock in the sea (`posts`). `thunderTerrace`, `westDoor` and `sealedAbode` had a way on foot already | Joined already |
| `entries.landings` | Each boat place has one on dry ground by the water, but two: `lateBoat` is met on open water, and `roofsBelow` is dived to from the shore (`down`). New: `hidden: true`, keep it out of the list in `OwnBoat.Choose` until the player has been there | Joined already; `hidden` is new |
| `changed` with `model`, `up` | What the second layer adds, beside whom or what its writer named | As the others |
| `inside` with `by` | A person, a thing or a mark inside, with no spot of its own in the cavern: put it 1.2 m from the one named in `by` | Order 9 |

## 2. Orders

**Order 1. `entries.climbs`: stairs up steep ground.** Each is
`{ id, name, of, wide, steps: [{ model, at, y, facing }], bed: [{ from: [e, n, y], to: [e, n, y], half, bank }] }`.
- `steps`: place each model exactly at `at`, its origin at height `y`. The models are `steps<Stone|Log|Cliff><05|10|20|30>` (they climb 0.5, 1, 2
  and 3 m, 1.5 m forward for each metre) and `steps<...>Pad` (a landing). The origin is the middle of the plan at the height of the **lower** end;
  a landing's top is at its origin. They have ramps to walk on and footings 3.2 m down, so do not lift or tilt them.
- `bed`: the ground under them. Along the line from `from` to `to`, within `half` metres to either side: `ground = min(ground, line - 0.05)`.
  Beside it the bank rises `bank` metres for each metre outward (3: a cut in rock) until it meets the hill. **Only ever lower the ground**, never heap it up.
  `FoothillsSect.StairBed` does nearly this. Do it after the lanes are cut, and keep trees, rocks and grass off it by 1 m.
- Join `climbs` in `JoinSpots` like `walks`, and let the walking check go over them.

**Order 2. `entries.hollows`: ground to be dug.** Each is `{ id, at, rings: [[r, y]...], side?: { bearing, half, soft, rings }, water?, walls, why }`.
- At distance `r` from `at` the height is read off `rings`, straight from one ring to the next. Beyond the last ring nothing is dug.
- `side` is another profile toward one bearing: whole within `half` degrees of it, gone `soft` degrees further, mixed smoothly between.
- `ground = min(ground, that)`. Then, where `water` is given, water stands at that level wherever the ground is lower, within the last ring.
- `walls`: `rock` or `earth`, the ground's look on the steep parts. No grass below the rim.
- Dig before the lanes, the climbs and the houses. The tool has laid the place out on the dug ground.
- The Green Eye (`greenEye`): the hole with its lake at 33 m, a ledge at 38.5 m, two flights of steps (also in `climbs`).
- The Diggers' Camp: three pits. A `lift` in `rides` goes down the first (`basketLiftHead`, `basketLiftBasket`, 8 seconds). Whoever falls in must be able to
  come out by it: call it from below as well.
- Hoofmarsh Stud (`hoofmarshWallow`): the wet pasture, 0.8 m deep in the middle.

**Order 3. The floating barrow.** `run.changed` of `barrowThatFloats` has three moorings, `mooredLastLight`, `mooredEelward` and `mooredOpen`, each with
`moves: "floatingBarrow"`, `at` and `facing`. (`mooredOpen` had the same spot as `mooredLastLight`; it has its own now.)
- One barrow only. When a mooring comes true, move the whole of it: the barrow, its door, the people, the things and the marks whose `on` or `up` belong to it,
  all by the same shift from the first `at`. The last mooring that came true counts.
- Never while the player is on it, inside it or within 60 m: wait until they have left, or until the land is loaded again.
- The plank and the shore post at the old bank stay.

**Order 4. The Sand Reader's Tower.** The star deck is the top of `starTerrace`, 1.4 m up; `deck`, `first`, `second`, `dawn`, `star1`, `star2`, `tube` and Ma Suyin
have their spots up there now (`up: 1.4`), and `farGlass` stands there. `floor`, `wall1` and `wall2` are on the floor inside `saltTower` (`up: 1.62`).
The marks at the Dead King's Sundial go by `away: "kingsDial"`: that one is a landmark of the land's plan, not one of the 392 places.
- To build: `saltTower` is a burnt shell with one floor. The words have a map floor, a library and a cellar. Either a cavern `cavern_sandReadersTower` with those three rooms
  (its door in the tower's doorway), or the words stay about one room. Until then the spots are right for the shell.

**Order 5. The Blood Moon's walks** (`Regions/blackwindMarsh.json`). The blood tower at `[-2404, -3466]` faces 45, so its openings look along the diagonals,
4.4 m from its middle, and both walks stop at 7 m. Change the last point of `shrineWalk` from `[-2409, -3461]` to `[-2407.2, -3462.8]`, and the first of `shrineWalk2`
from `[-2399, -3471]` to `[-2400.8, -3469.2]`. The Moon Tower itself has its own lane and boards to `longWalk` now (`moonTowerLane`, `moonTowerWay1`).

**Order 6. The Goldsteps boat** (`Regions/thousandIsles.json`). It is offered at `[9690, -2140]`, in a field 45 m from the sea.
- `posts`: add `{"id": "goldPier", "name": "the ring boat's pier", "model": "pier", "at": [9750, -2094], "facing": 270, "pool": 10}`. The shore there is at 9735 east, and the water
  under the pier's head 3 m deep.
- `goldRing`: `at` becomes `[9748, -2094]`, `facing` 270. `ringGold`: `over` becomes `[9748, -2094]`.
- A lane from the pier's foot `[9733, -2094]` to the nearest street of Goldsteps.

**Order 7. Smoke.** `smoke` and `smokeOff` rise from a kiln, a chimney, a smoke house or a kitchen now where the place has one, from the piece's own point `smoke` where it has that
(`up` is then the height of the opening). For Kilnrow, whose smoke rises beside its chimney: take the point `smoke` of `longKilnA` and `longKilnB` (0, 9.5, 8.14) and not the middle of the model;
the other kilns have `roofTop` only.

**Order 8. What only the client or a kit build can mend.**
- Blank boards: town gates, the Pearl Palace, the jungle sect's hall, shops, mine mouths. The boards are part of the models. Write the place's name on them in the client, on a plane 1 cm before the
  board (the `sign` of the inside pieces does it already). Where a board has no name to carry, leave it off.
- `resCommonG` (`art/blender/steamkit/rooms.py` line 521, 8.2 by 9 m, two floors): one bed upstairs that nobody can reach, in every land that has it. What is known is in
  `unity/out/handover/world-overhaul/prep/faults/faults.md`, lines 861 to 881: in houses that were stretched to fit, the bed ends up just past the fixed 1.6 m the check allows, and a mend of the recipe that was
  tried on paper did not help this type. So the spot where one stands at that bed has to be stretched with the house. Do not make the 1.6 m longer. It needs the rooms' own check to be seen, which was not mine to run.
- The house in Cloudrest at `[109, -69]`: two of its four spots cannot be reached. Five houses in Azure have a door nobody can come to. Both are found by `PeopleReport.Beds` and `RoomCheck`; the houses
  are dealt out in Unity, so their numbers are only known there. Turn the door to the street, or leave the house out.

**Order 9. Inside.** What the second layer puts inside a cavern has `inside` and `by`. A model named in `changed` with `inside` goes on the floor beside `by`, against the nearest wall.

**Order 10. The words' `up`.** `about[].up` is not read by `LandPlaces`, and an `about` piece in water or on a road is left out. The tool writes no such piece now; keep it so.

**Order 11. Beasts that keep watch, and beasts that do not** (client: `School.Beasts.cs`, sums in `Core/Watch.cs`). All of it goes into a place's `run`, all of it is optional.

```jsonc
"eyes": [ {                              // being seen by one of these counts as being seen by a person: `seen` comes true
  "id": "oldEye", "beast": "blackwaterCrocKing", // a creature of the game (Beasts), not a kit piece
  "long": 8.5,                           // or "tall": metres; left out, the creature's own size
  "at": [-3437.8, -3475.8], "facing": 149, "up": 0,
  "sees": 18, "wide": 130, "looks": 70,  // how far (m), how wide (degrees), and where to against `facing` (70: to its right)
  "hours": [23, 5], "does": "lies",      // lies, stands, grazes, walks, looks, sleeps, flies (with `up`), clings (to a wall)
  "walk": [[..],[..]], "pace": 0.6,      // there and back
  "doors": [ { "at": [..], "facing": 90 } ], "stays": 0.75, "behind": 2.5, // one of several doors: hours at each, and how far behind it is unseen
  "after": "x", "before": "y",           // only once this `changed` id of the place is true, only until it is
  "day": [ { "hours": [..], ... } ]      // several turns with the same keys, instead of one
} ],
"beasts": [ { ..., "n": [6, 7], "how": "row|ring|about", "apart": 1.6 } ], // the same without watching, and more than one of them
"gather": [ { "after": "festival", "at": [..], "n": 14, "around": 7, "looks": ["townsman", "townswoman"], "hours": [8, 20], "does": "looks" } ] // a crowd that is only there then
```

It turns its head first (from a third of the way to being sure) and makes its warning sound once, softly. It takes 0.8 s to be sure. By night it sees three quarters as far; whoever stands still is seen from
nearest, running steps are heard behind its back within 5 m. `after` and `before` may stand on people's turns and on things too. A `changed` id may be `not:x` (there until x) and joined: `a+not:b`.

- By hand, written now: `blackwindMarsh.json` `baskingBanks.eyes` (sees to his right only) and `cloudpiercer.json` `leopardsThreeDoors.eyes` (three doors, 45 minutes at each).
- In the shipped layout now, with `beasts` and `gather`. The guards of `bloodMoonOutpost` that came later see one: the patrol (`lantern`, `fifth`) walks its round (`rounds` in `blackwindMarsh.json`), the man on the landing stands.
- **Crowds on the 47 event days**: in `Editor/LandInsides.cs`, `Days(run)`, before `run.Remove("events")`, one `gather` for each day: `after` its first `changed` id, `at` its own `at`.

**Order 12. What gives, what drifts, a sky of its own, and boats** (client: `School.Adrift.cs`, `Rides.cs`). Same rules.

```jsonc
"gives":  [ { "at": [..], "up": 1.2, "kind": "post|board", "bears": 1.2, "away": 4, "wide": 0.42 } ], // trembles, goes down under one, comes up again when they are off it
"drifts": [ { "kind": "lamp|boat|devil", "n": 12, "line": [[..],[..]], "pace": 0.4, "back": false, "hours": [18, 23], "after": "x" } ], // lamps and boats are seen on water only
"sky":    [ { "after": "x", "kind": "storm", "below": 60, "strength": 1, "wide": 260 } ], // `below`: it lies that far under the place, as a sea does; without it, it is the weather there
"rides":  [ { "id": "boat", "kind": "boat", "name": "Sit in the boat", "line": [bank, water, ..., water, bank], "seconds": 40, "back": true } ] // no oars, no rope
```

All of these are in the shipped layout now (`scripts/spots-layout/<land>.json`), positions worked out and not seen: the five dust devils, the storm under Stillrain, seven stakes that give between the marks of the Stake Field,
lamps at the Joining Waters (five on any evening, 26 on the Water Lamps day), boats at Nine-Paddle Landing and Last Light, and the boat with no oars over the narrow water beside it.

**Stops.** Twelve places move: nine have `stops` and take their loose pieces along (`goes`), so nothing of a camp is left where it was laid out while it is elsewhere. What comes by what was done has the id `stop:river+maskBowl`.
The Barrow That Floats has its moorings as `moves` rows with the ids `stop:cranes`, `stop:roofs`, `stop:tallow` (Drift.cs already asks for them), and no `stops`, or it would be shifted twice. Caravan Rest has none on purpose: the caravan comes by the other towns' own rows.
`halfwayKettle` has no change of place at all. The Lashed Market has 24 boats that stay, and the 25th at the end of the rope is another one at each stop (`changed` rows with `stop`; the seed boat and the pickle boat are the same model for now). For the C#:
- The event days of a moving place are laid out at its first stop only.
- `windmaneFlats` cannot move as a whole, only its herd: `School.Beasts.cs`, `Holds` wants `Shows(p.name, after) == 1` instead of `p.there.Contains(after)`, so that `after: "stop:reeds"` works. There is no creature for a horse either, so no row was written.
- The market's stop at the Dry Boot is 400 m west of the inn: no water nearer is wide enough for its boats.

**Order 13. The ten lasting changes.** The rows are in `LASTING.md`, "What the client can do now", and in the shipped layout.

**Order 14. Water to swim in, tides, flags and heavy ways** (client: `School.Waters.cs`, `Errand.Slips.cs`, sums in `Core/Bargain.cs`). Same rules; `waters` belongs in the list of keys in order 11.

```jsonc
"waters": [
  { "at": [..], "r": 40, "swim": true },                                       // one may swim in the water that is there, inside this circle and nowhere else
  { "at": [..], "r": 45, "low": -0.3, "up": 0.6, "high": [5, 17], "swim": false }, // a tide: metres against the water (or the dry ground) at `at` now; high water at these hours, low half way between
  { "at": [..], "r": 12, "low": -0.1, "up": 0.8, "after": "sluice" }           // no hours: it fills once the change has come true, 12 cm a second
],
"marks": { "step600": { ..., "heavy": 0.6, "flag": true } }                    // `heavy` 0 to 1: the strength it has taken by then; `flag`: on a course by marks, whoever slips is set down here again, twice
```

The outer quarter of a tide's circle slopes away, so `r` wants to be a third more than what is to be covered. Keep `up` under 1.1 where one must still wade. A course by time needs no `flag`: all its marks are.

In the shipped layout now, hours and depths not seen:
- `standingWater` is moved 146 m along the shore (its old spot is 14 m up, over 3 m of water): the twelve posts go out in one row from 0.3 to 1.7 m deep, and one may swim beyond the ninth.
- `townSaltgrass` and `oysterRacks` have their tides as given above. No water lies within 66 m of Saltgrass: its tide comes over dry ground, so look whether it runs into houses.
- `nineHundredthStep`: the nine marks go up the way to it, and the load grows by a tenth at each.
- `flag`: every third mark of a course by marks that is walked and has more than seven marks, set by the tool.

**Order 15. What moves by itself, water in caverns, and people who go together** (client: `School.Moves.cs`, `School.Waters.cs`, `School.Beasts.cs`; the form is in `CLIENT.md`, "What the layout may have"). `motions` belongs in the list of keys in order 11.

In the shipped layout now, written by hand in `scripts/spots-layout/<land>.json`. Positions are worked out from the dry runs. **Nobody has seen any of it in Unity.** "Out" means that the piece is no longer among the `entries`, so it does not stand twice.

| land | place | what is in the layout | look at in Unity |
| --- | --- | --- | --- |
| soulValley | `starTerraces` | One ring on its stand, 5 m from the lid one sits on, once round in 90 s. Two rows: `ringStand` and `ring` | It turns all the time, also while the words say that the rings are stuck: no change of the place says so (wanted: one that comes with `starTerraces.rings`). The words have five rings as big as a house, on the roof |
| soulValley | `lampNeedles` | `bridge`, 10 m, from [-3252, 2807] to the south, over a dip of 1.8 m, sways, `tread` | Both ends lie on the ground of the dry run, to 0.1 m. If the land is shaped anew, look again. It is no chain bridge between needles: the land has no gap there |
| soulValley | `ninefoldArrayField` | Four of the 81 way marks, out; they shift 2.5 m every 6 hours | 77 stand still |
| soulValley | `doorOfTheGhostKing` | Officials 3, 6, 8 and 11, out; they turn up to 25 degrees while nobody looks | Whether they stand level on the cut ground |
| soulValley | `lanternVixenWood` | Five false lights that wander, 19 to 5 | That none goes into a tree |
| soulValley | `moonOrchidCourt` | The sixth bed is in flower from 19 to 5 only | |
| soulValley | `lampRoad` | Twenty with lamps go up from 4 o'clock, along Porter Geng's own way | It is every night. No change says "the night", so there is no `after` |
| soulValley | `townLanternRest` | See below | |
| redDust | `redOrgan` | The ribbons sway, by 14, every 3 s | |
| kunlun | `backPracticeCourt` | Both sentinels, out; they turn up to 60 degrees while nobody looks | |
| thousandIsles | `lampNobodyLit` | The lit lamp throws a beam, once round in 24 s | It hangs at the lamp by the house, 3 m up. The tall lighthouse `reefLightTall` stands 17 m away and has none |
| thousandIsles | `keelrest` | On launch day a junk lies afloat beside the slips, [7953.3, -1103.7], and goes out 20 m once `launched` is true | It does not come off a slip: ribs stand on all three. On later launch days it lies out there from the start, since `launched` stays true |
| leviathanCoast | `driftrow` | On frame day the house grows at the spot of `newHouse`: 8 to 11, 11 to 15, 15 to 20 | It is gone from 20 o'clock until the new house stands |
| willowmere | `whistlingCanes` | Eight clumps of cane sway, five stand still: by the still cane and by the four upright marks | The model is the bamboo one gathers. Whether it looks like something to cut |
| leviathanCoast | `thirdTideCave` | Tide from the mouth, 1.05 m at most, high at 5 and 17 | The cradle lies 3 m above it |
| thousandIsles | `tideLockTomb` | Tide 1.0 m deep at most, high at 5 and 17 | The first line on the wall is at 1.6 m. To reach it one would have to swim, and the way out is under it. Not tried |
| willowmere | `sluiceUnderTheDyke` | Tide in the low rooms, 0.7 m at most, high at 5 and 17. The three wheels and the way out stay dry | |

Left out, and why:
- `spadeCamp`, the heap that grows: there is no change for the stages of the digging, only `pitTurfed`, when it is all filled in. It wants two ids from the writer.
- `tombOfTheTollSaint`: the three clay saints are built into the cavern (`cave_redDust.py`). A second set would stand in the first.
- `diggersCamp`, the drum: `LandParts.cs` puts a `ropeDrum` on every `basketLiftHead` by itself, and it goes round with the lift. A row would put a second one into it.
- `lung`: the client takes a tide away as soon as it is less than 3 cm over the floor of its spot. All spots there lie 0.7 to 0.9 m over the lowest floor, so the water would come and go at one stroke. It wants a spot on the lowest floor.
- `pearlStair`: the court under the stair is dry in the words, and people live in it. The nine flooded rooms (`deep`) are not built.
- `roofsBelow`: one would have to dive to the street, and nobody can. The street has dry rooms and marks, and a tide would drown them.

**The lamps of Lantern Rest.** No water lies within 150 m. A garden pond of the kit (`pondLarge`, 7 by 5 m) stands behind the houses now, at [-2623.65, 1986.38], all year. The marks `edge`, `set` and `letGo` and the thing `bank` are at its rim.
On the night of all the lamps, 19 to 24, five floating lamps go about on it. Each has its own `up`, reckoned from the ground of the dry run: look whether they lie on the water. The words still speak of a river, a bridge and a far bank.

**Small lights, sounds, beasts in a cavern, and what comes true with a mark** (`motes`, `voices`, `beasts` with `inside`, `did:<mark>`; the forms are in `CLIENT.md`). Laid out too, and nobody has seen or heard any of it in Unity.

| land | place | what is in the layout | look at in Unity |
| --- | --- | --- | --- |
| soulValley | `mothfall` | Moths settle at the seat stone, 18 to 4 | |
| blackwindMarsh | `moonTower` | 300 flames lean in the Soul Tower, four floors | `up` is 4.8, 8.6, 12.2 and 15.8: the client counts from the foot of the piece, whose first floor lies 2.9 m over it, and not from the door. If they hang too high, take off 2.9 |
| venomJungle | `glowingRain` | The light runs along the six marks of the race, 108 caps, in rain, 20 to 5 | It walks. In the words it runs when the rain is hard |
| frostpeak | `rocsSill` | Down blows at the tufts | |
| blackwindMarsh | `tombOfTheNinthSerpent` | Seven pythons lie in the tomb; `smallest`, `middlePy` and `largest` are in there as well | **The cavern must be built again first.** Until then its file has none of these ten spots, and the task `steps` cannot be done. The tool takes them as known (`LATER_SPOTS` in `spots-layout.py`; take that out afterwards). All seven are of one size, and in the words they are not. They lie there before `rooms` is done as well |
| emberWastes | `ashCraneRookery` | On the morning they leave 24 cranes fly over the hide, once, from 6 o'clock on, in under half a minute | The words have forty, and they go while one waits, whenever that is between 4 and 8. The two will seldom fall together |
| fallenBattlefield | `orderOfTheLevelGrave` | Sweeping day: 6 stand by the jars and 8 on the other side | They stand, and do not sweep |
| fallenBattlefield | `strawArmy` | A straw man at each of `man1` to `man10`, a step from the mark; a struck one is gone | |
| ghostlightFens | `townLampwick` | A lamp post at the seven pole marks, out, and lit once that mark is done | The post is the one of the lamp sect's road. The dry run does not say whether a lamp of the street stands near |
| 22 places in 12 lands | | 70 sounds | None is moved: no place of theirs has moved |

There already before this: the boat that comes in at `townGullwatch` (`drifts`), the round of `townLotusRing` (`rides`), the storm over `blueFireOnThePines` (`sky`). `CHECKLIST.md` still calls them missing.

Left out, and why:
- `blueFireOnThePines`, blue fire on the tips: the dry run has no single trees in it, so no pine is known, nor how high one is.
- `paperProcession`, people who go along: they are of paper, and there is no such body. Nor is there a change for the nights on which they go; with people of flesh every night it would be another story.
- `eelward`, set nets: the kit has a rack for nets and an open lock, and nothing that is a set net.
- `spadeCamp` and `hallOfSmallNames`, by mark: no piece shows a washed board, a basin on the floor, or a layer of earth taken off.

**The marks of the days.** Six tasks had marks that lay nowhere: `spots-read.mjs` reads `living/drafts/events.ts`, and what was written afterwards stands in `days.ts`, which the tool never saw. It reads both now, so the people, things and lasting objects of `days.ts` have their spots too.
A mark of any task that lies nowhere is WRONG from now on. By hand: `"days": {"<day>": {"<mark>": [east, north]}}`, metres from the place, or the name of a thing or mark.
Still false: `ropewater.boards` has `middle` and `far`, and those are marks of the rope walk, 48 and 102 m off. The layout has spots for them at the landing (`events.newRope.marks`), but the client keeps the mark the place has by that name. The words want ids of their own there.

**Held by the tool.** It says WRONG for a motion whose model the kit has not, that moves in no way the client knows, that waits for an id nobody makes, that is put down twice, or that stands in a house; for anything in `motions`, `waters` or `gather` farther out than the place reaches;
and for water in a cavern that lies at no spot of it, that is deeper than 1.1 m without `swim`, that leaves nowhere to stand above it, or that is not measured at the lowest floor. Also WRONG: motes and sounds the game does not know, a sound at a spot or with a mark that is not there, `did:` of a mark the place has not got, and `did:` in `after` or `before`. A row with `take: "<model>#n"` is a piece of the place itself: the tool gives it its place and takes it out.

## 3. How the ways are found, and what counts as found

The whole land is walked from all of its roads at once, 4 m at a time, then the way a metre at a time. Where the ground is steeper than one can walk, flights are laid with a landing at every turn:
no cut deeper than 3 m, no foot longer than 3 m, no flight over another, clear of all houses. Then it is walked again from the road to the door, half a metre at a time,
over the steps' real heights and the ground between them, with a stricter limit than the layout's own (0.8 m up in a metre). Only then does the flag go.
Trees and rocks are not known to it. Water that boards can stand in is crossed on boards, up to 6 m deep.

Which way a place is reached is taken from `access` in `places.json`; where the place itself says something else, `REACH` in `scripts/spots_pieces.py` has it with the reason.

By hand, a place's `run` takes `motions`, `motes`, `voices`, `waters`, `eyes`, `beasts`, `gather`, `gives`, `drifts`, `sky`, `rides`, `arrive`, `kept`, `changed` (over the row of that id), `turns` (somebody's whole day), `moves` (somebody stands elsewhere once a change is true), `stops` with `goes`,
`rounds` (a patrol from mark to mark) and `heavy`; `later` gives a second-layer person or piece its spot in metres from the place. A point is `[east, north]` on the land, or `"mark"`, `"mark 2 -3"`, `"mark > mark 0.5"`. The tool holds them against the words, kinds and creatures in the client's own source and says WRONG.

By hand, in `scripts/spots-layout/<land>.json`: `put: [e, n]` with `why` moves a place; `wide` lets the walk look further round it; `marks`, `things`, `people` and `items` as before.
In `scripts/spots_pieces.py`: `DIG` (the hollows), `SET` (what stands up on something), `ON_WALL` (second-layer pieces that hang), and in `AT` the new form `on <piece> ~<right>,<back>,<up>`.

## 4. The second layer

`src/steam/spots/more/*.ts` is read with the rest. A new person or thing stands beside whom or what `by` names; the marks of its tasks are found as all others are;
a `changed` with a `model` stands there with room round it, or hangs on the wall, or lies up on the deck; one without a model is smoke, light, door, water or something small by its name.
What was laid out before does not move. The wishes in the records' `layout` rows were read by hand: nearly all name a spot the tool finds by its id; those of the last round that a player would notice have a line in `AT`. Rows about rooms under the ground and kits are not the layout's.

## 5. Where it stands

- First 308 of 392 places clean, now 331 of 392; 61 flagged, none impossible. No flag about a way in is left. Each flag is one plain line for Unity: 39 places on steep ground that must be cut, 19 islets to be heaped up, 3 that want a wider reach.
- `reachBy`: 323 by path, 39 by knowledge, 16 by boat, 8 by flight, 6 by realm.
- Reach in `places.json` is too small for (the layout has it as `needsReach`): `standingWater` 12 to 52. `moonPool` and `beastHead` fit into theirs now.
- Moved, as no steps held where they were: `manOnTheLastStep` (47 m), `eldersLarder` (278 m, to a ledge at 307 m), `isleWithNoName` (41 m, from the top of its rock to the strand). `places.json` has the old spots still.
- The second layer has a spot for every new person, thing and mark. 25 of its models are not in the kit yet, and every piece has room. Each is named in `unity` of its place.
- The last three tasks that nobody could spoil have somebody now: a crane keeps watch at `craneFlats` from 4 to 10; Nuan looks out at `townFrostmarch` until midnight, and after that nobody does; Goudan runs round the second trunk at `woodThatLiesDown` from 14 on.
- **Courses on foot.** A mark with `after` was laid where the last one was, so that whole courses lay on one spot. On a course that is run on foot each mark has its own spot now, and one that another task has laid stays where it is (that was `nineGaps`). The tool says WRONG when two of them are nearer than 4 m.
- **The Garden of Seventy Gates** is a hedge maze now: three rings with their gates, three openings, a dead end, and the heart in the middle.
- By hand and new: a boat in from the sea at Gullwatch, a boat to sit in at the Two-Lantern Crossing and round the Lotus Ring, lightning at the Blue Fire (after its last task, 20 to 23). At `townLanternRest` the lamps float on a pond (order 15).
- Opening hours: every task was held against the hours of whoever offers it, and none was wrong. The hours of the shops the client deals out itself were not looked at.
- The dry runs of the Azure Foothills, the Blackwind Marsh and the Leviathan Coast are newer than those the first count was made on.

## 6. The small orders and the Returning Lamp

- `shared/world/order-spots.json` has a place for each of the eighteen small orders. The tool reads it after the other two lists. Nothing is measured from these places, so nothing else moves. Their people carry `lore`, and the marks of `order.*` lie in the same place.
- Straw Raft, Two Scales and Paper Knife stand before a house that is there already. The other fifteen are new places, most of them with fewer houses than `sects.md` counts.
- A land's plan switches them on with `"spots": ["orders"]`. They are not on the map: a pin wants words, and none are approved.
- By hand, `lore` puts people and things of the Returning Lamp into a district that is laid out already (`scripts/spots-layout/soulValley.json`). What was there stays where it was.
- The tool found no fault in them. Nobody has seen any of it in Unity.
