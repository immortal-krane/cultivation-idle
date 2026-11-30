# Azure Foothills: the build, step by step

The layout approved on 2026-11-29 (the map sheet and proposed layout are in the main folder's
`docs/map-sheets/azure-foothills.md`), being built in the worktree `foothills-from-the-map`. Nothing
here is in the live game until the branch is merged and shipped.

## Step 1, the land: built 2026-11-29

- **The cliff.** A line traced from the map (`regions.ts`, `AZURE_CLIFF`), the land north of it
  raised 13 m to the height the sect already stood at (`Shelf`, in `terrain.ts`). The ground at its
  foot is pressed down for 14 m, so the cliff is about 11 m tall all along; without that a hill
  against it left a step of two metres in one stretch.
- **You cannot walk up it or off it.** Blocks run along its face wherever it is taller than a
  step, with gaps where the stair and the Soul Valley road are cut through.
- **The Cliff Stair,** 26 m long, east of the falls, on the way from Cloudrest's north gate to the
  sect's gate. The old straight road and stair north out of town are gone.
- **Twin Falls,** two falls 13 m apart straight above the village, fed by a stream to each lip,
  into a pool at the village's level. The fall on the far north-east rim is gone.
- **The sect has not changed yet.** It is the same courtyard, now standing on the shelf.

### What moved, and what did not

| Thing | Before | Now |
| --- | --- | --- |
| The First Patriarch's Pine | West of town | Under the cliff, beside the stair's foot |
| The Cloud-Washing Steps | The far west | In the mist west of the falls' pool |
| One terrace farm | Where the cliff now runs | The shelf's east end |
| Sword Courtyard, the other two farms, both koi ponds, both hunting grounds, the Sword-Testing Stone, all four road stones | | Where they were |

Changing the land moved what the layout's searches found (the farms and ponds went up onto the
shelf, the Sword Courtyard with them), so those are now fixed in place (`PINNED` in `site.ts`).

### Where it differs from the approved layout

- **The Cloud-Washing Steps are not the stair.** Their own words in the game say they are "stone
  steps up to nothing", a ruin. They keep that, and stand in the falls' mist. The stair up the
  cliff is its own place, The Cliff Stair.
- **The great tree is nearer the stair than drawn,** because the game keeps landmarks 30 m apart
  and the Sword-Testing Stone is where the drawing put the tree.
- **Four terrace channels, not five.** Two ran where the cliff and shelf now are. The layout found
  two more on the lower slopes; one of those could not be bridged and was left out.
- **The water north-west of the sect is gone:** it is under the shelf.
- **No lower stream from the pool to the river yet.** Water in the walk lies level, and the ground
  falls away from the pool.

### Checked

- The walk's unit tests: 836 pass, eight of them new (`mapLand.test.ts`: the shelf's height, the
  cliff blocking you, the stair, the falls and their pool, what moved and what stayed).
- Typecheck and lint.
- Seen in the walk: the cliff and Twin Falls from Cloudrest's north gate, the stair, the view down
  from the shelf (`azure-foothills-built-1-*.jpg`).
- **Not yet:** the full `npm run verify`, the frame-time test, a phone.

## Step 2, Cloudrest as the map's village: built 2026-11-29

- **No wall, no gates.** The town was a walled street of two straight rows. It is now loose
  buildings round the market square, each turned its own way, as the map paints it.
- **Where things stand** (`TOWN_PLAN` in `site.ts`, in metres as built): the Auction House, the
  largest hall, north-west of the square; the pair of shophouses west; the Restaurant south-west
  and the Tea House south-east; the shrine and its burner north-east, towards the cliff; the
  apothecary east; four plain houses further out; the well beside the lane.
- **Everything the town had is kept:** the market's four stalls, all three venues you go into,
  every keeper and their door, the lanterns down the lane, the townsfolk walking it, the notice
  board, the jars and the rest of the town's dressing.
- **The lane still runs straight north and south through the square,** because the townsfolk walk
  it. It is the houses that are loose, not the lane. It is grass like the rest of the square;
  whether it gets a surface is part of step 5.
- **A house out past the old town's ground gets level ground of its own,** so none hangs over the
  first terrace.
- A town is laid out this way only if it has a plan. The other fifteen regions' towns are unchanged.

### Checked

- The walk's unit tests: 841 pass, five of them new (`mapLand.test.ts`: no wall or gates, every
  shop kept, each building where the map has it, the lane and every door clear, all of it on level
  ground).
- Typecheck and lint.
- Seen in the walk in the morning (`azure-foothills-built-2-*.jpg`): the village from where you
  arrive with the cliff, the falls and the stair behind it; the square; from above.
