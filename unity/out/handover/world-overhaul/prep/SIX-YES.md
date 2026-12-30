# Six things the owner said yes to, 29 December: the plans

By structures. Cards c74, c75, c81, cloud-pine; the horse (c77) is in `HORSE-SPEC.md`. Paper only: no recipe is written, nothing is built, nothing is seen.
Everything named as "there today" was read in the code or the plans on 29 December.

**Order in Blender:** `cliffWalkOpen`, `lastWordCuts`, then the three rooms (hall, practice room, cells), round room, boatyard, Cloud Pine.
One Blender at a time, in a trial folder, only after World-e4 stands. What is not proven by Wednesday goes into the pack after.

**What each needs**

| Piece | Blender | Code | Land built again | Words a player reads |
| --- | --- | --- | --- | --- |
| Hollow tree hall | `cavernHollowTree` | one row in `Lairs.cs` | **no** | the way in's name |
| Practice room | `cavern_fallenBattlefield` again | a small rule, so the posts answer | **no** | none new if the posts keep the arena's own page |
| Cells | `cavernCells`, `cellStair` | two table rows, one word | Red Dust | the way in's name |
| Round room | `cavernCircle`, `circleStair`, `circleStairShut` | table rows, the shut slab | Soul Valley | the way in's name, two lines |
| Boatyard | nothing, all is in the kit | one new way to choose a house | Leviathan Coast | none new |
| Cloud Pine | `cloudPine` | one name in `PlantOf` | every land that has it | none |

## 1. The hall in the hollow tree (Venom Jungle, 7154 E, 5058 S)

