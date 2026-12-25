# Models of the second pass

Written 2026-12-24. Everything was built in Blender by code, without a window. **Nothing here has been seen in Unity.**

- 189 new pieces in eleven sets, 734 triangles each on average, all with two further-off models and the boxes that stop one. `kit.json` now has 2335 rows.
- Nobody and no beast was made. They stand in the list below.
- Nothing is written or painted on any piece. A sheet or board that should be read is blank or has strokes: the client writes the words.

## What still waits for Blender

Blender was held for the overhaul's pack, so these are written and not yet built:

- `underworks`, `dustthings`, `farthings`, `junglethings`: built and joined as they were at 23:36. A better rule for the further-off models (a table keeps its legs, a statue its head) and small mends to `slagHeapWall`, `brickWallNamed`, `perchPlatform`, `hangingRings` and `gardenGateSmall` (it gets the ends of its thorn hedge) need one more build of each.
- `undergrounds`: the Sand Reader's Tower (`cavern_sandReadersTower`) is in `cave_mirageSands.py` and has no model yet. The set's other caverns must come out byte for byte.
- Built and joined, but no picture looked at yet: `chalkLines`, `signHooks`, `hookWall`, `iceFall`, `brineTubPan`, and the further-off models of the first seven sets after the new rule.

## How to build and check

- One set again: `build.py -- --set <name>`. It writes the models, the set's sheet and its rows in `kit.json`.
- Rooms' rows without building the models again: `roomrows.py` (only looks), `--do` (writes), `--new --do` (adds rooms that have a model and no row).
- The check of all models since 4110d577: `node art/blender/steamkit/check_kit.mjs`. `--since <commit>`, `--sheet a,b`, `--names a,b` and `--list` say more.
- Pictures: `look.py`, now with `--az` and `--el` to look from another side.

## What Unity needs to know

- Fronts look to -Y. The zero is the middle of the piece on the plan, at the ground. A piece marked "hangs" has its zero on the wall.
- `waterStairDoor` needs a hole dug under it: 3 x 8.4 m, 3.8 m deep.
- `poleTops`, `paperLampRow`, `atticRoofHatch` and `lowWaterRock` have their zero at the water.
- `serpentSkinLong` drops 2.4 m along a stair, and `treeGutter` 0.35 m along x: they fit only where the ground does that.
- `perchPlatform` is 56 m across. It is the floor of the Perch, not a thing to put on it.
- Pairs of before and after stand on the same spot: `bogDriftMouth` and `bogDriftMouthDone`, `doorElevenLocks` and `doorElevenLocksOff`, `slatGate` with `slatsWhole`, `beastGuJar` and `beastGuJarOpen`.
- The lamp sect's rooms (`incenseHouse`, `lampNameHall`, `mournersInn`, `needleHouse`) have their rows now. The line in [MODELS-LAST.md](../night/MODELS-LAST.md) that Unity must not open these four houses no longer holds.
- `chalkLines` and `signHooks` are for the house at Old Lampwick; `chalkLines` has a point in each of its four rooms.
- `signHooks` has a point under each of its seven signs. The hooks of `hookWall` are empty but for what is borrowed, which is part of the model.
- `iceFall` can be climbed: its steps are one slope to walk on, 4.6 m up, with a flat top.

## The beds

38 beds that nobody could reach now say from which side one gets in; the seven upstairs also have the foot and the head of their stairs. In four rooms (`bloodHallRoom0`, `bloodHallRoom1`, `campPavilionRoom0`, `pearlPalaceRoom1`) the steps in PEOPLE.md went through a thing in the room, so they go round it. The project's own reach check says 389 rooms, 947 beds, 0 out of reach. `resCommonG` (and `wtTallHouse`, which has the same plan) has its things nearer the wall, as LAYOUT-FIXES.md asks. That still needs RoomCheck in Unity.

## Answered by a piece that was there, or by one piece for several wishes

| Wish | Use |
| --- | --- |
| rain barrel, open | `waterBarrel` |
| supply boat with sacks | `ferryBoat` with `goodsCartSacks` |
| clay bloomery, furnace as high as a man | `smelter` |
| clay stove for two pots | `goodsStove` |
| low chalk board | `noticeBoard` |
| the ferrymen's bowl | `oldCoinBowl` |
| lantern register, guest book | `openBook` |
| fog bell | `ferryBellPost` |
| pie table, Tidewatch's long table | `longTable` |
| steam high over the ground | `hotSpring` until there is an effect |
| jars with names in chalk | `goodsJars` |
| red strips on a pole | `racePennantRed` |
| crooked tree | `upperTreeGarden` |
| a house going up in stages | `raiseHouse1`, `raiseHouse2`, `raiseHouse3` |
| the ruin mended | `wtMarshHouseA` in place of the hut |
| a bed of pale lotus | `shadeLotus9` |
| turf roof | `dugoutA`, `dugoutB`, `dugoutC` |
| basin of dark water | `waterVat` |
| tray of wet sand | `sandTray` |
| goat rail | `hitchRail` |
| hands in red clay in the dry aqueduct | `clayHands` |
| the hound's bell on its collar | `walnutBell` |
| two toll boxes | `tollBox`, twice |
| grass on a wall | `grassBunch` |
| scales (house) | `goldScales` |
| wrist cushion (house) | `wristTable` |
| bellows (house) | `boxBellows` |
| beast pen (house) | `beastFence` |
| slate (house, barrow) | `chalkSlate` |
| stage (house) | `storyStage` |
| measuring block (house) | `measureBlock` |
| potter's wheel, kiln fire, armoured scarecrow, wooden arms | `potterWheel`, `kilnFire`, `armourScarecrow`, `woodenArmsRack` |