- **Not yet:** the full `npm run verify`, the frame-time test, a phone.

## Step 3, the seat's large buildings: built 2026-11-29

Five models, built in Blender by code like the rest (`art/blender/<name>.py`), at the sizes read
from the map. Seen side by side in `azure-foothills-built-3-models.jpg`.

| Model | What it is | Size as built | Triangles |
| --- | --- | --- | --- |
| `gateHall` | A long block of dressed stone with an arched way through, studded doors open in the passage, a name board over the arch; two storeys of hall on it, a pillared front, a railed gallery, a great hipped roof. Finished front and back, since you see it from the court too | 26 m wide, 13.6 m deep, 18.4 m tall; the way through 5.2 m wide and 5.6 m high | 13,700 |
| `greatPagoda` | Three broad tiers on a stone terrace: a ring of pillars round the first storey, a railed gallery round each of the others, a bell at every corner, a tall gilt finial | 14.6 m across the eaves, 24.5 m tall | 18,000 |
| `sectPavilion` | One storey behind a porch of four pillars, under a roof half its height, a name board over the door | 11.8 m by 10.3 m, 8.4 m tall | 6,350 |
| `stoneTower` | A square stone shaft leaning in as it rises, a door, arrow slits, a short timber lookout, a steep tiled cap | 6 m square at the foot, 14 m tall | 4,400 |
| `pineKnoll` | A knoll of grey rock with grass on top and one old leaning pine with flat pads of needles | 11 m of rock, 16 m tall | 1,100 |

- **Shipped into the worktree's game files** at 228 to 477 KB each (`src/assets/models/buildings/`),
  the same way `npm run art` does it. `npm run art` itself was not run here: it clears and
  rebuilds all the 2D art first, and a worktree does not hold all the 2D masters.
- **Told to the game** (`buildingModels.ts`): each stands at its true size on its piece, the four
  buildings are repainted in the sect's colours (the previews show the foothills' red and grey;
  the Azure Cloud's are blue roofs and blue pillars), name boards and arrow slits keep their dark,
  and the pine and its rock are the same everywhere.
- **Nothing in the walk uses them yet.** Step 4 lays the seat out with them, and that is when they
  are first seen in the game, in the sect's colours.
- The map paints the gate hall's roofs teal and the pagoda's dark. In the game both take the
  Azure Cloud sect's blue, as every building of a sect takes its sect's colours.

### Checked

- The walk's unit tests: 846 pass, five of them new (`buildingModels.test.ts`: each model stands at
  its painted size, the line between stone and timber, the sect's colours, the pine left its own).
- Typecheck and lint.
- Each model looked at in Blender from the front and behind.
- **Not yet:** seen in the walk (step 4), the full `npm run verify`, the frame-time test, a phone.

## Step 4, the seat laid out on the shelf: built 2026-11-29

The old square compound with its low wall is gone. The Azure Cloud seat is now the buildings the
map paints, where it paints them (`SEAT_PLAN` in `site.ts`). From above:
`azure-foothills-built-4-from-above.jpg`.

- **The gate hall is the front of the seat and its main hall.** It stands 20 m back from the
  cliff's edge, above Twin Falls, and shows from the village. You go into the hall at its front,
  as you did at the old main hall, and you walk under its arch to the court behind. The stone
  either side of the arch is what you bump into.
- **Its name is on the board over the arch; the sect's emblem is on the upper storey's front.**
- **The head and the two elders stand at the gate hall's front,** either side of the arch and
  clear of it, with the two bronze burners beyond them.
- **The court behind it** has the great sword where it always was, lanterns along the way, and
  the three rivals who belong to the sect.
- **The drill yard is west of the sword:** four disciples, three with a dummy to strike at, the
  weapon rack behind them.
- **The great pagoda is east of the court,** facing it, with a path to its stair.
- **The two pavilions are east,** one beside the pagoda, one out along the cliff.
- **The two stone towers are west,** either side of a new path from the gate hall to where the
  Soul Valley road comes up onto the shelf.
- **The great pine on its knoll** is behind the seat to the north-west.
- **The garden stream** rises in a small pond north-east of the court, runs down past the gate
  hall's east end, crosses the forecourt and feeds Twin Falls. A footbridge carries the way from
  the stair over it, and another the path to the pagoda.

### What a player keeps

- Everything the sect had: the hall you enter, the head and elders, the rivals, the disciples and
  their dummies, the rack, the burners, the sword, the lanterns.