- **There today:** the bole is open in front and about 13 m across inside. In its back wall is a black doorway, 2.6 m wide and 3.4 m high, with a green lamp over it. It leads nowhere. This is the way in.
- **The hall:** down a worn ramp of heartwood into a round hall in the root crown, about 22 m across and 9 m high. That is "large enough to hold a village". Two ledges run round the wall like galleries, a ramp of living root goes up to the first. Empty comb hangs from the roof in papery rings, the size of a cart. Light: resin lamps low down, and one long shaft from the dead head.
- **Its own by its place:** wood, not rock. The hollow under the Mother Tree is one small round chamber with a tap root and water; this is a wide, dry, stepped hall that something lived in.
- **Useful:** one `lair` mark at the far end of the hall and **no other mark**. It opens "The heap in the corner" (something has slept here; say whose house it is), which is right in a dry tree. The cave's other things speak of cold stone, a spring in the wall and a rock face, and a `stand`, `meditate`, `sit` or `pool` mark would bring them up: wrong in wood. So the hall has a real dry heap to look at, trodden round, with a dent in it, and the rest is the place itself. More to do here needs words of its own, which the owner reads first.
- **Safe:** the Grandmother is met outside as before, and nobody is let in while she is on them (`Hunts.Pinned`). The way out is the way in, always open.
- **Code:** a row in `Lairs.cs`: land `venomJungle`, site `terror_venomJungle`, model `hollowTree`, room `cavernHollowTree`, dark at -5.6, outside at -2.5. To be measured: `level` (from the land's mine), and whether `NoonTomb.Mouth`, which looks only 8 m round the site, finds the tree.
- **No creature, no loot, no story.** Wasps in the comb would be a new creature: left out.

## 2. The practice room in the war tunnels (Fallen Battlefield)

- **There today:** `cavern_fallenBattlefield`, my own. A sap with a bunk room behind the fall of rock, where soldiers lived.
- **The room:** off the bunk room's far side, about 8 x 5 m and 2.7 m high, squared and propped by people who had time. **Five** posts wound with straw rope, each at another height, as the approved line says; one leans with a brick under it, a coat hangs on one, and the rope is brown where it has been hit. A floor trodden hollow before each, a bench, one hung lamp. No rack with sleeves: nothing here lends them. The soldiers practised here while they waited.
- **Useful:** one `posts` mark before the five. prep-code adds the posts to this land's mine only, without the line about sparrows, and with the first depth, "The straw", alone: the later depths speak of a ring and iron sleeves. The first depth gives no insight, so nothing is paid twice. No new words.
- **Must not change:** the seams, the miners' places and what is looked at there go by number and by place. So the branch is dug last, with dice of its own. Checked by comparing every spot and box before and after.
- **No land is built again:** only the kit piece is exchanged.

## 3. The cells (Red Dust City)

- **Where:** under the discipline house, 2533 E, 1064 S (`redDust:punishment`, in the game since 28 December). It has the rules on boards and a public bench, and is the city's court. Its cell is a clear bit of floor. One town only, as asked.
- **To settle:** the card says guardhouse. No plan names a guardhouse in Red Dust City. The discipline house is the nearest in meaning. If a real guardhouse is wanted, the same cells fit under one in another town.
- **The room:** down a stair of red brick into a barrel-vaulted passage 14 m long. Three cells a side, about 2.2 x 2.6 m, with iron bars: four stand open, two are shut and empty. A guard's table with a lamp and a hook of keys at the foot of the stair, a grate for daylight at the far end, a drain down the middle. In one cell somebody has kept a tally in fives.
- **Useful:** the open cell is there already as a thing one does (`house.silentCell`: step over the line and sit; three depths, for the dao). Its words say what must be seen, so the first cell on the left has: its door open, a floor of **boards**, a chalk line across it that is half rubbed away where the board is worn hollow, and a board with the rules on the wall. One `stand` mark behind the line. The board must have the size the game knows as `notices`, and the guard's bench that of `bench`; otherwise the game puts pieces of its own there. The page says that nobody is locked up here, so the cells are empty.
- **Code, mine:** `cellStair` in `Behind` and `RoomTitles` (`FoothillsPlaces.cs`), and in `HouseTrades.Cave`: a room that ends in `Cells` is `silentCells`. The clear floor in the house above answers as the cell too. Both are kept under the town and the kind of house, so it is one practice with one progress, wherever one sits.
- **Land:** `cellStair` at a side wall or the back of the house, never before its door. The exact place comes from the built plan.

## 4. The round room under the Inward Circle (Soul Valley, 2790 W, 2190 N)

- **There today:** a finished recipe, `circle_room` in `kit-d2/fifth/held.py`: a round chamber in jade rock with thirteen low stones about a still pool and the sky a long way up.
- **What "all thirteen stones" is in the game:** one find, `soulStones`, "The thirteenth stone". Twelve stand in the ring, and whoever finds the thirteenth has them all. The save keeps that already. So the way in opens on that find and on nothing else, and for those who found it long ago it is open the first time they come by. **Nothing new is saved.**
- **How it opens:** as the hollow under the Mother Tree does (`rootDoor`, `SecretFind.cs`), on `secret|soulStones`; prep-code agrees. **Before that, nothing is to be seen:** `circleStairShut` is a lid of plain turf, level with the grass round it, with no slab, seam, notch or prompt, because a marked slab would give the thirteenth stone away. When the find is known the turf is gone. In its place is a low kerb of stone with thirteen notches, 2.8 m across, and steps that go down in it into the dark: the ground can have no holes, so the depth is drawn. The dark is 1.9 m across, one comes from the kerb's -y side, and stands 2 m out on that side when coming back. It lies between the ring and the thirteenth stone (about 2791 W, 2166 N). `closed` keeps everybody out before that.
- **A reason to go in:** above, twelve stones lean in and one faces away. Below, all thirteen are there, and all face in, about still water with the sky a long way up. One sees at once what the thirteenth was for.
- **What one can do there:** none of the cave's own things fits. The spring "comes out of the wall", and the mat says that somebody lived here and changed the straw not long ago, in a room that was shut under turf. So **no `pool`, `stand`, `sit` or `meditate` mark**. Instead two lines of its own, for the owner to read (below). Until they are read, the room is there to be seen and says nothing.
- **No second reward:** no chest, no find, no pay, no practice, no stones to count again.
- **A safe way back:** the way out is open always. A save made below is made at the mouth. The slab can never come back over somebody who is below, because the find is never lost.
- **Code:** prep-code, after World-e5. They need from me the place of the dark opening in the stair's own frame, its width and its height, measured on the built piece.
- **Changes to the recipe:** a mouth of its own, the `meditate` mark out, and the walk check again.

## 5. The boatyard (Tidewatch Harbour)

- **There today:** the shipyard is a finished kind of house: its bench takes orders for planks, pitch, rope, sail and lantern, its hull wants what the yard is short of and has a leak to find, its drawings say where the wood grows. It is read and approved, and stands in no town. The row `leviathanCoast:boatyard` is written and waits in `house-kinds.json`. Boats in five stages are in the kit (`boatBuild1` to `5`).
- **Which house:** ex-lands-2's advice, from files only: the plain home at 9923 E, 278 N (14.4 x 10.8 m), about 10 m from the middle of the quay and 19 m from the way onto Tidewatch Pier. The row as written takes the house farthest from the town's middle, which may be on the wrong side. `HouseDeal.Approved` needs one more word: `"which": "near"` with `"at"`. Not checked: that the house stands there in the expansion's build (the numbers are from main's layout), that it can be gone into, and that the small hull fits its room.
- **The work seen:** a boat on trestles (`boatBuild3`, 3 x 6 m) along the north-east end of the house, bow to the quay; the quay side has only 2.2 m and is too narrow. His bench at its stern, a drum of rope at its bow, chips on the ground, timber, a block and barrels behind the house. The kit has no pot of pitch. No people are added. Written for World-e5: `boatyard-round-the-house.patch` in the expansion's patches.
- **The counter and the real boats:** one's own boat can be bettered three times, with a sail, a fish tank and a bow lantern (`fitBoat`, kept in the save already), and the bench makes exactly those three (`house.boatGoods`). One's own boat cannot lie at Tidewatch: the Coast's two places for it are the ferry's pier near Gullwatch and The Street Behind the Gate. So **a button "Your boat" at the bench** opens the page of one's boat, with the words it has now, for whoever has one. Agreed with ex-lands-2 and written: `e5-boatyard.patch`. No landing, no new crossing.
- **What the yard must not promise:** passage or a boat for sale. The only ferry of the Coast leaves near Gullwatch, and the three fishing boats of Tidewatch are only seen.
- **What stays:** the family lives on there, their door keeps its hours, and what the house was before still answers after the new word, as in the other 73. The way past the house stays at least 2.4 m wide.
- **Proof:** the house and its place from the report; walk round it on all sides; order one thing at the bench.

