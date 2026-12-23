# Reviews of the insides, by cleanup-1-4

"Cleared" here means **the plan may be built in Blender**. Each building is judged again from pictures once built. None goes into the real kit before `insides-great.patch` is in the game.

## 1. Five plans by lands 6 to 8 (`insides-great/plans.md`, `432bb6b1`), 2026-12-22

| Building | Verdict on paper |
| --- | --- |
| `sunPagoda` | **cleared** |
| `buriedCourt` | **cleared** |
| `caravanserai` | **cleared, with change 4** |
| `bellTemple` | **not cleared**: the door cannot be walked to (1), and 2 and 3 |
| `peakPagoda` | **not cleared**: the stair is too narrow (5) |

**Checked:** `plans.py` run again (all ok), its numbers against the recipes in `frost.py`, `dunes.py`, `redland.py` and `cloudland.py`, the game's door and cavern code, and `insides-great.patch` with its guide `insides-great-kit.md`. **Not checked:** anything built, seen or walked in the game.

### To change
1. **Bell temple: nobody can walk to the door.** The head of the first outer stair and the foot of the second almost touch. Their stone cheeks leave 0.21 m between them (corner (-2.5, -16.5) and corner (-2.45, -16.29)); a body needs 0.78. The rail closes the rest from x -3.1. So today one goes straight from stair to stair, and the lower terrace's sides are reached only by flying or by climbing over a cheek and dropping. `insides-great/terrace-check.py` walks it: upper terrace yes, either side no. `plans.py` could not see this, because it starts at the door.
   - **Do instead:** the door in the lower terrace's front, at the ground, left of the stair (x -4 to -14, clear of Kong Jue). The strip behind it, y -15.9 to -11.2, is empty in the plan: make it the entrance hall, then the corridor. The gallery stays, reached by the inner stairs.
   - Leave out the icicles over the door: they hang to about 2.4 m. Keep the floor's 0.3 m from being one step at the very limit: add a low doorstep.
   - The haystack at (-16, -13) stands half in that terrace. Hollow, it would come through into the entrance hall. Keep that corner solid, or ask the Unity side to move it.
2. **Bell temple: boxes for "inside".** One box round everything would also hold the second outer stair, so everybody who climbs to ring the bell would count as indoors. Use several `within` boxes: the lower floor only to z 3.3, the hall and gallery only within the upper terrace's walls (11.2) and to z 6.7.
3. **Bell temple: two room models, not one.** The guide says one a wing: furniture comes in at 18 m, lamps light within 14. Suggested: hall and gallery; corridor and rooms. Doorways to the rooms are 1.1 m and the guide asks for 1.2. The left stair leaves 1.0 m of corridor before the doors of cells 2 and 3: walkable, but look at the camera there first.
4. **Caravanserai: the stair's mouth.** A gallery post stands in it (x 7.97, y 7.65; the stair is x 7.9 to 9.1), and the rail runs straight across. Open the rail there and move the stair 0.25 m to the right, in the closed model too, or it jumps as one comes near. The rail has no solid today: the open model needs one.
   - **Your question about the door is answered** by `insides-great.patch`: a way in with `leaf: 'none'`, at the gallery's head. `within` starts at z 3.2, so the yard stays outdoors. "Nobody rides in" must begin at the gallery too: ask prep-code to try a rider in the yard.
   - Room doorways 1.1 m: make them 1.2.
5. **Peak pagoda: the stair is 0.8 m wide.** A body with its skin takes 0.78, before any hand rail. Make it 1.0 m. It fits: first flight x -2.1 to -1.1, y -1.4 to 1.1; landing and second flight y 1.1 to 2.1, up to x 0.1. That is 3.7 m of run, still 40 degrees. The altar and the way out at the top stay clear.

### Your four questions
- **Bell temple's hall in the terraces:** fits. 0.5 m of stone stays under the upper terrace. The bell's posts are 1.75 m thick on 2.98 m bases, so a 1.2 m pier under each looks thin from the gallery: 1.8 m would carry it. "Ring the bell" is on the upper terrace and is not touched, as long as its floor stays solid at z 7.2.
- **Sun Pagoda at 0.9 depth:** 48 degrees passes, since the game allows 50 indoors. It has 2 degrees to spare, so the ramp must be drawn from floor to floor and nothing steeper. The third stair is 0.95 m wide: keep its hand rail outside that width.
- **Peak pagoda's front:** replacing the middle post is right. Move the windows apart and keep both. The closed model stays as it is.
- **Repeats:** none that matters. The Sun Pagoda's ground floor is nearest to the city pagoda's (altar, mats): let the gilt sun and the oil jars lead. In the bell temple, leave out a second bell, tea things and the rows of cushions: `bellHall` has them.

### Buried court: two answers
- The cavern code already refuses riders and flyers, so nobody rides in.
- Its mouth is a box 3.4 m wide in the middle. The way is 6 m wide, but the drawn dark is 3 m, so that fits. Any mouth works by its model's name; one line in `Behind` is enough. The face stays as it is.

### Seen in passing, not part of this
- The censer on the bell temple's lower terrace stands in the middle of the second outer stair (y -14.8; the stair runs out to -15.8). One can pass on either side. A mend for whoever draws `bellTempleOpen`, in both models.

## 2. The door code for great buildings, by prep-code (`faults/insides-great.patch`, `a5d3db09`), 2026-12-22

**Verdict: not cleared yet.** 1 to 5 must be mended; 6 to 9 are small. The design is sound. A building without `insides` comes out as today, with one exception (1).

**How it was read:** every line, in a private copy of the scripts with `insides-door` and `restaurant-door` under it; all three apply. **Not compiled, not run.** Line numbers are those of the patched files.

### To mend
1. **The Buried Court changes before it has any chambers.** The new line in `Behind` (`FoothillsPlaces.cs:177`) is read in two more places that do not ask whether `cavernCourt` exists: `FoothillsKeeper.cs:62` marks the court as a way underground on the map and in the saves' list of places, and `FoothillsPlants.cs:206` clears plants before it as before a cave. `CavernTour` would then fail it: "no way in". So the next build of Mirage is not as today. Ask `caverns.Contains(...)` in one shared helper, or put the line in with the cavern.
2. **The cavern tour cannot enter the court once it has them.** `CavernTour.cs:35` walks to z -9. The court's entry box is z -10.35 to -11.65. Walk to a point past that mouth's own entry instead.
3. **People in the Sun Pagoda come out squashed.** `Household.cs:207` puts a body under `door.frame.parent`. That was the tile's root; now the frame is "Inside n", so its parent is the building, with the building's scale: 0.9 in depth there. Bodies are thinned one way and skewed as they turn. Give `House` the root to put bodies under.
4. **The tour of the packaged game skips every stair in a great building and does not say so.** `RoomTour.cs:166` looks for `_RAMP` under the Doorway. The ramps hang on the building, one step up. It then reports "in and out" as a pass. Search from the building, or say "its stair was not walked".
5. **People upstairs appear before your eyes** in a wing that has a door. `insides-great-kit.md`, rule 5, says they do not. `Household.cs:189` refuses it only for `still`. Refuse it for every great inside where the place is not on the door's floor. Leave ordinary houses as they are.