## Only listed: people and beasts

snow monkeys, otter, turtles, buffaloes with calves (`buffaloCalfGroup`), horses, geese, cranes (`craneStanding`, `craneChicks`, `cranesFlying`, the one with a contract), salamanders, fox cub, wolf cub, hounds, snow leopard, badger, goats and kids, camel, cats, snakes, salt frog, moths, crabs, the medicine cart's mule; crowds, riders, rope teams, the guard whose arm sinks, the figure on the other shore.

## Left, and why

- **The owner's pictures:** the boys on the wall, the eleven painted hands, three pictures on a post.
- **Effects, not models:** blue flames, dust devils, breath in the cold, rippled dust, glowing caps, steam.
- **Ground and water:** the hollow shaped like a boat, terraces dry and full. `pondWater` is a material of Unity's own.
- **Caverns that would have to change:** the room under the moon hall, the small dry room behind the back wall, cut lines round an opening.
- **Iron floor with a rod through the roof:** `thunderStoneLocks` stands in.

## What the check says

846 models read, 0 wrong, 159 to look at. It reads size, zero, facing, material names, open faces, boxes, further-off models and triangles. "Wrong" must be mended; "to look at" are habits or oddities, below by kind.

Four rules were changed after they called models wrong that are whole, so 0 is not the first answer it gave (31):

- Slopes that go down are mirrored without turning their faces. Unity wraps every `_RAMP` anew (`KitStreet.cs`), so this does no harm there and is no longer asked of them.
- At a tight bend of a rope or a flame a few faces take their light from the wrong side (at most 7 in 100, in ten models, among them the older `beastFireBasket`, `crabPot`, `kilnFire` and `pillFlameGate`, which were not made again). The faces themselves lie with their neighbours, so there is no hole, only a small wrong shade. That is "to look at"; a face wound against its neighbour, or more than a tenth of the model, is "wrong".
- Cloth and leaves are two faces back to back and enclose nothing, so they have no inside.
- A cavern's one shell is seen from inside, so one shape turned inward is right there.

Really wrong and mended: `atticRoofHatch` and `roofMended` had got the material of a roof's tiles by their colour's name.

| Pieces | To look at | For example |
| --- | --- | --- |
| 58 | it is # m high, its row says # | beastAviary, beastCoreMarket, beastInfirmary, beastInfirmaryOpen |
| 25 | its middle is at #, # | barrowOar, barrowRooms, brideRootDoor, captivesDock |
| 20 | nothing to bump into | arrowsInAir, clothMap, grassHollows, iceSeal |
| 11 | LOD# reaches elsewhere than the near one | barrowShorePost, barrowShorePostSlack, dugoutB, greatCake |
| 10 | # faces look the other way than their light says | beastFireBasket, clayHands, crabPot, fishWall |
| 9 | # x # m, its row says # x # | beastMountainGate, captivesDock, causewayHouse, causewayHouseOpen |
| 7 | it begins # m over the ground | arrowsInAir, glassBedPanes, lakeBoatOars, needleRungs |
| 7 | # of # edges are open | metalFlakes, mudPrints, paperFootmarks, shadeLotusPads |
| 6 | # triangles on # x # m | bellSled, cupShelf, lampGate, pillShadeHouse |
| 3 | LOD# still has # of # | caveMouth, hullOnSlip, levelRoof |
| 3 | # of # closed shapes are inside out | rushBeds, seatedFigure, seatedHealer |

## The pieces

### `housetrade`: Trades: what a shop or workshop does its work at (14)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `strongCage` | 1.4 x 0.7 x 2.1 | 564 | iron bars from sill to head, a door with a lock as big as a hand, chests and strings of coin behind it | door |
| `counterGrille` | 1.5 x 0.6 x 2.2 | 508 | a high counter, a lattice over it to the lintel, one small hatch where a thing goes in and money comes out | stand, keep |
| `ticketWindow` | 1.3 x 0.35 x 2.3 | 448 | a boarded front with a window in it, a ledge under it, a shutter propped over it, and at its side a board with slips | stand, board |
| `goldScales` | 0.9 x 0.5 x 1.4 | 588 | on a small table of their own: a beam with two pans, and the weights in their block | work |
| `northTable` | 1.2 x 0.65 x 1.2 | 494 | the appraiser's: grey felt, a lens on a jointed arm, a loupe's pale stone, a brush, a tray of three things | work |
| `nailBoard` | 1.2 x 0.3 x 2.0 | 816 | rows of nails, a string of coin or a tally on each, some bare: who has what lying in the bank | look |
| `threadBox` | 1 x 0.45 x 1.3 | 1316 | forty small drawers, a few left open with reels in them, and on top a pin cushion, shears and a tape | work |
| `jadeWheel` | 1.1 x 0.7 x 1.2 | 498 | an iron disc on an axle between two posts, a strap down to two treadles, a trough of wet sand under it, a stool behind | work |
| `whetstone` | 1 x 0.6 x 1.3 | 378 | a wheel of stone in a frame over its trough, a crank at one side, water dripping from a can on a post | work |
| `armourStand` | 0.8 x 0.6 x 1.8 | 1088 | a cross of wood in a suit of scales: shoulders, chest, a skirt in four, and where the head would be a peg | look |
| `fineBench` | 1.4 x 0.65 x 1.2 | 814 | the refiner's: small tools in a rack, a clamp, a burner under a tripod, a half made ring of spirit gold | work |
| `crucible` | 1 x 0.7 x 1.1 | 348 | a brick hearth waist high, coals in it, the crucible sunk to its shoulders with the melt glowing, tongs over the rim | work, light |
| `planingBench` | 1.5 x 0.6 x 0.9 | 588 | a joiner's low long bench: a plank against its stop, the plane on it, a peg vice, curls on the floor, saw and mallet | work |
| `timberStack` | 1.5 x 0.7 x 0.7 | 444 | planks laid flat with laths between them, so that the air gets through, and a few poles leaning at the end |  |

