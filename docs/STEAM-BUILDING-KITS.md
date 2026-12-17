# Steam building kits: pipeline review and first two kits (2026-12-12)

The owner asked for a review of the Blender pipeline before mass-producing building kits: whether Geometry
Nodes improves the Python scripts, whether Material Maker can supply shared materials, and one residential
and one market kit on a test street. Cloudrest's layout and footprints are unchanged.

## What was there

- Unity 6.6 URP with glTFast, ProBuilder, Splines, Animation Rigging, Input System, AI Navigation and MCP
  for Unity. Nothing more is needed for the kits.
- `art/blender/`: 110 building recipes in Python on a shared library (`kit.py`, `parts.py`: curved tiled
  roofs with real round tiles, timber frames, brackets, steps, railings, drawn doors and lattices, props).
  Each model bakes its own 2048 px texture (`kit.bake`), which suits one-off buildings. A city of 900
  buildings would need hundreds of textures.

## Geometry Nodes against Python (`art/blender/steamkit/gn_test.py`)

The same 12 x 5 m tiled roof slope, built both ways in Blender 5.3.1:

| | time | triangles |
| --- | --- | --- |
| Python (`parts.roof`) | 0.063 s | 2,992 |
| Geometry Nodes (instanced tiles) | 0.007 s | 9,240 |

Both are instant. The slow part of the pipeline is baking, not geometry. The Python roof is already
smarter: it laps tiles, curves each row and moulds the ends. A node graph built from Python is a second
language that nobody edits by hand here, and it has to be realised before the GLB export anyway.

**Recommendation: don't adopt Geometry Nodes across the project.** Keep Python. Revisit it only if the
owner wants to tune buildings with sliders in Blender's window, where the node tree's instant
re-evaluation (4 retunes in 0.003 s) is its real strength.

## Material Maker

- Material Maker 1.8 is installed at `C:\Tools\MaterialMaker`.
- Its command-line export (`--export-material --target Unity`) crashes right after "Exporting...".
  It crashes the same way with the Vulkan or OpenGL driver and with or without a window, so it can't run
  inside an automated build here.
- **Use it from its own window.** Export a material's PNG to `art/steam-materials/<material name>.png`,
  and the atlas build uses it in place of that material's baked paint.