### Small
6. **A door's way in is kept clear right across the plot** (`GreatInsides.cs:121`). For the caravanserai's rooms that is over the yard, through the other wall and 1.6 m beyond, where rails and vats stand by plan. A door on an upper floor facing its own yard should keep clear only its `step`. Look at the dry run for things that go missing.
7. **`NotReady` lets two slips through:** a `joined` wing without `entry` (it is then read as 0, 0, 0, never as missing), and a door with `w` or `h` of 0. Report both.
8. **Mirrored buildings:** `Household.cs:201` and `Acts.cs:145` turn people and the workbench by the sign of `localScale.x`, which is always 1 on "Inside n". Use `lossyScale.x`. No landmark is mirrored today (`FoothillsLandmarks.cs:25`), so nobody would see it yet.
9. **A building without a kit variant** (`k.v` null) would stop the build in `GroundUnder` (line 135) and `HeightOf` (line 44). None has `insides` today. One guard in `Deep`'s callers is enough.

### Your four questions
1. **As today without `insides`:** yes for `Doorway.Update`, `RoomCheck`, `RoomTour`, `AtDoor`, `Doorsteps` and `FromTheStreets`, read branch by branch. The exception is fault 1.
2. **Compile:** I found nothing that should fail. That is reading, not proof.
3. **Two insides that overlap:** right. Going from A to B, `Hall` moves to B and the 50 degrees stay; stepping back does the same the other way. If the boxes do not overlap, there is up to 0.2 s at 40 degrees, so keep the rule of 0.3 m. Loading, showing and lamps by wing are right.
4. **`apart`:** not refused, but not as it stands. Any text in the kit now turns a failure into a line that the headline does not count. Three conditions:
   - The kit also gives **how far one must get** (`apartReach`, metres from the middle: the edge of the deck or rock), and less than that is still WRONG.
   - The report's first line counts them: "n stand apart, to be looked at".
   - Each is named in `insides-all.md` with its reason, and somebody has looked at it before it counts as finished.

### Good to know
- "Check the insides" floods the whole building again for each wing, two or three times over. One flood per front door would do for all its wings, if the palace takes too long.
- A side door inside a gate's passage sets down anybody who rides within about 2 m of it. Keep such doors out of the passage, or look at it.

## 3. Second look at the five plans (`b1de19b2`), 2026-12-22

**All five are cleared on paper.** `bellTemple`, `peakPagoda` and `caravanserai` join the Sun Pagoda and the buried court. `plans.py` run again: all ok. Checked against `frost.py`, `cloudland.py` and `redland.py`. Nothing built or seen.

- **Bell temple, piers:** 1.8 m thick with the middle at 7.4 is fine. They reach from 6.5 to 8.3, so the post's middle (7.7) stands on them. The post passes the pier by 0.28 m on the outer side, and 0.5 m of stone lies between, so nobody sees both at once.
- **Bell temple, 1.1 m beside the stair openings:** enough. A body needs 0.78, and one can go round either side. Keep the hand rails on the opening's side, and look at the camera there.
- **Bell temple, `within`:** the hall's and gallery's box must start at z 0.3 and take in both stairs (x to 9.5). If it starts at the gallery floor, one is "outside" halfway up, and the slope limit drops back.
- **Bell temple, beams** under the upper terrace's wall: at least 2.4 m clear over the corridor.
- **Peak pagoda:** the stair fits. As planned, look at the camera first.
- **Caravanserai, doors:** a door to each room is better than what I suggested. Agreed.
- **Caravanserai, stair:** I withdraw the change to the closed model. Widening only the open one by 0.25 m is right. The drawn steps' left strip (x 7.9 to 8.15) has nothing solid under it: put the stair's hand rail at x 8.15, so that nobody steps there. It needs mend 6 of the door code (part 2) before a land is built with it.

## 4. The door code, second version (`25da72f6`), 2026-12-22

**Verdict: still not cleared.** What is new is right. All nine points of part 2 are still open: this version was written before that review arrived. Read against the first version (`a5d3db09`); it still applies on `insides-door` and `restaurant-door`. Not compiled, not run.

**New, and right**
- **Wings come in, show and go together** (`HouseOff`, `Ready`, `lastSeen`). The doors stay shut until every wing is in, also in the "all doors open" measuring. Lamps and people still go by the distance to their own wing.
- **Huts and rooms with doors of their own** stand alone, since `house` is then only itself.
- **Boxes 0.2 m into the walls** close the gap in a doorway between two rooms. The ground is still cleared by the drawn boxes.
- **`apart` in the land's plan**, for one place, is better than in the model.
- **The court's guardian and copyist** get their places; the mines keep their miners only.

**Still to mend:** part 2, faults 1 to 5, and the small ones 6 to 9. Line numbers in `Doorway.cs` have moved; the others hold, but for a few lines in `GreatInsides.cs`.

**`apart`, what is left of the three conditions:** it is now named place by place. Still missing: how far one must get all the same (less is WRONG), and a count in the report's first line.

**New, small**
10. **The word `apart` is taken.** In the same plans it is a number, the distance between the houses of a group (`southernWilds.json:116`, `thousandIsles.json:194`, `venomJungle.json:137`). The code reads only `places` and `posts`, so nothing breaks today. Another word, such as `cutOff`, keeps the next author from mixing them up.
11. **`RoomTour.Up` waits for `Loaded`,** which is one wing; the door now waits for all of them. On a slow machine the tour may walk against a shut door and call it a fault. Let it wait for `Ready`.

## 5. The door code, mended (`cde4540a`), 2026-12-22

**Verdict: cleared on paper.** All eleven points of parts 2 and 4 are answered, and I found no new fault that must be mended first. It applies on `insides-door` and `restaurant-door`. **Not compiled, not run:** that is the next proof, and it waits for the owner.