### `housework`: Trades: the larger work pieces (14)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `kilnDoor` | 1.5 x 0.7 x 1.9 | 385 | the face of a kiln: an arch bricked up and daubed, a spy hole with the fire in it, the stoke hole under | look, light |
| `paperRopes` | 1.5 x 0.6 x 1.9 | 246 | wet sheets over three lines between two frames, a brush board under them |  |
| `pulpVat` | 1.5 x 0.7 x 1.6 | 198 | a wide shallow vat of grey pulp, the frame with its screen lying across, a pole to stir with, wet sheets on a board | work |
| `hullOnSlip` | 1.5 x 0.7 x 1.2 | 1060 | a model as long as a man's reach, ribs and half its planks, on two trestles: the hull that will be built outside | look |
| `drawingBoard` | 1.3 x 0.6 x 1.5 | 258 | a wide board leaning on its frame, a blank sheet, a rule and a bow of cane to draw curves by, a pot of brushes | work |
| `fishSlab` | 1.5 x 0.7 x 0.9 | 940 | a sloping slab of wet stone, the morning's catch in rows on it, a board to cut on, a tub under the drip | work |
| `fishWall` | 1.4 x 0.35 x 2.1 | 1084 | split fish, eels and squid on hooks from two bars against a boarded back | look |
| `mooringRopes` | 1.3 x 0.35 x 2.1 | 2542 | coils on pegs, thick to thin, and a row of knots tied for whoever wants to learn them | look |
| `roadMap` | 1.4 x 0.35 x 2.0 | 684 | a hide on a frame: rivers as cords and roads as stitches, a peg where a caravan is | look |
| `pigeonholes` | 1.4 x 0.45 x 2.0 | 1412 | six by five open holes with rolls and folded letters, some empty, one with a pigeon's straw in it and a feather | look |
| `townModel` | 1.5 x 1 x 0.8 | 820 | the town in wood on a low table: a street, a river, thirty roofs, a tower, and one plot left bare | look |
| `sandTray` | 1.2 x 0.7 x 1.0 | 786 | raked sand in a tray on legs, lines and stones laid out in it, four little flags at its corners | work |
| `vatRow` | 1.5 x 0.6 x 1.0 | 1326 | three clay vats to the hip, lids of straw and cloth tied down, a dipper across the middle one | look |
| `toolWall` | 1.4 x 0.35 x 2.1 | 736 | the barn's: hoe, rake, fork, sickle, flail and a yoke on their pegs, a whetstone in its pocket | stand |

### `househall`: Halls: temples, pavilions, baths (17)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `seatedFigure` | 1.1 x 0.7 x 1.9 | 1460 | the plain one, for any shrine: gilt, on a lotus, its hands in its lap | look, smoke |
| `seatedHealer` | 1.1 x 0.7 x 1.9 | 1572 | the healer: blue robe, one hand up, a jar in the other | look, smoke |
| `seatedEarth` | 1.1 x 0.7 x 1.8 | 1317 | the ground's own old man: white beard, brown robe, a gnarled stick, on a low red seat | look, smoke |
| `seatedWater` | 1.1 x 0.7 x 1.9 | 1416 | the one who looks after boats: white robe, sea green sash, on a rock in cut waves | look, smoke |
| `seatedWarden` | 1.1 x 0.7 x 1.8 | 1360 | the one who guards: red robe, dark face, a sword over the knees | look, smoke |
| `sutraChest` | 1.2 x 0.5 x 0.8 | 200 | a long low chest with a rounded lid, brass at its corners, a cloth over it and one book left on top | hand |
| `storyStage` | 1.5 x 1.2 x 2.0 | 336 | a low stage: a small table with the block he strikes, a fan, a cup; a stool behind; a screen with a blank panel | stand, listen |
| `rostrum` | 1 x 0.7 x 1.4 | 332 | the auctioneer's: a sloped top, a ledge, a small gong at one side, a mallet, a step to stand on behind | stand, strike |
| `ropedStair` | 0.9 x 0.7 x 2.3 | 438 | a steep stair to where the books are that one may not have yet: a red rope across it, a blank card on the rope | look, sign |
| `qiLever` | 0.7 x 0.5 x 0.9 | 352 | an iron arm in a stone block with four notches, a stone set in the slab over each: how strong the hall's qi runs | hand, lampStone |
| `questionPost` | 0.6 x 0.4 x 1.9 | 242 | the day's question for the pavilion: a carved post with a hood, one card hung on it, blank | sign |
| `questionJar` | 0.6 x 0.6 x 1.0 | 568 | a wide blue jar on a stand, its mouth full of folded slips: one draws without looking | hand |
| `answerStone` | 0.8 x 0.5 x 2.0 | 230 | a tall dark stone, rough but for a band at the height of a hand, worn smooth and paler by all who laid theirs there | hand |
| `nameBoards` | 1.5 x 0.35 x 2.3 | 2394 | rows of narrow boards on pegs, one a person: some turned to the wall, some gone, a lamp shelf under them | look, light |
| `pillCabinet` | 1.5 x 0.6 x 2.4 | 3994 | a wall of small doors to over one's head, a ladder on a rail before it, a few doors standing open on jars | work |
| `warmPool` | 1.5 x 1.6 x 0.9 | 274 | a sunk tub's rim to the knee: boards round it in stone, warm water, a step to it, a cane spout, a bucket and a folded cloth | sit, stand, steam |
| `towelRack` | 1 x 0.4 x 1.3 | 340 | three rails with towels, white, blue and one striped, and a basket under them for the wet ones |  |

