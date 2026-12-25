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
| Mirage Sands | The three pits at the diggers' camp and the lift over the deep one. The Sand Reader's Tower: the star deck 1.4 m up, the far glass on it, the floor in the tower. **Its three rooms want a cavern (`cavern_sandReadersTower`) from the kit; not begun** |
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
- Empty upper floors: what stands there is the kit's (`rooms.py`), not the builder's. Look at a two-storeyed house in each land.
- Floating lanterns: those of the piers, the jungle and the Mother Tree are mended in `main`. Left: `galleryLine` at the mining hamlet is a hanging lantern with no `up`, so it lies on the ground
  (`shared/world/spots/azureFoothills.json`, by the layout tool: `up: 2.5` under the gallery's beam). `pegBough` (Southern Wilds) and `garlands` (Venom Jungle) hang at 2.5 m: is there a wall or a bough behind them?
- Oversized lanterns: none is made larger by the builder. If one looks so, it is the model.
- In walled Cinderforge and the Red Dust's city, gardens keep Azure's trees on purpose (`FoothillsGarden.cs`, `AddPlant`). Is that wanted?