- **The gathering spots.** They are picked each as far from the others as it can be, so the cliff
  and the seat between them had quietly moved 18 of the 24. They are now fixed where the live game has them
  (`PINNED.spots`). 23 are exactly where they were. One was at the lip of the east fall, and is
  now 14 m east on the shelf. Two pavilions, a tower and one village house were nudged a few
  metres so no old spot ended up under a wall.
- The buried urn that goes with the First Patriarch's Pine moved with the pine in step 1, as its
  own words say it is under that tree.

### Where it differs from the approved layout

- **The pavilions and towers are a few metres from where they were drawn,** to leave the old
  gathering spots clear. One pavilion is 10 m further east along the cliff.
- **The Soul Valley road still comes up the cliff on the west where it did.** The new path joins
  it on the shelf. Whether it winds as drawn is step 5.
- **The stream lies level,** as all the walk's water does: it does not tumble.

### Changes under the hood

- `site.ts`: `SEAT_PLAN`, `laySeat`, `SeatStand` (where a seat's people stand); the falls'
  streams part nearer the cliff; a footbridge wherever a seat's path crosses its stream.
- `terrain.ts`: a seat's stream and pond are dug after the ground is levelled, so the levelled
  ground does not fill them.
- `people.ts`: stands a seat's people where its plan says; every other sect is unchanged.
- `buildingModels.ts`: a model that names itself can carry a name board and an emblem if it says
  where they hang; the gate hall's emblem hangs on a wall, not over the ridge; the gate hall
  takes more of the sky's light (from the court its shaded stone was black).
- `wilds.ts`: gathering spots can be fixed in place.
- `gateHall.py`: the upper storey's front middle bay is plain, for the emblem.

### Checked

- The walk's unit tests pass, six of them new (`mapLand.test.ts`: the buildings at their painted
  sizes, the way under the arch, the door and the elders, the court and the drill yard, the
  stream open from pond to falls with its two footbridges, the gathering spots).
- Typecheck and lint.
- Seen in the walk in the morning (`azure-foothills-built-4-*.jpg`): the gate hall's front with
  its board and emblem, the way under the arch, the court from behind, the pagoda and a pavilion,
  the towers, the pine on its knoll, and the seat over the falls from the village.
- **Not yet:** the full `npm run verify` (the browser tests walk the route up to the sect), the
  frame-time test, a phone.

## Step 5, roads, fields and blossom: built 2026-11-29

From above: `azure-foothills-built-5-from-above.jpg` and `azure-foothills-built-5-lanes.jpg`.

- **The road to Soul Valley leaves from the gate hall,** west between the two stone towers to its
  road stone, as the map draws it. The ramp that climbed the cliff from the village is gone, and
  the cliff is whole there: the Cliff Stair is the only way up its face (step 6 found you can also
  walk the long way round either end of the cliff). The road stone has not moved.
- **Lanes run from the village square to each road out** (`TOWN_LANES`): one through the square
  from where you arrive to the way north, one east between the apothecary and the tea house to
  the Red Dust road, one south-west between the shophouses and the restaurant to the Willowmere
  road, and a short one off the lane's south end to the Blackwind road. With the wall and gates
  gone, the roads used to stop short of a village they no longer had a gate into. Two houses moved
  a few metres to let the lanes through.
- **The three lower roads keep their courses.** They already wind, and the farms, the hunting
  grounds, the channels' footbridges and everything gathered lie along them as they are.
- **Four small fields** (`FIELDS`, and a new model, `art/blender/props/fieldPlot.py`): three by
  the Willowmere road and one by the road south, each 12 m by 9 m, rows of a young crop on tilled
  earth inside a low bank. You can walk over them. Each is on one terrace near its road's height.
- **Blossom trees along the channel west of the village** (`GROVES`): twelve plum blossom, on both
  banks, where the map paints blossom by the water. The forest's own trees keep out of the grove.

### A fault found on the way, and mended

- **With the lighter drawing off, no tree in the walk was drawn at all,** in any region. The tree
  and undergrowth models are shipped with their corners packed as small whole numbers
  (`scripts/compress-glb.mjs`), and the loader measured and moved them as they were, so every tree
  shrank to a speck (`WalkScene.tsx`, `loadParts`). It now turns them into plain metres first.
  Seen and mended in the worktree's game; **the same loader code is in the live game, and I have
  not looked at the live site.** The lighter drawing draws its trees from shapes and was never
  affected, which is likely why it went unseen.
- In the lighter drawing the blossom trees show as the region's plain pines, as every tree does.

### Where it differs from the approved layout