### `houseyard`: Yards, clinics and drill halls (15)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `horseBox` | 1.5 x 1.5 x 1.6 | 712 | boards to the chest at three sides, a half door in front, a manger at the back with a rope ring, straw to the fetlock | hand, beast |
| `hayLoft` | 1.5 x 0.9 x 2.3 | 1027 | a floor of poles over one's head with hay falling over its edge, a short ladder to it, a fork leaning | hand |
| `saddleWall` | 1.4 x 0.5 x 2.0 | 1462 | two saddles on arms, bridles, a girth, a brush shelf | look |
| `beastFence` | 1.5 x 1.2 x 0.8 | 702 | a low pen indoors: rails at the knee and the thigh, a gate of lath, straw, a trough | look, beast |
| `nineBowls` | 1.2 x 0.4 x 0.9 | 1284 | nine bowls on a stepped shelf, no two of a size, each for another mouth, filled or licked clean | hand |
| `eggBasket` | 0.7 x 0.6 x 0.6 | 843 | a flat basket on a warming brick, seven eggs of three kinds bedded in down, a cloth half over them | hand |
| `swordStand` | 0.9 x 0.35 x 0.7 | 258 | one plain sword lying in two forks on a low stand, its sheath under it: it faces the mats | look |
| `wristTable` | 0.9 x 0.6 x 0.8 | 260 | the clinic's: a small table with a cushion for the wrist, a closed box of needles, a slip and a brush, a stool at either side | hand, keep |
| `sleeveRack` | 1.4 x 0.4 x 1.8 | 2578 | a drill hall's rack: iron sleeves in pairs on pegs, hand weights of stone with loops, a belt with pockets of sand | hand |
| `tieredBench` | 1.5 x 1.2 x 1.0 | 192 | three steps of plank benches to look on from, open under them | sit, sit |
| `footBoards` | 1.4 x 1 x 0.1 | 232 | five boards let into a frame on the floor, on each a pair of soles worn hollow by years of the same stance | stand |
| `measureBlock` | 0.8 x 0.6 x 2.1 | 474 | the armourer's: a low round block to stand on, a post behind it with a knotted string and marks at hip, chest and crown | stand |
| `chalkSlate` | 0.7 x 0.3 x 1.2 | 188 | a slate in a frame on two legs by a door, chalk and a rag on its ledge: wiped, so the words are the client's | sign |
| `boxBellows` | 1.4 x 0.55 x 0.7 | 194 | a forge's box bellows: a long chest, its rod with a cross handle at one end, a clay pipe at the other | hand |
| `brassStuds` | 1.5 x 1.5 x 0.1 | 954 | nine brass studs in a square of dark boards let into a floor: where one stands to be told what one is | stand |

### `waterthings`: Water, wells and skins (18)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `greenVein` | 6 x 0.8 x 0.0 | 334 | a line of green light a finger wide lying along the rock, forking twice; it burns after dark as lamp paper does | look |
| `iceHole` | 3.4 x 2.8 x 1.0 | 156 | a black square cut in white ice, its blocks set aside on the snow, the saw standing in the last of them | look |
| `emptyBasin` | 4 x 3.4 x 0.5 | 442 | the lowest pool let out: a bowl of pink stone in two steps, the hole and its plug on a chain, a tide line, no picture on its floor | look |
| `eelLockOpen` | 2.2 x 1 x 2.4 | 366 | an eel lock in its ditch, the slatted gate drawn up between two posts and pinned, the water going through | hand |
| `lockGateBeam` | 4.2 x 0.5 x 1.3 | 216 | a new balance beam on a lock gate, squared and still yellow, iron strapped, its end rounded by nobody yet | hand |
| `springRunnel` | 3.2 x 1 x 0.4 | 1062 | water running again: a stone lip, a bed of pebbles, the thread of water falling twice on its way to -y | look |
| `paperLampRow` | 6 x 1.4 x 0.3 | 448 | seven paper lamps on the water, each a square of oiled paper on a leaf of wood, strung out as the stream has them; z 0 is the water | lamp0, lamp3, lamp6, look |
| `serpentSkinSmall` | 4.6 x 1.5 x 0.3 | 796 | one shed skin as long as a rowing boat, thin, open along the belly, its mouth still wide, the eyes' caps in it | look |
| `serpentSkinLong` | 9 x 2 x 2.7 | 768 | a skin as long as a boat, laid down a stair: it drops 2.4 m from its head at -x to its tail; z 0 is the stair's foot | look |
| `mudPrints` | 5 x 3 x 0.0 | 264 | a flat of wet mud with three trails over it: a heron's, a turtle's with its tail between, a boot that turned back | look |
| `paperFootmarks` | 5 x 0.9 x 0.0 | 150 | a double row of prints hardly there: shallow, close together, as something would leave that weighs what paper does | look |
| `lotusBasins` | 2.4 x 0.7 x 0.6 | 1077 | three wide bowls on a plank over two stones, one pale flower in each, a stone on the rim of the middle one | look |
| `shieldLid` | 2.4 x 2.4 x 0.3 | 2286 | six shields laid over a well as a lid, each on the next one's rim, a rope through their grips | look |
| `wellHouse` | 3.4 x 2.8 x 3.0 | 804 | a small shingled roof on four posts over a well of field stone, a windlass, a bench under the eave | hand, sit |
| `ferryRopeNew` | 4 x 0.8 x 1.3 | 834 | the new rope: turned three times round a post at the landing, its end running off along +x toward the water, a spare coil beside | hand, end |
| `eelMarketBoatShop` | 4.6 x 1.2 x 1.9 | 1738 | a narrow boat that is a shop: two poles, a line between them with ladles, bags and a lantern, baskets along the floor | stand, lampLine, look |
| `eelMarketBoatSoup` | 2.2 x 1.1 x 1.3 | 953 | a boat no bigger than a door with a fire at one end: a clay stove and its pot, three bowls, a seat, a mat roof on two hoops over the cook | smoke, cook, look |
| `tenthStone` | 1.6 x 1.2 x 0.1 | 126 | a flat stone, hollowed in the middle by feet: to lie under clear water | stand |

