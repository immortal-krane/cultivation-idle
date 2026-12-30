# The second round: what is cleared, and in which order it goes on

Read by "clean up lands 1 to 4", from 25 December, against main at `39c55495`. Paper and a compile outside Unity only: **nothing here has been seen in the game.** The first round is `REVIEW-D1.md`.

| # | Draft | Verdict |
| --- | --- | --- |
| 1 | `home-and-sound/home-1-engine` | cleared |
| 2 | `home-and-sound/home-1b-button` | cleared, after 1 |
| 3 | `home-and-sound/home-2-unity` | cleared, after 1 and 2. The hall has to be in the kit first (end of `REVIEW-D1.md`) |
| 4 | `lairs/lairs-unity` | cleared as cut again in `9ec0bca8`, after 3; `lairs/build-set.patch` goes on today's `build.py`. Then the kit, and Frostpeak and Mirage built again |
| 5 | `faults/map-mends`, `terror-deep-water`, `boats-way-out`, `reed-furrow`, `smith-at-forge`, `summit-line`, `jar-lamp` | cleared, after 4, in the order of `faults/E1-ORDER.md` (`c9bae093`) |
| 6 | `faults/checks-e1` | cleared as cut again in `9976eb67`, after 5 |
| - | `faults/pool-kerb` | cleared, for the kit |
| - | `faults/tidewatch-channel` | cleared, only with the Coast's next build |

The first four go on in this order and compile together as game, editor and pack with 0 errors, also with any one of them left out. Taken out again, today's files are back byte for byte.

## 4. Rooms behind Whitefang's den and the noon tomb

**What was asked, as read in the code:**

| Asked | Found |
| --- | --- |
| One can always come out | Yes. The way out asks only where one stands: no hour, no terror. One comes out at 2.4 m before the tomb's door and 0.9 m before the den's middle, both clear of what takes one in |
| After a save made inside | Yes. A save made below is kept as standing before the mouth, so it opens outside, also after 13:00 |
| Nobody gets in while the terror fights | Yes, by the rule that is there (`Hunts.Pinned`). While one is below, the terror goes to sleep, and is not set down in sight when one comes out |
| The tomb by the clock, 11:30 to 13:00 | Yes. The sand is all the way down for that whole time |
| An old save never inside an unbuilt room | Yes. No save holds a place below, and a mouth has no way down until its land is built with the room in the kit |
| The save's shape | Not touched |

The nearest other cavern is some 800 m from the tomb and there is none in Frostpeak's plan, so no two caverns lie in each other.

**Went back to structures, and all three are mended in `9ec0bca8`** (what was wrong then):
1. **Two checks in the game stop the clock at 10:00, when the tomb is shut.** `CavernTour.cs` walks into every way underground and would say FAIL "was not taken in" at the tomb. `HuntsTour.cs` with `-lair mirageSands` would say FAIL at "with it dead, the same mouth takes them in"; and its refusal before that would PASS for the wrong reason, since the clock keeps them out and not the terror. Both need noon at this mouth.
2. **No check of its own.** Nothing tries the tomb at 11:00, 12:00 and 13:30, or coming out after 13:00. `PLAN.md` names these for the pictures; they belong in `CavernTour.cs`, so that they fail without the patch.
3. **`build-set.patch` and the hall's `hall/build-set.patch` do not go on together:** both add their line at the same place in `build.py`. One of them has to be cut on the other.

**Small, mended too:** in the condition the hour could be asked before `Hunts.Pinned()`. As it stands, somebody in the shut tomb's doorway with the terror on them is told "Not with a beast at your heels", as if it were open.

