# What to build and look at in Unity, and in what order

Written 24 December 2026 for the ten orders of `LAYOUT-FIXES.md` and the lines orders 11 to 13 want in the builder. The code compiles with Unity's own compiler and its sums are tested
(`unity/Core.Tests/GroundTests.cs`: every `climbs` and `hollows` entry of all 16 lands). **Nothing here has been seen in Unity.**

## Before a land is built

1. **Merge `main` first.** It has changed `FoothillsCity.cs`, `FoothillsFields.cs`, `FoothillsKits.cs` and `RoomCheck.cs`, and has new files `LandStreets.cs` and `GateLanding.cs`. The two walks of the Blood Moon
   (`blackwindMarsh.json`) are written here exactly as they are there.
2. **Join the kit sets** `waysin` (all steps, the landing stone), `wildmire` (the barrow, the long kilns) and `twolands` (the far glass). Without them:
   the ground is still cut and can be walked, but no step is seen; the barrow falls back to a stone stair on the bank; the report names each missing model.
3. **Import `Assets/Sounds` again** (right click, Reimport). `SoundImport.cs` now unpacks 31 voices, so that people can speak at their own pace. The line does nothing to files that are in already.
4. **Lines owed in the client's files:**
   - `Scripts/Game/Land.cs:25`, in `Landing`: `public bool hidden;`. `Scripts/Game/OwnBoat.cs`, `Choose`: pass over a landing with `hidden` until one has been there (`isleWithNoNameLanding`, `lashedMarketLanding`).
     `LandSpots.Hide` fills it by itself then; until then the report says that they show.
   - `Scripts/Game/School.Inside.cs:27`, `Spot(name, ...)`: what has no spot of its own should go to whom it is `by` before `Any`: `u.Plan.Named(RoomSide.Root(by, n => <its own by>, n => u.Plan.Named(n) >= 0))`, 1.2 m aside
     (`Core/RoomSide.Seek`). 198 of the 199 things, people and marks with a `by` come to a real spot that way. Now they stand where a crowd may. The builder does it for models already.

## Build one land first, and stop to look: Venom Jungle

It has the deepest hole, steps and swamp. In this order:

1. **The Green Eye** (`greenEye`): the hole, its lake at 33 m, the gentle side with its two flights. Walk down and up. No grass or tree on a step, no gap at the walls, no water hanging in the air.
2. **The report**: `NO MODEL YET`, `NOT PUT DOWN`, `no room beside`, `boards:`.
3. **A shop, a village gate, the hall of Myriad Beast Mountain**: is there a name on the board, the right way round, inside its frame, dark by night? A house without a name stays bare. If letters look too large or flicker, change
   `0.84f`, `0.78f` and `Clear` in `Scripts/Game/Boards.cs`. This is the first text the game draws on a building.
4. Menu: *Check the lone places*, *Check the roads*, *Check the insides*.

## Then the others

| Land | Look at |
| --- | --- |
| Ghostlight Fens | The barrow (`Drift.cs`) at each of its moorings: it lies on the water, one can board it, go in by the hatch and come out. It must not move while one is on it, in it or within 60 m. Its people, marks and rudder go with it. Save on it and load. Smoke of the long kilns at Whitepan comes out of their chimneys |
| Mirage Sands | The three pits at the diggers' camp and the lift over the deep one. The Sand Reader's Tower: the star deck 1.4 m up, the far glass on it, the floor in the tower. Its map floor, library and cellar are a cavern now (`cavern_sandReadersTower`), written and not yet built: see *The Sand Reader's Tower* below |
| Thousand Isles | The new pier at Goldsteps, its lane, and the boat to the ring island both ways. The two secret landings |
| Willowmere | The buffaloes' wallow at the stud |
| Blackwind Marsh | Both walks reach the blood tower's openings. The smoke that starts and stops at Three Chimneys and Stubborn Hollow |
| Frostpeak | No flowers or ferns in yards and at roads above the snow line (72 m). Steps |
| Soul Valley, Cloudpiercer, Ember Wastes, Kunlun and the rest | Steps by the list in the report. Ember: smoke from the pill sect's furnace houses. Soul Valley: the kilns go out |
| Azure Foothills | Shops of Cloudrest, the Azure Cloud Sect's gate. Kilnrow is in the **Red Dust**: `kilnChimney` smokes through `Hearths.cs`, which knows only the tiles of Azure and Ember (`Came`), so ask the client's helper for the Red Dust |