### `spotthings`: Things named by the spots, and the three of LASTING.md (23)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `gongStand` | 1.1 x 0.5 x 1.6 | 638 | a gong as wide as a tray in a wooden frame, its beater on a hook | hand |
| `clayHands` (hangs) | 0.62 x 0.08 x 0.2 | 310 | two flat hands side by side to lie on a wall: a print in white clay, and one in red that is only its outline | look |
| `towelRail` | 1.2 x 0.3 x 1.5 | 236 | a rail on two posts, four hooks, one towel | hand |
| `spyglassPost` | 0.8 x 0.8 x 1.4 | 640 | a brass tube in a fork on a post, two pegs in the post at two heights: one for a grown eye, one for a small one | eye |
| `silkReel` | 0.8 x 0.6 x 1.0 | 812 | a light wheel with nine arms on a low stand, a skein on it, a crank | hand |
| `bridgeCramp` | 1.2 x 1 x 0.1 | 150 | two paving stones, a crack, and an iron staple half a metre long let in across it | look |
| `roofMended` | 2.4 x 1.6 x 0.9 | 562 | a patch of newer clay tiles for an old roof: it slopes 28 degrees down toward -y, z 0 is its lower edge, its underside is flat to the slope | look |
| `trackSand` | 6 x 2 x 0.1 | 124 | a raked strip of sand between two boards; smooth in its middle, where prints are laid | prints |
| `doorNoNails` | 1.7 x 1.2 x 2.3 | 624 | one of the sealed doors, standing open: a frame, the leaf swung in, the nail holes empty all round its edge and the frame's | door |
| `stoneCupLarge` | 0.7 x 0.6 x 0.4 | 180 | a cup hollowed out of a field stone, purple inside from years of the same wine | hand |
| `ribbonBlue` | 1.6 x 0.3 x 3.1 | 306 | a flag pole with one long blue ribbon standing out along +x | look |
| `poleSlips` | 2.4 x 0.3 x 1.7 | 308 | a robe pole on two crotched sticks, four narrow blank slips of paper tied to it | sign |
| `wallPegs` (hangs) | 0.9 x 0.18 x 0.1 | 452 | a short board with five pegs, one of them new; z 0 is the board's middle | hand |
| `iceSeal` | 3 x 0.3 x 2.5 | 486 | a seal undone: nine fine blue threads hanging loose from two posts' heads, their ends curling on the ground | look |
| `paperStrip` (hangs) | 0.16 x 0.05 x 0.2 | 44 | one narrow blank strip, pinned at its top, its foot curling off the wall; z 0 is its middle | sign |
| `redRibbon` | 0.6 x 0.6 x 0.1 | 128 | a ribbon to go round a cow's neck: a ring as wide as that, tilted, the bow toward -y; z 0 is the ring's middle |  |
| `supperBowl` | 0.4 x 0.4 x 0.1 | 328 | a bowl of rice and greens left on a step, sticks across it, a second bowl turned over it halfway against the flies | hand |
| `wtNoticeBoard` | 0.9 x 0.3 x 1.9 | 913 | a narrow board on one post for a guest's strip: seven strips pegged in a row, the last still blank and paler | sign |
| `chalkLines` | 8.4 x 7.2 x 0.0 | 416 | a house's floor drawn out in chalk on what is left of its paving: four rooms, a gap for each door, the front door at -y | roomA, roomB, roomC, roomD, door |
| `signHooks` | 3.4 x 0.5 x 1.3 | 604 | a low wall with seven signs cut into it, each a shape and no letter, under each a hole where its hook was: five high, two low | sign0, sign1, sign2, sign3, sign4, sign5, sign6 |
| `hookWall` | 2.6 x 0.45 x 2.2 | 1268 | a board wall behind a drawn curtain: twelve hooks in the dark with what may be borrowed: lamps, a coil, a cloak, a hammer, two hooks empty | hand |
| `iceFall` | 4 x 3.4 x 4.8 | 1142 | a stream that has frozen as it fell, 4.6 m: hanging ice between two shoulders of rock, a line of cut steps up its middle to a flat top | foot, top |
| `brineTubPan` | 2.6 x 1.2 x 1.0 | 674 | a tub of brine with a dipper, and beside it a flat iron pan over a slow fire with a crust of salt in it, a wooden rake across | hand, pan, smoke |