| Point | Seen in the code |
| --- | --- |
| 1 Buried court | `Leads()` says no until the kit has `cavernCourt`; the map mark, the plants and the cavern all ask it |
| 2 Cavern tour | walks to the far side of the mouth's own entry |
| 3 Squashed people | bodies hang on the tile, which has no scale |
| 4 Stairs in the tour | every flight in every wing, up and down, with their number in the report |
| 5 People upstairs | nobody is put in a place you are looking at, in any wing, while you are anywhere in the building |
| 6 Way kept clear | a door upstairs, or one that faces its own yard, no longer sweeps across the plot |
| 7 to 9 | reported or guarded, as asked |
| 10, 11 | the word is now `cutOff`; the tour waits for every wing |

**`cutOff` is accepted:** all three conditions are met. The four places are listed in `insides-all.md`.

**Small, need not hold it up**
- `RoomCheck.cs:82`: a building one cannot get far enough away from is WRONG on its own line, but is not in the first line's count ("n not reached"). It was so before this patch, for ordinary houses too. Read the WRONG lines, not only the first; or count it there as well.
- The tour is set down at the foot of each flight. That one can walk from the door to the stair is proved only by "Check the insides", so both must be run.

**When it is compiled, in this order:**
1. It compiles, with no new warning.
2. A dry run with no `insides` in the kit: the same buildings, rails, vats and plants as before.
3. "Check the insides" and the packaged tour on the first great building, before a second one goes in.
4. How long the check takes on the Furnace Palace.

## 6. The Furnace Palace and the Tower of Six Roads, built in Blender (`b0e89fe0`), 2026-12-22

**Verdict: both are cleared as patterns.** Others may copy them. The five small points below should be mended before they go into the kit; none needs a new plan.

**How it was checked:** all pictures looked at, the code read, and the author's walk (`walk.py`) run again on both: every place, door and corner is reached from the ground. By a check of my own on the built models: every person's place and lamp lies inside its wing, no person's straight way goes through a wall, and the far shape (`LOD2`) and height equal the closed model's. **Not tried in Unity.** That the closed models and colour sheets come out byte for byte the same is the author's check; I did not repeat it.

### The three questions
1. **The outside stair, mended in the open palace only: allowed.** Today nobody can climb to that door: the upper flight ends 0.8 m over the lower. Footprint, door and terraces stay, and in the picture the two now read as one stair. The far shape still shows the old one, so look once in the game at the distance where they change. The closed model may get the same mend later, not in the last build round.
2. **Stairs that look open and are solid below head height: mend it.** One would walk into nothing. Board the open sides from the floor to about 2.1 m, or put stores there. It costs a few triangles.
3. **The forge is too dark.** The fire lights only its own mouth. It has 5 of its 16 lamps: add two or three warm ones low along the melt and at the stair's foot, and keep the far corners dark.

### Small, to mend
4. **People brush the pillars.** Tower, ground floor: the clerks' ways at x ±3.4, y -5.0 pass 0.2 to 0.3 m from the pillars that end at y -5.3. The tour's body needs 0.39 m. Turn at y -4.4 instead. The guards' way in the throne room (y -3.2, pillar to -3.3) and the map room's (x -3.4, pillar to -3.6) do the same; nobody walks those while the wing has no door, but copies of them might.
5. **`HOUSE.apart` is read by nobody now.** It is `cutOff` with `cutOffReach` in the land's plan (`insides-great-kit.md`). Take it out of `insides.py` and the table in `insides-all.md`, or the next author will trust it.

### To look at in the game
- **Lamps:** all of the palace's 24 can be lit at once, since its wings lie over each other. Measure the frame time in the hallway in the evening.
- **"Check the insides"** wants one to get about 34 m from the palace's middle. If something stands nearer, the fault lies in the plan of the place, not in the rooms.
- **The tower's second door** opens on the battlements, 13 m up. The tour starts there and not in the street: look at its first picture.

### Seen by the author, in today's kit
- The tower's name signs are buried in its stone foot on all four sides (seen in the picture: a strip of one shows over the door). Later, with the closed stair.
- The live Ember set is older than its code. Whoever builds that set next will change its colour sheet: for the coordinator, before the last build round.

## 7. The five drafts of lands 6 to 8 (`0f55991e`, `30e886a5`), 2026-12-22

**Verdict: all five may be built in Blender, in a private copy.** Three small mends first (1 to 3). Not cleared for the kit: that needs a look at the Blender pictures.

**How it was checked:** the pictures looked at, the five files read. `walk.py` run on the saved boxes of the four houses: every place is reached from the ground. Each person's way was measured against walls and furniture, each lamp and place against its wing's boxes. **Not checked by me:** triangles against the limits and the buried court's walk. I tried to run those again, but they did not finish in the time I gave them; for them the author's report stands.

### Mend before building
1. **Lamps at face height.** The lights sit 1.62 m over the floor in the Sun Pagoda's register (0.4, 0.0) and lamp store (0.6, -0.4), and 1.83 m in the peak pagoda's upper room (0.7, -0.5). A walker is 1.8 m tall and the camera follows at head height. The ceiling is too low to hang them higher: hang them over the desk, the chest or a stair's opening, or use `lamp_stand` by a wall.
2. **Peak pagoda: the window seat's way starts at the front door and goes on upstairs.** A way has no heights, so it runs through the upper walls (the newer `walk.py` says WRONG). Give the mat before the altar the one way that is needed, `(0, -2.2), (0, -1.2)`, and the window seat none.
3. **Buried court: the tunnel's red floor comes up through both sills,** in jagged patches (pictures, rows 4 and 5). Cut the rock's floor away under the sills, or lay them higher, a step of at most 0.3 m.

### The redrawn stairs: good
- **Sun Pagoda:** the short flight is about 35 degrees as drawn and 38 at 0.9 of the depth, so it is at the limit but inside it. Do not shorten it. Storeys two to four are 2.32 m high, 2.12 m under the beams: the limit is 2.1.
- **Peak pagoda:** turns well, and leaves the room usable.

### The bell temple's conditions: met
- Both boxes are as asked. 2.65 m is clear under the corridor's beams (3.25 less 0.3, over a floor at 0.3); 2.4 was asked. The beams end at x 9.56, so none crosses a stair.
- `Room0` has 16 lamps, which is the most a wing may have. Add none.

### Small
- **Caravanserai:** the stove's way passes 0.14 m from the pot rack at (-0.9, 10.6). Go by (-0.5, 10.6).
- **The caravanserai's stair** still jumps a quarter of a metre as one comes near. Accepted in part 3.
- **The question about the court's lamps:** a cavern lights what is within 34 m, not 14. So nearly all of them burn at once: look at the frame time there.
- **The court's copyist** sits at a desk. In other caverns only people who stand appear; the door code gives the court a use of its own, so the copyist will be there.