- **Roads have no surface of their own in the walk:** a road is levelled ground with no grass on
  it, and it shows on the map and the round map. So in the village, whose ground is already level
  and bare, a lane is seen on the maps and not underfoot. Giving roads a surface would be a change
  to every region.
- **The fields are not all where the drawing has them:** two of the drawn ones lay inside the
  Moonshadow Ridge hunting ground. One is south of the village by the Blackwind road instead.
- **No stream from the falls' pool down through the blossom:** the trees are along the terrace
  channel that is already there, west of the village.

### Checked

- The walk's unit tests pass, four of them new (`mapLand.test.ts`: a lane to each road with
  nothing standing in it, the Soul Valley road from the gate hall between the towers and the cliff
  whole, the fields level and off the hunting ground, the blossom by the water).
- Nothing a player knows moved: the gathering spots, the secrets, the landmarks, the hunting
  grounds, the road stones, the ponds and the channels are where they were before this step.
- Typecheck and lint.
- Seen in the walk, with the lighter drawing on and off (`azure-foothills-built-5-*.jpg`): the
  blossom grove, a field by the Willowmere road, the Soul Valley road between the towers.
- **Not yet:** the full `npm run verify`, the frame-time test, a phone.

## Step 6, the full checks: done 2026-11-30

Beside the map: `azure-foothills-built-6-beside-the-map.jpg` (the walk alone:
`azure-foothills-built-6-map-angle.jpg`). On a phone: `azure-foothills-built-6-phone-*.jpg`.

### The checks

- **The full `npm run verify`:** lint, typecheck, 3,574 unit tests, contrast and the build passed.
  Of the 477 browser tests, 475 passed (thirteen of them only on a second go: time-outs while two
  suites ran at once by mistake).
- **The two that failed were one test,** on the desktop and on a phone: "the town is built... its
  walls are solid" walked west at where a house stood on the old straight street and met nothing.
  It now finds the shophouse in the village's layout and walks at its front. Passes on both.
- **After the grass was mended** (below): the walk's 862 unit tests, typecheck, lint, and every
  browser test that walks (77 passed, none failed, 3 skipped as they always are).

### New tests

`mapLand.test.ts`, "walking to everything, now there is a cliff in the way": from where you arrive,
on foot, you can reach every door, everybody (townsfolk, keepers, the sect's head and elders,
disciples, rivals), every gathering spot, landmark, hidden thing, hunting ground, road stone and
named place.

- **The stair is not the only way up.** The cliff's face is whole from end to end and the Cliff
  Stair is the only way up it, but the shelf runs out into hills as high as itself at both ends:
  west, where the road from the gate hall goes down to Soul Valley, and east, past the terrace
  farm. So there are three ways to the seat, the stair by far the shortest. The test says so.

### Frame time (`docs/FRAME_TIME_REPORT.md`, the section of 2026-11-30)

| | Fuller drawing | Lighter drawing |
| --- | --- | --- |
| The old Foothills, as the game is today | 67 to 70 a second | 114 to 117 |
| The rebuilt Foothills, as first measured | 56 to 59 | 100 to 102 |
| **The rebuilt Foothills, grass mended** | **79 to 80** | **133 to 135** |
| The old Foothills with the same mend | 89 to 93 | 136 to 137 |

The target is 60 in the fuller drawing. The rebuild itself costs about ten frames a second there
(two of the route's five stops are now among the seat's large buildings) and nothing in the lighter.

### A fault found on the way, and mended

- **While you walked, nearly every tuft of grass was worked out again every frame,** in every
  region: about 3,000 checks a frame for the half dozen tufts that had really moved (`grass.ts`,
  `tuftAxis`: a tuft's place was measured from the figure and came out a hair different at each
  step). It was a quarter of the processor's time in the fuller drawing and over a third in the
  lighter. The rebuild made each check dearer (more roads, more levelled ground), which is how the
  frame-time test caught it. Mended, with a test that walks 200 uneven steps.
- **The same code is in the live game.** Walking there is slower than it need be until this ships.

### On a phone

Seen at 390 by 844 in the lighter drawing: arriving, under the cliff, at the stair's foot and
before the gate hall. The stick, the four buttons, the three arts, the round map and the bars all
fit, and nothing scrolls sideways. The phone browser tests pass.

### Where the walk still differs from the map

- From above the cliff's face is the land's own grey-green, not the map's bare rock.
- The map's angle is a reading: it is painted from a slant, and the walk's picture is taken from
  100 m up, south of the village, with the walk's mist pushed back.

## Still to do

Nothing in this region's plan. The branch is not committed and not merged; Willowmere is next.