### `marshworks`: The marsh and the Fallen Battlefield (12)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `bogDriftMouth` | 5.2 x 4.8 x 2.1 | 601 | the mouth of a bog digging, one frame of props leaning, a pick and a basket | lamp, sit, drift |
| `bogDriftMouthDone` | 5.2 x 4.8 x 2.1 | 482 | the same mouth propped and boarded, a lamp hung in it | lamp, sit, drift |
| `doorpostsNine` | 1.8 x 1 x 2.2 | 780 | nine old doorposts leaning together under sacking, the notches of children's heights up each | look |
| `atticRoofHatch` | 2.2 x 1.6 x 1.0 | 428 | a hatch in a drowned roof: a slope of old tiles, a boarded lid standing half open on a stick, dark under it; z 0 is the water | hand |
| `dryingStoveGreat` | 3.4 x 2.4 x 2.6 | 1855 | a broad clay stove waist high, nine lines over it in a frame, a rail for boots along its front, one long dark coat among what hangs | smoke, hand, fire |
| `signalMastFlags` | 2.4 x 2 x 6.3 | 793 | a boat's mast on a hilltop, stayed with rope to pegs, four flags on its halyard: three rolled, one flying toward +x | hand, look |
| `grassHollows` | 3 x 1.8 x 0.6 | 1264 | two hollows side by side in long grass, where two people have lain: the blades bent flat in them and standing round them | sit, sitTwo |
| `saidCloth` | 2.2 x 0.4 x 1.9 | 1012 | a long grey cloth hung in folds over a rail, a stepped weave along it, one corner unfinished: its threads hang | hand |
| `caveDoorLatch` (hangs) | 0.5 x 0.2 x 0.1 | 228 | a wooden bar latch for the inside of a door, its keeper and a thumb rest worn bright; z 0 is its middle | hand |
| `waterStairDoor` | 3 x 8.4 x 0.2 | 700 | a stair in a stone cut: nine dry steps and twelve wet ones down 3.8 m to a door that opens inwards; its head is at -y, z 0 the ground | head, door |
| `bunkRowLocked` | 4.2 x 1.2 x 2.0 | 408 | a wall of bunks, two high, four long, on each a folded blanket and a pillow box with a small lock | look |
| `poolHouseBaths` | 5.6 x 1.6 x 0.9 | 752 | five round basins of dark stone let into a kerb, each a little redder than the last, a blank board on a stake by each | pool0, sign0, pool1, sign1, pool2, sign2, pool3, sign3, pool4, sign4 |

### `underworks`: Locks, shelves and what is under the ground (14)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `doorElevenLocks` | 1.6 x 0.5 x 2.4 | 844 | a door with eleven locks, all shut | hand |
| `doorElevenLocksOff` | 1.6 x 1.4 x 2.4 | 844 | the same door open, its locks lying in a row | hand |
| `lanternRings` | 1.6 x 0.4 x 1.5 | 412 | a dusty shelf with five lanterns' places on it: one lantern, and four clean rings | look |
| `petitionTable` | 1.6 x 0.9 x 0.7 | 604 | a low table with a lamp, three piles of paper under stones, an ink stone, a kneeling mat before it | sit, papers |
| `rushBeds` | 6 x 4 x 2.1 | 1470 | three rows of tall rushes in shallow water, a coloured rag tied to a stake at each row's head | row0, row1, row2 |
| `tollBox` | 0.6 x 0.5 x 1.3 | 172 | a slotted box on a post, a lock at its side, a bowl of change under a stone beside it | hand, sign |
| `scalesNineWeights` | 1.3 x 0.6 x 1.6 | 1220 | a balance on a counter board, a block with ten holes before it: nine weights, each smaller, and one hole empty | hand |
| `slagHeapWall` | 1.6 x 1.2 x 0.5 | 1433 | a knee-high ring of blue slag lumps round a patch of earth with two leeks in it | look |
| `boatNoOarsBow` | 1.5 x 1 x 0.5 | 268 | the second seat for the boat with no oars: a thwart laid across the bow with a cushion on it, its fellow of another cloth beside; z 0 is the boat's floor | sit, sitTwo |
| `bunkThree` | 2.2 x 1 x 2.1 | 408 | the sappers' bunk: three high in a frame of props, sacking on rope, a helmet's hook | look |
| `lowOven` | 1.4 x 1.2 x 0.7 | 388 | a low clay oven to cook at on one's knees where there is no headroom, its smoke led off in a pipe along the back | hand, smoke |
| `handPump` | 1.8 x 0.8 x 1.4 | 366 | a two-handled pump: a barrel in a trough box, a rocking beam with a grip for one at either end, a spout toward -y | hand, handTwo |
| `railTruck` | 3 x 1.1 x 1.2 | 868 | a truck of planks with four wooden wheels on wooden rails, spoil heaped in it | hand |
| `tunnelProp` | 1.8 x 0.5 x 2.1 | 332 | one pair of props with its cap and lagging boards; a child's height is notched on one, a lamp hangs from a nail | hand, lamp |