## 6. The Cloud Pine

- **There today:** `trees/huangshanPine`: 1,445 triangles, one mesh, one 3.9 MB picture, a height of 1 and a crown 0.62 by 0.58 of it. Its needles are great flat plates. The same tree stands in woods high up, in courts and by graves.
- **The new one:** `trees/cloudPine`, by code as in `trees2.py`: a trunk that leans and turns back, bare for the lowest third, and nine or ten flat clouds of needles, each of two or three thin layers with a ragged rim. In the plain colours of the other trees made by code, no picture of its own.
- **Stays the same:** the name and act of the harvest (`cut_cloud_pine`), the place, reach and yield; the height; the box, to 3% on each side, because the builder scales by it; the trunk's foot and thickness, which one bumps into; the bend in the wind (0.022); the outline from afar: broad flat clouds on a leaning trunk.
- **Cost:** no more than 1,445 triangles and one material more than today at the most. Trees have one level and vanish when small, so what it costs near is what it costs everywhere. Frame time is measured in the woods above 115 m, where it stands thickest.
- **Code:** `PlantOf` reads the new model under the old name, as it does for the plum. Lands built before keep the old tree until they are built again.
- **To look at:** both side by side at 5, 30 and 150 m; one harvested; snow on it.

## Names, approved by the owner on 29 December, word for word

These stand over a way in. Besides them only the two lines below are new.

| Way in | Name |
| --- | --- |
| Hollow tree | the hall in the hollow tree |
| Cells | the cells under the discipline house |
| Round room | the round room under the Circle |

Two lines for the round room, approved by the owner on 29 December, word for word:

| When | Line |
| --- | --- |
| One looks at the stones | Thirteen, and every one of them faces in. |
| One sits down among them | You sit where the circle has left room. Nobody turns away from you. |

## Where it stands (29 December, 23:25)

- **Built in Blender and walked on paper, not in the game:** hollow tree hall, cells and their stair, round room and its kerb (`cellars.py`), practice room (`practice-room.patch` beside this file; it goes in once World-e5 has its caves), Cloud Pine (`cloudpine.py`, 1,383 triangles, the old box).
- **Round stair moved** to 2791.4 W, 2165.8 N, facing 190: the Circle stands on a round stone floor 15.2 m in radius, so the first place lay on paving.
- **Code written, compiled by prep-code before the stair moved, not tried:** `after-e5-tree-hall`, `-cells`, `-round-room`, `-practice-posts`, `-cloud-pine` in the patches of steam-lore.
- **The three names and the two lines above:** approved by the owner on 29 December, word for word (told by the coordinator).
