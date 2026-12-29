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
| Round room | `cavernCircle`, `circleStair`, `circleStairShut` | table rows, the shut slab | Soul Valley | the way in's name |
| Boatyard | small things only | one new way to choose a house | Leviathan Coast | none new |
| Cloud Pine | `cloudPine` | one name in `PlantOf` | every land that has it | none |

## 1. The hall in the hollow tree (Venom Jungle, 7154 E, 5058 S)

- **There today:** the bole is open in front and about 13 m across inside. In its back wall is a black doorway, 2.6 m wide and 3.4 m high, with a green lamp over it. It leads nowhere. This is the way in.
- **The hall:** down a worn ramp of heartwood into a round hall in the root crown, about 22 m across and 9 m high. That is "large enough to hold a village". Two ledges run round the wall like galleries, a ramp of living root goes up to the first. Empty comb hangs from the roof in papery rings, the size of a cart. Light: resin lamps low down, and one long shaft from the dead head.
- **Its own by its place:** wood, not rock. The hollow under the Mother Tree is one small round chamber with a tap root and water; this is a wide, dry, stepped hall that something lived in.
- **Useful:** a cave already answers four things by the marks in its room: a mat to sit on, water to listen to, marks to read, and a lair to say whose it is. The lair belongs here. All four sit at different ends of the hall, so one walks it.
- **Safe:** the Grandmother is met outside as before, and nobody is let in while she is on them (`Hunts.Pinned`). The way out is the way in, always open.
- **Code:** a row in `Lairs.cs`: land `venomJungle`, site `terror_venomJungle`, model `hollowTree`, room `cavernHollowTree`, dark at -5.6, outside at -2.5. To be measured: `level` (from the land's mine), and whether `NoonTomb.Mouth`, which looks only 8 m round the site, finds the tree.
- **No creature, no loot, no story.** Wasps in the comb would be a new creature: left out.

## 2. The practice room in the war tunnels (Fallen Battlefield)

- **There today:** `cavern_fallenBattlefield`, my own. A sap with a bunk room behind the fall of rock, where soldiers lived.
- **The room:** off the bunk room's far side, about 7 x 5 m and 2.7 m high, squared and propped by people who had time. Three posts wound with straw rope at three heights, one leaning with a brick under it; a floor trodden hollow before each; a rack with wooden arms; a bench; one hung lamp. The soldiers practised here while they waited.
- **Useful:** the striking posts are there already as a thing one works at (`house.arenaPosts`: three depths, for the body). They must answer here too. Its page is approved, but one of its opening lines has sparrows in it, which is wrong under the ground: that line must not be drawn here.
- **Must not change:** the seams, the miners' places and what is looked at there go by number and by place. So the branch is dug last, with dice of its own. Checked by comparing every spot and box before and after.
- **No land is built again:** only the kit piece is exchanged.

## 3. The cells (Red Dust City)

- **Where:** under the discipline house, 2533 E, 1064 S (`redDust:punishment`, in the game since 28 December). It has the rules on boards and a public bench, and is the city's court. Its cell is a clear bit of floor. One town only, as asked.
- **To settle:** the card says guardhouse. No plan names a guardhouse in Red Dust City. The discipline house is the nearest in meaning. If a real guardhouse is wanted, the same cells fit under one in another town.
- **The room:** down a stair of red brick into a barrel-vaulted passage 14 m long. Three cells a side, about 2.2 x 2.6 m, with iron bars: four stand open, two are shut and empty. A guard's table with a lamp and a hook of keys at the foot of the stair, a grate for daylight at the far end, a drain down the middle. In one cell somebody has kept a tally in fives.
- **Useful:** the open cell is there already as a thing one does (`house.silentCell`: step over the line and sit; three depths, for the dao). It moves from the floor upstairs to a real cell. The page says that nobody is locked up here, so the cells are empty.
- **Code:** `cellStair` in `Behind` and `RoomTitles` (`FoothillsPlaces.cs`), and in `HouseTrades.Cave`: a room that ends in `Cells` is `silentCells`. To look at: the house above then also has a cell. One of the two should answer, not both.
- **Land:** `cellStair` at a side wall or the back of the house, never before its door. The exact place comes from the built plan.

## 4. The round room under the Inward Circle (Soul Valley, 2790 W, 2190 N)

- **There today:** a finished recipe, `circle_room` in `kit-d2/fifth/held.py`: a round chamber in jade rock with thirteen low stones about a still pool and the sky a long way up.
- **What "all thirteen stones" is in the game:** one find, `soulStones`, "The thirteenth stone". Twelve stand in the ring, and whoever finds the thirteenth has them all. The save keeps that already. So the way in opens on that find and on nothing else, and for those who found it long ago it is open the first time they come by. **Nothing new is saved.**
- **How it opens:** as the hollow under the Mother Tree does (`rootDoor`, `SecretFind.cs`), on `secret|soulStones`; prep-code agrees. **Before that, nothing is to be seen:** `circleStairShut` is a lid of plain turf, level with the grass round it, with no slab, seam, notch or prompt, because a marked slab would give the thirteenth stone away. When the find is known the turf is gone, and a stair of stone goes down with thirteen notches in its rim. It lies between the ring and the thirteenth stone (about 2792 W, 2174 N). `closed` keeps everybody out before that.
- **A reason to go in:** above, twelve stones lean in and one faces away. Below, all thirteen are there, and all face in. The place for the thirteenth is the only one without a lamp until one sits by it, if the code can do that without a save; otherwise its lamp simply burns. One sits by the pool, and the wailing is not heard.
- **No second reward:** no chest, no find, no pay, no stones to count again. Read in the code: what a cave's mat and pool give goes by the practice's own name and is given once ever, whichever cave one sits in (`world/ground.ts`, `understand`). So this room adds nothing to what the other caves give.
- **A safe way back:** the way out is open always. A save made below is made at the mouth. The slab can never come back over somebody who is below, because the find is never lost.
- **Changes to the recipe:** a mouth of its own, `meditate` and `pool` marks, and the walk check again.

## 5. The boatyard (Tidewatch Harbour)

- **There today:** the shipyard is a finished kind of house: its bench takes orders for planks, pitch, rope, sail and lantern, its hull wants what the yard is short of and has a leak to find, its drawings say where the wood grows. It is read and approved, and stands in no town. The row `leviathanCoast:boatyard` is written and waits in `house-kinds.json`. Boats in five stages are in the kit (`boatBuild1` to `5`).
- **Which house:** ex-lands-2's advice, from files only: the plain home at 9923 E, 278 N (14.4 x 10.8 m), about 10 m from the middle of the quay and 19 m from the way onto Tidewatch Pier. The row as written takes the house farthest from the town's middle, which may be on the wrong side. `HouseDeal.Approved` needs one more word: `"which": "near"` with `"at"`. Not checked: that the house stands there in the expansion's build (the numbers are from main's layout), that it can be gone into, and that the small hull fits its room.
- **The work seen:** a boat on trestles beside the house on its water side (`boatBuild3`), which is also the thing `hull` outside; timber, a pitch pot, a coil of rope and shavings round it. No people are added.
- **The counter and the real boats:** one's own boat can be bettered three times, with a sail, a fish tank and a bow lantern (`fitBoat`, kept in the save already), and the bench makes exactly those three (`house.boatGoods`). **But they are fitted where one's own boat can lie, and Tidewatch has no such place.** The Coast has two: the ferry's pier near Gullwatch and The Street Behind the Gate. (The first version of this plan said Tidewatch Pier; that was wrong.) Two ways to make the counter's tie real, one is enough:
  - a landing at the shore end of Tidewatch Pier (9938 E, 266 N), one row under `landings`. Then one's own boat can also sail to and from Tidewatch, which is a new crossing for those who own one;
  - a second button at the bench that opens the page of one's boat, with the words it has now. This adds no crossing.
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

## Names for the owner's page, to be read first

These stand over a way in. Nothing else new is written.

| Way in | Name |
| --- | --- |
| Hollow tree | the hall in the hollow tree |
| Cells | the cells under the discipline house |
| Round room | the round room under the Circle |