### `dustthings`: Dust, sand and graves (26)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `graveDrumsticks` | 0.9 x 1.7 x 0.6 | 252 | a small grave with two drumsticks laid crosswise on it, a red thread round them | look |
| `graveSpoons` | 0.9 x 1.7 x 0.6 | 632 | a grave with seven spoons stood in the earth like a fence of flowers | look |
| `graveKeel` | 0.9 x 1.9 x 0.6 | 112 | a grave with a plank set into it on edge, lengthwise, like a keel, its ends rising | look |
| `shirtHook` | 0.9 x 0.35 x 1.9 | 282 | a shirt on a cross bar on a post: the wind can lift its arms | hand |
| `bellTwoRopes` | 1.8 x 0.9 x 2.2 | 940 | a bronze bell in a frame with a striking beam and two ropes, one to each side: it is only rung with both | hand, handTwo |
| `clothMap` (hangs) | 2.4 x 0.2 x 0.7 | 331 | a wall map sewn from tablecloths: patches of four stuffs, hills quilted in, a red thread along the roads; z 0 is its middle | look |
| `greatCake` | 1.3 x 1.3 x 1.0 | 1063 | a round cake as wide as a cartwheel on a board on two trestles, one slice out, dates in rings | hand |
| `clothOnePlant` | 1 x 0.8 x 0.1 | 402 | a white cloth spread on the ground, a stone at each corner, one small red-stemmed plant laid on it | look |
| `handCompass` | 0.36 x 0.36 x 0.1 | 512 | a hand compass: a round lacquered case, its lid beside the bowl, a needle over a ring of twenty four marks | hand |
| `sashCurtain` | 1.8 x 0.4 x 2.2 | 1220 | a doorway of two poles hung with grey sashes, nineteen of them, each knotted once | hand |
| `walnutBell` | 0.3 x 0.12 x 0.3 | 244 | a bell as large as a walnut on a collar of red leather: for a sash's end, or a hound |  |
| `aqueductModel` | 2.2 x 0.6 x 0.5 | 536 | a clay model of the aqueduct as long as a man, seven arches on a board, the sixth broken, a thumb's channel along its top | hand |
| `cartWheelRoll` | 0.3 x 1.3 x 1.2 | 600 | a cart wheel standing on its rim, to roll along y; its middle is over the origin, z 0 is the ground |  |
| `melonCorners` | 0.6 x 0.6 x 0.4 | 192 | a melon grown square in a box, on its leaves | hand |
| `knotString` | 0.9 x 0.2 x 1.7 | 1629 | a post with a string hung on it, forty knots along it, big ones for the big things | hand |
| `wellKerbOchre` | 1.6 x 1.6 x 0.7 | 303 | one of the seven wells' kerbs, in the colour of its name | hand |
| `wellKerbRed` | 1.6 x 1.6 x 0.7 | 303 | one of the seven wells' kerbs, in the colour of its name | hand |
| `wellKerbWhite` | 1.6 x 1.6 x 0.7 | 303 | one of the seven wells' kerbs, in the colour of its name | hand |
| `wellKerbGreen` | 1.6 x 1.6 x 0.7 | 303 | one of the seven wells' kerbs, in the colour of its name | hand |
| `wellKerbBlack` | 1.6 x 1.6 x 0.7 | 303 | one of the seven wells' kerbs, in the colour of its name | hand |
| `wellKerbBlue` | 1.6 x 1.6 x 0.7 | 303 | one of the seven wells' kerbs, in the colour of its name | hand |
| `wellKerbRust` | 1.6 x 1.6 x 0.7 | 303 | one of the seven wells' kerbs, in the colour of its name | hand |
| `clothLengths` | 6 x 0.8 x 2.7 | 644 | five long dyed cloths drying on a line between three poles, they belly toward -y | look |
| `brickWallNamed` | 3.2 x 0.5 x 1.4 | 1348 | a low wall of bricks, each pressed with somebody's stamp, one place still empty | sign |
| `saltHeaps` | 4.4 x 1.4 x 0.6 | 294 | four heaps of salt on mats: white, grey, pink and black, a wooden scoop in the second | heap0, heap1, heap2, heap3 |
| `moonCups` | 1.6 x 0.4 x 0.5 | 943 | seven small cups on a plank on the well's edge, each with a moon in it | look |

### `farthings`: Far lands: vats, gates, pools (15)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `stakesTable` | 1 x 0.7 x 0.8 | 571 | a small table with three stakes, a ball of string, and an empty snail's shell for a paperweight | hand |
| `tinLidSeat` | 0.8 x 0.7 x 0.4 | 428 | a round tin lid nailed to two boards on blocks, a flat cushion on it | sit |
| `walkerLegs` | 1.4 x 0.8 x 1.1 | 738 | a pair of jointed wooden legs, as far as the hip, laid over a trestle to be worked on | hand |
| `plumJarRow` | 2.4 x 0.5 x 1.4 | 2398 | a shelf of eleven sealed jars and a gap where the twelfth stood, its ring in the dust | hand |
| `longVat` | 4.6 x 1.8 x 1.0 | 504 | a paper vat as long as a boat, which it once was: the hull chocked up and full of pulp, a screen across it with grips for four | handA, handB, handC, handD |
| `slatGate` | 3.9 x 1 x 2.1 | 1374 | a slatted water gate with slats missing | hand |
| `slatsWhole` | 3.9 x 0.7 x 2.1 | 1206 | the slats whole again, for the same gate | hand |
| `streetBoard` | 0.9 x 0.3 x 1.8 | 242 | a small blank board on a post at a street's corner, a rope's end round it: the client writes the street's name | sign |
| `sandFigureSlab` | 1.8 x 1.4 x 0.5 | 720 | a thin stone slab balanced on one block, sand on it drawn into a figure by a sound: rings crossed by a star of clear lines | hand |
| `ringedPool` | 2.4 x 2.4 x 0.3 | 696 | a round pool in rock whose water stands in rings, as if a drum were struck under it | look |
| `stoneStraws` | 1.6 x 1 x 2.7 | 864 | a cave's thin stone straws: a cluster hanging from a boss of rock, three grown from the floor to meet them; z 0 is the floor | hand |
| `stringBasket` | 4 x 0.4 x 2.3 | 362 | a small basket with a letter in it hanging by a ring on a string between two pegs, 2 m up; the string runs along x | hand |
| `dottedBones` | 2 x 0.5 x 0.1 | 1191 | nine flat bones in a row on a ledge of clay, each dotted in red once more than the last | look |
| `paperCups` | 1.8 x 0.8 x 0.3 | 2556 | forty small paper cups in five rows on a low board, one turned over | hand |
| `lowWaterRock` | 3.6 x 2.6 x 0.7 | 516 | a rock that shows at low water: weed to one line, barnacles over it, a flat top one can stand on; z 0 is low water | stand |