### In Blender, look first at
1. The camera in the peak pagoda, then on the Sun Pagoda's top floor beside the great lamp.
2. The caravanserai's stair from the yard, and its rail at the corners.
3. The bell temple's hall seen from the gallery: the best room of the five.

`corner_way` stands twice, nearly word for word. It should be a shared part: for structures, not before these are built.

## 8. Two patches for the build round, and the palace and tower again, 2026-12-22

**`faults/tree-rails.patch`: yes.** Summed up from the code, not seen in Unity. Of 169,920 sampled points inside the rail of the Mother Tree's big deck, 4,752 have no floor today and 16 with the patch; the perches have none left. The widest slip between rail boxes goes from 1.8 m to 0.5. All gateways stay 2.8 m wide or more. Look at in the game: up the stair, and out on both bridges.

**`faults/divers-walk.patch`: yes, with one change.** Both ends are right: they reach 1.2 m inside the decks, in the middle of the openings in their rails. The ferry's landing at the house stays on the deck. But **the two walks do not meet.** `Boardwalks()` rounds off the bend at (8690, -2512), so the boards pass inside it, and the west walk starts 0.9 m away from them over water (1.07 m with the patch as drafted). The west walk must be:

`{"id": "diversWalk2", "name": "the divers' west walk", "points": [[8691.5, -2509], [8654.3, -2516]], "deck": 1.66}`

In my sums the gap is then 0, a body can walk round the bend without leaving the boards, and no rail comes nearer than 0.9 m. 1.66, so that its boards do not lie level with the other's 1.68 where they cross. Any walk that starts at the bend of another has the same fault.

**The palace and tower at `1fc7e8b4`:** the new pictures looked at; part 6 stands, points 2 to 5 included. One question for the author: in the tower's picture of the upper door, a strip the colour of the sky shows over the lattices. Is it in the closed model too?

## 9. The five drafts of lands 9 to 12, 2026-12-22

`pearlPalace` (as saved at 20:17, not committed yet), `diversHouse`, `motherTree`, `perchA`, `perchB`. **Cleared to be built in Blender in a private copy, after points 1 and 2.** Not cleared for the kit: that needs their Blender pictures. The trees need `tree-rails.patch` in the kit first; the divers' houses need `divers-walk.patch` to be reached on foot.

Checked: the code against the closed models' own numbers; the authors' stand-in pictures; `walk.py` run again on their saved results (no place unreached, nothing WRONG, in all five); every person's way measured (none nearer than 0.37 m to anything solid). Not checked: triangle counts, which are the author's. No Blender, no Unity.

1. **Lamps at head height.** `lamp` hangs its light 0.45 m and a third of `drop` under the ceiling, so in a low room it is about 1.7 m above the floor. Two hang where one walks: the gear room's (5.3, -5.0) and the loft's (0.4, -9.1). Move the first into the corner by the front wall, the second over the table (y about -9.45). The tree houses' lamps are as low; look at them in Blender.
2. **The palace's upper flight is open from below.** It starts on the landing, 3.7 m up, and one walks under it. `stairs` boards in its sides down to the landing's height and puts no board under them, so from below one looks into a hollow box. Read in the code, not seen. The mend belongs in the shared part (structures): a flight that starts above a floor needs a flat board underneath, or no side boards. Any other stair with a landing has the same.
3. **Look at in Blender,** besides the author's own list: the palace's upper floor, of which there is no picture yet; and the Mother Tree's stair, drawn before stairs were boarded in.
4. **For the owner's eye, not a fault:** the three divers' houses get the same furniture, though one is the drying house and one the boat house.

## 10. The second lot of lands 9 to 12: nine small buildings by the water, 2026-12-22

As committed in `b7382ec7`. **Eight cleared to be built in Blender in a private copy: `tideTower`, `seawardGate`, `stiltHouseA`, `stiltHouseB`, `reedHut`, `junk`, `junkRed`, `junkReefed`. `pirateHulk` after one mend.** None is cleared for the kit before its Blender pictures.