**To look at in the first pictures:** where the fade begins at both mouths (the den's dark is a painted cup), and whether walking to the tomb's black wall feels like walking into a wall.

Not tried: Unity, the game, the paper check of the rooms (the author ran it), and the two models, which were only read.

**Read again, `9ec0bca8`:**
- The caverns check stands in the tomb's doorway at 11:00 and 13:30 and must be refused, goes in at 12:00 and walks out at 13:30. It says FAIL if Frostpeak or Mirage is in the game and its room was not entered, so it fails without this patch, and also until those two lands are built again.
- The terror check sets this mouth to noon before it tries the refusal.
- `Hunts.Quiet_` is called by the caverns check alone; the game never calls it. With it no beast is on them in that check, at any cavern. That a terror keeps them out is tried by the terror check, with it awake.
- Small, not in the way: `Quiet_` does not take down a hunt's words that stand on the screen at that moment (`Hush()`), and while `Says` is true nothing below is asked to be looked at. It can only happen if the check starts beside a beast, and would then be a false FAIL.
- Compiled again with the home's three: 0 errors as game, editor and pack. None of the checks has been run in the game.

## 5 and 6. The mends after D1 (E1, `c9bae093`)

Read against main at `c9bae093`. Each applies there by itself. The compile of all together is the author's (`E1-ORDER.md`), not run again by me. Nothing has been run in the game.

**`checks-e1` went back, and both places are mended in `9976eb67`** (what was wrong then):
1. **`LastLandsTour.Clear` runs into the cultivator.** `FollowCamera.Solid` holds people and the cultivator's own capsule. Three pictures are taken from the cultivator's own eyes (`beasts`, `clouds-street-dawn`, `clouds-seat-dawn`), so `CheckSphere` always finds them there and the camera always moves off; the seat's picture is then no longer the view from the seat. People and any `CharacterController` have to be left out, in the sphere and in the ray.
2. **`FolkTour`: whoever is put aside looks north, not at the person** (`Put(Aside(who), 0f)`). A person out of sight does not walk, they are set down at the other place (`Folk.Day.cs`, `OutOfSight`), and the line passes without legs too. So the walk may go untried, and the picture may show nobody. It has to face them.

**Looked at hardest:**
- **Boats.** The gate's point lies on a tile of the land, so the water's height is there to read. With the berths moved, `length`, `gone` and `tried` are all made anew from the gate, and the boats stay hidden until the harbour is known to be open or shut. They cannot be moved twice. The Isles have no gate and start as before. With the channel dug they lie at the pier again by themselves. To look at: three empty boats lying in open water before the Sea Gate by night.
- **Smith.** The cause fits the code: the look is made once, within 40 m, also while one is still being set down. The smith is placed about 0.95 m from the anvil by the forge's own plan (1.7 m is allowed). Still likely, not sure. Wished for, not in the way: when the check fails, let it say whether the forge was looked for, whether it was found real and how far the anvil was, so that one run is enough.
- **Jar.** The lantern stands 0.9 m from the broken jar, in the same frame, and goes on and off with the other lamps. It has no body: one walks through it.

**The words** of `summit-line` are for the owner to see: "The last step. Everything you climbed is below you now."

**Read again, `9976eb67`:**
- `Clear` leaves out people and every `CharacterController`, in the sphere and in the ray. Whoever is put aside faces the person.
- `smith-at-forge` was changed after it was cleared, and stays cleared: the check's line now ends with what came of looking for the forge (`Crowd.Sought`). It only notes numbers during the one look; nothing in play changes.
- `together.cjs` took the "terror" in a folder's name for an error. It now looks for the whole word, and the compiler's own exit code and the made file still count, so it is no weaker.
- Both patches apply to main. The compile (ALL PASS, also with each one out) is the author's. Nothing has been run in the game.

## 7. The plans for lands 1 to 5, and the builder's new part (`prep/d2/`)

First reading of `1e2e92bf`: sent back, nine things. Second reading of `1cb6e26a`: **cleared on paper, all six patches** (`land-stands`, Azure Foothills, Willowmere, Blackwind Marsh, Red Dust, Ember Wastes). They go on `db5312a9` (steam-lore) and the five plans parse. Read only; not compiled by me, nothing run in Unity.

**What was wrong and is mended**
1. The Long Boardwalk was open over deep water on both sides while `walkBay` is missing. Now that length keeps its rails without the bay, and the report says so.
2. Four pieces in the Marsh lay wholly under water. The lowest now shows 0.38 m, the rest 0.46 m or more.
3. The ground was not levelled under the smithies, shrines, trunks and the warm spring. `StandPads` does it, last of all pads and never within a metre of another's house. What is `paved` stays as it is.
4. The trades of a quarter were written without their second word. Now they are chains like every other, a town keeps the last house of a trade, and the report tells the end result.
5. The Marsh, Red Dust and Ember have no `"spots"` key. The pages now say who adds it.
6. The hidden way's start: the page names the walk that lands on its islet. The islet being one dry piece is the author's ground data, not checked by me.
7. The slag channels began in bare ground. They now hang on the smelters, and their turn is right.
8. New mangroves and `reedWay` stood first in their lists, which would have changed old reeds. They are last now.
9. The 52 errors of the pack compile came from an old Core reference: the same with and without the patch, and 0 with today's. The author's own compiles, not repeated by me.

A land without the new keys builds as before, dice included, as far as reading shows. No save, reward, price, pace or lore is touched.

**For whoever builds**
- Add `"spots": ["all"]` to the Marsh, Red Dust and Ember plans just before the build. No patch does it.
- Read the line "levelled under": it names the place where the ground differed most. Over about 1.5 m, move the piece. The warm spring (4650 E 180 N) is the likely one.
- Ember: three slag channels and three basins. The basin at the crater's edge smelter is tight against the footpath. Since `b57d15e4` the report says when a smelter has no room for its slag (asked for in this reading; that line itself was not read again).
- Look at one slag channel from close by: the smelter's gutter has a stone edge there with no opening, so the glow may seem to come through a wall.
- The Marsh: if the report says "the walk there KEEPS ITS RAILS", the bay is missing. Walk both gaps, and fall in on purpose.
- Willowmere: the new hill and ditches may move seats, hunts or herb spots again. Keep the list from before to compare. **Question 20 is still open.**
- The far pictures hold 37 kinds of 40. Four more in any other patch double both sheets.

## 8. The plans for lands 6 to 8 (`prep/d2/`, `9a60c4fd`)

**Kunlun and Mirage Sands: cleared on paper. Frostpeak: back, for the bell's lane.** All three go on `land-stands`, and on today's main, where the D1 patches that touch Mirage's plan already are. Measured on the ground of the last trial builds (`x-b3b`, `x-b2`, `x-b3a`), with the new mounds laid over it by my own script. Nothing compiled or run in Unity by me.

### Frostpeak: must be mended
1. **The bell temple will very likely move, and the bell will not.** `Raise` picks among 260 throws within 5 m and prefers what is nearer a road. The new end of the lane changes that: in my copy of the choice the temple moved with all 400 sets of dice I tried, by 5 m on average. My copy does not hit the real dice, so this says that it moves, not where to. But `ring-the-bell` hangs the bell at 4150.3, 2959.9 (`Wonders.cs:103`, and its check in `FolkTour.cs:208`), and the page does not name that. Mend: `"near": [4150.34, 2959.93], "to": 0`. It throws as many dice, so no later place moves for it. Not `exact`, which throws none.
2. **The lane goes past the corner, up to its old end and back again.** The built lane already passes 0.3 m from 4174, 2934, 28 m before its end at 4185, 2948. The new points start at that old end and return to 4174, 2934. Mend: take 4185, 2948 out, and set the two lanterns (4187, 2943 and 4180, 2952) beside the lane where it then comes out. One of them stands on ground that differs by 2 m today.

With the temple held, the lane's middle passes 3.3 m from its wall, not about 5 m, and stays on the flat top. Without it, some of the places within reach lie on the lane.

**Right:** the wider knoll is flat to 38 m, and its foot ends short of the town's houses. The way into Whitefang's den is clear: the nearest piece is 37 m off.

### Kunlun: cleared, one small thing
- **The hunting ground, the king's clearing and the meeting place should stay.** The new pieces do not count as "built" when these are looked for, the ground stays level, and no dice are thrown for them. No solid piece stands on their ways.
- **Small:** the wall stump at 8092, 1024 stands 0.4 m from the middle of the way to the king's clearing (it runs along 1026 north). Move it to about 1020 north.
- `sect-last-day` names the court at 7984.7, 1009.3 and the hall of the first vows at 7926, 1042.2. The page tells one to read the court and the Broken Hall again: the second should be the **west lesser hall**.

### Mirage Sands: cleared
- **The shut valley can be walked both ways.** From its floor to the second way stone there is a way with nothing over 32 degrees (about 360 m), and 270 m at 36. A walker holds to 40. The walls are 55 to 70 degrees all round but for the gap.
- **Small:** the third stone stands in the trough behind a ridge 20 m higher, so it is not seen from the second. A stone on the crest, near 4784, 2874 S, would lead one on.
- **The dunes:** in step with the low ones. At 4400, 3400 S they lie on top of the old ones, so a few lee sides may just pass 40 degrees. One can go round them.
- **The dry bed** falls evenly from 23 to 13 m, holds no water and touches no road.
- **The noon tomb:** the nearest piece is 93 m from the mouth.
- **The nine wells:** `nine-wells` already has the places of `x-b3a`, the trial with the expansion. The sundial is `exact` and cannot move, so `dial-stone` stays right. Read the wells again all the same.

### For whoever builds
- Frostpeak: compare the temple's line in the report with 4150, 2960. If it differs, the bell in `Wonders.cs` and `FolkTour.cs` must follow.
- Kunlun: compare 8012, 995; 8116, 1033; 7946, 984; the court; the west lesser hall.
- Mirage: compare the nine wells. Look at the seats and meeting places too: new dunes may move one.

### Read again, `e65868eb`: all three cleared on paper
- **Frostpeak, the temple:** held at 4150.34, 2959.93 with the same dice. The ground under it and before its doors is level, and no road comes on it.
- **Frostpeak, the lane:** put through my copy of the builder's route finder, on the ground before the roads were cut and with the new knoll. The copy follows the lane as built to within 5.6 m. The new lane does not double back. It passes 5.4 m from the temple's wall at the nearest, and ends 8.8 m short of the step before the doors. The two lanterns stand 2.9 and 3.8 m from its middle.
- **Its slope I cannot promise:** before the bed is cut the steepest stretch is about 33%, against 31% with the old end kept. The builder cuts it to its limit of 22%. Read that line in the report.
- **Kunlun:** the stump is off the way to the king's clearing, and the page names the west lesser hall.
- **Mirage:** by eye height, on the trial's ground with the valley dug, the first stone is seen from the caravan and each of the next two from the one before. The last is hidden from the crest stone's foot by 5.5 m of ground and comes in sight from the brow, as the page says. All four stand on ground one can stand on, clear of roads.

The list for whoever builds, above, still holds.

## 9. The plans for lands 13 to 16 (`prep/d2/`, `5a057ccc`, with `97f1b83b` and `0cf6f01c`)

Read on paper, on the ground of the 24 December trial (`x-b3b`). All five patches go on `steam-lore` one after the other, also as they stand now with the waystone key. No new piece stands within 7 m of a hunting ground, a king's clearing, a meeting place or a find. Nothing built or seen.

### Southern Wilds: sent back for the two trunks
- **Neither trunk crosses its stream.** 9788, -5580 lies along the east bank over a small bay: both ends are on the same bank. 9268, -4708 lies along the south side, with one end in the water. The streams there are 15 to 20 m wide and the trunk is 14.4 m.
- **(Wrong, see "Read again" below: do not use these two.)** Places where 14 m does cross, water about 6 m wide, both ends dry, clear of roads and buildings (`face` as in the plan):

| Place | Face | Depth | Bank over the water at the ends | Way off |
| --- | --- | --- | --- | --- |
| 8989, -4646 | 10 | 0.5 m | 0.4 m | 26 m from the desert road |
| 8944, -4433 | 70 | 0.2 m | 0.4 to 0.5 m | 68 m from the desert road |

  The first is the better. The second is hardly more than a wet place. One good trunk is enough.
- **One can walk over such a piece.** It has its own solid shape, with a low root at each end. At `wet` 0.2 its back is 0.77 m over the water. From a bank 0.3 to 0.5 m high the steps are 0.2 and 0.29 m at most, and a walker takes 0.3. At 0.25 or more the first step still holds, but do not go higher.
- The idol's waystone: the key does what the page says. The rest is cleared.

### Battlefield: cleared
- **Slopes, from my own sum:** furrow 43 degrees at the worst, over 40 on 0.4% of it; trench 40; craters 24 to 27, but the one at 3420, -3402 is 35. The author's 42, 41 and 34 agree with that.
- **Nobody is shut in.** From the bottom of every crater, the furrow's middle and the trench's middle one walks out with nothing over 34 degrees. Both ends of the trench and the furrow are open.
- **The new ground touches nothing:** no water, no road, no path to a place, no building. The god lies 18 m from its edge, the nearest wall of his ring 20 m, the field house at 1431, -4030 10 m.
- The trench is 1.0 to 1.9 m deep with a flat floor about 4 m wide. A player stands head and shoulders out of it.
- Craters are 2.1 to 5.2 m deep from the lip; the page says 2 to 4. The deepest is 1474, -4466.

### Cloudpiercer: cleared, one small thing
- **The monastery's ground** is level at 48 m already, so its mound changes next to nothing. It may stay or go.
- **It is deep in the cloud.** The cloud's top is at 92 m and the air is at its thickest from 81 m down, so at 48 m one sees far less than 185 m, where the haze is full. The hall will come out of the white only when one is near. Nothing over the cloud tells one it is there.
- **On foot there is no way to a road.** One can walk about 470 m, up to 83 m high, at 40 degrees. Flying out always works: flight asks no realm and costs nothing. That is so in this hollow today, without the monastery.
- L2756 also asks for one find. The page leaves it out, so the row closes only in part.
- **Small:** three of the five pines by the stair stand where the ground drops about 8 m within 3 m: 8590, 3174; 8469.6, 3108; 8506, 3223.6. Move them to a ledge or leave them out. The other two drop 4 and 5 m.

### Ghostlight Fens: cleared
- **The drowned houses sit right.** The foot of each is 0.8 to 1.3 m under the bed where the bed is deepest, so no floor hangs. Roofs stand 3.2 to 3.9 m over the water. The two A houses also show over a metre of wall; B and C half a metre to a metre.
- **Look at the roofs in the picture.** The pieces were made for the sea's floor: weed up to 1.2 m long stands straight up from the tiles, and a lamp burns by the door. In the air the weed may look wrong. If so, that is a matter for the kit, not this plan.

### For whoever builds
- Battlefield: the report's line for ground over 40 degrees may grow by a few cells in the furrow. That is known.
- Wilds: measure the frame time first, as the page says. I did not work out the cost of the new mix.

### Read again, `1f452bd2`: all four cleared on paper
- **Both trunks cross now.** 8584, -5007 (face 90) and 9286, -4719 (face 135): water 8 to 10 m wide and 1.4 m deep under the middle, seen on both sides of the trunk, both ends on dry bank 0.3 to 0.4 m over the water. One can step up at either end. The nearest path is 284 and 178 m away, so a player finds them by wandering.
- **My two places above were wrong.** I took the water's level at the middle for the whole stream, and these streams slope. The author was right not to use them.
- **The two pines** stand on the level of their landings, 1 to 2 m from its edge, clear of the steps, the bench and the roof.
- The pages say what was found.

## 10. The plans for lands 9 to 12 (`prep/d2/`, `7ab73091`, with `49882f17`)

Read on paper, on the ground of the trials of 24 December (`x-b3b` for the Coast and Soul Valley, `x-b3a` for Venom and the Isles). All five patches go on `steam-lore` one after the other. In the trials' ground no new piece stands in water it was not meant for, on a road or in a building, and none is within 7 m of a hunting ground, a king's clearing or a meeting place. Nothing built or seen.

### Thousand Isles: one line missing on the page, the plan itself is sound
- **The stair to the cliff pagoda has no model yet.** Each such stair is made in Blender to its own measure: the world build writes `sectspans.json`, `sectspans.py` makes the piece from it. The kit has no `thousandIslesStair_cliffStair_0`. Without it the stair can be walked but shows as plain beams. The page must say: dry run first, then that piece into the kit, then the build.
- **The shelf:** level at 24 m under stair head and pagoda. The rock behind rises from 24 to 48 m within about 20 m, so it reads as a cliff. The house at 9283, 1630 S keeps its ground (0.4 m of change at most).
- **The stair:** 13.4 m up over 34 m of steps.
- **The lane's end, small:** the ground at the stair's foot is made level at 10.6 m, but the lane comes in at about 8.5 to 9. The last bit is a bank of up to 34 degrees, about 2 m high. One can walk it. A foot at about 9.6 m would make it gentle.
- **The landing on the divers' stage is on the right side.** I worked it out apart from the author: Blender to glTF to Unity is a plain half turn, not a mirror, and doors in the builder are read the same way. The spot lies in the middle of the stage, 0.5 m over the sea, and one arrives facing the figurehead. The shore landing is on dry sand at 1.5 m.

### Leviathan Coast: cleared
- **The channel:** the same points, width and depth as `faults/tidewatch-channel`, so the page is right that it must not go on twice. It takes the bar, now 0.1 m over the sea at its highest there, down to 2.6 m. It runs into the arch of the Sea Gate, whose stone goes down to 4 m, so nothing hangs. No path crosses it.
- **`bonesWay`:** steepest 22%, with next to no cutting (0.2 m). It passes about 6 m west of the ribs and 21 m from the shrine, so it goes beside the bones, not under them. The page and the lane's name ("the way under the bones") say more than that.
- **Hulls:** set about half a metre into the bed. None hangs.
- **Small:** `driftwoodB` at 10784, 792 lies 5 m from the fishing place on the black sand. Look that it does not lie under one's feet there.

### Soul Valley: cleared
- **The bamboo will grow.** The land's swap sends a bamboo tree back to the mix of the place it stands in, and in the grove that mix is bamboo alone. The grove also takes in the road at its west end and the ground round the stele, so look at both.
- **The armoury's store** is thrown last, after every other planned place, so none of those moves. The hunt at 1084 W, 2563 keeps more than the 48 m it asks for.

### Venom Jungle: cleared
- **The lane to the tomb:** about 430 m, steepest 22%. Deepest cut 1.7 m, highest bank 2.2 m, both in the gully near 3480, 4632 S. No water, no building and no kept place on it. It ends 47 m from the middle of the tomb's floor.
- The page says 55 to 63 m up; the gully goes down to 51 m.
- **The vines** hang from the rim of the deck (5.75 m out, the deck is 5.8) and hang at its two sides, clear of the stair at its end. The longer kind is 4.9 m and hangs from 4.5 m, so its tip reaches the ground.

### For whoever builds
- Isles: dry run, stair piece in Blender, then the build. Read the report for a stair shown as plain beams.
- Soul: compare the hunt and the king's clearing at the armoury with 1084 W, 2563 and 1052 W, 2598.

### Read again, `34fb85aa`: all four cleared on paper
- **Isles:** the page puts the stair's own piece first, and its foot is now at 9.6 m. The last bit of the lane is 20 degrees instead of 34. The stair climbs 14.4 m over 36 m of steps. The house beside it keeps its ground to within 0.6 m.
- **Coast:** the lane is named for where it runs, and the driftwood by the fishing place is gone. **Venom:** the page has the gully's height. Nothing else in the four plans changed.

With this, the plans for lands 1 to 16 are all cleared on paper. The lists for whoever builds, in sections 7 to 10, still hold.

## 11. The new pieces of lands 9 to 12 (`163b284f`)

Only what changed was read, on the ground of the same trials and against the models themselves. The four plans go on `steam-lore` in order, after `land-stands.patch` and `rooms.patch`. Both keys the pages wait for are written now: `"on"` in `land-stands.patch`, the lines for the rooms in `rooms.patch`. Nothing compiled, built or seen.

**Cleared: Soul Valley. Sent back: one line each for the Coast and the Isles, and one orchid in Venom.**

### Leviathan Coast: nobody can walk into the jaw
- **The lower jaw is closed at the snout** by a lip of bone about 1.2 m high, and its sides are closed too. A walker steps up 0.3 m, and there is no jump. So today the mouth is reached only by flying, and one comes out of the cave into a pen. The page says one walks in.
- **A line that mends it, tried on paper:** a mound of sand over the lip, after the other mounds: `{"at": [10730, 777], "radius": 4, "level": 3.35, "ease": 5}`. It is 1.15 m over the floor of the mouth and 18 degrees at its steepest, both ways. With it one walks from the beach to the cave; without it not. No water, and 12 m from `bonesWay`. The builder does not level it again, since the jaw is an exact place.
- **The cave itself is right:** it lies between the skull's walls, and no rock comes through the back.
- The raft floats in 0.9 m of water. The shells lie on the gate's stone, 3 to 4 cm off it. The huts and the bones are clear of the new lane and of the ribs.

### Thousand Isles: the wreck's planks fill the door
- **The hole does not show dark.** The dark back of `hullDoor` lies 0.24 m behind its zero, the wreck's side only 0.05 m. So the ship's planks stand in front of the dark, up to about 2 m, and one sees a frame nailed to a whole hull.
- **What mends it:** 0.25 m further out, `"at": [9530.37, -3016.17]`. Then the dark is 6 cm before the planks. The frame stands 0.2 m onto the planks one walks on, which leaves over 2 m, and one still comes out onto them.
- **`prop` and `over` do what the page wants:** the door may overlap the wreck and stands 0.3 m over the sea. The planks are free of the wreck along their whole length and begin at the divers' stage.
- **The fort's lane is gentler than the page fears.** The ground itself is up to 43% near 9404, 2176 S, but the road builder lays it at 22%: deepest cut 1.7 m, highest bank 1.5 m, about 140 m long. No building, way or water on it.
- **The fort's shelf fits:** the walls reach 16.7 m from the middle at their corners, the level part 17. Fill up to 15.7 m on the harbour side, cut up to 13.5 m to the north-east. Its sides are 55 to 70 degrees, so it will look like a cliff or like a heap, and only a picture can say which. No water, road or building is touched. The gate faces the lane's end.
- The shells lie on Pearl Quay's stone.

### Venom Jungle: one orchid on a steep bank
- `orchidMask` at 6465, 5388 S stands on a slope of 40 degrees. 6468, 5393 S is 13 degrees and 3.4 m from the way.
- The crown shares the tree's spot and turn, and begins 5.4 m up. Trees are kept 25 m off, and it reaches 24.

### Soul Valley: cleared
- The seat and the stone face each other and touch nothing that stood in the trial. The fight's room is for whoever builds, as the page says.

### The pirates' village (a draft, in no patch)
Not judged as a plan. The words are plain and tell nothing of the main story. They are new lore and a new trader, so they wait for the owner. The sand bank would also be my choice over a boardwalk.

### Read again, `5e34ea23`: all four cleared on paper
- **Coast:** the sand over the lip is in the plan, last of the mounds. Tried again with that very line: one walks from the beach into the mouth and up to the cave, 18 degrees at most.
- **Isles:** the door stands 0.25 m further out, so its dark back comes before the ship's planks. The page asks for a dark hole, and no longer fears the fort's lane.
- **Venom:** the orchid is on the gentle spot.
- The four plans still go on in order. Nothing else in them changed.

## 12. The last pieces of lands 13 to 16 and the Fens' island (`7ec41630`)

Only what changed was read, on the ground of the trial of 24 December (`x-b3b`), against the models and the game's own rules for water, saves and beasts. The plans and `light-isle.patch` go on `steam-lore` after `land-stands.patch`. I compiled nothing; `light-isle-check.patch` was read but not tried on main. Nothing built or seen.

**Cleared: Battlefield, Cloudpiercer, Wilds, and the Fens' plan lines. Sent back: `LightIsle.cs`, for one fault and two gaps.**

### The island: nobody ends in the water
I looked for a way and found none for the player. They cannot step off a slab into deep water, nor onto one that is not firm yet. While they stand on a firm piece it stays, and if they step on just as it goes, it comes back. Whoever wades where a slab should rise holds that one back. A save on the rock or on the bank finds it up in time.

- **Fault: it also comes up for the south shore.** `Behind` counts everything within 240 m of the rock. That takes in the land south of it, from about 3573 W, 5468 S on, which begins 63 m from the rock and is not joined to the bank. A save loaded there raises the island at any hour of any day, and whoever walks there at four in the morning keeps it up all day. The bank with its shallows lies between 3579 and 3758 W and between 5185 and 5394 S. So `Behind` should end about 216 m past the first slab and about 20 m south of the rock.
- **Gap: a beast left on the rock while its rider walks far off.** Past about 930 m the tile goes, and the island with it. When the rider comes back by day only the player is looked for, so the beast stands in the air over open water until it is called or the island rises. `OnEnable` should look for the beast too.
- **Gap: set down there again without the tile being loaded anew**, as after a lost fight. Only `OnEnable` raises it for somebody being set down. By day they would come to stand on the bank with nothing up, and it stays down, since `Kept` only counts while something is up. They stand dry and can fly off today; but flight is meant to be earned one day. Better looked at in `Whole` while `rig.Holding`, all pieces up at once, with `Physics.SyncTransforms()` after they are moved, since the project does not do that by itself.
- **Small:** the end of the causeway lies within the first slab's margin. Whoever watches from there at dawn keeps it all up and never sees it sink.
- **The way is right:** 1.6 m of water over most of it, then the bank, dry for about 15 m, at most 0.7 m high, and the slabs meet it at both sides. The bridge's stone is nowhere within 0.9 m of a slab. The rock stands in 2.3 m.

### The plans: cleared
- **Battlefield:** the knee's ground varies by 1.3 m under it. No hunt or building is in its way, and the nearest path passes 58 m from its middle. The blue tents have the red ones' measure, so nothing else moves; the General's four stand on slopes of 4 degrees at most.
- **Cloudpiercer:** the ground under the temple's middle is 6 m below its floor, so the builder does take the height the plan gives. The rock rises behind it and falls away under the gallery. The three stones stand on level landings, the four pines 9 to 11 m from the roads.
- **Wilds:** the five new lengths are as long as the old and meet their neighbours. The two leaning ones lean outward, up to 1 m at the top, and stand straight at both ends.
- **Fens:** the three candle racks stand on level, dry ground, off the road.

### Read again, `6bc32a5e`: the island is cleared on paper
- **The south shore is out.** The bank and its shallows run from 36 to 215 m past the first slab and end 5 m south of the rock; the new limits are 216 m and 20 m. The south shore begins past them.
- **A beast really does stay where it was left.** Nothing pulls it down and it moves only when called or crowded, so its place holds while its tile is gone. It is moved to its rider when they are set down somewhere or land from the sword; walking away does neither. So the new look for it is needed, and it comes in time: the tile is in long before the rider is near. A beast wading beside a slab does not count.
- **Set down in play:** all pieces are up and firm before the rig looks for a footing. Where the order within one frame is the other way round, the rig tries the same spot again for half a second, or puts them on the bank, which raises the slabs.
- **The causeway's end** no longer holds the first slab.
- The check's new cases ask for the right things: each looks first that nothing is up. `light-isle.patch` goes on `steam-lore` after `land-stands.patch`, the check on main. I compiled nothing, and the check has never run.

With this, everything sent for the sixteen lands so far is cleared on paper. The pirates' village waits for the coordinator and the owner.

## 13. Fights 6 as it went in (`73c6b066`), and the Bride who is gone (`e7f68883`)
- **Fights 6: cleared, by reading.** Every line is the cleared patches' own. Put together again by machine, only two places clash, in `Herd.cs` and `EngineHost.cs`, and in both the neighbour's words and ours are kept. The small one behind a grown beast is no part of a fight and goes round people, also when the grown one charges. To know when checking: eight terrors' venom now wears down whoever fights them, so `keep-check` and `lairs-check` may say LOOK, driven off, where they passed before. That alone is no fault of the pack.
- **The Bride: the fourth line is right** (`unless` on "Shake your head": nobody shakes their head at somebody who is gone). One small fault beside it: her empty lair says "The lights are still here" at any hour, but the lights of the Fens are out by day. Way out: `from = 19f, until = 5f` on that beat, the hours her own first line has. Sent to lands-13-16.

## 14. Four small mends after D1 (`1f8cb6af`, `prep/faults/E1b-ORDER.md`)
Read, and put on a throwaway index of today's main in their order: all four go on. Nothing compiled or run by me.
- **`page-in-fight`: cleared.** The only pages that open by themselves are "While you were away", shut before the watch begins, the new cultivator's, and the choice between cultivating and gathering, which is the one it is there for. Being driven off is told by a line, not a page. No check opens a page near a terror but the one that says so.
- **`height-seats`: cleared.** It changes only which picture the qi makes. **`lantern-heights`: cleared.** The same questions in the same order, now counted.
- **`terror-no-way`: the way is right, three things to mend first.**
  1. *Its size.* "8 m by its edge" counts half its width, not its length. The sea's terror (9.9 m long) and Frostpeak's (8.8 m) can have their nose under 6 m from them, beside or past the lens, and the points asked lie inside the real body. Reckoned on open ground with their back turned: some of it in the picture at once in under 1 of 100 places, for the largest five. *Way out:* one reach, `Mathf.Max(b.half * 1.6f, b.deep * 0.6f)`, for the 8 m, for the 2 m from the lens and for the ring of points, and eight points round instead of four. Reckoned again: none, and never nearer than 8 m.
  2. *Its shadow.* With the sun behind it, a body 4 to 10 m tall throws its shadow past them into the picture, out of nothing. *Way out:* while the sun is up, ask `InView` also for two or three points along the shadow of its top on the ground.
  3. *Its check.* `den` asks `Glimpsed` whether `Glimpsed` was right, so it cannot fail for 1 or 2: ask the renderer's own bounds against the lens instead. And with `-noroad` it wants them turned: where a rock hides the place from 14 m, it rightly comes after 20 s, before they turn at 25, and that says FAIL. LOOK there, or turn first.
- **Only the game can say:** a terror wakes at 10 m, so one set down at 8 m roars behind them at once. Whether that feels fair wants playing.

### Read again, `5d071ccf`: the rule is cleared, its check wants one more line
- **The rule in the game (`Herd.cs`): cleared.** One reach for the 8 m, the lens and the ring; the added half of its height only makes it stricter. The shadow is followed by the light the game really has, sun or moon. All four patches still go on in order.
- **The check (`InPicture`): it would cry FAIL where nothing is seen.** `TestPlanesAABB` asks a box that lies square to the world and is larger than a turned body, and a corner need only be free of walls, not in the picture. Reckoned at 14 m from the lair with their back turned: 75 of 100 for the Coast's terror, 32 for Frostpeak's, 6 to 11 for the Marsh, the Isles and the Wastes, and really in the picture in none. *Way out:* ask points, not the box: 5 by 3 by 5 inside `r.localBounds`, taken through `r.localToWorldMatrix`, leaving out those outside the round one that fits in it; a point counts only when it is itself before the lens and free of walls. Reckoned so: no false alarm. The shadow the same, from those points. The game's rule needs no change for this.

### Read once more, `3b59e50c`: `terror-no-way` is cleared, check and all
- `InPicture` now asks points all through the body, each itself in the picture and free of walls, and the shadow from the same points. A skin's box taken by its root bone, and the upright axis looked for, are both right. `Herd.cs` is as it was cleared. It goes on today's main with the other three already in (`ee0cc446`). Compiled by its author, not by me; not run in the game.