### `junglethings`: Jungle, the Perch and the ends of the list (21)

| Piece | Width x depth x height | Triangles | What it is, and where its zero lies when that is not the ground's middle | Points |
| --- | --- | --- | --- | --- |
| `poleTops` | 7 x 3 x 1.5 | 1080 | nine poles in rust-red water, their tops sawn flat to stand on, no two of one height; z 0 is the water | top0, top1, top2, top3, top4, top5, top6, top7, top8 |
| `sampleGlass` | 0.5 x 0.4 x 1.3 | 390 | a tall sample glass on a string from a forked stick: rust water in it, settled into three bands | hand |
| `pinTable` | 1.8 x 1.2 x 1.0 | 900 | an envoy's table: a tray of sand shaped into two hills and a river, eleven pins with coloured heads, threads between some | hand |
| `stoneBedLid` | 2.6 x 1.8 x 0.9 | 288 | a stone bed with its lid drawn half aside, empty but for a folded cloak; a pair of boots stands neatly by it | look, boots |
| `metalFlakes` | 1.8 x 1.2 x 0.0 | 180 | bright flakes of metal strewn on a patch of wet sand, thickest in one curl of it | look |
| `jarGlassSide` | 0.9 x 0.9 x 1.0 | 414 | a waist-high jar with a pane of glass let into its side, a dim light behind the pane, its lid tied down | look |
| `jarToad` | 1.1 x 1.1 x 0.6 | 542 | a wide low jar for a toad: wet moss in it, a flat stone, a cane lid leaning on its side | look |
| `charcoalNet` | 0.8 x 0.8 x 0.8 | 1482 | a carrying net full of charcoal, its two loops drawn together | hand |
| `nineCups` | 1.6 x 0.5 x 0.6 | 1360 | nine cups in a row on a plank over two stumps, each of another glaze, each with another drink, the fifth empty | hand |
| `hearthBanked` | 1.4 x 1.2 x 1.2 | 879 | a ring of stones, the fire banked under ash for the night, a red seam in it, a hook and a kettle over | smoke, hand |
| `doorsBlindSix` | 6.4 x 0.5 x 2.7 | 852 | a wall with six doors in it that lead nowhere: each of another make, and a blank slip by each | door0, door1, door2, door3, door4, door5 |
| `coatHooks` (hangs) | 1.6 x 0.4 x 1.8 | 534 | a board of five hooks: a long coat, a staff with a worn grip, a pair of round glasses on a cord; z 0 is the floor | hand |
| `washTrough` | 3 x 0.9 x 1.2 | 236 | an ore washer's trough on trestles, sloping toward +x, a gate board in slots two thirds along, water behind it | hand |
| `treeGutter` | 6 x 0.4 x 1.3 | 510 | a rain gutter of split cane slung in the trees: it runs along x from 0.35 up at -x to z 0 at +x, on rope slings | look |
| `washTubStool` | 1.4 x 1 x 0.7 | 710 | a washing tub with a ribbed board in it and suds, a low stool before it | sit |
| `sandRound` | 9 x 9 x 0.5 | 2044 | a round of raked sand nine metres across, its furrows in rings, a kerb of stones and a bench at its +y side; z 0 is the ground | sit, middle |
| `kneadingTrough` | 2 x 0.8 x 0.7 | 282 | a kneading trough hewn from one log, dough of meal and blood in it for the hounds, a scraper on its rim | hand |
| `hangingRings` | 9 x 1.7 x 3.8 | 980 | seven rings on ropes from a beam on three frames, a hand's height apart, to swing along x | ring0, ring1, ring2, ring3, ring4, ring5, ring6 |
| `beastGuJarOpen` | 1.3 x 1 x 0.8 | 644 | the sect's jar with its lid off and leaning by it, dark inside, scratches on the inner lip | look |
| `gardenGateSmall` | 1.4 x 0.3 x 1.2 | 244 | a small gate in a gap for the hens: two posts, a lath gate as high as a hip, a leather hinge, a loop of rope | hand |
| `perchPlatform` | 56 x 56 x 2.8 | 2806 | the Perch: a round floor of stone eighty paces across, a kerb, a stone bowl a man could sit in at its middle, four lanterns; its rock goes 3 m under z 0 | lamp0, lamp1, lamp2, lamp3, bowl |