Checked: the code against the closed recipes; the stand-in pictures (none exist for `junkRed` and `junkReefed`; they are `junk`'s room with other goods); `walk.py` again on all nine (no place unreached, nothing WRONG); every person's way (none nearer than 0.37 m to anything solid). Triangle counts are the author's. No Blender, no Unity.

**The two questions:**
- **The tide tower's five steps: yes.** Without them nobody gets in. They are 0.2 m high and 0.3 deep, and reach 0.6 m into the ground, enough for the slope at the beach tower. By the plans nothing is set down before the door of any of the four towers. In the game, look at where the ground meets the lowest step.
- **The seaward gate's two doors: yes.** The recipe's own words promise a door on the side away from the sea, and the front does look to the land. The arch stays free.

**The mend: the hulk's hall is wider than the ship at its ends.** By the hull's own sums (its inner planks) the room stands out through her side at the floor: 0.23 m at the back corners (y 7), up to about 0.4 m above the floor; 0.11 m at y -5; 0.08 m at the front corners of the store. The room also cuts the planks there, so it would show from outside. A hall 2.2 m to each side instead of 2.4, ending at y 6.2 instead of 7, and a store 1.8 to each side, stay inside by about 0.1 m; the furniture along the walls and the chair move with them.

**The Pearl Palace again:** the moved pillars and the rerouted ways were already in the version of 20:17 that part 9 read and measured. Part 9 stands. Its two lamps are moved and are right.

## 11. The Blood Moon's hall and watch pavilion, 2026-12-22

`bloodHall` and `bloodTower` as committed in `7dd019cc`. **Both cleared to be built in Blender in a private copy, the pavilion after point 1.** Not cleared for the kit before their Blender pictures.

Checked: the code against the closed models' own numbers (storeys, roofs, lattices); the stand-in pictures; `walk.py` again on both (no place unreached, nothing WRONG); every person's way. Triangle counts are the author's. No Blender, no Unity. No blood and nothing of the main story in them: the strips with oath-breakers' names are the ones the oath willow has already.

**The pavilion, looked at hardest.** The stair holds on paper: about 37.5 degrees, 1.1 m wide, 2.1 m of headroom at the first corner, and the raised ceiling there stays under the roof's timbers. The lower floor is right too: it is hidden from outside, and the sills come out 1.25 m high. The lookout is small, about 2 x 2 m beside the stair and a strip 0.7 m wide before its head.
1. **The lamp hangs inside the last flight.** It is at (-1.35, -0.75), and the flight's new flat underside (y -0.86 to 0.44, 2.1 m above the floor) cuts through the lantern; the third picture shows it half out of the boards. At y -1.1 it is clear, and still over the table's edge.
2. Under the upper landing (x -1.54 to -0.44, y 0.44 to 1.54) there are only 1.89 m to its underside. A body passes, but the rule is 2.1. Best to fill that corner with jars or crates, so that nobody walks there.
3. Small: the line that should leave out the back lattices tests the window's height, not its side (`w[4]`, meant `w[5]`). It does no harm now, since they lie too far behind the room to be drawn.

**The hall:** nothing to mend. A wish: seen from the door, the two lamps in the middle of the oath hall hang in front of the red moon. One to each side would leave it free.

**To look at in the game:** the camera on the pavilion's stair and in its lookout, the tightest rooms so far; and whether roaming enemies come up on the decks, which nobody has checked.

**Answers from structures:** the flight that was open from below (part 9, point 2) is closed in the shared part; read, and right. The pale strip over the tower's lattices (part 8) is the closed model's white plaster in the shade, by its measured colour. Accepted; there is no picture of the closed tower from that spot.

## 12. Ten drafts of prep-code, the wall towers in the door code, and Cloudrest's five, 2026-12-22

As committed in `d3f6c886`. **All ten may be built in Blender in a private copy: `customsHouse` and `campPavilion` as they are, the others after the point that names them.** None is cleared for the kit before its Blender pictures. `reedmoorPavilion` was also given to structures to read; this does not stand in for their word on it.

Checked: the code against the closed recipes; the stand-in pictures of seven (not looked at: `campTentPlain`, `cityCornerTower`, `redCornerTower`, which share their code with ones I saw); `walk.py` again on all ten (no place unreached, nothing WRONG); every person's way. Triangle counts are the author's. No Blender, no Unity.

**To mend first: lamps at head height again** (part 9, point 1). Heights are of the light over the floor; the lantern reaches lower.
1. **Mills:** both hang 1.6 m up where one walks, and the lower one is 0.4 m from the clerk's way. The lower over the table, about (-2.75, -2.6); the upper over the foot of the bed, about (-1.9, -2.9). Both spots are furnished in both mills.
2. **Wall towers:** 1.73 m up in `cityWallTower`, 1.93 in the two corner towers, in the middle of the room, and the sleeper's way ends 0.2 m from it. Over the table: x 1.25, y `-b + 0.95`.
3. **Camp tents:** 1.89 m up, straight in from the door. The cloth is 3.2 m high there, so hang it shorter: top 3.2, drop 0.5 gives about 2.6.

**`reedmoorPavilion`: one thing to mend.** The lamp stair starts on a landing 0.62 m over the floor, so its side boards end 0.62 m over the floor too. From the front of the moot room one looks under them into the open stairwell (fourth picture: the pale strip). Nobody can fall in, as a body does not fit under. Carry the boards down to the floor, and the rail on to x 1.74 instead of 0.5. The rest holds: both stairs under 38 degrees, the lamps 2.2 m up.

**Small, not in the way:** two people brush the furniture (a body is 0.35 m): the customs house's petitioner at (2.9, 2.62), 0.34 m from the counter, better at y 2.55; the pavilion's, 0.35 m from the stores, if the way goes by (1.4, -0.4) instead of (1.4, -0.9).

**In Blender, look first at** the lifted flap over the tents' door: in the stand-in picture it is a loose flat sheet with sky between it and the frame. Then the camera in the mills, whose rooms are 2.1 m high.

**`CutOffOf` in `insides-great.patch`: yes, it loosens nothing.** By reading, not compiled. It answers only for the three names and only for a piece of the wall; gates, water gates and every other building go on to the plan as before. The names are the closed models' own, which is what a pick carries. The distance asked for is real: half the tower's width is 4.95 m (5.5 at the corners), the parapet stops a body about 4.1 m (4.7) out along a side, so only getting round to a corner of the deck, about 5.8 m (6.6), passes. The report still names each tower with LOOK. `redWallTower` is rightly not in it: it stands nowhere.

**`insides-cloudrest-five.md`: sound, for the land's next rebuild.** The mirroring, the list and the wall agree with the code: `Gateway` at 244.25 W cuts 245.35 to 243.15, and drops the 0.6 m left. The walking on paper is the author's; I did not repeat it. For whoever writes it:
- `face` turns a house only along its footprint's own x. The note says to check that for `shopPoorB`; check it for `resRichC` as well.
- `TooTight` finds its houses within 1.41 m of a point. `resRichC` moves 1.4 m, so it would still be found and shut. Its line must really go, as the note says.
- Hold the model and the mirroring of the two moved houses, as the note says: both are picked from the footprint's position.

**Corrected the same evening, after structures read `reedmoorPavilion`.** My mend for its lamp stair was given without looking at what lies under those boards. Carried down along their whole length, they hang 1.97 m over the stair from below, and nobody gets upstairs. They must begin at x 0.9, not 0.49. Walked by me both ways on the result saved at 20:44: as saved, ten of the eleven people's places are cut off; with the boards begun at 0.9, every place is reached. I had also missed that the lamp room is only 1.97 m high under its beams. So: **may be built in Blender in a private copy once the boards are shortened and those beams left out;** the two small points in its row of `insides-all.md` are structures' and I agree.

**Part 11's points are done** (`2cecd241`), read and walked again: the watch pavilion's lamp, its low corner and the lattice line, and the hall's lamps to either side of the moon. Nothing WRONG in either.

## 13. The second lot of lands 6 to 8: gates, towers, the lamp makers, the hermit, 2026-12-22

`lampHall`, `lakePagoda`, `drumTower`, `wardBellTower`, `cityGateGrand`, `redGate`, `cinderGate`, `cliffHermitage`, as committed in `8b4846ea`. **All eight may be built in Blender in a private copy: `lakePagoda`, `drumTower`, `wardBellTower` and `cliffHermitage` as they are, the others after points 1 to 3.** None is cleared for the kit before its Blender pictures.

Checked: the code; the closed recipes of the two gates; the pictures of all eight but `redGate` from outside; `walk.py` again on all eight (no place unreached, nothing WRONG); every person's way that is walked from a door; `doors.py`. Not checked: the closed recipes of the other five, and triangle counts. No Blender, no Unity.

**To mend first**
1. **The city gates lock one out on the wall at night.** The gate has hours, 5 to 23, and by the door code its leaves then open only for someone inside. Whoever stands on the wall's top at 23 stays there till 5: the parapets hold them in, and the F key that flies is only for looking round while the world is built. Give the gate no hours; a guard is there all night anyway.
2. **The cinder gate's gallery is too low under its beams.** It is 2.03 m to the ceiling, and the beams take about 0.2 more; a body is 1.8. Leave the beams out (`dark=True`), as in Reedmoor's lamp room. And its lamp over the bench hangs 1.5 m up, 0.2 m from the head of whoever sits there: seat them at x -0.8, or stand a lamp on the floor.
3. **The lamp makers' loft hangs its drying lamps at head height,** about 1.9 m up and lower at their foot, in three rows of up to 3.5 m past the stair's head. One walks through them to get to the middle. Hang them right under the ceiling (about 0.28 m higher), and end the rows at x 3.3, so that a lane stays free on the stair's side.

**The three to look at hardest**
- **The door on top of the wall:** right in the code. The boxes stand where the closed gate's merlons are and are as high (1.55 m drawn, 1.6 solid); by the walk one gets round the left bastion only; the strip along the hall is 0.75 m wide, so a body might squeeze through to the right one, which has its boxes too. But no picture shows this door from outside: the watch house is in the way in the one taken. Take one from about (-11, -3, 12). That one can stand up there at all is new for the game, so it goes to the owner with the pictures.
- **The winding stair:** holds on paper, about 36 degrees, 4 m of headroom from one turn to the next. The lanes are 1.12 m wide round an open middle of 1.2 x 1.9 m, so the camera has little room. That can only be judged in the game.
- **The lake pagoda's stair:** holds. From outside, the boarded end of the upper flight hangs in the open hall like a crate, and so does the drum tower's, larger. For the drum tower the boards are not needed: its landing is already 2.5 m up, and one walks under the whole flight. A wish for the shared part (structures): no side boards on a flight that begins higher than one's head.

**In the game, look at** the two open halls from afar: their stairs belong to the room, not to the open building, so they may appear only as one comes near.

**Small:** the gate guard's way brushes a stool (0.16 m): x 15.7 in place of 15.4. In the drum tower three ways pass 0.29 m from the stores: x -2.1 in place of -2.4.

**The mends to the first five:** in, and right: the lamps, the peak pagoda's way, the court's sills, the caravanserai's stove. The Sun Pagoda's wall across its own door was a fault my reading of part 7 had missed; good that it was found. The three walked again (`sunPagoda`, `peakPagoda`, `caravanserai`): nothing WRONG. Part 7 stands for them.

**`doors.py` run on all the drafts on this PC,** the other sessions' too. No wall lies across any door. It speaks up for two kinds, and neither is a wall:
- `junk`, `junkRed`, `junkReefed`: the sail's boom ends 0.45 m before the cabin door, 1.1 m over the deck. Nothing solid, so one walks through it. Look at it in Blender.
- `reedHut`: the thatch before its door, which its author names. It hangs to 1.5 m over the deck, a metre out, so one's head goes through it. The closed hut has it already.

**`reedmoorPavilion` as mended by prep-code (20:49):** walked again, all is reached, nothing WRONG; the beams are out. The lamps of the mills, wall towers and tents are moved, and those eight walk clean too. **All ten of part 12 may now be built in Blender in a private copy.**

## 14. The Furnace Palace and the Tower of Six Roads, built again with the mends (`12fd575e`), 2026-12-22

**Both are cleared for the kit, after the door code is in and tried.** Nothing is left from part 6, points 2 to 5:
- **2, the stairs:** boarded in where one cannot walk under them; seen in the pictures of both.
- **3, the forge:** the melt lights the floor along its channel and a lamp stands at the stair's foot. The far side is still dim, as asked. Whether it is bright enough to walk in is for the game to show.
- **4, people and pillars:** every way that is walked from a door measured again; none comes nearer than 0.37 m to anything solid.
- **5, `HOUSE.apart`:** it stays, and the table in `insides-all.md` now says that only `try.sh` reads it. That settles it.

The palace's two outside flights read as one stair. Checked: all the new pictures; `walk.py` and the ways again on both, on the paper results of 20:37 (no place unreached, nothing WRONG). That the 37 closed models and sheets come out byte for byte the same is the author's check. **Not tried in Unity.**

**In the game, look at** part 6's list, and at two things more: the palace's lamp beside the stair down, which fills the picture when the camera is close to it; and the short dark strips on the ceilings, which look like the boards' own joints but wider.

**From structures, on the strips:** the shared ceiling used the kit's upright wall planking; laid flat, its joints come out as wide dark smears. It now has the plain brown boards of the ordinary houses (`boards` in `insides.py`). That mends every building at once. Built again in Blender at 21:58: the strips are gone in both, and the closed models are unchanged.

## 15. Three new caverns: the Ramstone quarry, the war tunnels, the jade cleft (`c45ed424`), 2026-12-22

**The quarry may be built in Blender in a private copy as it is; the other two after point 1.** None is cleared for the kit before its Blender pictures.

**To mend first**
1. **Two miners shut a way.** They are solid from about 6 or 8 in the morning to 18 or 20, and neither `try_cave.py` nor the game's own cavern checks count them.
   - War tunnels: the miner at (-11.0, 30.2) stands in the middle of the west way. At (-11.4, 30.0) one gets by.
   - Jade cleft: the miner at (12.2, 33.6) shuts the gallery, beside the cart. At (12.6, 33.8) one gets by.

   Nobody is trapped, as the other way round stays open, but the loop is broken all day. Measured with a body of 0.26 m, a player of 0.35 m and 15 cm to spare; the places 2.4 m behind them stay free. Please walk it again with the miners in `try_cave.py`, as boxes among the furniture.

**The four to look at hardest**
- **`hew()`: right.** In the quarry's shell every edge has exactly two faces, each going the other way; all look into the hall; no sliver without area. The corners that lie on another's edge are taken up on both sides, so no seam can open. A few faces are very long and thin (the courses' ledges are 0.12 m). Harmless on paper; whether feet or the camera catch on them is for Unity to show.
- **The filled path: holds.** It is wide enough, also with the miners there. The rail shuts off the drop. The stream's bed can be walked into from the spring, and one walks out again the same way.
- **Camera room: tighter than the Foothills' mine, not by much.** Measured with the game's own numbers (3.4 m back, 24 degrees down, a ball of 0.25 m) from 350 places in each, looking down an open way:

  | | How far back, middle value | Closer than 0.9 m, so the player is not drawn |
  | --- | --- | --- |
  | Foothills' mine (in the game) | 2.3 m | 13% |
  | War tunnels | 2.2 m | 16% |
  | Jade cleft | 2.5 m | 16% |
  | Quarry | 3.4 m | 8% |

  The low roof is at the edges only: 3% of the tunnels' floor has under 2.3 m. Leave the shapes. If it feels close in the game, a roof 0.2 m higher in the two side ways is the thing to try. The lantern at the wall's foot fills the picture when one stands behind it (picture 8).
- **The quarry's walls: too plain on paper, and the rock's pattern may not be the answer.** `Cave.shader` paints broken natural blocks, which on a sawn wall may look wrong rather than plain. Judge it in the game first. If it needs more, cut it into the shape, not the shader: rows of wedge slots along some courses, one or two half-cut blocks standing out of the wall, and pick marks near the seams.

**The ore marks: your claim holds.** `Household.cs` takes only `stand` in a cavern, `Underground.cs` only `arrive` and `leave`, and no waiting patch looks for `ore`. Only the two checks visit them (`CavernCheck.cs`, `CavernTour.cs`), and all the marks are reached.

**The patch** goes on HEAD, also after `insides-great`, `mill-in-canal` and `insides-parts`, which touch the same kit files. It needs `mine-rock-by-land` in the game, or nobody ever sees these caverns. Each of the three lands has one mine, so none is seen twice.

**Small**
- In the jade cleft neither gallery miner looks at the jade; in the war tunnels only one of the two by the seams looks at the iron. They only stand, so it is a matter of looks.
- **`art/blender/out/_dry_*` is not ignored by git.** The paper copies of all sessions show as untracked, so one `git add art/blender` would take them all in. An ignore line would end that; the coordinator's to decide.
- `try_cave.sh` works only from a copy inside the repo: outside it `build.py` looks for the repo for ever.

Checked: all the code and the 36 pictures; the walk again on all three, and on the Foothills' mine to compare (nothing WRONG). The numbers in the README are right. My walk tested the way back from about 25 places in each, not from every 25th as yours does. **No Blender, no Unity, nothing seen in the game.**

**Point 1 is done (`24e2072a`), 2026-12-23. All three may now be built in Blender in a private copy.** Read, and walked again with the miners counted as solid: nothing WRONG in any of the three, both ways round each. The three miners that were turned do look at their ore. Still to come before the kit: the Blender pictures. The quarry's walls and the camera in the war tunnels are judged in the game.

## 16. Blender's pictures of 28 insides, three caverns and the buried court (`375626ad`), 2026-12-23
By `cleanup-1-4`, from the 32 sheets in `structures/insides/`, the doubtful places enlarged. **All 32 are cleared for the kit, each with its land's round; `bellTemple` not before B2.** No room without a floor, wall or ceiling, nothing hanging in the air, no way blocked that I can see. A picture shows only where its camera looks; the walks on paper cover the rest. How the rooms look in Unity's light is still to be seen.

**Small, none of them holds up B1.** Mend them where a building is built again anyway:
1. **Beam ends left over at stair openings.** Where a stairwell cuts a beam near a wall, a stub of a hand's length stays: `redGate` and `cityGateGrand` in5, `lampHall` in6. It is in the shared `boards()` (`insides.py`), so perhaps in the ten being built now too. *Way out:* leave out any piece of beam shorter than 0.5 m.
2. **`redGate`: the step out to the wall's top is grey** on red brick (out3). `gate()` has the city's grey written into it for both; give it the gate's own `stone` or the cream of its foot.
3. **`cavernCourt`: thin shards of the cave's rock** stick out of the door frames between court and cave (in10 to in13). Looks only.
4. **`cavern_soulValley`: the rock comes up through the path in a thin strip** along the rail at one place (in6). Looks only; see in the game whether it catches a foot.
5. **`pirateHulk`: a black face under the door's sill** (out0). A plank over it would do, if the sand does not hide it.
6. **`bellTemple`'s upper rooms are bare**, as the author says: some hangings, a shelf, a brazier. There is time until B2.

**Looked wrong and is not:** the boards over the war tunnels' timbers seem to float; by the code they lie on the beam and stand out 0.9 m on both sides.

**For the game's pictures:** paper lamps look grey in Blender though the light is on; if they do in Unity too, that is a fault. The quarry's plain walls are to be judged there, as said in part 15.

**Not here yet:** the ten buildings with a turning stair, and `campPavilion`.

## 17. The last twelve sheets, and the mends of part 16 (`a4732b17`, `f22807e8`), 2026-12-23
By `cleanup-1-4`, from the pictures, the doubtful places enlarged and made brighter; the mends read in the drafts too. **All cleared for the kit, each with its land's round.** With these, all 40 insides, the three caverns and the buried court have been seen. `bellTemple` still waits for B2.

- **The ten with a turning stair** (`bloodTower`, `cinderGate`, `drumTower`, `furnacePalace`, `lakePagoda`, `peakPagoda`, `pearlPalace`, `reedmoorPavilion`, `sunPagoda`, `wardBellTower`): the upper flight has a sloped underside and joins its landing. No box hangs in a room any more. Openings railed, rooms furnished as drafted.
- **`campPavilion`**: the side tents are open from within, no black sheet. From outside the dark flaps of the closed tents are as in today's kit.
- **`crossTower`**: nothing new to say, still cleared.
- **Part 16's list:** 1 to 5 are mended and seen: no stumps under 0.5 m, the red gate's step in its own stone, no shards in the buried court's doorways, no rock across Soul Valley's path, a plank under the hulk's door. 6 (`bellTemple`'s bare gallery) is furnished since (`4e5336db`) and seen in its new sheet (`62bc8131`): hangings, scrolls, old bowls, a rug with a brazier. **Still cleared, with B2 and not before.** With that the list is empty.

**Mended since (`e19a8e54`) and seen in the new sheet (`735d5e15`), still cleared:** `pirateHulk` out0, a light corner of the way in's wall sticks out through the hull, right of the door post (found by the author, who tells lands-9-12).

**Not covered by this:** the stricter walk of the 436 stairs of today's kit. It is done since (`6e1b0588`) and found no new fault. The new insides are not in it. `cinderGate`'s stair foot (in1) and landing door (in3) are seen from too near to judge more than that nothing is broken; walk them in the game.

## 18. Cloudrest's five shut houses (`faults/cloudrest-five.patch`, `72168972`), 2026-12-23
**Cleared for B2's dry run.** Nothing to mend. Read, and tried on a copy: it goes on after `insides-great` and `stairs-gates`. Not compiled or run by me; the 636 of 636 doors are the author's own dry run.

- **The place in the code is right.** The houses change after all are chosen and before doorsteps, gateways, dressing and people, which read the new place and side. The town and village code that asks for a house's front again does not run on these.
- **Each goes the right way:** `shopPoorB` north and then facing south, `resRichC` east and then facing west. The door of `resPoorC` follows its mirroring.
- **With `TooTight` gone, a house that streets cannot reach still shuts by itself.** One that is only too narrow for a body does not: "Check the insides" alone shows it. So that check is read before the pack.
- **Expect a few townspeople of Cloudrest to stand elsewhere.** They are placed one after another by one row of chances, so one moved house can shift those after it. A person without a way home is a fault.

## 19. Longer stair openings, so that no head catches coming down
By `cleanup-1-4`, 2026-12-23: `furnacePalace` (two), `bloodHall`, `bloodTower` (`990cac9b`), `pearlPalace` (`d745b086`). **All four stay cleared.** Only the length of the opening changed. The pictures and private copies from before still show the short ones.

- **What is left over the head,** by `walk.py` on today's drafts: Furnace Palace 0.35 m at both, Blood Moon hall 0.34, its tower 0.34. 0.30 is wanted; in the game 0.16 stuck and 0.23 passed.
- **`pearlPalace`: 0.26 m, worked out by hand,** 0.23 before. `heads` no longer names it, for the edge now lies past the stair's foot, over the landing, and it looks only at edges over a stair. A longer opening would not add height there: the landing itself is that far under the floor. It is flat there, so nobody is still falling. Good enough to build, but the first to look at in the check.
- **Nothing stands in the way:** each opening, its shaft, the hole in the floor and its rail read the same number. No wall, bed or desk is touched, and every place is still reached.
- **The proof** is `Flights` in "Check the insides", which walks every flight of a great building up and down with the game's own step. Read it for these four before the pack.
- **When they are built for the kit,** look at one picture of each opening from the stair's foot.

## 20. The same for `drumTower`, `sunPagoda` (`edf3aaf6`) and `reedmoorPavilion` (`ab89863e`)
By `cleanup-1-4`, 2026-12-23. **All three stay cleared.** Drum tower and pavilion: B2. Pagoda: B3a. Pictures and private copies from before still show the short openings.

- **Left over the head at the changed edges:** drum tower 0.32 m; pagoda 0.32 and 0.33 (its first flight, not changed, 0.30); pavilion 0.32 at the upper opening. 0.30 is wanted.
- **Drum tower:** the moved drum skin ends beside the sword rack, the hilts hang 0.3 m in front of it: they do not touch. Both seats and the bunk are still reached.
- **Pagoda:** the lamp room's rail moved with the opening, 0.1 m; nothing stands there.
- **Pavilion:** seen in the paper pictures, from below and from above. The board closes the wall's underside, no hole. The lid's top is 6 cm under the roof by the author's measure: **in Blender, look at the roof from outside over the stair's foot**, that nothing comes through.
- **The new `LOOK a low landing` lines are mostly false.** `stairs` cuts a flight into lengths, and the check takes each length's low end for the stair's foot; it also counts walls past the landing's far side. None of those printed for these three is a real low place. The `WRONG` lines are not affected. (Mended before it was committed: part 21.)

## 21. `bloodTower`'s lower corner, and the check for low landings (`8e0f50ac`)
By `cleanup-1-4`, 2026-12-23. **Cleared for B2.** It replaces the tower's part of 19.

- **Over the head** at the first corner: 0.24 m, 0.16 before. Under the 0.30 wanted, over the 0.23 that passed in the game, and flat there. It cannot go much lower: a lower corner makes the last flight longer, and it then eats the floor of the lookout.
- **The way into the lookout is narrow:** between the end of the rail and the wall 0.88 m, 0.10 less than before. On a fine grid a body gets round with a radius of up to 0.43 m; the player's is 0.39 with its skin. So it holds, with 4 cm on each side.
- **A wish, not a condition:** let the rail begin at `END + 0.45` instead of `0.35`. That gives the 0.10 m back. **Done (`463b362a`), read, cleared:** 0.98 m again.
- **Try it in the pack:** no place is set in the lookout, so "Check the insides" does not say whether one gets round the rail. Walk up one of the six towers by hand, to the horn, and back down.
- **The check for low landings is right now.** It counts only spots the walk reached and joins the lengths of a flight. Run on nine drafts: none of the false lines is left. `pearlPalace` 0.26 and `reedmoorPavilion` 0.29 may stay. `lakePagoda` 0.06 and `canalMill` 0.18 are real and are mended by their authors before they are built.

## 22. Both mills: the stair opening runs to the front wall (`93b3adc7`)
By `cleanup-1-4`, 2026-12-23. **`waterMill` and `canalMill` stay cleared for B2.** Copies built in Blender before this still have the old opening.

- **Over the head:** nothing hangs over the foot of the stair any more. The walk prints no `WRONG` and no `LOOK` for either, and every place is reached.
- **The front wall** is one plane from the meal floor to the upper ceiling, in one colour; no hole or step in `canalMill`'s three new pictures. The lower window ends 0.32 m under the lower ceiling, so nothing cuts it.
- **The opening is closed all round:** two walls, the rail, the stair's own head. Nothing stood on the lost strip, in the working mill either: its nearest sacks are more than a metre away.
- **The rail's end** crosses the lowest 0.27 m of the upstairs window. That looks like a rail before a window, no fault. **In Blender look once** whether its end post sticks in the window's sill.
- **`waterMill`** has no new pictures. It is the same house by the same code, so one look at its stair when it is built is enough.

## 23. The lake pagoda's stair turns lower down (`e5fed6fa`)
By `cleanup-1-4`, 2026-12-23. **Stays cleared: B2 (Willowmere), and B3a for the Isles.** Copies built in Blender before this have the old stair.

- **Over the head** at the turn: 0.25 m, 0.06 before. Under the 0.30 wanted, over the 0.23 that passed in the game, and flat there. More would shut the lake room.
- **The way from the stair's head into the lake room: 0.82 m.** The player with its skin needs 0.78. On a grid of 0.05 m a body gets through up to a radius of 0.40 m, not with 0.41. It holds, but nothing more may be taken from it, and the pagoda may not be squeezed in width.
- **For "Check the insides":** the seat in the lake room is behind this gap, and the check's 0.1 m grid can step over it. If the seat is called not reached, run it with `room-check-start` (it looks again at 0.05 m) before anybody changes the stair.
- **In the pack** walk up into the lake room and back by hand, once in Willowmere.
- **Seen in the paper pictures:** the stair, the turn and the room are whole. The first flight's rail touches the hall's posts and does not enter them.