- **The shared materials (2026-12-12).** Ten graphs in `art/steam-materials/graphs/`, written by `make_graphs.py`
  (edit that, not the .ptex): plaster, darkTimber, roofTiles, redLacquer, stoneFoundation, avenuePaving,
  alleyPaving, dirtRoad, doorsShutters, canopyFabric. Each tiles seamlessly, has a Controls node with its sliders,
  and outputs albedo, roughness, normal, ambient occlusion and height at 2048. Sizes in the world: 1 m (timbers,
  grain along U), 2 m (plaster, roof, stone, alley setts, doors, cloth), 4 m (avenue slabs, dirt). The cloth is
  pale undyed linen: Unity tints a copy to each stall colour.
  - To export: in Material Maker close any open copy of the graph **without saving** (saving puts the old graph
    back over the new one), open it from disk, File > Export Material > Unity/URP, save as
    `art/steam-materials/<name>/<name>` and overwrite.
  - Then rebuild the kits (`build.py`) and the Foothills. Every kit building's near model (LOD0) wears them
    (`build.py` `material_target`): plaster and rammed earth walls (3 m), dark timber, red lacquer, roof slopes,
    stone, doors and shutters, canopy cloth. A colour other than a texture's own is a tinted copy `mm_<name>_<hex>`
    (Unity multiplies the texture by that colour over the texture's own). Middle and far models stay on the atlas.
    The near roofs are plain slopes for the tile texture, with the tiled ridges kept (`parts.roof(ornate=True)`).
  - Ground: city streets are avenue slabs, lanes and alleys small setts (`FoothillsKits.PavingTile`, ribbons 4 cm
    over the ground); every other road, the market square and the banks wear the packed dirt as the terrain's earth
    layer, with a flat matt mask (the Material Maker albedo's alpha would make the terrain glassy).
  - Roof tiles keep a third of their smoothness (full gloss read as metal on the plain slopes).
  - Every graph loads in Material Maker without an error (checked headless; the command-line export itself
    writes nothing, so exports are done in its window).
- `kit.json` lists the material names with their squares (for example `flate6dfcd` for plaster,
  `tile48525e` for grey tile).

## The kits (`art/blender/steamkit/`)

- `kits.py`: the residential kit (`residence`) and the market kit (`shop`, `stall`), built from the
  shared parts.
  - Every building fits the footprint Unity gives it: a width along the front and a depth, front to the
    street.
  - Fixed dimensions, so interiors fit later:
    - bays of 2.8 to 3.9 m (3.3 m nominal);
    - storeys of 3.2 m;
    - doors 1.1 x 2.3 m single (the test tile's) or 1.8 x 2.5 m double;
    - plinths of 0.3, 0.45 or 0.7 m with steps of 16 cm or less.
  - Interchangeable bays: plain wall, window, door, open shopfront with counter and shutters, upper
    balcony. One or two storeys. Hip or gable roof, thatch for the poor.
  - Three wealth levels:
    - **poor**: rammed earth, dark timber, barred windows, thatch or dark tile;
    - **common**: plaster, timber, lattice, grey tile;
    - **rich**: red lacquer, brackets, carved lattice, studded double doors, stepped plinth with cheeks.
  - Controlled variation from a seed: which bays get windows, balconies, goods on the counters, sign and
    lanterns.
- `atlas.py`: one shared 2048 px texture.
  - Each of the 52 materials gets a square, painted once with the same procedural paint the town models
    use. Doors, windows and signs are drawn pictures.
  - Every face points into its square, so all kit buildings share one material.
- `build.py` writes `art/models/steam/kit/<variant>.glb` for each of the 19 test variants, plus the atlas
  and `kit.json`.
  - Each GLB holds three levels of detail and box colliders:
    - LOD0: full detail;
    - LOD1: plain roof slopes, no small parts;
    - LOD2: a box and a roof prism;
    - COL_* boxes for collision.
  - `kit.json` records each variant's triangles, doors, storeys and bays.
  - The whole build takes about 7 s.

Triangles per building: LOD0 about 9,000 (3,000 to 4,000 of them roof tiles, the rest goods and trim),
LOD1 about 1,000, LOD2 under 20.

## Street props (`kits.py` "street props", `Assets/Editor/FoothillsDress.cs`)

- Thirteen near-only models in the same build (`kit: 'prop'`): post lanterns (red, cream), hanging lanterns (red,
  cream), a stone lantern, banner poles in four colours, a fire-water vat, and goods piles (crates, barrels, jars).
- Lantern paper is its own material (`lanternPaper<hex>` becomes `glow_<hex>`): Unity gives it a soft glow
  (emission 0.55 of its colour), the shops' and gatehouses' own lanterns included. No real lights yet (lighting stage).
- Placed from the layout, the same every build, never in a road, a doorway, a wall or another building:
  post lanterns every 12 m along the avenues, side to side; a lantern string every 9 m across lanes (12 m across
  streets) where a house or shop front faces it, tied to a lantern post where only one side has a front; a banner
  pole at about half the shop walks; goods by half the shop doors; a stone lantern either side of each red gate and
  grand house; a water vat by half the common gates.
- Strings are one object each (rope and lanterns) culled at 1.2% of the screen; other props at 1%.

## Trees and gardens (`kits.py` "garden pieces", `Assets/Editor/FoothillsGarden.cs`, `FoothillsPlants.cs`)

- Ten props in the kit build: tree kerb, two lotus ponds, stone table, stone bench, two glazed pots, a kitchen bed and
  two grass tufts. Trees, bushes and flowers are the shared models (`sync-models.mjs`), not kit pieces.
- Planned from the layout across the whole city, the same every build: street trees in kerbs (verges, the main avenues,
  round the market square), and a garden for each walled lot by its kind. Homes get a tree, pots, a path from the gate and
  a table or well; nobles a pond, rockery, maples and bamboo; cultivators pines and bamboo round an open yard; terraces
  kitchen beds and small trees.
- The CC0 trees' leaf pictures are one flat colour, so only their shape is used; the colour is in `LeafColours`
  (`FoothillsPlants.cs`). The blossom and wisteria trees are the twisted tree in other colours.
- Grass is terrain detail on open ground in every tile, drawn to 55 m, without collision or shadows.
- Trees have one model and no far version: they are culled at 1.4% of the screen, small plants at 1.6%.

## The market (`art/blender/steamkit/market.py`, `Assets/Editor/FoothillsMarket.cs`)

- 18 stalls, one trade each (produce, spices, jade, pottery, cloth, herbs, tea, talismans, fish, swords, lanterns,
  steamed buns), under four kinds of cover (sheet, tent, parasol, thatch) and in three widths (2.6, 3.2, 4.6 m).
  `STALLS` holds the list; every form keeps the same counter, which the keepers, buyers, night cloths and solid boxes use.
- `Market()` in `FoothillsCity.cs` lays 199 of them in rows with a way through every 20 m (`marketGaps`).
  `MarketDress()` puts carts, cloth racks, mats and stoves in the ways through, poles with lantern ropes over the aisles,
  and small piles by the stalls. A shop's pile never stands across its own door.
- Cloth: the canopy weave is laid at 0.9 m with its relief at a quarter (it read as roof tiles before).
- Light: the nearest 28 lanterns are real lights on High, 8 on Lighter (`DayLight.most`), each 5.6 m in range so they
  fall as separate pools.
- Far stalls swap to their simple model at about 20 m.
- The measuring run ignores the mouse and takes one full turn in the market, so its draw-call peak can be repeated.

## Light and air (`Assets/Editor/FoothillsLight.cs`, `Assets/Scripts/Game/DayLight.cs`, `Shaders/Sky.shader`)

- Two looks, day and evening, in `DayLook` and `DuskLook`: sun, shade, haze, sky and exposure. `DayLight.evening`
  goes from 0 to 1 between them. Nothing moves it yet: it is for the shared game clock, when day and night are
  built. Start the game with `-evening` to see the evening (works with `-bench` too).
- The sky is a shader (no picture). Its horizon is the haze's own colour, so far hills melt into it.
- Lanterns: the builder finds the glowing paper in every tile's near models (524 lanterns at 310 places,
  `LanternSet`). At evening the 8 nearest within 45 m are real lights that fade in and out; the rest only glow.
  They cast no shadows, so their light can pass through a wall.
- Lit windows: `steamKitGlow.png` is made from the atlas (only the paper in the two lattice pictures and the
  lantern squares). Every lattice window is lit at evening; barred windows stay dark.
- A material that glows needs `globalIlluminationFlags = RealtimeEmissive`. With `None`, URP turns `_EMISSION`
  off again on import (this had kept the lanterns from glowing at all until now).
- `Pipeline()` sets both drawing presets: post-processing data (it was missing, so no grade or bloom was ever
  drawn), Forward+ (any number of lights on a tile's merged meshes). High also gets shadows to 120 m and contact
  shade (SSAO after the solid things, half size, 0.45; at 1.6 corners indoors looked like soot).

## People (`Assets/Editor/FoothillsPeople.cs`, `Assets/Scripts/Game/Crowd.cs`)

- Every world build plans the same 1,011 people from the layout: keepers and customers at the stalls and shop
  doors, guards at the gates and in pairs on the main streets, pairs talking by turns, old people on the benches,
  washing at wells, children who run and rest together, walkers, shoppers, and 18 travellers on the road
  between the city and the sect.
- Everybody has hours and 681 have a door of their own (`FoothillsWays.cs` plans the way there over a 1 m grid).
  At the end of their hours they walk home and go in. The 34 with no way home leave out of sight.
- `DayClock` runs the hour: one day is 24 real minutes. It turns the light to evening between 17:30 and 19:30.
  Hold T to hurry it 60 times. `-evening` stops it at 19:30, `-hour 7.5` at any hour. Deep night has no look of its own.
- Stalls and shops keep one of four sets of hours (6:00-18:30 to 7:30-22:00). Shut ones wear cloths and boards (`Closing.cs`).
- `Crowd` draws only the nearest: up to 90 on High, 40 on Lighter, within 70 m. Nobody appears or leaves in
  view when nearer than 45 m, except through a door.
- Keepers turn and talk when the cultivator is within 2.6 m. Walkers step aside. Those who stand are solid.
- The walking clips lift some figures up to 8 cm; `Look.lift` measures it per figure and takes it off.
- No names or lines yet: those wait for the shared engine.
- Models: the 23 townsfolk and children already made. `unity/tools/person-far.mjs` makes the Steam copies
  (`Assets/Models/people/`, not in git): unused motions dropped, a far mesh of about 2,000 triangles added, and the
  head levelled (the townsman's was thrown back 41 degrees, the townswoman's 31). The masters are unchanged,
  so the web game still shows the tilt.
- `-bench foothills` walks a market aisle, checks a keeper turns round, checks one leaves for home at closing, and
  hurries a whole day through (about 750 people out at noon, 90 at midnight).
- Final build on a quiet PC (2026-12-13, High, 1600x900): day worst 29.5 ms, evening twice 20.9 and 35.0 ms, test tile 17.3 ms (37 PASS); none over 50 ms. At most 4,577 draw calls, 6.0 M triangles, 963 MB.
  Not measured: the laptop and the Lighter preset.
- Before the market was filled (main PC, 2026-12-12, whole city from the kits): worst frame 24.2 ms by day and 28.1 by evening, both
  while loading, none over 50. At most 4,292 draw calls, 5.1 M triangles, 950 MB. Build 1,013 MB. Test tile 37 PASS.

## Camera (`FollowCamera.cs`, `Assets/Editor/CameraCheck.cs`)

- Roofs, eaves, awnings, canopies, wares, signs and posts have shapes only the camera minds (layer 6, "Camera only").
  Any other new ray downwards or ahead must use `FollowCamera.Solid`, or it will stand people on roofs.
- It comes in at once, eases back out, steps past a post right in front of it, and hides the cultivator under 0.9 m.
- The lens also keeps 20 cm off the true outline of stalls, shops and houses (layer 8, `OutlineLayer`): the simple shapes
  leave out hanging cloths, signs and eave ends. Posts in an outline do not bring the camera in.
- Unity menu: Ascendant Dao > World > Check the camera in Cloudrest. It looks eight ways from every place people walk
  (about 2,300, the same each time) and names what is in the way. 2026-12-13: 0.1% blocked (2.3% before the outlines on
  the same check; the older 1.7% and 3.1% came from a smaller sample). Sudden pull-ins in the aisles unchanged.

## Walks (`FoothillsWays.cs`, `Assets/Editor/WayCheck.cs`)

- Walks home bend round piles, carts, poles, banners and vats (`StepRound`), and keep off walls (`ByWall`). Buyers and
  shopkeepers stand clear of piles (`OffProps`). Browsers keep 0.6 m either side of an aisle's middle.
- Unity menu: Ascendant Dao > World > Check the walks in Cloudrest. 2026-12-13: 1,330 walks, none touches a prop (102
  people's did). Six walks home still brush a stall or shop corner, and travellers to the sect pass through the plain gates.
- Ascendant Dao > Connect Claude to this editor: press it after restarting Unity.

## Landmarks (`art/blender/steamkit/landmarks.py`, `Assets/Editor/FoothillsLandmarks.cs`)
Kit kind `land`, 19 models: the city wall, water gates, wall and corner towers, the gate (36 x 11 m, one arch 10 m wide
and 7.4 m high, bastions and gate hall in one model), the governor's gate, outer hall, great hall and pavilions, the 15 m
bell towers, the raised shrines, the terraces under the pagoda and the cultivators' hall, wells, kiln chimneys, dye racks
and vats, the Teleportation Array. No plain box is left inside the city wall.
- A footprint names its model with `Named(foot, model, front)`. `model = Drawn` ("kit:") marks a part another model
  already draws (a tower on its podium). Scale follows the footprint; the foot goes 11 m below ground for steep banks.
- The wall is cut into pieces of about 18 m between the gates, each at the highest ground under it, a water gate where a
  stream passes. The east gate stands at the height of the bridge that runs through it (`DeckAt`).
- The avenues are paved to the gates and to the governor's steps; `GovernorsRamp` grades the last 11 m (it was a bank of 1.5 m).
- Paving meshes are named by tile. Before, a road crossing two tiles overwrote one half with the other.
- Pictures taken in the editor must switch off `TileStreamer.tiles[].far` first, or the far ground covers the paving.

## Bridges (`art/blender/steamkit/bridges.py`, `Assets/Editor/FoothillsBridges.cs`)

- Five models for the city's four crossings, each built to the line the layout measured:
  - `bridge_avenueEW`: three stone arches to the East Gate, paved like the avenues, its deck running on through the gate's arch.
  - `bridge_cityEW1`: three stone arches, carved balustrades.
  - `bridge_cityEW0`: timber on pointed stone piers, stepped corbel timbers, red lacquer rails.
  - `bridge_cityNS4a` and `b`: the long timber walk under the east wall, on braced posts. It meets the avenue's
    bridge on one level; before, it ran under that deck with no headroom.
- The world build writes `bridges.json` (length, width, end heights, rise). The kit build reads it. If a road changes,
  the report says "its model no longer fits" and that bridge falls back to the plain deck: run `build.py`, then build the world.
- You stand on the layout's own deck boxes, unseen (`Beam.drawn` false). Rails, piers and abutments stop you with the model's boxes.
- A tile holding only unseen decks must still get its colliders (`Solids` in `FoothillsCity.cs`).
- Houses beside a bridge are drawn in to leave 1.4 m to the rail (`BackFromBridges`). No street tree stands within 2.5 m of one.
- Every country bridge has its own model too: stone arches on the great roads, timber elsewhere, a roofed pavilion in the
  middle of the long one by the riverside town. A bridge without a `STYLE` row gets a look from its road (`style_of`).
- `ClearDecks` (FoothillsPlaces.cs) cuts back a high bank that would stand through a country bridge's planks.

## The lone places (`art/blender/steamkit/places.py`, `Assets/Editor/FoothillsPlaces.cs`)

- The Heaven-Worship Altar by the sect road, First Patriarch's Pine, the Pine on the Knoll, the Spring Cave by the lake's
  fall, the Hermit's Empty Cave, the Wolf's Den by Twin Falls, the Sealed Door, three hermits' huts, two robbers' camps
  (Soul Valley and Blackwind roads), two caravans resting by the road, a ferry on the Azure River, the pavilion on Jade
  Mirror Lake's island with its stone walk, the Cliff Stair, and the Cloud-Washing Steps up to the abandoned spur.
  They are places only: no contents, nobody living in them, the ferry does not move.
- `Places()` runs last in the layout with its own random stream. `PathTo` lays each footpath from the nearest road, round
  yards, fields, buildings and village walls. `PlaceDress()` puts out what stands about them.
- Jade Mirror Lake leaves over a sill of rock into a pool (`Water()` in FoothillsGround.cs). Steep banks along quiet water
  are laid back (`Banks`), because a sheer bank breaks into ribs on the one-metre grid.
- A landing's bank is graded up to its first plank (`Approach`, FoothillsSettle.cs); the planks are the kit's `landingStage`.
- Check: menu "Ascendant Dao > World > Check the lone places" walks the player's body along every one of these ways and
  back (`unity/out/place-check.txt`). 2026-12-15: 38 ways, none cut short. Run it after any change to the ground.

## The sect (`art/blender/steamkit/sect.py`, `sectspans.py`, `Assets/Editor/FoothillsSect.cs`)

- 126 of 127 buildings stand, all kit models. The Supreme Peak has no room for its last pavilion.
- Roof glaze tells the rank: grey below, green from the inner sect up, gold on white stone at the summit.
- Each peak has its centrepiece: sword stone, alchemy furnace, trial ring, forges, beast yards, and the ruins on the abandoned spur.
- Grand stair: five climbs, 489 steps, paved ways between, stone lanterns all the way. It ends in the inner sect's upper court.
- The summit is reached over the sky bridges, not by a stair up its cliff: trial, beast and sword peaks, or forge and alchemy peaks.
  Five hang on chains, two are stair bridges. The abandoned spur is reached by the Cloud-Washing Steps (see The lone places).
- Two passes, like the city bridges: the world build measures every length into `sectspans.json`, `build.py` fits the models,
  then build the world again. A length that no longer fits is drawn as plain beams and reported.
- A bridge first looks for level ground at both ends with the line shifted, then with it turned (`SkyBridges`). Its landing is cut level.
  Before this, one gate opened onto a 13 m drop.
- `SectPlan` holds where each building wants to stand. `WayRound` finds the paths; a "no level way" line in the report means a peak is cut off.
- The measuring run climbs it on foot (`SectClimb` in `Bench.World.cs`): 1,418 m, gate to summit, 224 s. If the layout moves, update `SectWay`.

### Its people (`Assets/Editor/FoothillsSectPeople.cs`)

- 271 people, with a random stream of their own, so Cloudrest's 1,018 stay as they were: 12 on guard, 62 in six sword
  classes with a teacher each, a bout on the trial ring with an elder and onlookers, 34 at meditation, 13 at the furnace,
  forges and beast yards, 86 talking, 57 walking the ways, the grand stair and the sky bridges. Nobody goes near the ruins.
- Most go home to the dormitories and side halls at night; 58 more than the city's 31 have no way home and leave out of sight.
- `Crowd.Act` has three more: Drill (a class keeps one count), Spar (cut and parry by turns), Meditate.
- The disciples' Steam copies keep the sword clips their masters already had. Meditate is made from each figure's own Sit
  by `unity/tools/person-poses.mjs`. The jian and scabbard are part of the look's prefab (`Armed`).
- Checked: everybody stands clear and on their floor; one of 271 brushes a hall corner on the way home as of the last probe.
  `-bench foothills` stands by a class and the bout and checks every sword hand moves (6 of 6, 2 of 2).
- Bench (High, 1600x900): day19 worst 32.1 ms, eve19 23.7, tile18 18.6 (37 PASS), none over 50. day20 (only the autotest
  changed) had 3 frames over 50, worst 113, in the city's hurried day and in flight, cause not found. Build 1,179 MB.
- Slow frames: the bench writes what each frame over 18 ms was doing (`slow.txt`, Bench.Slow.cs). The rare long ones
  (130 ms caught) are Windows holding the picture back when another program takes or gives back the front; the game is
  idle. Nine full runs with the recorder: one such frame, otherwise worst 25 ms windowed. `-asplayed` runs full screen at
  the screen's own rate; `-bench soak -seconds N` only stands in the market.

## The villages and farms (`art/blender/steamkit/country.py`, `Assets/Editor/FoothillsVillages.cs`)

- 35 country models: houses named farmHouse, cabin and miner are placed by name only, never by size, so they stay out of the city.
- `Villages()` runs at the end of the layout, `VillageGround()` after the pads, `VillageDress()` before the grass mask, `VillagePeople()` before the ways home. Each has its own random stream, so nothing in the city or the sect moves.
- Ways home (`WaysHome`, FoothillsWays.cs) are looked for three times: on a metre grid; on half metres, closer past things and with the compounds' inner doors; then up to 480 m, over bridges and the sect's stairs. Anybody still sealed in is taken out of the town or village.
- Last, `SetFeet` (FoothillsFeet.cs) opens the finished tiles and tries every walk on the real ground and colliders: feet to the true height, and a short route search round whatever is in the way. The report counts them under "walks set right".
- `FoothillsFields.cs` merges crops, rice and fences into one mesh a field or yard. Keep their vertex formats plain floats: bytes and half floats glow white in the built game, though not in the editor.
- Check with the menu item "Check the villages" (`unity/out/village-check.txt`) and the bench's village stretch (`Bench.Villages.cs`).

## The wild land (`Assets/Editor/FoothillsWilds.cs`, `FoothillsWildsDraw.cs`, `Assets/Scripts/Game/Wilds.cs`)

- **Planned** at the end of `Gardens()`, the same every build: pine woods north and on the hills,
  broadleaf in the lowlands, bamboo groves, blossom near water, ferns and bushes on the wood's floor,
  flowers in the meadows, reeds and stones on the banks, lotus on still water, and the stone needles of
  the spire forest by the hunter village. It keeps clear of roads, buildings, yards, fields, bridges and
  the sect's terraces. Woods go on 896 m past the square so its edge is not a line.
- **A list, not objects.** `Wilds.bytes` holds every plant; the always-loaded scene holds it, so far woods
  show over tiles that are not loaded.
- **Near** (20 to 70 m by kind; 0.6 of that on Lighter) the real model, many in one call. **Beyond**, and for
  every shadow, a flat picture of it, two triangles each: `WildFar.shader`, baked at each world build from the
  models themselves, 8 sides by 3 heights (`unity/out/wild-pictures.png`). Lighter thins them past 220 m.
- Trunks and stones near the cultivator are solid (a pool of 48). People's walks ask `ByWild`.
- A new plant: one line in `wildKinds` (at most 32) and a place in `PlanWilds`.
- **Never borrow passes** (`UsePass`) from URP's Lit in a shader with its own material values. The first rock
  shader did, and the AMD driver crashed at the same spot on the sect climb twice; with its own passes it does not.
- Look and measure: `AscendantDao.exe -bench wilds -out <dir>` (a minute and a half); `-bench foothills` includes it.

## The horizon (`Assets/Editor/FoothillsFar.cs`, `Assets/Shaders/FarLand.shader`)

- The rest of the Mortal World past the square, and the square's own coarse ground until a tile comes in, share one
  material. No picture: each point carries its ground colour, how wooded it is, the height its snow starts at and how
  dark its rock is; the shader adds rock by slope, cracks, painted woods and snow that lies only where it can.
- `FarAt(x, z)` is the height of the land anywhere. Outside the square it is the rough world with ridges and gullies
  worked into the mountains; they fade to nothing at the square's edge, so the two meet.
- Points are 8 m apart within a kilometre of the square, 16 m to 4 km, then 32 m. Pieces hang a skirt over the joins.
- Frostpeak's range has snow from about 225 m; Soul Valley's needles are dark; sand, the Highlands, lava and ash keep
  the rough world's colour. It stands in until each region is built in detail.
- Real tree pictures reach 896 m past the square (`WildRing`); painted woods take over from there.
- Look: `AscendantDao.exe -bench horizon -out <dir>` (under a minute). `-bench foothills` includes it.

## The rock (`Assets/Shaders/Rock.hlsl`, `GroundTerrain.shader`)

- Rock is worked out from each point's place in the world, not a picture laid on from above, so it never smears down
  a cliff. Tall blocks split by angular joints, smaller blocks inside them, chips within arm's reach, moss where it can
  hold. Most joints are only a change of plane; a few open into cracks (even outlines everywhere looked like paving).
- `Rock.hlsl` is shared: the tiles' ground and the far land use the same function, so a cliff does not change when its
  tile comes in. Change the look there and both follow.
- `GroundTerrain.shader` is URP's terrain shader with only its third layer, rock, replaced. It includes URP's own files;
  compare it with `TerrainLit.shader` when URP is upgraded. The ground's shape and the layer painting are unchanged.
- Tiles with real cliffs keep the full ground out to 1,200 m (others 300 m), because the small picture Unity uses
  beyond that has no worked-out rock.
- The first player build after changing the ground shader takes 4 to 7 minutes: it has many versions to compile.
- The first time a computer ever draws this ground after an update, the graphics driver pauses once, about 0.2 s, a second
  after arriving. A loading screen, when there is one, should draw a patch of cliff behind itself to hide it.
- Look: `-bench horizon` ends with four views of the sect's peaks (`fh-far-peak-0` to `3`).

## The whole city (`FoothillsKits.cs`)

- `kitDistrict.buildings` in foothills.json draws every building on the map from the kits or whole models: 1,265 of
  1,273. Street dressing and people stay in the market district.
- Barracks, long workshops and government wings became rows of houses. Halls may stretch a kit house 0.62 to 1.6 times.
- Still plain: the government hall, three 15 m towers, four raised shrines, the city wall and its towers (all since built, see Landmarks), and the sect (built, see above).

## What a view costs (`Assets/Scripts/Game/Bench.Try.cs`)

- `-try noao,noink,msaa1,casc2,shadow60,scale80,lod10` changes the drawing for one run and saves nothing: no
  contact shade, no ink, edge smoothing, shadow layers, shadow distance in metres, render scale in hundredths,
  detail distance in tenths.
- Every run reads the graphics chip's own time for each part (Frame Timing Stats is on), so a table says whether
  a part waits on the chip or the processor.
- `-census` (the wilds run): what each view draws by model, its draws, triangles and size on screen, in `census.txt`.
- `unity/tools/try-woods.cmd` beside the game: the woods as High is, then with each extra off. About 20 minutes;
  results in `measured/woods`.
- Main PC (RX 9060 XT, 2026-12-15): the broadleaf woods take 2.6 ms of chip time, and no single High extra saves more
  than 0.3 ms. Their cost is Cloudrest 300 to 600 m off behind the trees: about 4,000 draws and 4 million triangles,
  1,650 of the draws for things under 16 px. Each lantern string is now one model with a part a material
  (`FoothillsDress.Join`): 4,008 draws became 3,801, and it looks the same.

## Insides (`art/blender/steamkit/rooms.py`, `furniture.py`, `Assets/Editor/FoothillsRooms.cs`, `Assets/Scripts/Game/Doorway.cs`)

Since 2026-12-16 nearly all of Cloudrest is open: 637 of its 647 buildings (homes, shops, workshops, barracks, halls,
offices, inns, the teahouse). So are the houses and shops outside it: every home in the villages, on the farms, along the
roads and in the gate suburbs, 298 of 308 buildings, and all 85 of the sect's halls, dormitories and towers. No loading screen: you walk in. `foothills-report.txt` ("insides:")
counts them place by place at every build.

| Kept as scenery | Why |
| --- | --- |
| Auction house, great pagoda, market tower, two shrines | named places: what fills them is the owner's choice |
| resCommonI (238, -149), resRichC (73, 179), shopCommonA (-238, -30), shopPoorB (215, 138) | no room before the door for a body (`TooTight` in `FoothillsKits.cs`) |
| resPoorC (151, 49) | houses on every side; found at the build |
| Ten raised granaries in the villages | nobody goes into one |

**The sect** (`sectrooms.py`, `sectpieces.py`, `FoothillsSect.cs`): each hall is furnished for its work. Great halls:
missions, refectory, lectures, the treasury, the council. Side halls: study, infirmary, armoury, meditation, talismans,
pills, an elder's quarters. Then the dormitories, the scripture towers (three floors of shelves, joined by stairs) and the
throne hall on Supreme Peak. The halls keep the sect's hours, 5 to 22. Who is in a hall goes by its work (elders teach and
keep the treasury, disciples study and eat), and the refectory fills at mealtimes.

- `FoothillsRooms.OpenOf` gives a building its open version; the room comes from its model, its use (home, barracks, hall,
  office, shop) and its position. 43 models. Wide houses are in `halls.py`, the inn in `lodging.py`. The country's
  eleven houses are furnished for what their village lives by: farmers, hunters, miners (`LIVING`).
- The layout makes way for doors (`FoothillsKits.cs`): overlapping houses of one compound are cut short (`Apart`), doors
  face open ground (`Front`), ground is levelled and steps added (`Doorsteps`), gateways are opened in yard walls until
  every door can be walked to (`FromTheStreets`), and no ground comes up through a floor. Outside the wall a house below
  its road's bank is lifted to it on a stone base, and hillsides are dug away from doors.
- Nothing that stands still is put before a door (`AtDoor`, `NoRoom`). People still walk past.
- **Open version** (`<name>Open`): the same building with the doorway cut, the upper floor laid and the stair's opening
  left. Its walls, floors, stairs and top always stop you, so nobody waits for a room to be able to stand upstairs.
  A stair is one slope to the body (steps that steep stop it). Upper floors end 0.6 m past the stair's foot, for headroom.
- **Room** (`<name>Room0`, `Room1`...): furniture, inner walls, what stops you, where people may be, lamps. It is fitted to
  that model's own doors and windows. A building's position picks its room, so it is the same on every visit.
- Rooms use only materials the kits already had. The atlas holds 244 of 256 squares, so new ones need a second atlas.
- `Doorway.cs` brings a room in 18 m from a home and 34 m from a shop (its front is open), and drops it 10 m further on.
  It is drawn only while you are inside or the door is ajar. Homes take visitors 6:30 to 20:30, shops keep their trading
  hours, the teahouse 7 to 23. Whoever is inside at closing can always get out.
- `Household.cs` puts people in: those of the crowd whose door this is, once home, and one or two who stay in, never more
  than there are beds. They cook, sit and sleep by the hour. A shop has its keeper at the counter.
- Houses in a row overlap their neighbours' eaves. What lies inside an open building is cut out of the neighbour at build.
- Nobody rides in: the mount stops at the door.

Checks:
- Ascendant Dao > World > Check the insides (`RoomCheck.cs`): walks the player's body from the street to every seat, bed,
  stove and counter and back. `unity/out/room-check.txt`; with pictures in `unity/out/rooms/`.
- `AscendantDao.exe -savecheck rooms -account <empty dir> -out <dir>` (`RoomTour.cs`): the same in the packaged game, with
  people, camera, mount, closing time and a save upstairs. Add `-batchmode -nographics` to run it with no window.

Add `-each` for one door of each kind of room, `-shots` for pictures, `-speed` (`-hour 20`) for the time a frame takes.

Checked 2026-12-16: 1,020 open buildings, 6,566 places, 16 of them not reached, in 12 buildings that can all be entered
(a bed or seat just out of reach). Every door leads out into the open. The camera is blocked in 0.1% of looks in the city.

Measured 2026-12-16 (RX 9060 XT, High, 1600x900), along the 12 doors that stand closest together, average of two runs:

| | No rooms | As played (20 rooms in) | Every door open |
| --- | --- | --- | --- |
| By day | 4.1 ms | 4.3 ms | 4.3 ms |
| In the evening | 4.2 ms | 4.1 ms | 4.1 ms |

Runs of the same thing differ by up to 0.5 ms, so the evening difference is noise. Longest frame 13.4 ms as played,
12.3 ms with no rooms. All 42 room models together are 16.5 MB, so they stay in memory once seen. The laptop (Radeon
780M) is not measured yet.

Not done: the named places above; people don't use the stairs while you watch.

### The city's great buildings (`cityhalls.py`, `cityrooms.py`)

| Building | What is inside |
| --- | --- |
| Auction house (the market square) | benches before the rostrum, the lots on their pedestals, the clerk's counter; up the stair a gallery with eight boxes behind screens |
| Cloud pagoda (Pagoda Ward) | five storeys, three to climb: incense and cushions, a ring for meditation with the monks' books, and at the top a tea table and a map |
| Drum tower (over the market crossing) | a door in one pier's passage side, four flights round an open well, and the deck: the great drum, four lesser ones, the watch, and the whole market below |
| The governor's great hall | the governor at the desk of office, officers in two lines, the records, the country on a table |
| The outer and rear halls | the registry (petitioners, notices, clerks) and the archive |
| Wayside shrines | open on every side, as the ward shrines are |

They are shapes the kit already had: `great_hall` takes a `gallery`, `sect.library` takes a `tower` (storeys, wells, spire), and
the kit's `Hall` furnishes them. A place that wants somebody says who by its `look` (`Looks` in `Household.cs`).

Still shut in the city: five houses with no room for a way to their door.
Checked 2026-12-16 in the packaged game: each in, up its stair and out, 0 wrong; the drum tower's stair up and down (`PlaceCheck`).

## Underground (`art/blender/steamkit/caverns.py`, `Assets/Scripts/Game/Underground.cs`)

Four places in the Foothills go down into the hill. You walk into the dark, the screen fades for a third of a second, and you
are below; walk back to the daylight and you are out before the mouth.

| Place | What is below |
| --- | --- |
| The Foothills mine | an adit to a hall with a hoist, copper to the west, iron down the incline, and round by a flooded drift the old level where jade shows; miners by day |
| The Spring Cave (the lake's outlet) | a pool under a chimney of daylight, stepping stones, dew lotus in an alcove, a small shrine |
| The Wolf's Den (Twin Falls) | a low run, two side hollows and the great nest. No wolves yet: their places are marked |
| The Hermit's Empty Cave | a round cell under an opening in the hill: a mat, a bowl, a cup of tea |

The sealed realm stays shut until the story is ready.

- A cavern is a plan in `caverns.py` (tunnels, chambers, bowls, shafts, pillars): the rock is carved out of a distance field, so
  ways join without seams, and a body always has room down the middle of a tunnel. Other regions' caves are further plans.
- Each is a model of its own with one place marked for every thing to do there (`ore`, `herb`, `pool`, `meditate`, `lair`).
  The actions themselves come with the interaction pass.
- It stands under its mouth, 30 m below the lowest ground in the world, and is loaded within 45 m of the mouth.
- Down there the sun, the far view and the sky's light are off and only near lamps are lit. Shafts and mouths follow the hour.
- No flying and no riding below. A save made below opens at the mouth.

Checks: Ascendant Dao > World > Check the caverns (`CavernCheck.cs`) walks a body to every place; `AscendantDao.exe -savecheck
under` (`CavernTour.cs`, with `-shots`) goes in and out of each in the packaged game. Checked 2026-12-16: 25 of 25 places
reached, four of four in and out, about 1 ms a frame below (RX 9060 XT, High). "Make the rooms again" in the same menu
remakes only rooms and caverns, in under a minute.

## Kept places (`art/blender/steamkit/gathering.py`, `Assets/Editor/FoothillsSites.cs`, `FoothillsSitesFind.cs`, `Assets/Scripts/Game/Sites.cs`)

Places reserved for what comes later: quiet seats, the region's 24 gathering spots, fishing banks, hunting grounds and their king's clearing, caches, clearings by the road, plots for a home of the player's own, and the workbenches that already stand. Nothing can be done at them yet.

- What a region holds is the website's own data, written to `shared/world/world-sites.json` by `npm run sites` for all 16 regions. The builder reads it. It names the secrets, so it must never be copied into the game: `sync-shared.mjs` copies only `content`, `fixtures` and `layout`.
- Each kind has a rule (`Grows`, `Seats`, `Banks`...): ginseng in the deep wood, lotus afloat by the shore, ore where the ground climbs, the oldest trees furthest from a road. "High" is the top twentieth of the ground one can stand on in that region, not a fixed height. Thousands of points are scored, and the best one that can be walked to is taken.
- The way there is found on the roads' own search and checked for water, slope, walls and the thing itself. It is kept clear of trees but not painted. A seat's way has one `wayMark` stone where it leaves the road.
- A seat has no road, yard or field within hearing (nobody's round comes within 25 m, the report says so otherwise), nothing hostile within 90 m, and is faced by what a seated eye sees furthest, over the trees. The first group of stone needles is stood in front of the seat that looks for them.
- `gathering.py` models all 76 gathering actions of the 16 regions (`node_<action>`), the five kinds of cache, the seat, the fisher's stone, the rope on a marked tree and the stakes of a plot.
- `Sites` in the main scene is the list for the game: id, kind, what is done there, where the thing is, where one stands and which way one faces. Ids are the website's where it has one and never change.

Checks: "Check the lone places" walks every way there and back. `AscendantDao.exe -savecheck sites [-shots] [-only <part of an id>]` stands at every one in the packaged game.

## Weather (`Assets/Scripts/Game/Weather.cs`, `Assets/Shaders/Fall.shader`, `Assets/Editor/FoothillsWeather.cs`)

- Which weather it is comes from the website's own rule for the land, the season and the hour (`src/world3d/sky.ts`, through `sky` in `src/steam/engine.ts`), so a region needs nothing but its id. All of the rule's kinds have their looks: clear, mist, rain, storm, snow, ash, dust and the valley's motes, each with its violent turn. The one difference: the Steam walk's day is 24 minutes and the game's is 4, so the day is counted by the walk's. What weather does to a cultivator's numbers is still the engine's alone, on its own hours, so the sky seen and the bonus counted are not always the same; joining the two clocks is for when the world's systems are connected.
- `DayLight` takes `cloud`, `mist` and the `air`'s colour on top of the hour: weaker sun and shadow, greyer shade, a closed sky, nearer haze, sand-coloured air. Forty seconds from one weather to another, and the sky closes before anything falls.
- What falls is one mesh, moved by its shader round the camera. No measurable cost here (0.3 ms at the most, within the noise).
- Shelter is a map 64 m square of how high the nearest thing overhead is, kept up by 96 rays a frame. It counts the camera's own shapes, so roofs, awnings and stalls' cloths all keep the rain off without being told to. `Weather.Here.Sheltered(point)` asks it.
- Rain darkens and shines the ground, paving and roofs, rings the water, and is heard (noise made in code, duller under a roof). Stones dry slowly. Snow does not lie yet: that belongs to the ground of the cold regions.
- Idle people with a home go in when it pours, each at their own moment; work, guards and drill go on.
- Where the nearest roof is more than 150 m from a road, the builder puts a `roadShelter` (`Shelters` in `FoothillsSites.cs`): nine in the Foothills, which leaves 2% of the roads over 250 m from a roof, 370 m at the most.

Checks: `AscendantDao.exe -savecheck weather [-shots] [-only <kind>]`. To look at one kind: `-weather rain`, `-weather violent:rain`.

## One builder for every region (`Assets/Editor/LandBuild.cs`, `Lands.cs`, `LandPlaces.cs`)

- The Mortal World is cut into 2,340 tiles of 256 m and each belongs to exactly one region (`Lands.cs`; the list is at the end of `unity/out/world-map-report.txt`).
- `FoothillsBuilder.BuildLand(id)` builds one region from its plan in `Assets/World/Regions/`: its tiles, and its *heart*, the scene with its people, woods and kept places. It writes `Assets/World/Built/<id>/` and `unity/out/<id>-report.txt` and touches no other region.
- `BuildWorld()` joins whatever has been built into `Built/World/World.unity`, the one scene that is always loaded: the player, sky, weather, sea, far land and every region's places for the save. About a minute. Regions not built yet stay on the horizon in their rough shape.
- What regions share (townspeople, rooms, sky) is in `Built/Common` and is changed in place, so a region built earlier still points at it.
- In play, `TileStreamer` brings tiles in round the cultivator and a region's heart from 1,150 m away; `Land.Now` is the region stood in.
- Borders: within 96 m of one the ground keeps the rough world's shape, so two regions built apart meet. Roads start at the point where the neighbour's plan ends them. Each build writes down how high its rivers stand where they cross (`edges.json`), and the next region brings its water to that height.
  A region built after its neighbour also takes the neighbour's exact ground along the shared edge, eased over 22 m, and puts nothing on ground it doesn't own.

A region's plan (`willowmere.json` is the fullest) can set, beside its sites, roads and towns: the roofs' and walls' `colours`, the style of its `bridges`, the trees of its `woods` and shores, `canals` with stone quays, flooded `paddies`, special `places` with their own models and trees, `isles`, buildings at the `waterside`, `mines`, `caravans`, and where its `hunts`, `banks`, `plots` and `seats` go. A town's `lanes` can be drawn street by street.

### Willowmere Plains (150 tiles, the first region with a neighbour)

- A market town of grey roofs and white walls on an island between the river and its canals, five villages, rice under water, a pagoda out on the lake with a crooked walk to it, houses on stilts, mills with turning wheels, and its landmarks: Grandmother Willow, the Rain-Calling Stele, the Rice Mother, the Silent Wheel, the sunken ferry (`willow.py`).
- `LandCheck.All("<id>", "<mark>")` runs the village, way, place and camera checks on one region; `LandCheck.Borders()` measures every shared tile edge. In the built game `-savecheck sites` tours every region's kept places and `-savecheck road -route <file>` walks a road both ways.

Check (2026-12-16): 10 shared edges, the worst step 0.2 cm (it was 70). 132 kept places of 132 in the built game. The road over the border, 268 m each way: never stuck, never waited for ground, every frame at 60 a second. 116 ways to Willowmere's lone places, all walkable. The thin broken line that showed where two regions' tiles meet is closed.

### Valley of Wailing Souls

- Three kilometres of grey hills and bare woods. Lantern Rest is the town, with Gorgehead above the gorge, Plumbank and Lampfold. Nine lone places, among them the Inward Circle, the Still Pool, the Weeping Stele, the Last Word and the ruined yamen (`soul.py`).
- The Soul River runs in a gorge cut by the plan's `courses`, with two falls; roads cross it from rim to rim.

Check (2026-12-17, build "roads c"): every kept place passes in the built game. All 136 walks to its lone places and all 90 along its roads go through. Walked both ways in the built game and never stuck: to Willowmere (923 m), to the Foothills (1,134 m) and under the great arch (758 m). One picture took 66.7 ms on the way back from the Foothills; every other stayed at 16.7.

### Frostpeak Range

- Snow that lies by height, on ground, trees and roofs alike; frozen water; the Bell Falls dropping some 200 m. Frostmarch Hold is the town, with Pinewatch, Coldforge, Warmwater and Snowmelt. Fourteen lone places: the Bell Temple, the Ice Pagoda, the Frozen Sage, the Thunder Pine, the Blank Stele, the ice den and three hot springs among them (`frost.py`).

Check (2026-12-17, build "roads c"): every kept place passes in the built game. All 150 walks to its lone places and all 164 along its roads go through. Walked both ways in the built game and never stuck: to the Foothills (1,179 m) and through the mountain town (663 m, which had snagged nine times). That build has only 4 rain shelters here and lacks one quiet seat in the Foothills, because an unlucky draw ended the search for places; the search now tries again (`Reserve`), which shows from the next build (12 shelters, 9 seats on the ground alone). Green crops still grow in the snow at Coldforge and Warmwater.

Where a plan's newer keys are written down: the head of each file in `Assets/Editor/`. `LandGorge.cs` (courses, gorges, mounds), `LandTint.cs` (colours, snow, haze), `LandLook.cs` (roof colours, woods), `LandWater.cs` (canals, paddies), `LandPlaces.cs` (places, waterside). `LandWays.cs` takes no key: after the ground is laid, and again after every door has its level ground, it goes over each path and road and eases any step too high to walk, fells trees in the way and builds up the bank where a way runs along water. A road runs straight down the middle of its bridge.

`LandCheck.All` also walks every road and path ("Check the roads", `PlaceCheck.Roads`). All four lands, 2026-12-17: 49 shared tile edges, worst step 0.8 cm; 538 walks along roads, 1 cut short; 568 to lone places, 2 cut short. The three are in the Foothills: the seat among the stone needles (both ways, 1.4 m short of it, at a prop) and the Mountain village's lookout trail, which starts against a house. 269 kept places of 269 in the built game. Near trees carry snow where it lies, and the woods of two regions mingle at their border.

The shared atlas has room for the regions that are built and little more, so `build.py` lists only those. Add a region's module there when the region is built.

- A plan needs `land`, `town`, `sites`, `roads` and `layout`. A walled city, a sect, canals, planned streets, stone needles and lone `places` are there only if the plan has them.

Check (2026-12-16): the Foothills built this way have the same heights and ground paint on all 100 tiles, the same trees and the same report as before. 72 kept places and 4 caverns pass in the built game. Median frame 2.5 ms (RX 9060 XT, 1600x900, High), slowest tile load 0.54 s. A short speed run: `-bench foothills -brief`.

### The twelve later regions, in batches (2026-12-17)

Cloudpiercer, Red Dust, Kunlun, then Leviathan Coast, Ember Wastes, Blackwind Marsh, and so on, three or four at a time. One build of a region takes 5 to 8 minutes, joining the world and its checks about 20, packing the player about 11.

- **Bridges are worked out before Unity builds.** The builder's own code runs outside Unity on each plan, lists every span, and Blender models them, so one Unity build is enough. Any change to the builder's code or to a plan makes the list out of date; a change of colour only does not move a bridge.
- **What the checks prove for each region:** the edges where two regions meet (none over 2 cm), every road, walk and border walked both ways, every kept place stood at, and pictures from fixed points beside the owner's paintings.
- **Still water** (`"marsh": {"still": true}` in a plan) is drawn without surf. The coast's shallows keep theirs.

### Land coming in while one moves (`TileStreamer.cs`, `Wilds.cs`, `Assets/Editor/WildSheets.cs`, `Bench.Stream.cs`)

- A region's plants are read where they lie in the file, its tree pictures are packed to a third of the memory, and the ground's solid shape is made with the build (`bakeCollisionMeshes`), so flying over a border does not stop the picture.
- Memory is handed back when a region has gone, not one tile at a time. A tree picture must never be let go by name while a material still points at it: the trees then draw as solid squares.
- Far ground: `terrainQualityOverrides` sets the distance for the simple ground picture to 1200 m. At Unity's own 300 m every region had a ring of another region's green around the player.
- `AscendantDao.exe -bench stream` flies over every border at the sword's top speed and fails on any picture over 50 ms or any hole in the ground.

## Test street (`Assets/Editor/KitStreet.cs`)

- Unity menu: Ascendant Dao > World > Build the kit test street. It builds its own scene, separate from
  the Foothills.
- 70 buildings on a 220 m street: shops wall to wall on one side, houses with gaps on the other, and a
  market square of 33 stalls.
- One material across all of them. LODGroups at 16%, 4.5% and 0.8% of screen height. Box colliders.
- Bench: `AscendantDao.exe -bench kitstreet` walks, rides, flies at 40 m and circles at 120 m.
  - RX 9060 XT, High preset, 1600x900: median 0.7 ms, worst frame 13 ms, none over 50 ms.
  - At most 159 draw calls and 1.06 million triangles.
- The Radeon 780M is not measured yet. The `-lighter` flag still reported the High preset, so that run
  didn't stand in for the laptop.

## Next, before the remaining buildings

1. Measure the kit street on the 780M laptop.
2. Wire the kits into the Foothills builder.
   - Each footprint (width, depth, storeys, wealth) picks or builds its variant.
   - The tile merge combines all kit buildings in a tile into one mesh per LOD on the one material.
   - Today's temporary boxes become LOD2.
3. Trim LOD0 where it's cheap: no goods behind closed fronts, fewer tile rows on roofs under 6 m.
4. Real door openings (cut, not drawn) where an interior will go, at the doors listed in `kit.json`.
5. More kits on the same dimensions and atlas: courtyard wings and gates, the inn, the workshop, the
   temple hall, and the noble hall with glazed tile.

Dependencies: nothing new is recommended. Unity 6's built-in mesh LOD generation could replace the
hand-made LOD1 later; it needs no package.