Last: join the regions, then the map. The ways marked `unmarked` are cut in the ground but drawn on no map, and have no waystone or lamp. On one of the 47 days (say `townCloudrest`, `riddleStreet`): do people gather round it?
46 days have a crowd; the chess day in the Cool Cellar is inside, and has none.

## Building faults of section 14 of `ASKED.md`

Mended here, by reading:
- Blank signs: `Editor/LandSigns.cs`, `Core/BoardNames.cs`, `Game/Boards.cs`. The trades' words in `BoardNames.cs` are new and wait for the owner's eye.
- Smoke beside its chimney, or none where a piece has a chimney: `Editor/LandSmoke.cs`, `Game/Flues.cs`.
- Things that belong up on something stood on the ground or were left out (`about` with `up`): `LandPlaces.cs`, `DressPlanned`. `LAYOUT-FIXES.md`, order 10, says there are none; there are eight.
- Flowers and ferns in snow: `LandLook.cs`, `InSnow`. Trees of the wrong land were already dealt with by each plan's `woods.swap`.

Not mended, to be seen in Unity:
- `resCommonG`'s bed upstairs (`art/blender/steamkit/rooms.py:521`; judged in `Editor/RoomCheck.cs:77`). Out of reach only where the house was stretched. The spot has to be stretched, not the 1.6 m.
- Cloudrest's house at 109 E, 69 S, and the five Azure doors: `main` has the hillside and Riverside houses at their street already (`LandStreets.cs`). Build Azure from the merge, then *Check the insides*. `cloudrest-five.patch` may still be wanted.
- Empty upper floors: dressed by the builder now, see below.
- Floating lanterns: those of the piers, the jungle and the Mother Tree are mended in `main`. Left: `galleryLine` at the mining hamlet is a hanging lantern with no `up`, so it lies on the ground
  (`shared/world/spots/azureFoothills.json`, by the layout tool: `up: 2.5` under the gallery's beam). `pegBough` (Southern Wilds) and `garlands` (Venom Jungle) hang at 2.5 m: is there a wall or a bough behind them?
- Oversized lanterns: none is made larger by the builder. If one looks so, it is the model.
- In walled Cinderforge and the Red Dust's city, gardens keep Azure's trees on purpose (`FoothillsGarden.cs`, `AddPlant`). Is that wanted?

## The Sand Reader's Tower

1. Build the caverns, when nobody else uses Blender: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set undergrounds`. The script is `reader` in `cave_mirageSands.py`.
   Its places were tried without Blender: all 15 can be walked to from the door. How it looks nobody has seen.
2. In `scripts/spots_pieces.py` (the layout's file, not changed here): add `'sandReadersTower': 'floor stairs wall1 wall2 kiln camels even',` to `IN` (line 111), and take `floor`, `wall1` and `wall2` out of the tower's line 175. Lay the spots out again.
3. Build the Mirage Sands. The way down is a stone stair inside the tower, at the back of its floor. Does it stand on the floor, clear of the crate? Does the stair turn back on itself twice without a bump?

## Upper floors

57 of 62 get something that belongs there by the house's kind; every bed, seat and stair is still got to (`unity/Core.Tests/UpperTests.cs`). Look at a cloth shop, a scholar's house, the scripture tower and the red gate.
Bare on purpose: the top of the two great gates and of the lake pagoda, which have no stair, and what has no room to spare beside its own furniture.
Sect towers that get rooms from the kit later are dressed by themselves; their floors are in `Core/UpperFloors.cs` already.

## Today's houses first: two keys every further land needs

Learned at Venom Jungle, 26 December: 99 of its 157 houses had moved. It was not the lanes but the ground: 183 new level floors, made before the water and the roads, and the cliffs that leave room round each of them. Now 157 of 157.
- `"newFloors": "after"` beside `"spots": ["all"]`: the new places' level floors are made when today's houses, roads and water are done, and the cliffs do not heed them (`Editor/NewLanes.cs`).
- `"late": true` on every road a plan patch adds, and on one the expansion added to the plan itself (Thousand Isles: `goldPierLane`).
- Azure, Willowmere and Ghostlight Fens keep all their houses without the first key. Do not give it to them now.

**On paper for the next two, 26 December, not built:** the plan patches of Mirage Sands and Thousand Isles are on, with both keys. Every kit piece they name is in the kit. The stair to the cliff pagoda (`cliffStair`) is measured in the first build, made by `sectspans.py`, and stands in the second.

## Fewer houses alike

**Off since 25 December.** It changed streets the owner knows, and no plan asks for it: in Cloudrest 222 houses stood as another kind. A house that stands today keeps its kind and place. A land gets what follows only when its plan's `layout` says `"mixed": true` (none does), and the water-town houses only where a village's `style` asks for them. Weathering and foundations stay on: they change the colour of a house and what it stands on, not the house.
After each build: `python unity/tools/houses-today.py <land>` counts, house by house, what stands otherwise than in main's build. **Every house of today that is gone or of another kind is named with its reason** (a new place, a road, a plan line). If a new place took a house's spot, the new place moves. This holds for all 16 lands.
**One village wears the river style:** Reed Landing (the owner, 25 December: "Yes, try one"). Its line of `layout.towns` says `"style": "waterTown"`; the other four stay as today until the owner has seen the pictures. A style changes which house stands on a plot, never the plots or streets.
Pictures of it from the same four spots, before (main's game) and after: the road coming in, the main street, the water side, from the air.
**New lanes come last** (`Editor/NewLanes.cs`). Houses are dealt along every road that touches a town, all from one row of dice, so the lanes to the new places had moved nearly every house in the five villages and about two in three out in the country. Now today's roads, houses, farms and fields are laid first, and the lanes go round them. On paper no new place stands on a house of today in any of the 16 lands. **Look at the build:** the report's "Lanes to the new places": how steep, how many bridges, and no "UNDER A HOUSE OF TODAY".
Weathering is judged in the street pictures, with and without: `FoothillsBuilder.ShowWeather(false)`, then `(true)`, in a land already built. Leave it on afterwards, or its materials are saved bare. `"weathered": false` in a land's `layout` builds without it.

The dealing is in `Core/HouseLook.cs`, tested in `LookTests.cs`. It goes by where a house stands, so a land built twice is the same.
- Of the houses that fit a plot about equally well, the one that does not stand next door is taken. Two alike side by side are each other's mirror. On a plot that only one model fits, only mirror, height and wear differ.
- The land's own houses: Red Dust City and Cinderforge build partly of rammed earth (they had 300 houses of two grey tiled models). In the market towns of Frostpeak, Soul Valley, Leviathan Coast, Cloudpiercer and Blackwind the dwellings
  are the land's own, and about half the shops.
- Roof, plaster and timber come as built, bleached or darkened, by wealth and by climate.
- A house lifted to its street stands on stone, on rammed earth (dry lands), on posts (wet) or on stepped stone (cold). Yards come in three depths.

**After building:** *Check the insides* in every land, since other houses have other doors. Then lay the spots out again: in the villages plots and yards have moved a little.
The Foothills' villages, and the corners of Cloudrest that were eased by hand, stay as they were. Look at a street in Red Dust City, at Willowmere, and at a marsh house on posts. Is the wear too strong, or does it change as one walks up to a house? The numbers are in `Tint`.

## For the owner to read: the words on the shop boards

They stand on boards that were blank. A place's own name goes first; gates and government halls carry their town's. The Foothills' mountain gate says *Azure Cloud Sect*. A plain workshop stays bare. Upright boards carry one word of up to nine letters.
Change them in `unity/AscendantDaoSteam/Assets/Scripts/Core/BoardNames.cs`.

| The house | Its board |
| --- | --- |
| cloth | Cloth |
| tailorShop | Tailor |
| pharmacy | Herbs |
| doctor | Physician |
| pillShop | Pills |
| beastSeller | Beasts |
| pottery | Pottery |
| wineShop | Wine |
| antiqueShop | Antiques |
| furnitureShop | Furniture |
| mixed | Dry Goods |
| paperMaker | Paper |
| weapons | Weapons |
| talismanSeller | Talismans |
| moneychanger | Silver Changed |
| jewellery | Jewellery |
| fishmonger | Fish |
| pawnshop | Pledges |
| appraisal | Appraisals |
| arrayShop | Formations |
| artifacts | Artifacts |
| swordShop | Swords |
| storage | Storage |
| forge | Smith |
| joiner | Joiner |
| carpenter | Carpenter |
| potteryWorkshop | Kilns |
| dyer | Dyer |
| lanternMaker | Lanterns |
| armourShop | Armour |
| paperMill | Paper Mill |
| artifactWorkshop | Artifacts |
| netShop | Nets |
| bath | Baths |
| books | Books |
| teahouse | Teahouse |
| inn | Inn |
| restaurant | Eatery |
| auctionHouse | Auction House |
| drumTower | Drum Tower |
